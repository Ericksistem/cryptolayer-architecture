# CryptoLayer Architecture — Specification v1.0

> Formal specification authored by Erick Caceres  
> GitHub: https://github.com/Ericksistem  
> LinkedIn: https://www.linkedin.com/in/erick-c%C3%A1ceres-013235252/

---

## Problem statement

Next.js gives you a server runtime and a client runtime in the same project. Most teams either:

1. Mix server and client logic with no explicit boundary, leaking credentials to the browser
2. Use a separate backend (Node, Spring Boot) for everything, losing Next.js server advantages
3. Add a BFF layer but transmit payloads in plain text between the route handler and the client

CryptoLayer Architecture solves all three by defining explicit layers with strict rules and adding an **Encrypted Transport Layer** between the BFF and the browser.

---

## Principles

1. **Layer ownership** — every file belongs to exactly one layer. If you cannot determine the layer, the architecture has a gap.
2. **Unidirectional data flow** — data flows down; layers never reach upward.
3. **Server secrets stay server-side** — credentials, API keys, and env vars with external API auth are only accessible from `services/server/` and `app/api/`.
4. **Encrypted transport** — payloads between route handlers and client services are encrypted. Plain text API responses never reach the browser.
5. **Runtime validation** — every response from an external API is validated with a schema before use.
6. **Public module API** — modules expose only what is in their `index.ts`. Internal imports across module boundaries are forbidden.

---

## Layers

### 1. View layer — `app/` + `components/`

**MUST**:
- Contain only JSX and presentation logic
- Call hooks for all state and side effects
- Never import from `services/server/` or `lib/http.ts`

**MUST NOT**:
- Contain `fetch()` or `axios` calls directly
- Access `process.env` variables
- Contain business logic

### 2. ViewModel layer — `hooks/`

**MUST**:
- Return state, loading, error, and action functions
- Call `services/cliente/` for data fetching
- Contain no JSX

**MUST NOT**:
- Contain `encrypt()` or `decrypt()` calls (belongs to `services/cliente/`)
- Import from `services/server/`

### 3. Client service layer — `services/cliente/`

**MUST**:
- Make `fetch()` calls only to `/api/*` routes
- Call `decrypt()` on every response
- Throw typed `AppError` instances

**MUST NOT**:
- Call external APIs directly
- Have access to credentials

### 4. Route handler layer — `app/api/`

**MUST**:
- Call `encrypt()` on every response
- Use `handleRouteError()` in every catch block
- Validate input with schemas when applicable

**MUST NOT**:
- Contain business logic (delegate to `services/server/`)
- Return plain text payloads

### 5. Server service layer — `services/server/`

**MUST**:
- Be the only layer with access to external API credentials
- Validate responses with `schemas/` before returning
- Throw `AppError` with the `'server'` layer tag

**MUST NOT**:
- Be imported by any client component or client service
- Return raw API responses without mapping

### 6. Schema layer — `schemas/`

**MUST**:
- Use Zod for all validations
- Export the inferred TypeScript type alongside the schema
- Be used by `services/server/` before returning data

### 7. DTO layer — `dto/`

**MUST**:
- Reflect the exact shape returned by external APIs
- Use the naming convention of the external API (snake_case if that is what the API uses)
- Never be modified to match internal app preferences

### 8. Type layer — `types/`

**MUST**:
- Reflect how the application internally represents data
- Use camelCase regardless of what the API returns
- Include computed fields that do not exist in the API response

### 9. Module layer — `modules/`

**MUST**:
- Contain one folder per feature
- Each feature folder must have an `index.ts` as its only public export
- Internal imports between modules are forbidden

**MUST NOT**:
- Contain generic UI components (those belong in `components/`)
- Import from sibling modules directly

### 10. Error layer — `errors/`

**MUST**:
- Provide a single `AppError` class used across all layers
- Provide a single `handleRouteError()` function used in every route handler

### 11. Utility layer — `utils/`

**MUST**:
- Contain only pure functions (same input → same output, no side effects)
- Include `cryptoUtil.ts` with `encrypt()` and `decrypt()`

**MUST NOT**:
- Import from React, Next.js, or application layers
- Contain state

### 12. Constants layer — `constants/`

**MUST**:
- Contain only fixed values (no functions)
- Use `as const` for all exported objects

---

## Encrypted Transport Layer — specification

### Algorithm requirements

| Requirement | Minimum | Recommended |
|---|---|---|
| Symmetric encryption | AES-128-GCM | AES-256-GCM |
| HMAC signing | SHA-256 | SHA-512 |
| Key length | 128 bit | 256 bit |
| IV | Random per request (12 bytes for GCM) | Same |

### Payload format

```
v{n}:{iv_hex}:{authTag_hex}:{ciphertext_hex}
```

The version prefix `v{n}` enables key rotation without breaking requests in flight.

### Key rotation strategy

1. Add a new version handler in `decrypt()` (e.g. `case 'v2':`)
2. Update `encrypt()` to write the new version
3. Keep old version handlers until all clients have updated
4. Remove old version handlers after full rollout

### Security requirements

- `CRYPTO_SECRET_KEY` must only be accessible server-side (`services/server/`, `app/api/`)
- Key must never appear in any client bundle
- Key must never be committed to version control (`.gitignore` enforces this)
- A new IV must be generated per encryption call

---

## Anti-patterns

| Anti-pattern | Correct approach |
|---|---|
| Importing `services/server/` in a client component | Always proxy through `app/api/route.ts` |
| Returning plain text from a route handler | Always call `encrypt()` before `NextResponse.json()` |
| Skipping schema validation on API responses | Always call `Schema.safeParse()` in `services/server/` |
| Putting Strapi DTOs in `modules/` | Put external API contracts in `dto/strapi/` |
| Putting auth state in `context/` | Auth is business state — use `store/` |
| Importing from inside a module (e.g. `modules/feature/hooks/useX`) | Import only from `modules/feature` (the index) |
| Multiple `try/catch` patterns in route handlers | Use `handleRouteError()` in every catch |

---

## Versioning

This specification follows semantic versioning.

- **MAJOR** — breaking changes to layer rules
- **MINOR** — new layers or optional rules added
- **PATCH** — clarifications, examples, typos

Current version: **1.0.0**
