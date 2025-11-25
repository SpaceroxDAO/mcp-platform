# Deployment Guide

This guide covers deploying MCP Platform to production environments.

## Prerequisites

- Node.js 18+ installed
- Git access to the repository
- Account on your chosen hosting platform

## Architecture Overview

MCP Platform consists of two deployable components:

| Component | Technology | Recommended Host | Port |
|-----------|------------|------------------|------|
| MCP Server | Node.js | Railway, Render, Fly.io | 8787 |
| Admin Dashboard | Next.js | Vercel, Netlify | 3000 |

## Deploying the MCP Server

### Option 1: Railway

1. **Create a new project on Railway**
   - Connect your GitHub repository
   - Select the `apps/server` directory as root

2. **Configure environment variables**
   ```
   PORT=8787
   NODE_ENV=production
   ```

3. **Set the build command**
   ```bash
   npm install && npm run build
   ```

4. **Set the start command**
   ```bash
   node dist/index.js
   ```

5. **Deploy and note the public URL**

### Option 2: Render

1. **Create a new Web Service on Render**
   - Connect your GitHub repository
   - Set root directory: `apps/server`

2. **Configure settings**
   - Environment: Node
   - Build Command: `npm install && npm run build`
   - Start Command: `node dist/index.js`

3. **Add environment variables**
   ```
   PORT=8787
   NODE_ENV=production
   ```

4. **Deploy**

### Option 3: Fly.io

1. **Create Dockerfile in `apps/server/`**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY dist ./dist
   COPY public ./public
   EXPOSE 8787
   CMD ["node", "dist/index.js"]
   ```

2. **Create fly.toml**
   ```toml
   app = "mcp-platform-server"
   primary_region = "iad"

   [http_service]
     internal_port = 8787
     force_https = true
     auto_stop_machines = true
     auto_start_machines = true
   ```

3. **Deploy**
   ```bash
   cd apps/server
   npm run build
   fly deploy
   ```

## Deploying the Admin Dashboard

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy from project root**
   ```bash
   vercel --cwd apps/web
   ```

3. **Configure environment variables in Vercel dashboard**
   ```
   NEXT_PUBLIC_MCP_SERVER_URL=https://your-server.railway.app
   ```

4. **Set up production domain**

### Option 2: Netlify

1. **Create netlify.toml in `apps/web/`**
   ```toml
   [build]
     command = "npm run build"
     publish = ".next"

   [[plugins]]
     package = "@netlify/plugin-nextjs"
   ```

2. **Connect repository and deploy**

3. **Set environment variables**
   ```
   NEXT_PUBLIC_MCP_SERVER_URL=https://your-server.railway.app
   ```

### Option 3: Self-Hosted

1. **Build the application**
   ```bash
   cd apps/web
   npm run build
   ```

2. **Start with PM2**
   ```bash
   npm install -g pm2
   pm2 start npm --name "mcp-dashboard" -- start
   ```

3. **Configure reverse proxy (nginx)**
   ```nginx
   server {
       listen 80;
       server_name dashboard.yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Connecting to ChatGPT

### Local Development with ngrok

1. **Install ngrok**
   ```bash
   # macOS
   brew install ngrok

   # Or download from https://ngrok.com/download
   ```

2. **Start your MCP server locally**
   ```bash
   npm run dev --workspace=@mcp-platform/server
   ```

3. **Create a tunnel**
   ```bash
   ngrok http 8787
   ```

4. **Copy the public URL** (e.g., `https://abc123.ngrok.io`)

### Production Connection

1. **Get your deployed MCP server URL**
   - Railway: `https://your-app.up.railway.app`
   - Render: `https://your-app.onrender.com`
   - Fly.io: `https://your-app.fly.dev`

2. **Configure ChatGPT**
   - Open ChatGPT settings
   - Add MCP connector
   - Enter your server URL
   - Test the connection

## Environment Variables Reference

### MCP Server

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 8787 | Server port |
| `NODE_ENV` | No | development | Environment |
| `HOST` | No | 0.0.0.0 | Bind address |
| `CONFIG_PATH` | No | ./config | Config directory |
| `LOG_LEVEL` | No | info | Logging level |
| `CORS_ORIGIN` | No | * | Allowed origins |

### Admin Dashboard

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_MCP_SERVER_URL` | Yes | - | MCP server URL |
| `NEXT_PUBLIC_APP_URL` | No | - | Dashboard URL |
| `NEXT_PUBLIC_ENABLE_DEMO_MODE` | No | true | Enable demo mode |

## Health Checks

### MCP Server

```bash
curl https://your-server.com/health
# Expected: {"status":"ok","timestamp":"..."}
```

### Admin Dashboard

```bash
curl https://your-dashboard.com
# Expected: 200 OK
```

## Monitoring and Logging

### Railway
- Built-in logging dashboard
- View at: Railway dashboard > Your project > Logs

### Render
- Built-in logging
- View at: Render dashboard > Your service > Logs

### Vercel
- Function logs available in dashboard
- Runtime logs via Vercel CLI: `vercel logs`

## Troubleshooting

### Server not responding

1. Check deployment logs for errors
2. Verify PORT environment variable
3. Test health endpoint
4. Check CORS configuration

### Dashboard can't connect to server

1. Verify `NEXT_PUBLIC_MCP_SERVER_URL` is set correctly
2. Ensure server is running and accessible
3. Check for CORS errors in browser console
4. Verify SSL certificates if using HTTPS

### ChatGPT connection issues

1. Verify server is publicly accessible
2. Check MCP endpoint responds: `curl https://your-server.com/mcp`
3. Review server logs for connection attempts
4. Ensure no firewall blocking

## Security Considerations

### Production Checklist

- [ ] Enable HTTPS on all endpoints
- [ ] Set proper CORS origins (not `*`)
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting
- [ ] Set up monitoring and alerts
- [ ] Regular security updates

### Future Security Features

- API key authentication
- JWT-based sessions
- Role-based access control
- Audit logging
- IP allowlisting
