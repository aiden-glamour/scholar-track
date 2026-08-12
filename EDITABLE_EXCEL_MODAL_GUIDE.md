# Editable Excel Modal - Feature Guide

## Overview
The **EditableExcelModal** component provides an intelligent pop-up modal for viewing and editing Excel files directly within the system. It implements **role-based access control**, allowing Directors and Admins to edit files while Staff can only view them.

## Key Features

### 1. **Role-Based Editing**
- **Directors & Admins**: Full editing capabilities (add/remove rows/columns, edit cells, save changes)
- **Staff**: Read-only mode (can view, download, and export to PDF only)
- Edit mode toggle with clear visual indicators

### 2. **Full Editing Capabilities** (for authorized users)
- ✏️ Edit any cell value in real-time
- ➕ Add new rows and columns
- 🗑️ Delete rows and columns with confirmation
- 💾 Save changes to the server
- ⚠️ Unsaved changes warning before closing

### 3. **File Operations**
- 📥 Download original Excel file
- 📄 Export to PDF with formatting
- 👁️ Real-time preview with formatted tables
- 🔄 Auto-reload on save

### 4. **User Experience**
- Large, responsive modal (95vh max height)
- Smooth animations and transitions
- Clear status indicators (Edit Mode, View Mode, Modified)
- Confirmation dialogs for destructive actions
- Loading states and error handling

## Implementation

### Component Location
```
frontend/src/components/common/EditableExcelModal.jsx
```

### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `open` | Boolean | Yes | Controls modal visibility |
| `onClose` | Function | Yes | Callback when modal is closed |
| `exportLogId` | Number | Yes | ID of the export log to load |
| `userRole` | String | Yes | User role ('admin', 'director', 'staff') |
| `onSave` | Function | No | Callback after successful save |

### Usage Example

```jsx
import EditableExcelModal from '../../components/common/EditableExcelModal';

function MyComponent() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLogId, setSelectedLogId] = useState(null);
  
  return (
    <>
      <button onClick={() => {
        setSelectedLogId(123);
        setModalOpen(true);
      }}>
        View File
      </button>

      <EditableExcelModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedLogId(null);
        }}
        exportLogId={selectedLogId}
        userRole="director" // or "staff" or "admin"
        onSave={() => {
          // Refresh your data
          fetchData();
        }}
      />
    </>
  );
}
```

## Pages Updated

The modal has been integrated into the following pages:

### 1. **Admin Export Logs** (`frontend/src/pages/admin/ExportLogs.jsx`)
- **User Role**: `admin`
- **Capabilities**: Full edit access
- **View Button**: Added to each log entry in the actions column

### 2. **Director Billings Review** (`frontend/src/pages/director/BillingsReview.jsx`)
- **User Role**: `director`
- **Capabilities**: Full edit access
- **Replaced**: Old `ExcelPreviewModal` component

### 3. **Director Certifications Review** (`frontend/src/pages/director/CertificationsReview.jsx`)
- **User Role**: `director`
- **Capabilities**: Full edit access
- **Replaced**: Old `ExcelPreviewModal` component

### 4. **Staff Billings** (`frontend/src/pages/staff/Billings.jsx`)
- **User Role**: `staff`
- **Capabilities**: View only (no edit button shown)
- **View Button**: Added alongside Download and "For Review" buttons

### 5. **Staff Certifications** (`frontend/src/pages/staff/Certifications.jsx`)
- **User Role**: `staff`
- **Capabilities**: View only (no edit button shown)
- **View Button**: Added alongside Download and "Send for Review" buttons

## Features by Role

### Director/Admin Features
```
✅ View Excel data in formatted table
✅ Click "Edit" button to enable editing
✅ Edit any cell value
✅ Add new rows (with "Add Row" button)
✅ Add new columns (with "Add Column" button)
✅ Delete rows (trash icon on each row)
✅ Delete columns (trash icon on each column header)
✅ Save changes to server
✅ Download original Excel file
✅ Export to PDF
✅ Cancel editing (revert changes)
✅ Unsaved changes warning
```

