FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install --no-audit --no-fund
COPY frontend ./
RUN npm run build

FROM node:20-alpine AS backend-runtime
WORKDIR /app
COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm install --omit=dev --no-audit --no-fund
COPY backend ./
COPY --from=frontend-builder /app/frontend/dist ./public
EXPOSE 8080
CMD ["npm", "run", "start"]
