FROM oven/bun:1-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy manifests first so Docker caches node_modules unless dependencies change.
COPY frontend/package.json frontend/bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

# Copy frontend source and build static assets into /app/frontend/dist.
COPY frontend/ ./
RUN bun run build


FROM nginx:alpine AS runtime

ENV APP_DOMAIN=shop.test

# Remove the stock welcome-page config so Nginx serves only our rendered template.
RUN rm -f /etc/nginx/conf.d/default.conf

COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=frontend-builder /app/frontend/dist /var/www/frontend/dist

EXPOSE 80
