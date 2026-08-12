# Excel File Management System Documentation

## Overview
A comprehensive Excel file management system integrated into Scholar-Track that allows users to upload, view, edit, download, and export Excel files to PDF format.

## Features Implemented

### 1. **File Upload**
- **Endpoint**: `POST /api/excel/upload`
- **Supported Formats**: `.xlsx`, `.xls`, `.csv`
- **Max File Size**: 20MB
- **Features**:
  - Automatic file storage in `storage/app/public/excel_files/`
  - ExportLog tracking for all uploaded files
  - Metadata storage (filename, size, type, description)

### 2. **File Preview/Viewing**
- **Component**: `ExcelViewer.jsx`
- **Endpoint**: `GET /api/excel/{id}/data`
- **Features**:
  - Table format display with proper styling
  - Cell formatting preservation (bold, italic, colors)
  - Responsive scrollable interface
  - Real-time data parsing using SheetJS (xlsx library)

### 3. **File Download**
- **Endpoint**: `GET /api/exports/{id}/download`
- **Features**:
  - Download original Excel file
  - Preserve original filename
  - Blob-based download with proper MIME types
  - Integrated into all review pages (Transmittals, Billings, Certifications)

### 4. **Excel Editing**
- **Component**: `ExcelEditor.jsx`
- **Endpoint**: `PUT /api/excel/{id}/data`
- **Features**:
  - **Cell Editing**: Click any cell to edit its value
  - **Add Rows**: Append new rows to the bottom
  - **Delete Rows**: Remove entire rows with confirmation
  - **Add Columns**: Append new columns to the right
  - **Delete Columns**: Remove entire columns with confirmation
  - **Save Changes**: Update the original Excel file
  - **Edit Mode Toggle**: Switch between view and edit modes
  - **Auto-save**: Changes saved to server immediately

### 5. **PDF Export**
- **Backend Endpoint**: `GET /api/excel/{id}/pdf`
- **Frontend Fallback**: jsPDF with autoTable
- **Features**:
  - Server-side PDF generation using PhpSpreadsheet (Dompdf writer)
  - Client-side PDF generation as fallback
  - Automatic landscape/portrait orientation based on column count
  - Styled tables with headers
  - Download as PDF file

## Technical Stack

### Backend (Laravel)
```php
Dependencies:
- phpoffice/phpspreadsheet: ^5.2
- PhpSpreadsheet IOFactory for reading/writing Excel
- Dompdf writer for PDF export
- Laravel Storage for file management
```

### Frontend (React)
```javascript
Dependencies:
- xlsx (SheetJS): ^0.18.x - Excel file parsing
- jspdf: ^2.x - PDF generation
- jspdf-autotable: ^3.x - PDF table formatting
- lucide-react: Icons
- date-fns: Date formatting
```

## API Endpoints

### Excel Management Routes
```
POST   /api/excel/upload          - Upload new Excel file
GET    /api/excel                 - List all Excel files (paginated)
GET    /api/excel/{id}/data       - Get Excel data as JSON
PUT    /api/excel/{id}/data       - Update Excel data
GET    /api/excel/{id}/preview    - Get HTML preview
GET    /api/excel/{id}/pdf        - Export to PDF
DELETE /api/excel/{id}            - Delete Excel file
```

All routes require `auth:sanctum` middleware.

## Usage Examples

### 1. Upload Excel File
```javascript
const formData = new FormData();
formData.append('file', file);
formData.append('user_id', userId);
formData.append('type', 'transmittal');

const response = await api.post('/excel/upload', formData);
```

### 2. Load Excel for Editing
```javascript
const response = await api.get(`/excel/${fileId}/data`);
const tableData = response.data.data;
```

### 3. Save Edited Data
```javascript
await api.put(`/excel/${fileId}/data`, {
  data: updatedTableData,
  user_id: currentUserId
});
```

### 4. Export to PDF
```javascript
// Server-side
const response = await api.get(`/excel/${fileId}/pdf`, {
  responseType: 'blob'
});

// Client-side fallback
const doc = new jsPDF();
doc.autoTable({
  head: [tableData[0]],
  body: tableData.slice(1)
});
doc.save('document.pdf');
```

## File Storage Structure
```
storage/
├── app/
│   └── public/
│       ├── excel_files/          # Uploaded Excel files
│       │   ├── 1699000000_file1.xlsx
│       │   └── 1699000001_file2.csv
│       ├── pdf_exports/          # Generated PDF files
│       │   ├── document_1699000000.pdf
│       │   └── report_1699000001.pdf
│       ├── transmittals/         # Transmittal Excel files
│       ├── billings/             # Billing Excel files
│       └── certifications/       # Certification Excel files
```

## Database Schema

