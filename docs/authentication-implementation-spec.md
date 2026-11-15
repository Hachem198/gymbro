# Authentication Implementation Specification

## 1. Scope

Implement a simple authentication flow for the application using
**Express.js**, **JWT access tokens**, and an **Expo mobile client**.

The scope is intentionally limited to:

-   User registration
-   User login
-   User logout
-   JWT authentication middleware for protected routes
-   Secure token storage and automatic Bearer-token attachment in the
    mobile client

**Out of scope:** refresh tokens, refresh endpoints, password-reset
flows, email verification, multi-device session management, and
role/permission management unless added separately later.

> Registration must automatically authenticate the new user: after a
> successful registration, the backend returns an access token, so the
> user does not need to call the login endpoint.

## 2. Backend --- Express.js

### 2.1. `POST /auth/register`

**Purpose:** Create a user account and immediately authenticate the
newly registered user.

Expected flow:

1.  Validate the request body (required fields, formats, and types). Use
    a validation library such as Zod or Joi.
2.  Normalize the email address (trim whitespace and convert to
    lowercase).
3.  Check whether an account with that email already exists.
4.  Hash the password using `bcrypt` before storing it. Never store or
    log a plain-text password.
5.  Insert the new user into the database.
6.  Generate a signed JWT access token for the newly created user.
7.  Return the token and safe user information.

Example request:

``` json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "a-strong-password"
}
```

Example response (`201 Created`):

``` json
{
  "message": "Account created successfully",
  "accessToken": "<jwt>",
  "user": {
    "id": "user-id",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```

Requirements:

-   Enforce an agreed minimum password length.
-   Add a database-level unique constraint/index on the normalized
    email. Application-level checks alone are not sufficient to prevent
    concurrent duplicate registrations.
-   Handle duplicate-email conflicts with `409 Conflict`.
-   Never return `password` or `password_hash` in the response.
-   Do not log passwords or the generated token.

### 2.2. `POST /auth/login`

**Purpose:** Authenticate an existing user and issue an access token.

Expected flow:

1.  Validate the request body.
2.  Normalize the email address in the same way as registration.
3.  Find the user by email.
4.  Compare the submitted password with the stored hash using
    `bcrypt.compare()`.
5.  If the credentials are valid, generate a signed JWT access token.
6.  Return the token and safe user information.

Example request:

``` json
{
  "email": "jane@example.com",
  "password": "a-strong-password"
}
```

Example response (`200 OK`):

``` json
{
  "message": "Login successful",
  "accessToken": "<jwt>",
  "user": {
    "id": "user-id",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```

Requirements:

-   Use the same generic error response for an unknown email and an
    incorrect password (for example, `401 Unauthorized` with
    `"Invalid email or password"`).
-   Apply rate limiting to the login endpoint to reduce brute-force
    attempts.
-   Never return the stored password hash.

### 2.3. JWT access-token generation

Generate an access token after **both successful registration and
successful login**.

JWT payload:

``` json
{
  "sub": "user-id"
}
```

JWT configuration:

-   Store the signing secret in an environment variable (for example,
    `JWT_SECRET`); never hardcode it or commit it to source control.
-   Use a strong, randomly generated secret.
-   Set an explicit expiration time. For this project, a reasonable
    starting point is **7 days**; the team can adjust this value.
-   Specify the accepted signing algorithm explicitly (for example,
    `HS256`).
-   Set and validate `issuer` and `audience` consistently if the
    application configures them.
-   Keep the payload minimal. Do not include passwords, password hashes,
    or other sensitive information.
-   Treat the token as a bearer credential: anyone who obtains it can
    use it until it expires.

### 2.4. Authentication middleware

Create a reusable Express middleware (for example, `authenticate`) to
protect private endpoints.

Expected flow:

1.  Read the `Authorization` request header.
2.  Require the `Bearer <token>` format.
3.  Verify the JWT signature and expiration using the configured secret
    and accepted algorithm.
4.  Read the authenticated user ID from the JWT `sub` claim.
5.  Reject the request if the token is missing, malformed, invalid, or
    expired.
6.  Attach the authenticated identity to the request as `req.user.id`.
7.  Call `next()` only after successful verification.

Example request header:

``` http
Authorization: Bearer <access-token>
```

Illustrative middleware:

``` javascript
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const token = authHeader.slice("Bearer ".length);

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      // Include issuer/audience here if configured during signing.
    });

    if (typeof payload.sub !== "string" || !payload.sub) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    req.user = { id: payload.sub };
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
```

Requirements:

-   Do not decode a token and trust its contents without verifying its
    signature.
-   Do not accept the user ID from request-body, query-string, or route
    parameters as the authenticated identity.
-   For user-owned resources, use `req.user.id` when querying or
    modifying data.
-   Return `401 Unauthorized` for missing, invalid, or expired
    authentication.
-   Return `403 Forbidden` only when the user is authenticated but is
    not allowed to perform the requested action.
-   Register the middleware before protected route handlers.

Example:

``` javascript
router.get("/profile", authenticate, getProfile);
```

In the controller, derive the user identity from the authenticated
request:

``` javascript
const user = await db.user.findUnique({
  where: { id: req.user.id }
});
```

### 2.5. `POST /auth/logout`

**Purpose:** Log the user out of the application.

