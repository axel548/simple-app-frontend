# ── Stage 1: build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package*.json ./
RUN npm ci

# Copy source and compile
COPY tsconfig.json vite.config.ts ./
COPY src ./src
COPY public ./public
COPY index.html ./index.html
RUN npm run build

# ── Stage 2: nginx ─────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS nginx

# Replace default Nginx config with our custom reverse-proxy config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the compiled React app from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
