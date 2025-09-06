# Railway Deployment Guide

## Step 1: Prepare Your Repository

1. **Push your code to GitHub** (if not already done)
2. **Ensure your backend folder is at the root** of your repository

## Step 2: Deploy to Railway

### Option A: Deploy via Railway Dashboard

1. **Go to [Railway.app](https://railway.app)**
2. **Sign up/Login** with your GitHub account
3. **Click "New Project"**
4. **Select "Deploy from GitHub repo"**
5. **Choose your repository**
6. **Select the backend folder** as the source directory

### Option B: Deploy via Railway CLI

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Initialize project
railway init

# Deploy
railway up
```

## Step 3: Set Up PostgreSQL Database

1. **In your Railway project dashboard**
2. **Click "New" → "Database" → "PostgreSQL"**
3. **Wait for database to be created**
4. **Copy the database connection details**

## Step 4: Configure Environment Variables

In your Railway project dashboard, go to **Variables** tab and add:

```
DATABASE_URL=postgresql://username:password@host:port/database
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRATION=86400000
```

**Note**: Railway will automatically provide `DATABASE_URL` when you add the PostgreSQL service.

## Step 5: Deploy and Test

1. **Railway will automatically deploy** when you push to GitHub
2. **Check the deployment logs** for any errors
3. **Test your API endpoints** using the provided URL

## Step 6: Update Your Frontend

Once deployed, update your frontend configuration:

```javascript
// In config/environment.js
production: {
  API_BASE_URL: 'https://your-railway-app-url.railway.app/api',
  BACKEND_URL: 'https://your-railway-app-url.railway.app',
}
```

## Troubleshooting

### Common Issues:

1. **Build fails**: Check if Java 17 is specified in `system.properties`
2. **Database connection fails**: Verify environment variables are set correctly
3. **CORS errors**: Ensure CORS is configured in `application-prod.properties`

### Useful Commands:

```bash
# View logs
railway logs

# Check status
railway status

# Redeploy
railway up
```

## Cost Estimation

- **Railway**: $5/month credit (free tier)
- **PostgreSQL**: Included in free tier
- **Total**: ~$5-10/month for small projects

## Alternative: Render (Free Tier)

If Railway doesn't work, try Render:

1. **Go to [Render.com](https://render.com)**
2. **Create new Web Service**
3. **Connect your GitHub repo**
4. **Add PostgreSQL database**
5. **Configure environment variables**

Render free tier limitations:

- Service sleeps after 15 minutes of inactivity
- Limited bandwidth
- PostgreSQL has 90-day limit on free tier
