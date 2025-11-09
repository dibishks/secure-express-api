# Secure Express API (Sample)

A minimal Express API that takes security seriously. You can fork this and ship faster without ignoring the boring but critical defenses.

## Highlights
- Helmet with a tight CSP
- HTTPS enforcement (when behind a proxy)
- CORS allow-list
- Rate limiting + speed limiting
- HPP protection and body size limits
- Centralized error handling with request IDs
- API key for basic service-to-service auth
- JWT auth with refresh flow (demo), role based guard
- Health and readiness endpoints
- robots.txt and security.txt
- dotenv-safe config with typed parsing
- Pino + Morgan logs

## Quick start

```bash
# Node 22 recommended
cp .env.example .env
npm install
npm run dev
# Open http://localhost:3000/health
```

## Example usage

- Register:
  ```bash
  curl -X POST http://localhost:3000/v1/auth/register \
    -H 'x-api-key: alpha123' \
    -H 'Content-Type: application/json' \
    -d '{"email":"demo@example.com","password":"Str0ngPass!"}'
  ```

- Login and call /me:
  ```bash
  ACCESS=$(curl -s -X POST http://localhost:3000/v1/auth/login \
    -H 'x-api-key: alpha123' \
    -H 'Content-Type: application/json' \
    -d '{"email":"demo@example.com","password":"Str0ngPass!"}' | jq -r .accessToken)

  curl -H "Authorization: Bearer $ACCESS" -H 'x-api-key: alpha123' http://localhost:3000/v1/users/me
  ```

## Production notes
- Put this behind a reverse proxy that terminates TLS and sets `X-Forwarded-Proto`.
- Set `TRUST_PROXY=true` and `FORCE_HTTPS=true` in production.
- Store JWT refresh tokens in an allow-list with rotation and revocation logic.
- Replace the in-memory users map with a real database and prepared statements.
- Consider an API Gateway or WAF for DDoS protection and IP allow/deny lists.
- Monitor with your preferred stack and enable audit logs for sensitive actions.

## License
MIT
