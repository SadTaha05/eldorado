# El Dorado in one image: the server delivers the API, the live connection and the website.

# Step 1: build the website
FROM node:22-slim AS website
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend ./
RUN npm run build

# Step 2: the server, without the tools that only developers need
FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/src ./src
COPY backend/scripts ./scripts
COPY backend/uploads/demo ./uploads/demo
COPY database /app/database
COPY --from=website /app/frontend/dist /app/frontend/dist

# The program does not need the rights of an administrator, only the picture folder
RUN chown -R node:node /app/backend/uploads
USER node

EXPOSE 3000
# At the first start the database gets its tables and the demo data. Later starts change nothing.
CMD ["sh", "-c", "node scripts/db-setup.js --if-empty && exec node src/server.js"]
