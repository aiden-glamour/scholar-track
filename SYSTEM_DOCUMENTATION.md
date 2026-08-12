# Scholar-Track System Documentation

## System Overview

Scholar-Track is a comprehensive scholarship management system designed to streamline the Tertiary Development Program (TDP) scholarship workflow. The system manages the complete lifecycle of scholarship applications, from student submission through multi-level approval processes, document generation, and financial reporting.

## Technology Stack

### Backend
- **Framework:** Laravel 11
- **Database:** MySQL
- **Authentication:** Laravel Sanctum
- **API:** RESTful API
- **File Storage:** Local storage with Google Drive integration

### Frontend
- **Framework:** React 18 with Vite
- **Routing:** React Router v6
- **UI Components:** Lucide React icons
- **PDF Handling:** pdf-lib v1.17.1, pdfjs-dist
- **HTTP Client:** Axios
- **Animations:** Framer Motion

## User Roles & Access Levels

### 1. Student
- Submit scholarship applications
- View application status
- Access personal profile

### 2. Staff
- Manage student applications
- Create and manage scholars database
- Generate and submit documents:
  - Transmittals (Annex 1 - Endorsed List)
  - Billings (Annex 3 & 4 - Billing Forms)
  - Certifications (Annex 5 - Qualified Grantees)
  - Fund Utilization Reports (Annex 6)
  - ADA Reports (Annex 7)
- Track document approval status

### 3. Accounting
- Review fund utilization reports
- Review ADA reports
- Forward approved documents to Director
- Return documents to Staff for revision

### 4. Director
- Review and approve/reject applications
- Review staff-submitted documents:
  - Transmittals
  - Endorsed Forms
  - Billings
  - Certifications
  - Fund Utilization Reports
  - ADA Reports
- Provide feedback comments
- Final approval authority

### 5. Admin
- System administration
- View export logs
- Manage system-wide settings

## Core Features & Workflows

### Application Management
**Flow:** Student → Staff → Director
- Students submit applications with required information
- Staff reviews and processes applications
- Director makes final approval/rejection decisions
- Status tracking throughout the process

### Transmittals (Annex 1)
**Flow:** Staff → Director
- Staff creates endorsed list of applicants (Excel format)
- Bulk selection of applications
- Director reviews and approves/returns
- Approved transmittals can be uploaded to Google Drive

### Endorsed Forms
**Flow:** Staff → Director
- Staff manages endorsed application forms
- Director reviews and provides endorsement
- Document tracking and version control

### Billings (Annex 3 & 4)
**Flow:** Staff → Director
- **Annex 3:** Continuing student billing forms (1-page PDF)
- **Annex 4:** New student billing forms (1-page PDF)
- Staff fills out pre-positioned fields via PDF overlay editor
- Director reviews billing details and approves
- Download and archive approved billings

### Certifications (Annex 5)
**Flow:** Staff → Director
- Staff creates certification of qualified TDP grantees (1-page PDF)
- Manual field overlay system with student information
- Director certifies and approves
- Track certification status and history

### Fund Utilization Reports (Annex 6)
**Flow:** Staff → Accounting → Director
- **3-tier approval workflow**
- Staff creates fund utilization reports (2-page PDF)
- Accounting reviews and forwards to Director
- Director provides final approval
- Comments tracking at each level
- Return-for-revision capability

### ADA Reports (Annex 7)
**Flow:** Staff → Accounting → Director
- **3-tier approval workflow**
- Staff creates Advice to Debit Account reports (6-page PDF, landscape)
- Accounting reviews advance details and forwards
- Director approves financial transactions
- Detailed tracking of ADA issuance and liquidation

## Document Processing System

### PDF Form Editor
- **Manual Field Overlay System:** Pre-positioned fields at specific percentages
- **Field Types:** Text inputs, textareas, date fields
- **Multi-page Support:** Handle documents up to 6 pages
- **Real-time Preview:** View PDF with overlaid form fields
- **Auto-save Functionality:** Generate completed PDFs with form data

### Supported Document Types
1. **Excel Files (.xlsx):** Transmittals
2. **PDF Files (.pdf):** Billings, Certifications, Fund Reports, ADA Reports
3. **Word Documents (.docx):** Application forms (reference)

## Database Schema

### Core Tables
- **users:** User accounts with roles (student, staff, director, admin, accounting)
- **students:** Student demographic and academic information
- **applications:** Scholarship application records
- **transmittals:** Endorsed application lists
- **billings:** Student billing forms
- **certifications:** Qualified grantee certifications
- **fund_utilization_reports:** Fund usage tracking
- **ada_reports:** Advance to debit account reports
- **export_logs:** Document export and download tracking
- **endorsed_forms:** Endorsed application forms

