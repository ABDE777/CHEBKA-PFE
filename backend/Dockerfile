# Build stage
FROM node:24.14.1-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies including devDependencies for prisma generate
RUN npm install

# Generate Prisma Client
RUN npx prisma generate

# Final stage
FROM node:24.14.1-alpine

WORKDIR /app

# Copy built nodes modules and prisma client
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma

# Copy source code
COPY src ./src

# Create uploads directory
RUN mkdir -p uploads/documents

# Environment variables
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# Start application
CMD ["node", "src/server.js"]
