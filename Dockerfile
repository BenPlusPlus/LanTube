FROM node:26-bookworm-slim

# ffmpeg makes the lighter Renditions that slow Wi-Fi plays (app/data/renditions.ts).
RUN apt-get update \
  && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends tzdata ffmpeg \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Node 25+ no longer bundles Corepack, so pnpm comes from npm at the version package.json pins.
RUN npm install -g "$(node -p 'require("./package.json").packageManager')" \
  && pnpm install --frozen-lockfile --prod

COPY remix.json tsconfig.json server.ts ./
COPY app ./app
COPY db ./db
COPY public ./public

ENV NODE_ENV=production
EXPOSE 44100

USER node
CMD ["node", "--import", "remix/node-tsx", "--import", "./app/apply-host-tz.ts", "server.ts"]
