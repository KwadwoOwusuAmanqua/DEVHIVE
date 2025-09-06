# Railway Deployment - Step by Step Guide

## 🚀 Step 1: Create Railway Account

1. **Go to [Railway.app](https://railway.app)**
2. **Click "Sign Up"** (top right corner)
3. **Choose "Continue with GitHub"** (recommended)
4. **Authorize Railway** to access your GitHub account

## 🚀 Step 2: Create New Project

1. **Click "New Project"** (blue button)
2. **Select "Deploy from GitHub repo"**
3. **Search for your repository**: `BryanBanini/DevHIVE-Online`
4. **Click on your repository** to select it

## 🚀 Step 3: Configure Deployment

### Important: Set the Source Directory

1. **In the deployment settings**, look for "Source Directory"
2. **Enter**: `backend`
3. **This tells Railway to deploy from the backend folder**

### Alternative: If you don't see source directory option

1. **Deploy the entire repository first**
2. **Then we'll configure it to run from backend folder**

## 🚀 Step 4: Add PostgreSQL Database

1. **In your Railway project dashboard**
2. **Click "New"** (top right)
3. **Select "Database"**
4. **Choose "PostgreSQL"**
5. **Wait for database to be created**

## 🚀 Step 5: Set Environment Variables

1. **Go to your project dashboard**
2. **Click on your deployed service**
3. **Go to "Variables" tab**
4. **Add these variables**:

```
DATABASE_URL=postgresql://username:password@host:port/database
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=86400000
```

**Note**: Railway will automatically provide `DATABASE_URL` when you add PostgreSQL.

## 🚀 Step 6: Configure Production Profile

1. **In your Railway project**
2. **Go to "Settings" tab**
3. **Find "Environment Variables"**
4. **Add**: `SPRING_PROFILES_ACTIVE=prod`

## 🚀 Step 7: Deploy and Test

1. **Railway will automatically deploy** when you push to GitHub
2. **Check the "Deployments" tab** for build status
3. **Click on the latest deployment** to see logs
4. **Test your API** using the provided URL

## 🔧 Troubleshooting Common Issues

### Issue 1: "Build Failed"

**Solution**: Check if Java 17 is specified in `system.properties`

### Issue 2: "Database Connection Failed"

**Solution**:

1. Verify environment variables are set correctly
2. Check if PostgreSQL service is running
3. Ensure `DATABASE_URL` is provided by Railway

### Issue 3: "Port Already in Use"

**Solution**: Railway automatically sets the `PORT` environment variable

### Issue 4: "Source Directory Not Found"

**Solution**:

1. Make sure you're pointing to the `backend` folder
2. Verify the folder structure in your repository

### Issue 5: "CORS Errors"

**Solution**: CORS is already configured in `application-prod.properties`

## 📋 Alternative: Manual Deployment

If the web interface is difficult, try the CLI:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Deploy
railway up
```

## 🔍 Debugging Steps

1. **Check Build Logs**: Look for Java/Maven errors
2. **Check Runtime Logs**: Look for Spring Boot startup errors
3. **Test Database Connection**: Verify PostgreSQL is accessible
4. **Check Environment Variables**: Ensure all required vars are set

## 📞 Need Help?

If you're still having issues:

1. **Share the specific error message** you're seeing
2. **Check the deployment logs** in Railway dashboard
3. **Verify your repository structure** matches the expected layout

## 🎯 Quick Test

Once deployed, test your API:

```bash
# Test health endpoint
curl https://your-railway-app.railway.app/api/health

# Test registration endpoint
curl -X POST https://your-railway-app.railway.app/api/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"test","password":"password"}'
```

## 📱 Update Frontend

After successful deployment, update your frontend:

```javascript
// In frontend/config/environment.js
production: {
  API_BASE_URL: 'https://your-railway-app.railway.app/api',
  BACKEND_URL: 'https://your-railway-app.railway.app',
}
```
