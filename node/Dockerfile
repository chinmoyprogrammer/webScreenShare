FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .

# Generate self-signed cert if not present
RUN apk add --no-cache openssl && \
    mkdir -p certs && \
    if [ ! -f certs/key.pem ]; then \
      openssl req -x509 -newkey rsa:4096 -nodes \
      -keyout certs/key.pem -out certs/cert.pem \
      -subj "/CN=localhost" -days 365; \
    fi

EXPOSE 3000
CMD ["node", "server.js"]