### export_logs Table
```sql
- id: bigint (primary key)
- user_id: bigint (foreign key to users)
- exportable_type: string (polymorphic)
- exportable_id: bigint (nullable)
- action: string (upload, send, export)
- status: string (pending, processing, success, failed)
- gdrive_file_id: string (nullable)
- gdrive_link: string (nullable)
- meta: json (stores file metadata)
  {
    "local_path": "excel_files/1699000000_file.xlsx",
    "original_filename": "Transmittal_Nov2025.xlsx",
    "type": "transmittal",
    "size": 25600,
    "last_edited": "2025-11-11 10:30:00",
    "edited_by": 5
  }
- error: text (nullable)
- created_at: timestamp
- updated_at: timestamp
```

## Components Overview

### ExcelEditor Component
**Location**: `frontend/src/pages/common/ExcelEditor.jsx`
**Purpose**: Full-featured Excel editor for staff/director/admin
**Features**:
- File list with upload interface
- Table editor with add/delete rows/columns
- Cell-by-cell editing
- Save changes to server
- Download and PDF export
- File deletion

### ExcelViewer Component
**Location**: `frontend/src/components/common/ExcelViewer.jsx`
**Purpose**: Read-only Excel viewer with download/PDF export
**Features**:
- Modal popup display
- Formatted table view
- Quick download button
- PDF export button
- Loading and error states

### ExcelPreviewModal Component
**Location**: `frontend/src/components/common/ExcelPreviewModal.jsx`
**Purpose**: Simple preview modal for quick viewing
**Features**:
- HTML preview of Excel data
- Close button
- Minimal interface

## Integration Points

### Review Pages
All director review pages now include:
- **View Button**: Opens ExcelViewer modal
- **Download Button**: Downloads original Excel file
- Combined button group with icons
- Disabled states for missing files

### Staff Pages
Staff can access Excel Editor via:
- Navigation menu: "Excel Manager" link
- Direct route: `/staff/excel-editor`

### Admin Pages
Admin has full access to:
- Excel Editor: `/admin/excel-editor`
- Export Logs Dashboard with file management
- Statistics and monitoring

## Security Features

1. **Authentication**: All routes require `auth:sanctum`
2. **File Validation**: 
   - MIME type checking
   - File size limits (20MB for Excel)
   - Extension validation
3. **User Tracking**: All uploads/edits logged with user_id
4. **Storage Security**: Files stored in non-public directory
5. **Error Handling**: Comprehensive try-catch blocks

## Performance Optimizations

1. **Lazy Loading**: Components loaded on-demand
2. **Blob Handling**: Efficient binary data transfer
3. **Pagination**: File lists paginated (20 items per page)
4. **Caching**: Browser caching for downloaded files
5. **Cleanup**: Temporary PDF files can be cleared

## Error Handling

Common errors and solutions:
- **"File not found"**: Check ExportLog meta.local_path
- **"Parse error"**: Verify Excel file format compatibility
- **"Upload failed"**: Check file size and MIME type
- **"PDF export failed"**: Falls back to client-side generation

## Future Enhancements

1. **Collaborative Editing**: Real-time multi-user editing
2. **Version Control**: Track file revision history
3. **Formula Support**: Preserve and execute Excel formulas
4. **Chart Export**: Include Excel charts in PDF
5. **Template System**: Pre-defined Excel templates
6. **Batch Operations**: Upload/export multiple files
7. **Advanced Filtering**: Search within Excel data
8. **Cell Formatting**: Font, color, alignment editors

## Testing

### Manual Testing Checklist
- [ ] Upload .xlsx file
- [ ] Upload .xls file
- [ ] Upload .csv file
- [ ] View uploaded file in table
- [ ] Edit cells and save
- [ ] Add new row
- [ ] Delete row
- [ ] Add new column
- [ ] Delete column
- [ ] Download Excel file
- [ ] Export to PDF (server)
- [ ] Export to PDF (client)
- [ ] Delete file

### Automated Tests (TODO)
```php
// tests/Feature/ExcelControllerTest.php
public function test_can_upload_excel_file()
public function test_can_download_excel_file()
public function test_can_edit_excel_data()
public function test_can_export_to_pdf()
public function test_validates_file_types()
public function test_enforces_file_size_limits()
```

## Troubleshooting

### Issue: "ext-zip is missing"
**Solution**: Install PHP zip extension or use `--ignore-platform-reqs`

### Issue: PDF export returns HTML
**Solution**: Check PhpSpreadsheet PDF writer configuration

### Issue: Large files timeout
**Solution**: Increase PHP `max_execution_time` and `upload_max_filesize`

### Issue: Styles not preserved
**Solution**: Use PhpSpreadsheet instead of simple array conversion

## Support

For issues or questions:
1. Check Laravel logs: `storage/logs/laravel.log`
2. Check browser console for frontend errors
3. Verify file permissions on storage directories
4. Test API endpoints with Postman/Thunder Client

## License
Part of Scholar-Track system - Internal use only