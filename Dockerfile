FROM node:22-bookworm
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
COPY prisma/schema.prisma prisma/schema.prisma
RUN npm ci && npx prisma generate
COPY . .
RUN npm run build && mkdir -p /app/session && chown node:node /app/session
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
USER node
EXPOSE 3000
CMD ["sh", "server/start-container.sh"]
