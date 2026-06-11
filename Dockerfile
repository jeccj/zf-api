FROM node:24-alpine AS builder

WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN corepack pnpm install --frozen-lockfile

COPY tsconfig.json eslint.config.js prettier.config.js ./
COPY src ./src
RUN corepack pnpm build

FROM node:24-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable

COPY --from=builder /app/package.json /app/pnpm-lock.yaml ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY .env.example ./

RUN mkdir -p /app/data
EXPOSE 3000

CMD ["node", "dist/server.js"]
