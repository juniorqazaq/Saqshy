FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# We map node_modules in docker-compose, but we also install them here.
# For local dev `command: npm run dev` will be used which runs with nodemon/ts-node.

EXPOSE 5000

CMD ["npm", "run", "dev"]
