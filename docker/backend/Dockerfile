FROM node:18-alpine AS builder
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json ./
COPY tsconfig.base.json ./
COPY backend/package.json ./backend/
COPY shared/ ./shared/
COPY prisma/ ./prisma/
RUN npm install
COPY backend/ ./backend/
COPY .env.example ./.env
RUN cd backend && npx tsc
RUN npx prisma generate

FROM node:18-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/node_modules ./node_modules
COPY prisma/ ./prisma/
RUN mkdir -p uploads
EXPOSE 5000
CMD ["node", "backend/dist/index.js"]
