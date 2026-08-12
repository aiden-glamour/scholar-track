# Google Drive Setup Checklist

Quick checklist to complete the Google Drive integration setup.

## ☐ Google Cloud Console Setup

- [ ] Create new Google Cloud project: "ScholarTrack Drive Integration"
- [ ] Enable Google Drive API
- [ ] Create service account: `scholartrack-uploader`
- [ ] Generate JSON key file
- [ ] Copy service account email (format: `scholartrack-uploader@project-id.iam.gserviceaccount.com`)

## ☐ Google Drive Permissions

- [ ] Open Drive folder: https://drive.google.com/drive/folders/18UoZ72Lz1MNlJgKV5b-gBSV3nAmngdQr
- [ ] Share folder with service account email
- [ ] Set permission level to "Editor"

## ☐ Backend Configuration

- [ ] Place JSON key file at: `backend/storage/app/google-service-account.json`
- [ ] Verify `.env` has these lines:
  ```
  GOOGLE_SERVICE_ACCOUNT_JSON="${APP_DIR}/storage/app/google-service-account.json"
  GOOGLE_DRIVE_FOLDER_ID=18UoZ72Lz1MNlJgKV5b-gBSV3nAmngdQr
  EXPORT_MAX_BYTES=54525952
  ```
- [ ] Google API client installed (✓ Already done: `google/apiclient` v2.18.4)

## ☐ Start Services

Open 3 terminal windows:

**Terminal 1 - Backend Server:**
```powershell
cd c:\xampp\htdocs\Scholar-Track\backend
php artisan serve
```

**Terminal 2 - Queue Worker:**
```powershell
cd c:\xampp\htdocs\Scholar-Track\backend
php artisan queue:work --tries=3
```

**Terminal 3 - Frontend:**
```powershell
cd c:\xampp\htdocs\Scholar-Track\frontend
npm run dev
```

## ☐ Test the Integration

- [ ] Login as **Staff** user
- [ ] Navigate to **Transmittals** page
- [ ] Verify "Send to Drive" button shows count of approved forms
- [ ] If no approved forms, have a Director approve a transmittal first
- [ ] Click "Send to Drive" button
- [ ] Check queue worker terminal for processing output
- [ ] Verify file appears in Google Drive folder
- [ ] Check file is accessible via the Drive link

## ☐ Verification Steps

- [ ] Approved transmittals show in the list
- [ ] "Send to Drive" button is enabled when approved forms exist
- [ ] Button shows badge with count of approved forms
- [ ] Upload queues successfully with success modal
- [ ] Files appear in Drive folder with correct names
- [ ] Already uploaded files are skipped on subsequent uploads
- [ ] Export logs show "success" status after upload

## Quick Commands Reference

**Check queue jobs:**
```powershell
cd backend
php artisan queue:work --once
```

**View logs:**
```powershell
Get-Content backend\storage\logs\laravel.log -Tail 50
```

**Check database for export logs:**
```sql
SELECT * FROM export_logs ORDER BY created_at DESC LIMIT 10;
```

---

## Expected Behavior

✅ **Before Setup:**
- "Send to Drive" button disabled
- Shows "No approved forms" message

✅ **After Approval:**
- Button enabled with badge showing count
- Shows "Upload approved forms" message

✅ **During Upload:**
- Button shows "Queueing..." state
- Button temporarily disabled

✅ **After Upload:**
- Success modal appears
- Page refreshes to show updated status
- Files visible in Google Drive folder

---

See `GOOGLE_DRIVE_SETUP.md` for detailed step-by-step instructions.
