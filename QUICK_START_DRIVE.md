# 🚀 Quick Start: Google Drive Upload

## Current Status
- ✅ Backend code ready
- ✅ Frontend integration complete
- ✅ Google API client installed
- ✅ Configuration in .env
- ❌ **Service account JSON missing**
- ❌ **Queue worker not running**

## Why Files Aren't Uploading

When you click "Send to Drive", the system:
1. ✅ Creates an upload job in the database
2. ✅ Shows success notification
3. ❌ **But the job can't execute without:**
   - Service account credentials
   - Queue worker running

## Fix It in 5 Minutes

### Step 1: Create Service Account (2 min)

1. Go to: https://console.cloud.google.com/
2. Create new project or select existing
3. Enable **Google Drive API**
4. Go to **Credentials** → **Create Credentials** → **Service Account**
5. Name it: `scholartrack-uploader`
6. Click **Create and Continue** → **Done**
7. Click on the service account you just created
8. Go to **Keys** tab → **Add Key** → **Create new key** → **JSON**
9. Download will start automatically

### Step 2: Install the JSON File (30 sec)

1. Rename downloaded file to: `google-service-account.json`
2. Move it to: `backend/storage/app/google-service-account.json`

**Full path should be:**
```
c:\xampp\htdocs\Scholar-Track\backend\storage\app\google-service-account.json
```

### Step 3: Share Drive Folder (1 min)

1. Open your JSON file and copy the `client_email` value (looks like: `scholartrack-uploader@project-id.iam.gserviceaccount.com`)
2. Go to: https://drive.google.com/drive/folders/18UoZ72Lz1MNlJgKV5b-gBSV3nAmngdQr
3. Click **Share** button
4. Paste the service account email
5. Set permission to **Editor**
6. Uncheck "Notify people"
7. Click **Share**

### Step 4: Start Queue Worker (30 sec)

Open a **NEW terminal** and run:

```powershell
cd c:\xampp\htdocs\Scholar-Track\backend
php artisan queue:work
```

**Keep this terminal running!** This processes the upload jobs.

### Step 5: Test Upload

1. Go to Staff → Transmittals
2. Director approves a transmittal
3. Click "Send to Drive" button
4. Watch the queue worker terminal - you'll see:
   ```
   [timestamp] Processing: App\Jobs\UploadToDrive
   [timestamp] Processed:  App\Jobs\UploadToDrive
   ```
5. Check your Google Drive folder - file should appear!
6. Click the notification bell - should show "✓ File uploaded to Google Drive"

## Troubleshooting

### "No approved forms"
- Director needs to approve at least one transmittal first

### Queue worker shows errors
- Check service account JSON is valid
- Verify folder is shared with service account email
- Check file exists at the correct path

### Files not appearing in Drive
- Make sure queue worker is running
- Check export_logs table for error messages:
  ```sql
  SELECT * FROM export_logs ORDER BY created_at DESC LIMIT 5;
  ```

### Check if everything is set up
Run this command:
```powershell
cd backend
php check-drive-setup.php
```

## Terminal Setup (Run Both)

**Terminal 1 - Laravel Server:**
```powershell
cd c:\xampp\htdocs\Scholar-Track\backend
php artisan serve
```

**Terminal 2 - Queue Worker:**
```powershell
cd c:\xampp\htdocs\Scholar-Track\backend
php artisan queue:work
```

**Terminal 3 - Frontend:**
```powershell
cd c:\xampp\htdocs\Scholar-Track\frontend
npm run dev
```

---

## After Setup

Once configured, uploads happen automatically:
1. Director approves transmittal
2. Staff clicks "Send to Drive"
3. Job queues → Worker processes → File uploads
4. Notification bell updates with status
5. Click notification to open file in Drive

**That's it!** 🎉
