# MongoDB Setup Guide for DevMirror

## 🚀 Quick Setup Steps

### 1. Create a MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Sign up for a free account
3. Create a new cluster (M0 tier is free)

### 2. Create Database User
1. In Atlas dashboard, go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create username and password (remember these!)
5. Give user "Atlas Admin" role (or at least "readWrite")

### 3. Configure Network Access
1. Go to "Network Access" in Atlas dashboard
2. Click "Add IP Address"
3. Choose "Allow Access from Anywhere" (0.0.0.0/0) for development
   - **Note**: For production, use your specific IP addresses

### 4. Get Connection String
1. Go to "Clusters" in Atlas dashboard
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string (looks like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### 5. Create Environment File
Create `.env.local` in your project root:

```bash
# MongoDB Configuration
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=devmirror

# NextAuth Configuration  
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret-string-here

# GitHub OAuth (Optional - for authentication)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

### 6. Replace Placeholders
In your connection string, replace:
- `YOUR_USERNAME` with your database username
- `YOUR_PASSWORD` with your database password  
- `YOUR_CLUSTER` with your actual cluster name

### 7. Generate NextAuth Secret
Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

## 🐛 Troubleshooting Common Issues

### Authentication Failed
```
❌ bad auth : authentication failed
```
**Solutions:**
- Double-check username and password in MONGODB_URI
- Ensure user has proper permissions (readWrite role)
- Verify the user exists in Database Access

### Connection Timeout
```
❌ MongooseError: Operation buffering timed out after 10000ms
```
**Solutions:**
- Check your internet connection
- Verify Network Access allows your IP (0.0.0.0/0 for development)
- Ensure cluster is running (not paused)

### Module Not Found (jose.js)
```
❌ Cannot find module './vendor-chunks/jose.js'
```
**Solution:**
```bash
npm install next-auth@latest --force
npm run dev
```

## 🔧 Testing Connection

After setup, your projects should automatically save to MongoDB. You'll see:

**Success logs:**
```
✅ MongoDB connected to database: devmirror
✅ Project autosaved successfully
```

**Failure logs:**
```
❌ Database error during autosave
⚠️ Skipping database (known to be unhealthy)
💾 Project saved locally (database unavailable)
```

## 📝 Notes

- The app works offline-first, so projects save to localStorage even if MongoDB fails
- Database health tracking prevents unnecessary retry attempts
- All sensitive data is stored in `.env.local` (never commit this file!)
- For production, use more restrictive Network Access settings

## 🔄 If You're Still Having Issues

1. Check the terminal output for specific error messages
2. Verify your `.env.local` file exists and has correct values
3. Restart your development server: `npm run dev`
4. Check MongoDB Atlas cluster status
5. Test connection with a MongoDB client like MongoDB Compass