FROM node:18-alpine AS builder
WORKDIR /app
# Copy root files for monorepo configuration
COPY package.json ./
COPY tsconfig.base.json ./
COPY shared/ ./shared/
COPY frontend/package.json ./frontend/
COPY .env ./.env
RUN npm install
COPY frontend/ ./frontend/
RUN cd frontend && npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/frontend/.next/standalone ./
COPY --from=builder /app/frontend/.next/static ./frontend/.next/static
COPY --from=builder /app/frontend/public ./frontend/public
EXPOSE 3000
ENV PORT=3000
CMD ["node", "frontend/server.js"]
