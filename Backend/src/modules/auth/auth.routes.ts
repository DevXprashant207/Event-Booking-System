/** Auth routes: register/login/logout, session introspection, and Google OAuth endpoints. */
import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/authorize.middleware';
import { loginSchema, registerSchema } from './auth.validation';
import * as controller from './auth.controller';

export const authRouter = Router();

authRouter.post('/register', validate(registerSchema), controller.register);
authRouter.post('/login', validate(loginSchema), controller.login);
authRouter.post('/logout', controller.logout);
authRouter.get('/me', requireAuth, controller.me);
authRouter.get('/admin-check', requireAuth, requireRole('ADMIN'), controller.adminCheck);
authRouter.get('/google', controller.googleStart);
authRouter.get('/google/callback', controller.googleCallback);