### Relationships
- **Foreign Keys:** Maintain referential integrity across tables
- **Polymorphic Relations:** ExportLog supports multiple document types
- **Pivot Tables:** Many-to-many relationships (e.g., transmittal_application)

## Workflow Status Management

### Standard Workflow Statuses
- **Pending:** Initial submission state
- **For Review / Under Review:** Awaiting approval
- **Approved / Completed:** Final approval granted
- **Returned:** Sent back for revisions

### 3-Tier Workflow Statuses (Fund Reports & ADA Reports)
- **Pending:** Staff has created but not submitted
- **Under Accounting Review:** Submitted to accounting
- **Under Director Review:** Accounting has forwarded to director
- **Completed:** Director has approved
- **Returned to Staff:** Either accounting or director requested changes

## API Architecture

### Authentication Endpoints
- `POST /register` - User registration
- `POST /login` - User authentication (user_id + 4-digit PIN)
- `POST /logout` - User logout
- `GET /me` - Get authenticated user data

### Document Endpoints (7 routes per document type)
**Pattern for each document type:**
- `POST /{resource}` - Create new document
- `GET /{resource}` - List documents (role-based filtering)
- `GET /{resource}/{id}/download` - Download document
- `POST /{resource}/{id}/send-to-accounting` - Submit to accounting (3-tier only)
- `POST /{resource}/{id}/send-to-director` - Forward to director
- `POST /{resource}/{id}/return` - Return for revision
- `POST /{resource}/{id}/approve` - Final approval

### Export Integration
- `POST /exports` - Create export log entry
- `GET /exports` - List all exports (admin)
- `GET /exports/{id}/download` - Download via export log

## Security Features

### Authentication
- **Token-based Auth:** Laravel Sanctum for API security
- **PIN System:** 4-digit PIN instead of traditional passwords
- **Session Management:** Secure session handling

### Authorization
- **Role-based Access Control (RBAC):** Enforced at controller level
- **Route Protection:** Middleware guards on sensitive routes
- **Data Isolation:** Users can only access their own data

## File Storage & Management

### Local Storage Structure
```
storage/app/public/
├── transmittals/
├── billings/
├── certifications/
├── fund-utilizations/
├── ada_reports/
└── endorsed-forms/
```

### Export Logs
- Track all document downloads
- Store file metadata (filename, filepath, type)
- Polymorphic relationship to source documents
- Audit trail for compliance

## Key System Capabilities

### Real-time Updates
- Auto-refresh document lists every 30 seconds
- Live status updates
- Toast notifications for user actions

### Comment System
- Staff, Accounting, and Director can leave comments
- Comment history preserved at each workflow stage
- Visible to relevant stakeholders

### Responsive Design
- Modern gradient backgrounds
- Mobile-friendly interfaces
- Accessible UI components
- Loading states and error handling

### Data Integrity
- Foreign key constraints
- Cascade delete rules
- Nullable references for optional relationships
- Timestamp tracking (created_at, updated_at, reviewed_at, sent_at)

## Integration Points

### Google Drive Integration
- Upload approved transmittals to shared drive
- Configurable drive folder structure
- OAuth2 authentication for drive access
- Background job processing for uploads

### PDF Generation
- Server-side PDF manipulation with pdf-lib
- Client-side PDF rendering with pdfjs-dist
- Form field overlay without modifying source PDFs
- Print-ready output documents

## System Administration

### Admin Dashboard
- View system-wide export logs
- Monitor document generation activities
- Track user actions and downloads
- System health monitoring

### Configuration
- Environment-based settings (.env)
- Database connection management
- File storage configuration
- API rate limiting

## Performance Optimizations

- **Lazy Loading:** Load components on demand
- **Pagination:** Efficient data retrieval for large datasets
- **Caching:** Session and database query caching
- **Throttling:** API rate limiting (10 requests/minute for exports)
- **Optimistic Updates:** UI updates before API confirmation

## Deployment Considerations

### Requirements
- PHP 8.2+
- MySQL 8.0+
- Node.js 18+
- Composer 2.x
- XAMPP or similar local server (development)

### Environment Setup
1. Backend Laravel server on port 8000
2. Frontend Vite dev server on port 5173
3. MySQL database running
4. Configured storage permissions

## Future Enhancement Opportunities

- Email notifications for workflow transitions
- Advanced reporting and analytics
- Bulk document operations
- Document version control
- Digital signature integration
- Mobile app development
- Multi-language support

---

**System Version:** 1.0  
**Last Updated:** November 2025  
**Development Stack:** Laravel 11 + React 18
