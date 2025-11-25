# 🚀 Quick Start Guide - Alumni Portal

## Prerequisites
- Node.js installed
- .NET 8 SDK installed
- Backend API ready at `Alumni_Protal` folder

---

## Step 1: Start Backend API

```bash
cd Alumni_Protal/Alumni_Protal
dotnet run
```

✅ Backend should be running at: `https://localhost:7206`

---

## Step 2: Start Frontend

```bash
cd alumni_rxts
npm run dev
```

✅ Frontend should be running at: `http://localhost:5173`

---

## Step 3: Login

Open browser and go to: `http://localhost:5173`

### Test Credentials (use your backend users):
- **Admin**: admin@example.com
- **Faculty**: faculty@example.com  
- **Alumni**: alumni@example.com

---

## 🎯 What You Can Do Now

### As Admin:
- View dashboard with statistics
- Manage users and roles
- Approve news and events
- Access all features

### As Faculty:
- Create events
- Create news articles
- View alumni profiles
- Manage event registrations

### As Alumni:
- Create and view posts
- Like and comment on posts
- View events and register
- View news articles
- Manage your profile
- Connect with other alumni
- Send messages

---

## 📂 Key Files to Know

| File | Purpose |
|------|---------|
| `.env` | API base URL configuration |
| `src/api/http.ts` | Axios configuration with JWT |
| `src/auth/tokenstore.ts` | Token management |
| `src/router/router.tsx` | All routes and role-based access |
| `src/App.tsx` | Main app with providers |

---

## 🔧 Common Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

---

## 🎨 Features Overview

### ✅ Implemented Pages:
- Login
- Dashboard (role-based)
- Events List & Create
- News List & Create
- Posts Feed (with likes/comments)
- Alumni Directory
- User Profile

### 🔄 API Integration:
- All 14 backend endpoints connected
- JWT authentication working
- File uploads supported
- Error handling implemented

### 🎯 Role-Based Access:
- Protected routes
- Dynamic navigation
- Role-specific features
- Automatic redirects

---

## 💡 Tips

1. **Clear cache** if you see old data:
   ```javascript
   localStorage.clear()
   ```

2. **Check API connection** in browser DevTools → Network tab

3. **View errors** in browser Console (F12)

4. **Hot reload** is enabled - changes reflect immediately

---

## 🐛 Quick Fixes

### "Cannot connect to API"
- Ensure backend is running on port 7206
- Check `.env` file has correct URL

### "Unauthorized" errors
- Clear localStorage and login again
- Check token in localStorage (F12 → Application → Local Storage)

### Build errors
- Delete `node_modules` and run `npm install`
- Ensure React version is 18.x

---

## 📱 Test on Mobile

The app is fully responsive. To test on mobile:

1. Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Update `.env` with your IP instead of localhost
3. Access from mobile: `http://YOUR_IP:5173`

---

## ✨ You're All Set!

Your Alumni Portal is ready to use. Start exploring the features and customize as needed.

**Need help?** Check `PROJECT_SUMMARY.md` for detailed documentation.

Happy coding! 🎉
