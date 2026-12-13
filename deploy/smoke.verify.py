"""Exercise the production containers through the local HTTPS entry point only."""
import http.cookiejar
import json
import os
import ssl
import urllib.error
import urllib.parse
import urllib.request
import uuid

BASE = "https://127.0.0.1:8443"
CONTEXT = ssl._create_unverified_context()  # disposable localhost certificate only


def client():
    jar = http.cookiejar.CookieJar()
    return urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(jar),
        urllib.request.HTTPSHandler(context=CONTEXT),
    ), jar


def request(opener, method, path, payload=None, origin=BASE, authorization=None):
    headers = {"Origin": origin}
    if authorization:
        headers["Authorization"] = authorization
    if payload is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(payload).encode() if payload is not None else None,
        headers=headers,
        method=method,
    )
    try:
        response = opener.open(req)
    except urllib.error.HTTPError as exc:
        response = exc
    body = response.read()
    try:
        parsed = json.loads(body)
    except json.JSONDecodeError:
        parsed = body.decode()
    return response.status, parsed, response.headers


def expect(opener, method, path, status, payload=None, origin=BASE, authorization=None):
    actual, body, headers = request(opener, method, path, payload, origin, authorization)
    assert actual == status, f"{method} {path}: expected {status}, got {actual}"
    return body, headers


def main():
    admin_email = os.environ["VERIFY_ADMIN_EMAIL"]
    admin_password = os.environ["VERIFY_ADMIN_PASSWORD"]
    user, jar = client()
    admin, admin_jar = client()
    page, _ = expect(user, "GET", "/", 200)
    assert '<div id="root"' in page
    expect(user, "GET", "/nginx-health", 200)
    expect(user, "GET", "/health", 200)
    expect(user, "GET", "/ready", 200)
    expect(user, "GET", "/api/auth/me", 401)
    email = f"phase2-{uuid.uuid4().hex[:12]}@example.invalid"
    _, headers = expect(user, "POST", "/api/auth/register", 201,
                        {"name": "Phase Two User", "email": email, "password": "LocalSmokePass123!"})
    cookie = headers.get("Set-Cookie", "")
    for flag in ("HttpOnly", "Secure", "SameSite=Lax", "Path=/"):
        assert flag in cookie, f"auth cookie lacks {flag}"
    assert len(jar) == 1 and next(iter(jar)).secure
    me, _ = expect(user, "GET", "/api/auth/me", 200)
    assert me["data"]["user"]["email"] == email
    expect(user, "POST", "/api/auth/logout", 200)
    expect(user, "GET", "/api/auth/me", 401)
    login, _ = expect(user, "POST", "/api/auth/login", 200,
                      {"email": email, "password": "LocalSmokePass123!"})
    bearer = login["data"]["token"]
    expect(user, "GET", "/api/auth/me", 200)
    expect(user, "POST", "/api/events", 403, {"name": "denied"}, "https://evil.invalid")
    expect(user, "POST", "/api/events", 403, {"name": "denied"})

    expect(admin, "POST", "/api/auth/login", 200,
           {"email": admin_email, "password": admin_password})
    assert len(admin_jar) == 1
    expect(admin, "GET", "/api/auth/admin-check", 200)
    code = "P2-" + uuid.uuid4().hex[:8]
    event, _ = expect(admin, "POST", "/api/events", 201, {
        "eventCode": code, "name": "Phase 2 Concert", "venue": "Local Hall",
        "category": "music", "eventDateTime": "2027-12-13T18:00:00Z",
        "ticketPrice": 99, "availableSeats": 5,
    })
    event_id = event["data"]["event"]["id"]
    expect(admin, "PUT", f"/api/events/{event_id}", 200, {"name": "Phase 2 Concert Updated"})
    matches, _ = expect(user, "GET", "/api/events/search?name=Phase%202%20Concert%20Updated", 200)
    assert any(item["id"] == event_id for item in matches["data"]["events"])
    booking, _ = expect(user, "POST", f"/api/events/{event_id}/book", 201, {"tickets": 2})
    booking_id = booking["data"]["booking"]["id"]
    history, _ = expect(user, "GET", "/api/bookings/me", 200)
    assert any(item["id"] == booking_id for item in history["data"]["bookings"])
    expect(user, "POST", f"/api/bookings/{booking_id}/cancel", 200)
    expect(user, "POST", "/api/auth/logout", 200)
    expect(user, "GET", "/api/bookings/me", 401)
    # Current JWT design clears the cookie but does not revoke a copied bearer token.
    expect(user, "GET", "/api/auth/me", 200, authorization=f"Bearer {bearer}")
    expect(admin, "POST", "/api/auth/logout", 200)
    print("PASS: HTTPS static/health/ready, registration, login, secure cookie session, origin guard, admin event create/update, search, booking, history, cancellation, logout")
    print("OBSERVED: copied bearer token remains valid after cookie logout until JWT expiry")


if __name__ == "__main__":
    main()
