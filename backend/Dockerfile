
FROM node:22-bookworm-slim

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy backend source code
COPY . .

# Backend port
EXPOSE 3000

# Start Express with TypeScript watch mode
CMD ["npm", "run", "dev"]
