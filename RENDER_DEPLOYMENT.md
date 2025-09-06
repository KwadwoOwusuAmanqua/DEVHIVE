# Render Deployment - Alternative to Railway

If Railway is giving you trouble, try **Render** - it has a simpler interface and is often easier to use.

## 🚀 Step 1: Create Render Account

1. **Go to [Render.com](https://render.com)**
2. **Click "Get Started"**
3. **Sign up with GitHub** (recommended)

## 🚀 Step 2: Create New Web Service

1. **Click "New +"**
2. **Select "Web Service"**
3. **Connect your GitHub repository**: `BryanBanini/DevHIVE-Online`
4. **Click "Connect"**

## 🚀 Step 3: Configure the Service

### Basic Settings:

- **Name**: `devhive-backend`
- **Environment**: `Java`
- **Build Command**: `./mvnw clean install`
- **Start Command**: `./mvnw spring-boot:run`
- **Root Directory**: `backend`

### Advanced Settings:

- **Auto-Deploy**: Yes
- **Branch**: `main`

## 🚀 Step 4: Add PostgreSQL Database

1. **Go back to dashboard**
2. **Click "New +"**
3. **Select "PostgreSQL"**
4. **Name it**: `devhive-db`
5. **Click "Create Database"**

## 🚀 Step 5: Link Database to Service

1. **Go to your web service**
2. **Click "Environment" tab**
3. **Click "Link Database"**
4. **Select your PostgreSQL database**

## 🚀 Step 6: Set Environment Variables

In your web service's "Environment" tab, add:

```
SPRING_PROFILES_ACTIVE=prod
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRATION=86400000
```

**Note**: Render automatically provides database environment variables.

## 🚀 Step 7: Deploy

1. **Click "Create Web Service"**
2. **Wait for build to complete** (5-10 minutes)
3. **Check the logs** for any errors

## 🔧 Troubleshooting Render

### Issue 1: "Build Failed"

**Check**:

- Java version (should be 17)
- Maven build command
- Root directory is set to `backend`

### Issue 2: "Database Connection Failed"

**Check**:

- Database is linked to service
- Environment variables are set
- Database is running

### Issue 3: "Port Issues"

**Solution**: Render automatically sets `PORT` environment variable

## 📊 Render vs Railway

| Feature                    | Render      | Railway     |
| -------------------------- | ----------- | ----------- |
| **Free Tier**              | ✅ Yes      | ✅ Yes      |
| **PostgreSQL**             | ✅ Included | ✅ Included |
| **Ease of Use**            | ⭐⭐⭐⭐⭐  | ⭐⭐⭐⭐    |
| **Build Time**             | 5-10 min    | 3-5 min     |
| **Sleep After Inactivity** | 15 min      | No          |

## 🎯 Test Your Deployment

Once deployed, test your API:

```bash
# Get your Render URL (something like: https://devhive-backend.onrender.com)
# Test health endpoint
curl https://your-app-name.onrender.com/api/health

# Test registration
curl -X POST https://your-app-name.onrender.com/api/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"test","password":"password"}'
```

## 📱 Update Frontend Configuration

After successful deployment:

```javascript
// In frontend/config/environment.js
production: {
  API_BASE_URL: 'https://your-app-name.onrender.com/api',
  BACKEND_URL: 'https://your-app-name.onrender.com',
}
```

## 🚀 Why Render Might Be Easier

1. **Simpler Interface**: Less cluttered dashboard
2. **Clearer Error Messages**: Better debugging information
3. **Automatic Database Linking**: Easier database setup
4. **Better Documentation**: More detailed guides
5. **Free Tier**: More generous limits

## 📞 Need Help with Render?

If you encounter issues:

1. **Check the build logs** in Render dashboard
2. **Verify environment variables** are set correctly
3. **Test database connection** using Render's database tools
4. **Contact Render support** - they're very responsive
