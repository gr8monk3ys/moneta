---
name: verify
description: Boots the Moneta backend (Express API plus the marketing site) in in-memory mode and checks /health, /ready and the landing page over HTTP.
---

# Verify the Moneta backend

No database or `.env` is needed: without `DATABASE_URL` and outside production the
server logs `Using in-memory repository mode for local development`.

1. Install (Node 24.x): `npm ci`

2. Start it on a free port, in the background, and wait for it:

   ```bash
   PORT=3180 npm run dev > /tmp/moneta-dev.log 2>&1 &
   for i in $(seq 60); do curl -fsS -o /dev/null localhost:3180/health && break; sleep 1; done
   ```

   The log must end with `Moneta API listening on port 3180`.

3. Check the running server:

   ```bash
   curl -sS -w ' %{http_code}\n' localhost:3180/health   # {"status":"ok"} 200
   curl -sS -w ' %{http_code}\n' localhost:3180/ready    # {"status":"ready"} 200
   curl -sS localhost:3180/ | grep -o '<title>[^<]*</title>'
   # <title>Moneta | Build money confidence in 5-minute lessons</title>
   ```

4. Stop it: `pkill -f '[t]sx src/server.ts'`

For a change to an API route, also run the flow it touches against this server, or
`npm run test:e2e` (boots the built server itself). The mobile app (`mobile/`, Expo)
needs a simulator or device and is not covered here; its gate is `npm run verify:mobile`.
