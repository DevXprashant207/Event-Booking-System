/**
 * Google OAuth service.
 * Handles state token creation/verification, Google token exchange, profile fetch,
 * and safe user upsert/linking rules for local vs Google accounts.
 */
import crypto from 'crypto';
import { AuthProvider, Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { loadEnv, type Env } from '../../config/env';
import { AppError } from '../../errors/AppError';
import { signAccessToken } from '../../utils/jwt';

let cachedEnv: Env | null = null;
function getEnv(): Env {
  if (!cachedEnv) cachedEnv = loadEnv(process.env);
  return cachedEnv;
}

type OAuthState = { value: string; createdAt: number };
const oauthStates = new Map<string, OAuthState>();
const STATE_TTL_MS = 10 * 60 * 1000;

/** Drop expired in-memory OAuth state entries (simple CSRF-state TTL cleanup). */
function cleanupStates() {
  const now = Date.now();
  for (const [key, val] of oauthStates.entries()) {
    if (now - val.createdAt > STATE_TTL_MS) oauthStates.delete(key);
  }
}

/** Create and store a one-time OAuth state value for the Google redirect flow. */
export function createGoogleOAuthState(): string {
  cleanupStates();
  const value = crypto.randomBytes(24).toString('hex');
  oauthStates.set(value, { value, createdAt: Date.now() });
  return value;
}

/** Validate and consume OAuth state once to prevent replay/CSRF. */
export function consumeGoogleOAuthState(state: string | undefined): boolean {
  cleanupStates();
  if (!state) return false;
  const found = oauthStates.get(state);
  if (!found) return false;
  oauthStates.delete(state);
  return Date.now() - found.createdAt <= STATE_TTL_MS;
}

/** Build the Google consent URL. Requires OAuth env config to be present. */
export function buildGoogleAuthUrl(state: string): string {
  const env = getEnv();
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CALLBACK_URL) {
    throw new AppError(500, 'OAUTH_NOT_CONFIGURED', 'Google OAuth is not configured');
  }
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', env.GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri', env.GOOGLE_CALLBACK_URL);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('prompt', 'consent');
  return url.toString();
}

interface GoogleTokenResponse {
  access_token?: string;
  id_token?: string;
  error?: string;
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string | undefined;
}

/** Exchange provider callback code for a Google access token. */
async function exchangeCodeForAccessToken(code: string): Promise<string> {
  const env = getEnv();
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_CALLBACK_URL) {
    throw new AppError(500, 'OAUTH_NOT_CONFIGURED', 'Google OAuth is not configured');
  }

  const body = new URLSearchParams({
    code,
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    redirect_uri: env.GOOGLE_CALLBACK_URL,
    grant_type: 'authorization_code',
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  const data = (await res.json().catch(() => ({}))) as GoogleTokenResponse;
  if (!res.ok || !data.access_token) {
    throw new AppError(401, 'OAUTH_AUTH_FAILED', 'Google OAuth authentication failed');
  }
  return data.access_token;
}

/** Fetch verified identity/profile fields from Google's userinfo endpoint. */
async function fetchGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo> {
  const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = (await res.json().catch(() => ({}))) as Partial<GoogleUserInfo>;
  if (!res.ok || !data.sub || !data.email || typeof data.email_verified !== 'boolean') {
    throw new AppError(401, 'OAUTH_AUTH_FAILED', 'Google OAuth authentication failed');
  }
  return {
    sub: data.sub,
    email: data.email.toLowerCase(),
    email_verified: data.email_verified,
    name: data.name,
  };
}

/** Maps a user record to the safe public shape returned to clients. */
function toPublicUser(user: {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/** Complete OAuth callback: validate state/code, resolve/link user, issue app JWT. */
export async function handleGoogleCallback(code: string | undefined, state: string | undefined) {
  if (!code) {
    throw new AppError(400, 'OAUTH_INVALID_REQUEST', 'Missing OAuth code');
  }
  if (!consumeGoogleOAuthState(state)) {
    throw new AppError(401, 'OAUTH_INVALID_STATE', 'Invalid or expired OAuth state');
  }

  const accessToken = await exchangeCodeForAccessToken(code);
  const profile = await fetchGoogleUserInfo(accessToken);

  if (!profile.email_verified) {
    throw new AppError(401, 'OAUTH_EMAIL_NOT_VERIFIED', 'Google email is not verified');
  }

  let user = await prisma.user.findUnique({ where: { googleId: profile.sub } });

  if (!user) {
    const byEmail = await prisma.user.findUnique({ where: { email: profile.email } });
    if (byEmail) {
      user = await prisma.user.update({
        where: { id: byEmail.id },
        data: {
          googleId: profile.sub,
          authProvider: byEmail.passwordHash ? AuthProvider.LOCAL_GOOGLE : AuthProvider.GOOGLE,
          name: byEmail.name || profile.name || 'User',
        },
      });
    } else {
      try {
        user = await prisma.user.create({
          data: {
            name: profile.name || profile.email.split('@')[0] || 'User',
            email: profile.email,
            googleId: profile.sub,
            role: Role.USER, // never admin via public OAuth
            authProvider: AuthProvider.GOOGLE,
          },
        });
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          throw new AppError(
            409,
            'OAUTH_ACCOUNT_CONFLICT',
            'OAuth account conflicts with an existing account',
          );
        }
        throw err;
      }
    }
  }

  const token = signAccessToken({ sub: user.id, role: user.role });
  return { token, user: toPublicUser(user) };
}
