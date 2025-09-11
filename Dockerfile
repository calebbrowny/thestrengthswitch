FROM node:14 AS builder

COPY . .
RUN docker/prepare-package-json.sh
RUN yarn install
RUN yarn run build

FROM caddy:2

COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=builder /build /srv
