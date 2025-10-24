# Library Management System - Frontend

A modern, responsive React TypeScript frontend for the Library Management System, built with Tailwind CSS and React Query.

## Features

### 🔐 Authentication & Authorization
- **User Authentication**: Secure login and registration with JWT
- **Role-Based Access Control**: Different permissions for Admin and User roles
- **Protected Routes**: Automatic redirection based on authentication status

### 📚 Book Management (Admin Only)
- **CRUD Operations**: Create, read, update, and delete books
- **Search & Filter**: Real-time search functionality
- **Form Validation**: Comprehensive validation with error handling
- **Responsive Design**: Works seamlessly across devices

### 📋 Book Checkout System
- **Browse Available Books**: View books with availability status
- **One-Click Checkout**: Simple book borrowing process
- **Real-time Updates**: Inventory updates in real-time

### 📊 Reports & Analytics
- **Comprehensive Reports**: All books, pending returns, and returned books
- **Search & Filter**: Advanced filtering options
- **Export Functionality**: Export reports for offline use
- **Summary Statistics**: Quick overview of library metrics

### 🎨 User Experience
- **Modern UI**: Clean, professional design with Tailwind CSS
- **Responsive Layout**: Mobile-first design approach
- **Loading States**: Smooth loading indicators
- **Toast Notifications**: Real-time feedback for user actions
- **Error Handling**: Graceful error handling with user-friendly messages

## Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom components
- **State Management**: React Query for server state
- **Form Handling**: React Hook Form with Yup validation
- **Routing**: React Router v6
- **HTTP Client**: Axios with interceptors
- **Notifications**: React Hot Toast
- **Icons**: Lucide React
- **Build Tool**: Create React App

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Running backend server (Spring Boot application)

## Installation & Setup

1. **Clone or navigate to the frontend directory**:
   ```bash
   cd C:\nm\library-frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   Create a `.env` file in the root directory:
   ```env
   REACT_APP_API_URL=http://localhost:8080/api
   ```

4. **Start the development server**:
   ```bash
   npm start
   ```

   The application will open at `http://localhost:3000`

## Backend Integration

This frontend is designed to work with the Spring Boot backend located in:
```
C:\nm\library-management-java-spring-boot\
```

### API Endpoints Used:
- **Authentication**: `/api/auth/login`, `/api/auth/register`
- **Books**: `/api/books` (CRUD operations)
- **Checkouts**: `/api/checkouts` (checkout books)
- **Reports**: `/api/reports/books/*` (various reports)

### Ensure Backend is Running:
1. Navigate to backend directory
2. Run: `mvn spring-boot:run`
3. Backend will be available at `http://localhost:8080`

## User Roles & Permissions

### Admin Users
- ✅ Full book management (CRUD)
- ✅ View all reports
- ✅ Checkout books
- ✅ Access dashboard

### Regular Users
- ❌ Cannot manage books
- ✅ View reports
- ✅ Checkout books  
- ✅ Access dashboard

## Demo Credentials

The login page includes demo credentials for testing:

- **Admin**: admin@example.com / password
- **User**: user@example.com / password

*(Note: These depend on your backend user seeding)*

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main app layout with navigation
│   └── LoadingSpinner.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── pages/              # Page components
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── BooksPage.tsx
│   ├── CheckoutsPage.tsx
│   └── ReportsPage.tsx
├── services/           # API services
│   └── api.ts          # Axios instance and API calls
├── types/              # TypeScript definitions
│   └── index.ts
├── utils/              # Utility functions
├── App.tsx             # Main app component
└── index.tsx           # React entry point
```

## Available Scripts

- **`npm start`**: Run development server
- **`npm build`**: Build for production
- **`npm test`**: Run test suite
- **`npm eject`**: Eject from Create React App

## Key Features Implementation

### Authentication Flow
1. User submits login credentials
2. Frontend sends request to `/api/auth/login`
3. Backend returns JWT token and user info
4. Token stored in localStorage
5. Axios interceptor adds token to subsequent requests

### Role-Based Access
- `AuthContext` provides user role information
- `ProtectedRoute` component handles route protection
- Admin-only routes require `requireAdmin` prop

### Real-time Updates
- React Query automatically refetches data
- Mutations invalidate related queries
- Optimistic updates for better UX

## Troubleshooting

### Backend Connection Issues
1. Verify backend is running on `http://localhost:8080`
2. Check CORS configuration in backend
3. Ensure no firewall blocking ports

### Authentication Issues
1. Clear localStorage: `localStorage.clear()`
2. Check JWT token expiration
3. Verify backend user seeding

### Build Issues
1. Clear node_modules: `rm -rf node_modules && npm install`
2. Clear npm cache: `npm cache clean --force`

## Production Deployment

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Serve static files**:
   - Use Nginx, Apache, or any static file server
   - Point to the `build/` directory

3. **Environment Variables**:
   - Update `REACT_APP_API_URL` for production backend

## Contributing

1. Follow existing code patterns and conventions
2. Use TypeScript strictly - no `any` types without justification  
3. Maintain responsive design principles
4. Write meaningful commit messages
5. Test thoroughly across different screen sizes

## License

This project is part of the Library Management System tutorial and is for educational purposes.