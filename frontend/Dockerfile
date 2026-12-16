
FROM node:22-bookworm-slim

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy frontend source code
COPY . .

# Vite development server port
EXPOSE 5173

# Start Vite and expose it to the host
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
