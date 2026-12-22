# Stage 1: Build frontend assets (Vite Plus + React + Tailwind v4)
FROM node:22-slim AS assets
WORKDIR /app

COPY package.json package-lock.json .npmrc vite.config.ts tsconfig.json ./
RUN npm ci --no-audit --no-fund

COPY resources ./resources
COPY public ./public
RUN npm run build

# Stage 2: Build Rust release binary (migrations compiled in)
FROM rust:1-bookworm AS builder
WORKDIR /app

COPY Cargo.toml Cargo.lock build.rs rustfmt.toml ./
COPY .cargo ./.cargo
COPY src ./src
COPY database ./database
RUN cargo build --release --bin evaliene

# Stage 3: Minimal runtime image (~45 MB)
FROM debian:bookworm-slim AS runtime
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/target/release/evaliene /app/evaliene
COPY --from=assets /app/public /app/public
COPY resources/views /app/resources/views

RUN mkdir -p /app/storage/app /app/storage/logs

ENV APP_ENV=production \
    APP_DEBUG=false \
    SERVER_HOST=0.0.0.0 \
    SERVER_PORT=10000 \
    INERTIA_SSR=false

EXPOSE 10000

CMD ["sh", "-c", "export SERVER_PORT=${PORT:-10000} && /app/evaliene migrate --force && exec /app/evaliene"]
