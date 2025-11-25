# Alumni Portal Frontend

A React + TypeScript + Vite frontend application for the Alumni Portal, integrated with .NET Core Web API backend.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Role-based UI**: Different interfaces for Admin, Faculty, and Alumni users
- **Complete CRUD Operations**: For Events, News, Posts, Alumni Profiles, etc.
- **Real-time Features**: Posts with likes, comments, messaging system
- **Responsive Design**: Material UI components with gradient styling
- **API Integration**: Axios with automatic token injection and error handling

## Tech Stack

- React 18
- TypeScript
- Vite
- Material UI (MUI 5)
- React Router DOM v6
- React Query (TanStack Query)
- Axios

## Project Structure

```
src/
├── api/                    # API service files
├── auth/                   # Authentication utilities
├── components/             # Shared components
├── pages/                  # Page components
├── types/                  # TypeScript interfaces
├── router/                 # Routing configuration
├── App.tsx
└── main.tsx
```

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   - The `.env` file is already configured with:
     ```
     VITE_API_BASE_URL=https://localhost:7206/api
     ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

## API Integration

The frontend integrates with the following backend endpoints:

- **Auth**: `/Login` - User authentication
- **Events**: `/Event` - Event management
- **News**: `/News` - News articles
- **Posts**: `/Post` - Social posts
- **Alumni**: `/AlumniProfile` - Alumni profiles
- **Users**: `/User` - User management
- **Messages**: `/Message` - Messaging system
- **Connections**: `/Connection` - Alumni connections
- **Likes**: `/Like` - Post likes
- **Comments**: `/Comment` - Post comments

## User Roles & Access

### Admin
- Full access to all features
- User and role management
- Content approval and moderation

### Faculty
- Create and manage events
- Create news articles
- View alumni profiles

### Alumni
- Create and interact with posts
- Manage personal profile
- Connect with other alumni
- Register for events

## Key Components

- **Navbar**: Role-based navigation with logout functionality
- **ProtectedRoute**: Route protection with role-based access
- **SnackbarAlert**: Global notification system
- **Loader**: Loading indicator component

## Development Notes

- All API calls include automatic JWT token injection
- 401 responses automatically redirect to login
- Form validation using Material UI components
- Responsive design for mobile and desktop
- TypeScript strict mode enabled for type safety

## Backend Integration

Make sure your .NET Core backend is running on `https://localhost:7206` before starting the frontend application.