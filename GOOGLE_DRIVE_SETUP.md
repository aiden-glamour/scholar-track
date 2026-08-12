# Google Drive Integration Setup Guide

This guide will help you configure Google Drive integration for uploading approved transmittals.

## Prerequisites

- Google Account with access to Google Cloud Console
- Admin access to the Google Drive folder where files will be uploaded
- Backend already configured with Google API client library

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click "New Project"
4. Enter project name: **ScholarTrack Drive Integration**
5. Click "Create"

## Step 2: Enable Google Drive API

1. In the Google Cloud Console, go to **APIs & Services > Library**
2. Search for **"Google Drive API"**
3. Click on it and press **"Enable"**

## Step 3: Create a Service Account

1. Go to **APIs & Services > Credentials**
2. Click **"Create Credentials"** > **"Service Account"**
3. Fill in the details:
   - **Service account name**: `scholartrack-uploader`
   - **Service account ID**: (auto-generated)
   - **Description**: `Service account for uploading approved transmittals to Google Drive`
4. Click **"Create and Continue"**
5. Skip role assignment (or optionally assign basic roles)
6. Click **"Done"**

## Step 4: Generate JSON Key File

1. Click on the newly created service account
2. Go to the **"Keys"** tab
3. Click **"Add Key"** > **"Create new key"**
4. Choose **JSON** format
5. Click **"Create"** - this will download a JSON file to your computer

**Important**: Keep this file secure! It contains credentials for accessing your Google Drive.

## Step 5: Copy the Service Account Email

From the service account details page, copy the email address. It looks like:
```
scholartrack-uploader@your-project-id.iam.gserviceaccount.com
```

## Step 6: Share Google Drive Folder with Service Account

1. Open your Google Drive folder: 
   https://drive.google.com/drive/folders/18UoZ72Lz1MNlJgKV5b-gBSV3nAmngdQr

2. Right-click the folder and select **"Share"**

3. In the share dialog:
   - Paste the service account email
   - Set permission to **"Editor"**
   - Click **"Send"** (or **"Share"** if no notification option)

## Step 7: Place JSON Key File in Backend

1. Locate the downloaded JSON key file (e.g., `scholartrack-uploader-xxxxx.json`)

2. Copy it to your backend storage folder:
   ```
   c:\xampp\htdocs\Scholar-Track\backend\storage\app\google-service-account.json
   ```

3. Rename it to exactly: `google-service-account.json`

## Step 8: Verify Environment Configuration

The `.env` file has already been updated with:

```env
# Google Drive Configuration
GOOGLE_SERVICE_ACCOUNT_JSON="${APP_DIR}/storage/app/google-service-account.json"
GOOGLE_DRIVE_FOLDER_ID=18UoZ72Lz1MNlJgKV5b-gBSV3nAmngdQr
EXPORT_MAX_BYTES=54525952
```

If you placed the JSON file in a different location, update `GOOGLE_SERVICE_ACCOUNT_JSON` accordingly.

## Step 9: Start the Queue Worker

The upload process runs in the background using Laravel queues. Start the queue worker:

```powershell
cd c:\xampp\htdocs\Scholar-Track\backend
php artisan queue:work --tries=3
```

**Keep this terminal window open** while using the application. The queue worker processes upload jobs.

## Step 10: Test the Integration

1. **Start the backend server** (if not already running):
   ```powershell
   cd c:\xampp\htdocs\Scholar-Track\backend
   php artisan serve
   ```

2. **Start the frontend** (in a new terminal):
   ```powershell
   cd c:\xampp\htdocs\Scholar-Track\frontend
   npm run dev
   ```

3. **Login as Staff** and navigate to **Transmittals** page

4. The **"Send to Drive"** button will show:
   - Number of approved transmittals (badge)
   - Disabled state if no approved forms exist
   - "No approved forms" message if none available

5. Click **"Send to Drive"** - it will queue all approved transmittals for upload

6. Check the queue worker terminal - you should see the job processing

7. After upload completes, verify the file appears in your Google Drive folder

## Troubleshooting

### Issue: "Missing service account configuration"

**Solution**: Ensure the JSON key file exists at the exact path specified in `.env`

### Issue: "Permission denied" or "File not found"

**Solution**: 
- Verify the service account email is shared with Editor permissions on the Drive folder
- Check that the folder ID in `.env` is correct: `18UoZ72Lz1MNlJgKV5b-gBSV3nAmngdQr`

### Issue: Upload fails with authentication error

**Solution**:
- Re-download the JSON key file from Google Cloud Console
- Make sure it's valid JSON format
- Verify no extra spaces or characters in the `.env` file path

### Issue: Queue jobs not processing

**Solution**:
- Make sure the queue worker is running: `php artisan queue:work`
- Check the `jobs` table in your database for pending jobs
- Review Laravel logs: `backend/storage/logs/laravel.log`

### Issue: File uploads but doesn't appear in Drive

**Solution**:
- Check if the service account has been removed from folder permissions
- Verify the folder ID is correct
- Try uploading a test file manually with the service account

## How It Works

1. **Staff creates transmittal** and uploads Excel file
2. **Director reviews** and marks as "Approved"
3. **Staff clicks "Send to Drive"** button
4. **Backend filters** only Approved transmittals
5. **Upload job queued** for background processing
6. **Queue worker processes** the job:
   - Authenticates with Google Drive using service account
   - Uploads file to specified folder
   - Updates export log with Drive file ID and link
7. **Success notification** shown to staff
8. **File accessible** in Google Drive folder

## Features

- **Automatic filtering**: Only director-approved transmittals can be uploaded
- **Duplicate prevention**: Already uploaded files are skipped
- **Background processing**: Large files don't block the UI
- **Status tracking**: Export logs record success/failure
- **Batch upload**: All approved forms uploaded at once
- **Visual feedback**: Badge shows count of approved forms ready for upload

## Security Notes

- The service account JSON key should **never be committed to Git**
- Add to `.gitignore`: `backend/storage/app/google-service-account.json`
- Store credentials securely in production environments
- Use environment variables for all sensitive configuration
- Service accounts have limited permissions (only the shared folder)

## Production Deployment

For production servers, consider:

1. Store JSON credentials as environment variable instead of file:
   ```env
   GOOGLE_SERVICE_ACCOUNT_JSON='{"type":"service_account","project_id":"..."}'
   ```

2. Use Laravel's queue supervisor to ensure worker stays running:
   ```bash
   sudo apt install supervisor
   ```

3. Configure proper file permissions on storage directory

4. Use Redis for better queue performance:
   ```env
   QUEUE_CONNECTION=redis
   ```

## Support

If you encounter issues not covered here, check:
- Laravel logs: `backend/storage/logs/laravel.log`
- Browser console for frontend errors
- Queue worker output for job failures
- Export logs table in database for detailed error messages

---

**Setup Complete!** Your Google Drive integration is now ready to upload approved transmittals automatically.
