FROM node:22-alpine AS base
WORKDIR /app

# Install dependencies & generate Prisma Client
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci && npx prisma generate

# Build TypeScript
COPY tsconfig.json ./
COPY src ./src/
RUN npm run build

# Ensure uploads directory exists
RUN mkdir -p /app/uploads

EXPOSE 4000
CMD ["sh", "-c", "npx prisma db push && node dist/index.js"]
