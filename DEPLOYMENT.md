# SkillForge AI – MongoDB & Deployment Guide

## MongoDB Setup

### Local MongoDB
1. Install MongoDB Community Server and start `mongod` on port `27017`.
2. Set `MONGODB_URI=mongodb://127.0.0.1:27017/skillforge_ai` and `USE_IN_MEMORY_DB=false` in `server/.env`.
3. Optionally run `npm run seed` inside `server/` to reset and re-seed sample data.

### MongoDB Atlas (Production)
1. Create a free M0/M10 cluster in MongoDB Atlas.
2. Whitelist your backend server IP and create a database user.
3. Set `MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/skillforge_ai` in `server/.env`.

## Production Deployment

1. **Build Frontend**:
   ```bash
   cd client
   npm run build
   ```
   Serve `client/dist` via Nginx, Vercel, Netlify, or Express static hosting.

2. **Run Backend**:
   Deploy `server/` to Render, Railway, AWS EC2, or a Docker container with `NODE_ENV=production`, a strong `JWT_SECRET`, and `CLIENT_URL` set to your frontend domain.

3. **ESP32-CAM Networking in Production**:
   - If the web app is hosted on HTTPS, browsers block direct `http://<ESP32_IP>` requests (mixed content).
   - Keep **Use Backend Stream Proxy** enabled in the Live Training Lab so the backend proxies MJPEG/snapshots over HTTP on your local/VPN network and serves them cleanly to the browser.
