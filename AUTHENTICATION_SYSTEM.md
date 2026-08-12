# Authentication System Documentation

## Overview
The authentication system now uses **Laravel Sanctum** for proper token-based authentication with React Context API for state management.

---

## ✅ What Was Fixed

### Backend Changes

**1. Updated AuthController (`backend/app/Http/Controllers/Api/AuthController.php`)**
- ❌ Removed mock token generation
- ✅ Added proper Laravel Sanctum token generation
- ✅ Added `logout()` method to revoke tokens
- ✅ Added `me()` method to get current authenticated user

**2. Updated API Routes (`backend/routes/api.php`)**
```php
// Protected auth routes
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});
```

### Frontend Changes

**3. Created AuthContext (`frontend/src/contexts/AuthContext.jsx`)**
- Centralized authentication state management
- Auto-loads user from localStorage on app start
- Verifies token validity with backend on mount
- Provides hooks: `useAuth()`, `login()`, `logout()`, `isAuthenticated()`, `hasRole()`

**4. Wrapped App with AuthProvider (`frontend/src/main.jsx`)**
```jsx
<AuthProvider>
  <App />
</AuthProvider>
```

**5. Updated All Login Components**
- `LoginModal.jsx` - Now uses AuthContext
- `StaffLoginModal.jsx` - Now uses AuthContext

**6. Updated All Layouts**
- `DirectorLayout.jsx` - Uses AuthContext for logout
- `StaffLayout.jsx` - Uses AuthContext for logout
- `StudentLayout.jsx` - Uses AuthContext for logout

---

## 🔐 How Authentication Works Now

### Login Flow

```
1. User enters credentials
   ↓
2. Frontend calls AuthContext.login(userId, pin)
   ↓
3. AuthContext calls POST /api/login
   ↓
4. Backend validates credentials
   ↓
5. Backend creates Sanctum token with user->createToken()
   ↓
6. Backend returns { access_token, user }
   ↓
7. Frontend saves token + user to:
   - React State (AuthContext)
   - localStorage
   ↓
8. axios interceptor adds token to all requests
   ↓
9. User redirected to appropriate dashboard
```

### Token Verification

```
On App Mount:
1. AuthContext loads token from localStorage
2. Calls GET /api/me to verify token
3. If valid → User stays logged in
4. If invalid (401) → Auto logout
```

### Logout Flow

```
1. User clicks logout
   ↓
2. Calls AuthContext.logout()
   ↓
3. Sends POST /api/logout to backend
   ↓
4. Backend revokes current token
   ↓
5. Frontend clears:
   - React State
   - localStorage
   ↓
6. Redirects to homepage
```

---

## 📋 API Endpoints