With the agreed access-token-only approach, JWTs are stateless. Clearing
the token on the mobile device prevents that device from sending it
again, but **does not invalidate a copied token on the backend**. The
token remains usable until its expiration unless the backend implements
a denylist/revocation mechanism.

For this project's simple scope:

1.  The client calls `POST /auth/logout` while it still has the access
    token.
2.  The endpoint is protected by `authenticate`.
3.  The backend returns a successful response.
4.  The client clears the locally stored access token and resets its
    authenticated application state.

Example response (`200 OK`):

``` json
{
  "message": "Logged out successfully"
}
```

The logout endpoint is primarily a consistent API action; without
server-side token revocation, it does not invalidate the JWT itself. If
immediate invalidation is required, add a token denylist or another
server-side revocation mechanism. That is an additional trade-off and is
not part of the basic stateless implementation.

## 3. Mobile client --- Expo

The app has no auth yet. `USER_ID = "local-user"` goes away. Requests never send a user id. The stored user is `{ id, name, email }`. `id` comes from the JWT `sub` and is a string on the client.

### 3.1. Secure token storage

Use **`expo-secure-store`** to persist the access token.

-   Store the access token returned by registration or login.
-   Retrieve it when the application needs to make authenticated
    requests.
-   Delete it on logout.
-   Do not store authentication tokens in AsyncStorage or ordinary
    unencrypted preferences.
-   Never store the user's password.
-   Never print tokens in logs or send them to analytics.

Example:

``` javascript
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "access_token";

export const saveAccessToken = (token) =>
  SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);

export const getAccessToken = () =>
  SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

export const clearAccessToken = () =>
  SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
```

### 3.2. Axios request interceptor

Use one centralized Axios instance for API requests.

The request interceptor should:

1.  Retrieve the access token from SecureStore.
2.  If a token exists, attach it to the request header:
    `Authorization: Bearer <access-token>`.
3.  If no token exists, send the request without an Authorization
    header. Public endpoints such as registration and login must remain
    accessible.

Example:

``` javascript
api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
```

Do not add refresh-token handling or automatic token-refresh retries.

### 3.3. Handling unauthorized responses

If a protected request returns `401 Unauthorized`:

-   Clear the locally stored access token.
-   Reset the application's authenticated state.
-   Navigate the user to the login screen (or the unauthenticated entry
    point).

Do not automatically retry the request with a refresh token: this
implementation does not use refresh tokens.

### 3.4. Registration and login client flow

After a successful registration or login:

1.  Read `accessToken` from the response.
2.  Save it using SecureStore.
3.  Update the application's authentication state.
4.  Navigate to the authenticated part of the application.

Registration must follow the same token-storage flow as login because
registration already returns an access token.

### 3.5. Logout client flow

1.  Call `POST /auth/logout` with the current Bearer token.
2.  Clear the access token from SecureStore regardless of whether the
    network request succeeds.
3.  Reset user/authentication state.
4.  Navigate to the login screen.

The local token must be cleared even if the device is offline or the
logout request fails.

## 4. Suggested endpoint summary

  ------------------------------------------------------------------------
  Method            Endpoint           Authentication    Purpose
  ----------------- ------------------ ----------------- -----------------
  `POST`            `/auth/register`   Public            Create account
                                                         and return access
                                                         token

  `POST`            `/auth/login`      Public            Authenticate and
                                                         return access
                                                         token

  `POST`            `/auth/logout`     Bearer token      Log out and clear
                                                         client
                                                         authentication
                                                         state
  ------------------------------------------------------------------------

## 5. Environment configuration

Example backend environment variables:

``` env
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d
```

Keep real secrets out of Git. Provide a safe `.env.example` with
placeholder values, and configure production/deployment secrets
separately.

## 6. Acceptance checklist

-   [ ] Registration validates input and normalizes email.
-   [ ] Passwords are hashed with bcrypt before being stored.
-   [ ] Duplicate email addresses are prevented by a database unique
    constraint.
-   [ ] Successful registration returns a JWT access token and safe user
    information.
-   [ ] Successful login verifies the password hash and returns a JWT
    access token.
-   [ ] Login errors do not reveal whether an email is registered.
-   [ ] JWT signing uses a secret from environment configuration and an
    explicit algorithm.
-   [ ] JWTs have an expiration time.
-   [ ] Authentication middleware verifies the token and sets
    `req.user.id` from `sub`.
-   [ ] Protected user-specific operations use `req.user.id`, never a
    client-supplied user ID.
-   [ ] Missing, malformed, invalid, and expired tokens receive
    `401 Unauthorized`.
-   [ ] Expo stores the access token using SecureStore.
-   [ ] Axios attaches the Bearer token to authenticated requests.
-   [ ] A `401` response clears local authentication state and returns
    the user to the login flow.
-   [ ] Logout clears the local token even if the network request fails.
-   [ ] The team understands that stateless logout does not revoke a
    copied JWT before its expiration.

## 7. Explicitly out of scope

Do not implement the following as part of this task:

-   Refresh tokens or `/auth/refresh`
-   Refresh-token rotation
-   Password-reset or forgot-password flows
-   Email verification
-   Multi-device session management
-   Server-side token revocation/denylisting

These can be introduced later if the project's requirements change.
