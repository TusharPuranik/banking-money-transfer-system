# Deployment Guide

This guide walks you through deploying the Banking Money Transfer System with the backend on Render and the frontend on Vercel.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Prepare for Deployment](#prepare-for-deployment)
- [Step 1: Setup GitHub Repository](#step-1-setup-github-repository)
- [Step 2: Deploy Backend to Render](#step-2-deploy-backend-to-render)
- [Step 3: Deploy Frontend to Vercel](#step-3-deploy-frontend-to-vercel)
- [Step 4: Update Environment Variables](#step-4-update-environment-variables)
- [Step 5: Testing the Deployment](#step-5-testing-the-deployment)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before starting the deployment process, ensure you have:

- GitHub account
- Render account (free tier available at https://render.com)
- Vercel account (free tier available at https://vercel.com)
- MongoDB Atlas cluster with connection string
- Project completed and tested locally

## Prepare for Deployment

### 1. Create .gitignore File

Create a `.gitignore` file in the root directory:

```
# Dependencies
node_modules/
.pnp
.pnp.js

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Build outputs
dist/
build/
.vite/

# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
lerna-debug.log*

# Editor directories and files
.vscode/
.idea/
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Testing
coverage/
.nyc_output/

# Misc
.cache/
.temp/
```

### 2. Update Backend package.json

Ensure your `backend/package.json` has the correct scripts and engine specification:

```json
{
  "name": "banking-backend",
  "version": "1.0.0",
  "type": "module",
  "engines": {
    "node": ">=16.0.0"
  },
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "bcrypt": "^5.1.0",
    "jsonwebtoken": "^9.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.0",
    "express-rate-limit": "^6.7.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  }
}
```

### 3. Update Frontend for Production

Update `frontend/vite.config.js` to handle production builds:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})
```

### 4. Update API Client for Production

Update `frontend/src/api/client.js` to use environment variable:

```javascript
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const client = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Request interceptor to add JWT token
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default client;
```

## Step 1: Setup GitHub Repository

### 1.1 Initialize Git Repository

Open terminal in your project root directory:

```bash
cd "C:\Zetwark Internshhip Assignment\banking-money-transfer-system"
git init
git add .
git commit -m "Initial commit: Banking Money Transfer System"
```

### 1.2 Create GitHub Repository

1. Go to https://github.com
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Enter repository name: `banking-money-transfer-system`
5. Choose "Public" or "Private"
6. Do NOT initialize with README (you already have one)
7. Click "Create repository"

### 1.3 Push to GitHub

Copy the commands from GitHub and run them:

```bash
git remote add origin https://github.com/YOUR_USERNAME/banking-money-transfer-system.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy Backend to Render

### 2.1 Create Render Account

1. Go to https://render.com
2. Sign up using your GitHub account
3. Authorize Render to access your repositories

### 2.2 Create New Web Service

1. From Render Dashboard, click "New +"
2. Select "Web Service"
3. Connect your GitHub repository
4. Select the `banking-money-transfer-system` repository
5. Configure the service:

**Basic Settings:**
- Name: `banking-backend` (or your preferred name)
- Region: Choose closest to your users
- Branch: `main`
- Root Directory: `backend`
- Runtime: `Node`
- Build Command: `npm install`
- Start Command: `npm start`

**Instance Type:**
- Free (for testing) or Starter (for production)

### 2.3 Add Environment Variables

In the "Environment Variables" section, add the following:

```
NODE_ENV=production
PORT=4000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend-app.vercel.app
```

**Important Notes:**
- Replace `MONGODB_URI` with your actual MongoDB Atlas connection string
- Generate a strong, random `JWT_SECRET` (at least 32 characters)
- You'll update `FRONTEND_URL` after deploying to Vercel

### 2.4 Deploy

1. Click "Create Web Service"
2. Render will automatically build and deploy your backend
3. Wait for the deployment to complete (usually 2-5 minutes)
4. Once deployed, copy your backend URL (e.g., `https://banking-backend.onrender.com`)

### 2.5 Verify Backend Deployment

Test your backend API:

```bash
curl https://your-backend-url.onrender.com/api/health
```

Or visit in browser: `https://your-backend-url.onrender.com`

## Step 3: Deploy Frontend to Vercel

### 3.1 Create Vercel Account

1. Go to https://vercel.com
2. Sign up using your GitHub account
3. Authorize Vercel to access your repositories

### 3.2 Import Project

1. From Vercel Dashboard, click "Add New..."
2. Select "Project"
3. Import your `banking-money-transfer-system` repository
4. Configure the project:

**Project Settings:**
- Framework Preset: `Vite`
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

### 3.3 Add Environment Variables

In the "Environment Variables" section, add:

```
VITE_API_URL=https://your-backend-url.onrender.com/api
```

Replace `your-backend-url.onrender.com` with your actual Render backend URL.

### 3.4 Deploy

1. Click "Deploy"
2. Vercel will build and deploy your frontend
3. Wait for deployment to complete (usually 1-2 minutes)
4. Once deployed, you'll receive your frontend URL (e.g., `https://banking-app.vercel.app`)

## Step 4: Update Environment Variables

### 4.1 Update Backend CORS Configuration

1. Go back to your Render dashboard
2. Select your backend service
3. Go to "Environment" tab
4. Update `FRONTEND_URL` with your actual Vercel URL:
   ```
   FRONTEND_URL=https://your-actual-frontend.vercel.app
   ```
5. Click "Save Changes"
6. Render will automatically redeploy with the new configuration

### 4.2 Update MongoDB Atlas Network Access

1. Go to MongoDB Atlas dashboard
2. Navigate to "Network Access"
3. Click "Add IP Address"
4. Select "Allow Access from Anywhere" (0.0.0.0/0)
5. Click "Confirm"

**Note:** For production, it's better to whitelist specific IP addresses. You can find Render's IP addresses in their documentation.

## Step 5: Testing the Deployment

### 5.1 Test Frontend

1. Visit your Vercel URL: `https://your-frontend.vercel.app`
2. Check if the page loads correctly
3. Try to sign up with a new account
4. Verify you can log in

### 5.2 Test Backend API

Test key endpoints:

```bash
# Health check
curl https://your-backend.onrender.com/api/health

# Test signup (should create user)
curl -X POST https://your-backend.onrender.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "9876543210",
    "address": {
      "street": "123 Test St",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001"
    },
    "accountNumber": "123456789012",
    "ifscCode": "TEST0000123",
    "bankName": "Test Bank",
    "branch": "Test Branch",
    "transactionPin": "1234",
    "initialBalance": 10000
  }'
```

### 5.3 Test Complete User Flow

1. Register a new user through the frontend
2. Log in with the credentials
3. View dashboard
4. Add a payee
5. Transfer money to the payee
6. Check transaction history
7. Update profile
8. Log out and log back in

## Troubleshooting

### Backend Issues

**Issue: Backend deployment fails**
- Check build logs in Render dashboard
- Verify all dependencies are in `package.json`
- Ensure `package.json` has correct `start` script
- Check Node.js version compatibility

**Issue: Database connection fails**
- Verify MongoDB URI is correct
- Check MongoDB Atlas network access allows connections
- Ensure database user has proper permissions
- Check if connection string includes database name

**Issue: 500 Internal Server Error**
- Check Render logs for error details
- Verify all environment variables are set correctly
- Check if JWT_SECRET is set
- Ensure CORS is configured for Vercel URL

### Frontend Issues

**Issue: Frontend deployment fails**
- Check build logs in Vercel dashboard
- Verify `vite.config.js` is correct
- Ensure all dependencies are in `package.json`
- Check for TypeScript errors if using TypeScript

**Issue: API calls fail with CORS error**
- Verify `FRONTEND_URL` in backend environment variables
- Check CORS configuration in `backend/src/app.js`
- Ensure `VITE_API_URL` includes `/api` path
- Check browser console for specific CORS errors

**Issue: 404 on page refresh**
- Vercel should handle this automatically for React Router
- If issues persist, create `vercel.json` in frontend root:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**Issue: Environment variables not working**
- Ensure variables start with `VITE_` prefix
- Rebuild and redeploy after adding variables
- Check variables are set in Vercel dashboard
- Use `import.meta.env.VITE_API_URL` not `process.env`

### Performance Issues

**Issue: Backend slow on first request (Render Free Tier)**
- Free tier services spin down after 15 minutes of inactivity
- First request after inactivity takes 30-60 seconds to wake up
- Consider upgrading to paid tier for always-on instances
- Or implement a keep-alive ping service

**Issue: Frontend slow to load**
- Check build size in Vercel dashboard
- Enable compression in Vite config
- Optimize images and assets
- Consider code splitting for large dependencies

### Database Issues

**Issue: Transactions failing**
- Verify MongoDB replica set is enabled (required for transactions)
- Check database cluster is M0 or higher (transactions not available on free shared tier)
- Ensure connection string includes `?retryWrites=true&w=majority`

**Issue: Data not persisting**
- Check database connection is stable
- Verify write operations are completing
- Check MongoDB Atlas metrics for errors
- Ensure sufficient storage space

## Post-Deployment Checklist

- [ ] Backend deployed successfully on Render
- [ ] Frontend deployed successfully on Vercel
- [ ] Environment variables set correctly on both platforms
- [ ] MongoDB Atlas network access configured
- [ ] CORS configured with correct frontend URL
- [ ] User registration works
- [ ] User login works
- [ ] Dashboard displays correctly
- [ ] Payee management works
- [ ] Money transfer works
- [ ] Transaction history displays
- [ ] Profile update works
- [ ] Password change works
- [ ] Mobile responsive design works
- [ ] Custom domain configured (optional)
- [ ] SSL/HTTPS working
- [ ] Error handling working correctly

## Custom Domain Setup (Optional)

### For Frontend (Vercel)

1. Go to your project in Vercel dashboard
2. Click "Settings" → "Domains"
3. Add your custom domain
4. Update your domain's DNS settings as instructed by Vercel
5. Wait for DNS propagation (can take up to 48 hours)

### For Backend (Render)

1. Go to your service in Render dashboard
2. Click "Settings"
3. Scroll to "Custom Domain"
4. Add your custom domain
5. Update DNS records as instructed by Render
6. Update `FRONTEND_URL` environment variable if needed

## Monitoring and Maintenance

### Monitor Backend

1. Check Render logs regularly for errors
2. Set up email alerts in Render dashboard
3. Monitor MongoDB Atlas metrics
4. Check API response times

### Monitor Frontend

1. Check Vercel analytics for traffic and performance
2. Monitor Core Web Vitals
3. Check for JavaScript errors in browser console
4. Test on different devices and browsers

### Regular Maintenance

1. Update dependencies regularly:
   ```bash
   npm update
   npm audit fix
   ```
2. Monitor security vulnerabilities
3. Backup MongoDB database regularly
4. Review and optimize slow queries
5. Check and clean up old data if needed

## Additional Resources

- Render Documentation: https://render.com/docs
- Vercel Documentation: https://vercel.com/docs
- MongoDB Atlas Documentation: https://docs.atlas.mongodb.com
- Vite Documentation: https://vitejs.dev
- React Documentation: https://react.dev

## Support

If you encounter issues not covered in this guide:

1. Check the error logs in Render/Vercel dashboard
2. Review MongoDB Atlas logs
3. Check browser console for frontend errors
4. Verify all environment variables are correct
5. Test the same operation locally to isolate the issue
6. Search for similar issues on Stack Overflow or GitHub

---

**Congratulations!** Your Banking Money Transfer System is now deployed and accessible to users worldwide.
