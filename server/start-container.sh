#!/bin/sh
set -eu
if [ -z "${JWT_SECRET:-}" ]; then
    umask 077
    key=/app/session/jwt.key
    if [ ! -s "$key" ]; then
        openssl rand -hex 32 > "$key"
    fi
    export JWT_SECRET="$(cat "$key")"
fi
npm run db:migrate
exec node server/index.mjs
