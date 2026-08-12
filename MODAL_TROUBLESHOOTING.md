# 🔧 EditableExcelModal - Troubleshooting Guide

## Common Errors and Solutions

### 1. ❌ **401 Unauthorized Error**

**Error Message:**
```
Failed to load resource: the server responded with a status of 401 (Unauthorized)
Load error: AxiosError
```

**Problem:**
- The API request is not authenticated
- Authentication token is missing or invalid

**Solution:**
✅ **FIXED** - Updated `frontend/src/api/axios.js` to automatically include Bearer token:

```javascript
// Add a request interceptor to include the auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

**How to Verify:**
1. Open browser DevTools → Application tab
2. Check Local Storage for `token` key
3. If missing, log in again
4. Try opening the modal again

**If Still Not Working:**
```javascript
// In browser console, check if token exists:
localStorage.getItem('token')

// If null, log out and log back in:
localStorage.clear()
// Then log in again
```

---

### 2. ❌ **404 Not Found Error**

**Error Message:**
```
Failed to load resource: the server responded with a status of 404
```

**Problem:**
- File doesn't exist in database
- Invalid export log ID
- File was deleted

**Solution:**
- Verify the export log ID is correct
- Check if file exists in `storage/app/public/excel_files/`
- Refresh the page to get latest data

---

### 3. ❌ **403 Forbidden Error**

**Problem:**
- User doesn't have permission to view this file
- Role mismatch in middleware

**Solution:**
- Verify user role in localStorage matches required permissions
- Check backend route middleware configuration

---

### 4. ❌ **Modal Shows "Failed to load file"**

**Problem:**
- Network error
- Backend server not running
- Incorrect file format

**Solution:**

**Check Backend Server:**
```bash
# In backend terminal
php artisan serve
```

**Check File Exists:**
```bash
# In PowerShell
Test-Path "C:\xampp\htdocs\Scholar-Track\backend\storage\app\public\excel_files\*"
```

**Check Laravel Logs:**
```bash
# View last 50 lines of Laravel log
Get-Content backend\storage\logs\laravel.log -Tail 50
```

---

### 5. ❌ **"No data to display" After Loading**

**Problem:**
- Excel file is empty
- File format not supported
- Parsing error

**Solution:**
- Download the file and verify it has data
- Ensure file is valid Excel format (.xlsx, .xls)
- Check browser console for parsing errors

---

## Quick Diagnostics Checklist

Run through this checklist when modal doesn't work:

### ✅ Authentication
- [ ] User is logged in
- [ ] Token exists in localStorage
- [ ] Token is not expired
- [ ] axios interceptor is configured

### ✅ Backend
- [ ] Laravel server is running (`php artisan serve`)
- [ ] Route exists (`php artisan route:list --path=exports`)
- [ ] File exists in storage
- [ ] No errors in `storage/logs/laravel.log`

### ✅ Frontend
- [ ] No errors in browser console
- [ ] Network tab shows request being sent
- [ ] Request includes Authorization header
- [ ] Dependencies installed (`npm list xlsx jspdf jspdf-autotable`)

### ✅ Database
- [ ] Export log record exists
- [ ] File path is correct in database
- [ ] Status is not "failed"

---

## Testing Commands

### Backend Testing
```bash
# Check if route is registered
php artisan route:list --path=exports

# Test API endpoint directly
php artisan tinker
>>> $log = App\Models\ExportLog::first();
>>> $log->file_path;
```

### Frontend Testing
```javascript
// In browser console

// 1. Check authentication
console.log('Token:', localStorage.getItem('token'));
console.log('User:', JSON.parse(localStorage.getItem('user')));

// 2. Test API call manually
fetch('http://127.0.0.1:8000/api/exports/1/download', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('token')
  }
})
.then(r => console.log('Response:', r.status))
.catch(e => console.error('Error:', e));
```

---

## Error Messages Reference

| Error Code | User Message | Meaning |
|------------|--------------|---------|
| 401 | "Authentication failed. Please log in again." | Token missing/invalid |
| 403 | "You do not have permission to view this file." | Insufficient permissions |
| 404 | "File not found. It may have been deleted." | File doesn't exist |
| 500 | "Failed to load file. Please try again." | Server error |

---

## How to Re-authenticate

If you see authentication errors:

**Method 1: Logout and Login**
1. Click "Logout" button
2. Log in with your credentials
3. Try opening the modal again

**Method 2: Clear Storage (Nuclear Option)**
```javascript
// In browser console
localStorage.clear();
sessionStorage.clear();
location.reload();
// Then log in again
```

---

## Network Tab Debugging

1. Open DevTools (F12)
2. Go to **Network** tab
3. Click "View" button to open modal
4. Look for request to `/api/exports/{id}/download`
5. Click on the request

**Check Headers:**
- Should have `Authorization: Bearer {token}`
- Should have `Accept: */*`

**Check Response:**
- Status should be 200
- Content-Type should be `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

**Common Issues:**
- ❌ No Authorization header → Token not being sent
- ❌ Status 401 → Invalid/missing token
- ❌ Status 404 → Wrong ID or file deleted
- ❌ Status 500 → Backend error (check Laravel logs)

---

## File Permission Issues

If you see "Permission denied" errors:

```bash
# Fix storage permissions (Windows)
icacls "backend\storage\app\public" /grant Everyone:F /T

# Recreate symbolic link
cd backend
php artisan storage:link
```

---

## Still Having Issues?

1. **Check Laravel logs:**
   ```bash
   Get-Content backend\storage\logs\laravel.log -Tail 100
   ```

2. **Enable debug mode:**
   - Edit `backend/.env`
   - Set `APP_DEBUG=true`
   - Check detailed error messages

3. **Test with Postman:**
   - Method: GET
   - URL: `http://127.0.0.1:8000/api/exports/1/download`
   - Headers: `Authorization: Bearer {your_token}`
   - Should download the file

4. **Verify database:**
   ```sql
   SELECT * FROM export_logs WHERE id = 1;
   ```

5. **Check file exists:**
   ```bash
   Test-Path "backend\storage\app\public\excel_files\{filename}"
   ```

---

## Prevention Tips

### For Developers
- Always check token exists before making requests
- Handle all error codes (401, 403, 404, 500)
- Add loading states
- Show user-friendly error messages
- Log errors to console for debugging

### For Users
- Stay logged in
- Don't clear browser cache while using the system
- If errors persist, log out and log back in
- Contact admin if file permissions are the issue

---

**Last Updated:** November 11, 2025  
**Status:** ✅ Authentication fix applied - Token interceptor added
