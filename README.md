# Famir Demo

Demo project for [Famir](https://github.com/bitnoize/famir), a platform for creating a multi-tenant reverse proxy servers with dynamic configuration.

The project includes example TypeScript configuration, YAML presets, tenant hooks, and startup
definitions for the main Famir applications.

## Installation

Install dependencies:

```sh
npm install
```

Create an environment file and configure it for your environment:

```sh
cp .env.example .env
```

Build the project:

```sh
npm run build
```

## Running

Start applications individually:

```sh
npm run start:reverse-std
npm run start:console-cli
npm run start:console-net
npm run start:actions-std
```

To manage all applications with PM2:

```sh
cp pm2.config.cjs.example pm2.config.cjs
pm2 start pm2.config.cjs
```

To run with Docker Compose:

```sh
docker build -t famir-demo:latest .
docker compose up -d
```