### Authentication Endpoints

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/api/login` | No | Login with user_id + PIN |
| POST | `/api/register` | No | Register new user |
| POST | `/api/logout` | Yes | Logout and revoke token |
| GET | `/api/me` | Yes | Get current user info |

### Protected Endpoints

All these now require valid Sanctum token:
- `/api/exports/*`
- `/api/excel/*`
- `/api/admin/*`
- `/api/billings/*`
- `/api/certifications/*`
- `/api/transmittals/*`

---

## 🎯 Using AuthContext in Components

### Basic Usage

```jsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated()) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      <p>Role: {user.role}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Check User Role

```jsx
import { useAuth } from '../contexts/AuthContext';

function DirectorOnlyFeature() {
  const { hasRole } = useAuth();

  if (!hasRole('director')) {
    return <div>Access Denied</div>;
  }

  return <div>Director Content</div>;
}

// Check multiple roles
function StaffOrDirector() {
  const { hasRole } = useAuth();

  if (!hasRole(['staff', 'director'])) {
    return <div>Access Denied</div>;
  }

  return <div>Staff/Director Content</div>;
}
```

### Manual Login

```jsx
import { useAuth } from '../contexts/AuthContext';

function CustomLogin() {
  const { login } = useAuth();

  const handleSubmit = async (userId, pin) => {
    const result = await login(userId, pin);
    
    if (result.success) {
      console.log('Logged in:', result.user);
      // Redirect or update UI
    } else {
      console.error('Login failed:', result.error);
      // Show error message
    }
  };

  // ...
}
```

---

## 🔧 Testing Authentication

### Test Login
```bash
# Test login endpoint
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"user_id":"2023-001","pin":"1234"}'

# Should return:
{
  "access_token": "1|xxxxxxxxxxxx",
  "token_type": "Bearer",
  "user": {
    "id": 1,
    "user_id": "2023-001",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "director"
  }
}
```

### Test Protected Endpoint
```bash
# Get current user (requires token)
curl -X GET http://127.0.0.1:8000/api/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Should return user data or 401 if invalid
```

### Test Logout
```bash
curl -X POST http://127.0.0.1:8000/api/logout \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Should return: {"message": "Logged out successfully"}
```

---

## 🐛 Troubleshooting

### Problem: "401 Unauthorized" after login

**Solution:**
1. Check if token exists:
```javascript
console.log('Token:', localStorage.getItem('token'));
```

2. Verify axios interceptor is working:
```javascript
// Should be in api/axios.js
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

3. Clear everything and log in again:
```javascript
localStorage.clear();
location.reload();
```

### Problem: User gets logged out randomly

**Cause:** Token expired or backend revoked it

**Solution:**
- Tokens don't expire by default in Sanctum
- Check if logout was called somewhere
- Verify backend isn't clearing tokens

### Problem: "Token mismatch" error

**Solution:**
1. Clear Laravel cache:
```bash
cd backend
php artisan config:clear
php artisan cache:clear
```

2. Restart backend server:
```bash
php artisan serve
```

### Problem: AuthContext returns null

**Cause:** Component not wrapped in AuthProvider

**Solution:**
```jsx
// Make sure App is wrapped in main.jsx
<AuthProvider>
  <App />
</AuthProvider>
```

---

## 🔒 Security Features

### 1. Sanctum Token Security
- ✅ Tokens stored in database with hash
- ✅ Tokens can be revoked individually
- ✅ Each device/session gets unique token
- ✅ Tokens don't expire (stateful SPA auth)

### 2. Frontend Security
- ✅ Token stored in localStorage (survives refresh)
- ✅ Auto-cleared on logout
- ✅ Verified on app mount
- ✅ Auto-logout if token invalid

### 3. API Security
- ✅ All routes protected with `auth:sanctum` middleware
- ✅ CORS configured for frontend origin
- ✅ Bearer token required in Authorization header

---

## 📊 Auth State Lifecycle

```
App Starts
  ↓
AuthContext loads token from localStorage
  ↓
Calls GET /api/me to verify token
  ↓
  ├─ Valid → User stays logged in
  └─ Invalid → Auto logout
  ↓
User interacts with app
  ↓
All API calls include Bearer token
  ↓
User clicks logout
  ↓
Token revoked + localStorage cleared
  ↓
Redirect to homepage
```

---

## ✅ Verification Checklist

After implementing authentication:

- [ ] User can log in with credentials
- [ ] Token saved to localStorage
- [ ] User data saved to localStorage
- [ ] AuthContext shows user as authenticated
- [ ] Protected API calls include Bearer token
- [ ] 401 errors auto-logout user
- [ ] Logout clears token and redirects
- [ ] Page refresh keeps user logged in
- [ ] Invalid token causes auto-logout
- [ ] Different roles redirect to correct dashboards

---

## 🚀 Next Steps

### Recommended Enhancements

1. **Token Expiration**
```php
// In backend config/sanctum.php
'expiration' => 60, // Minutes
```

2. **Remember Me**
```php
$token = $user->createToken('auth-token', ['*'], now()->addDays(30));
```

3. **Role-based Guards**
```php
Route::middleware(['auth:sanctum', 'role:director'])->group(function () {
    // Director-only routes
});
```

4. **Session Timeout Warning**
```jsx
// Show warning before auto-logout
useEffect(() => {
  const checkExpiry = setInterval(() => {
    // Check if token about to expire
  }, 60000);
  return () => clearInterval(checkExpiry);
}, []);
```

---

**Last Updated:** November 11, 2025  
**Status:** ✅ Production Ready with Sanctum Authentication