### Staff Features
```
✅ View Excel data in formatted table
✅ Download original Excel file
✅ Export to PDF
🚫 No edit button visible
🚫 Cannot modify cells
🚫 Cannot add/remove rows or columns
🔒 Read-only access clearly indicated
```

## Visual Indicators

### Edit Mode (Directors/Admins only)
- **Header**: Blue "Edit" icon with "Editing: [filename]" title
- **Status Bar**: Yellow background with "You have unsaved changes" message
- **Buttons**: Save, Cancel, Add Row, Add Column buttons visible
- **Cells**: Input fields with focus ring on hover
- **Footer**: "✏️ Edit Mode Active" indicator

### View Mode (All users)
- **Header**: Eye icon with "Viewing: [filename]" title
- **Buttons**: Edit button (for directors/admins), Download, PDF Export, Close
- **Cells**: Static text display
- **Footer**: 
  - Directors/Admins: "👁️ View Mode - Click Edit to modify"
  - Staff: "🔒 Read-only access"

## API Endpoints Used

### Load File Data
```
GET /exports/{exportLogId}/download
- Downloads Excel file as arraybuffer
- Parsed using SheetJS (xlsx library)
```

### Save Changes
```
PUT /excel/{exportLogId}/data
Body: {
  data: [[row1], [row2], ...],
  user_id: 123
}
- Saves modified data back to server
- Updates export log with new version
```

## Dependencies

The modal uses these npm packages:
- `jspdf` (^3.0.3) - PDF generation
- `jspdf-autotable` (^5.0.2) - PDF table formatting
- `xlsx` (^0.18.5) - Excel file parsing
- `lucide-react` (^0.552.0) - Icons

## Security Features

1. **Role Verification**: Edit buttons only shown to authorized roles
2. **Server-Side Validation**: Backend validates user permissions
3. **Confirmation Dialogs**: Destructive actions require confirmation
4. **Unsaved Changes Protection**: Warns before closing with unsaved changes

## User Workflow

### Director/Admin Workflow
1. Click **"View"** button on any Excel file
2. Modal opens in view mode
3. Click **"Edit"** to enable editing
4. Make changes (edit cells, add/remove rows/columns)
5. Status shows "You have unsaved changes" in yellow
6. Click **"Save"** to commit changes
7. Success message appears
8. Modal returns to view mode with updated data
9. Can click **"Edit"** again for more changes
10. Click **"Close"** to dismiss modal

### Staff Workflow
1. Click **"View"** button on any Excel file
2. Modal opens in read-only mode
3. Can view all data in formatted table
4. Can download original file or export to PDF
5. No edit options available
6. Click **"Close"** to dismiss modal

## Troubleshooting

### Modal doesn't open
- Check that `open` prop is set to `true`
- Verify `exportLogId` is valid
- Check browser console for errors

### Edit button not showing
- Verify `userRole` prop is set to 'director' or 'admin'
- Check that user role in localStorage matches

### Changes not saving
- Check network tab for API errors
- Verify user has `user_id` in localStorage
- Ensure backend `/excel/{id}/data` endpoint is accessible

### PDF export fails
- Check that `jspdf` and `jspdf-autotable` are installed
- Verify table data is properly formatted
- Check browser console for errors

## Future Enhancements

Potential features to add:
- [ ] Column resizing
- [ ] Cell formatting (bold, colors, alignment)
- [ ] Formula support
- [ ] Multi-sheet support
- [ ] Undo/Redo functionality
- [ ] Keyboard shortcuts (Ctrl+S to save)
- [ ] Cell validation rules
- [ ] Copy/paste support
- [ ] Search/filter within table
- [ ] Export to other formats (CSV, JSON)

## Migration Notes

### Replaced Components
The following old components have been replaced:
- `ExcelPreviewModal` → `EditableExcelModal`
- `ExcelViewer` → `EditableExcelModal` (integrated functionality)

### Breaking Changes
None - The new modal is fully backward compatible. It provides the same viewing functionality with added editing capabilities.

## Support

For issues or questions:
1. Check browser console for error messages
2. Verify all dependencies are installed
3. Ensure backend API endpoints are working
4. Check user role and permissions
5. Review this documentation

---

**Last Updated**: November 11, 2025  
**Component Version**: 1.0.0  
**Status**: ✅ Production Ready
