# Use lightweight Node image
FROM node:18-alpine

# Set working directory
WORKDIR /app    

# Copy package files first (better layer caching)
COPY package*.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy all project files
COPY . .

# Set environment
ENV NODE_ENV=production

# Default command → run sequential runner
CMD ["node", "runner.js"]