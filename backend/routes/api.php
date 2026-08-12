<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\CertificationController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\SubmissionController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\DirectorController;
use App\Http\Controllers\Api\EndorsementController;

/*
|--------------------------------------------------------------------------
| Auth Routes
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected auth routes
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});

/*
|--------------------------------------------------------------------------
| Student Profile Routes
|--------------------------------------------------------------------------
*/
Route::get('/student/profile/{id}', [StudentController::class, 'profile']);
Route::put('/student/profile/{id}', [StudentController::class, 'update']);
Route::get('/scholars', [StudentController::class, 'index']);
Route::get('/students/{studentId}', [StudentController::class, 'show']);

// Protected student routes
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/student/dashboard', [StudentController::class, 'dashboard']);
    Route::get('/student/applications', [StudentController::class, 'applications']);
    Route::get('/student/endorsements', [EndorsementController::class, 'getStudentForms']);
    Route::put('/student/endorsements/{id}', [EndorsementController::class, 'submitForm']);
});

/*
|--------------------------------------------------------------------------
| Director Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/director/dashboard', [DirectorController::class, 'dashboard']);
});

/*
|--------------------------------------------------------------------------
| Endorsement Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/endorsements/send', [EndorsementController::class, 'sendToStudent']);
    Route::get('/endorsements', [EndorsementController::class, 'index']);
    Route::get('/endorsements/{id}', [EndorsementController::class, 'show']);
});

/*
|--------------------------------------------------------------------------
| Transmittals (staff -> director)
|--------------------------------------------------------------------------
*/
Route::post('/transmittals', [\App\Http\Controllers\Api\TransmittalController::class, 'store']);
Route::get('/transmittals', [\App\Http\Controllers\Api\TransmittalController::class, 'index']);
Route::get('/transmittals/{id}', [\App\Http\Controllers\Api\TransmittalController::class, 'show']);
Route::get('/transmittals/{id}/download', [\App\Http\Controllers\Api\TransmittalController::class, 'download']);
Route::post('/transmittals/{id}/approve', [\App\Http\Controllers\Api\TransmittalController::class, 'approve']);
Route::post('/transmittals/{id}/return', [\App\Http\Controllers\Api\TransmittalController::class, 'returnToStaff']);
Route::post('/transmittals/upload-to-drive', [\App\Http\Controllers\Api\TransmittalController::class, 'uploadToDrive']);

/*
|--------------------------------------------------------------------------
| Billings (staff -> director)
|--------------------------------------------------------------------------
*/
Route::post('/billings', [BillingController::class, 'store']);
Route::get('/billings', [BillingController::class, 'index']);
Route::get('/billings/{id}/download', [BillingController::class, 'download']);
Route::post('/billings/{id}/for-review', [BillingController::class, 'forReview']);
Route::post('/billings/{id}/approve', [BillingController::class, 'approve']);
Route::post('/billings/{id}/return', [BillingController::class, 'returnToStaff']);

/*
|--------------------------------------------------------------------------
| Certifications
|--------------------------------------------------------------------------
*/
Route::post('/certifications', [CertificationController::class, 'store']);
Route::get('/certifications', [CertificationController::class, 'index']);
Route::get('/certifications/{id}/download', [CertificationController::class, 'download']);
Route::post('/certifications/{id}/review', [CertificationController::class, 'sendForReview']);
Route::post('/certifications/{id}/approve', [CertificationController::class, 'approve']);
Route::post('/certifications/{id}/return', [CertificationController::class, 'returnToStaff']);

/*
|--------------------------------------------------------------------------
| Fund Utilization Reports (Staff -> Accounting -> Director -> Staff)
|--------------------------------------------------------------------------
*/
Route::post('/fund-utilizations', [\App\Http\Controllers\Api\FundUtilizationReportController::class, 'store']);
Route::get('/fund-utilizations', [\App\Http\Controllers\Api\FundUtilizationReportController::class, 'index']);
Route::get('/fund-utilizations/{id}/download', [\App\Http\Controllers\Api\FundUtilizationReportController::class, 'download']);
Route::post('/fund-utilizations/{id}/send-to-accounting', [\App\Http\Controllers\Api\FundUtilizationReportController::class, 'sendToAccounting']);
Route::post('/fund-utilizations/{id}/send-to-director', [\App\Http\Controllers\Api\FundUtilizationReportController::class, 'sendToDirector']);
Route::post('/fund-utilizations/{id}/return', [\App\Http\Controllers\Api\FundUtilizationReportController::class, 'returnToStaff']);
Route::post('/fund-utilizations/{id}/approve', [\App\Http\Controllers\Api\FundUtilizationReportController::class, 'approve']);

// ADA Reports (Annex 7)
Route::post('/ada-reports', [\App\Http\Controllers\Api\AdaReportController::class, 'store']);
Route::get('/ada-reports', [\App\Http\Controllers\Api\AdaReportController::class, 'index']);
Route::get('/ada-reports/{id}/download', [\App\Http\Controllers\Api\AdaReportController::class, 'download']);
Route::post('/ada-reports/{id}/send-to-accounting', [\App\Http\Controllers\Api\AdaReportController::class, 'sendToAccounting']);
Route::post('/ada-reports/{id}/send-to-director', [\App\Http\Controllers\Api\AdaReportController::class, 'sendToDirector']);
Route::post('/ada-reports/{id}/return', [\App\Http\Controllers\Api\AdaReportController::class, 'returnToStaff']);
Route::post('/ada-reports/{id}/approve', [\App\Http\Controllers\Api\AdaReportController::class, 'approve']);

/*
|--------------------------------------------------------------------------
| Exports (Staff -> Google Drive)
|--------------------------------------------------------------------------
*/
// Protect creation with authentication and lightweight throttling to prevent abuse
Route::middleware(['auth:sanctum','throttle:10,1'])->group(function () {
    Route::post('/exports', [ExportController::class, 'store']);
});

// Listing and detail require authentication (admin role enforced in controller)
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/exports', [ExportController::class, 'index']);
    Route::get('/exports/{id}', [ExportController::class, 'show']);
    Route::get('/exports/{id}/download', [ExportController::class, 'download']);
});

/*
|--------------------------------------------------------------------------
| Application Management (Director/Staff/Admin)
|--------------------------------------------------------------------------
*/
Route::get('/applications', [ApplicationController::class, 'index']);
Route::get('/applications/{id}', [ApplicationController::class, 'show']);
Route::post('/applications/{id}/validate', [ApplicationController::class, 'validateApplication']);
Route::post('/applications/{id}/forward', [ApplicationController::class, 'forwardApplication']);
Route::post('/applications/{id}/reject', [ApplicationController::class, 'rejectApplication']);
Route::get('/staff/dashboard', [ApplicationController::class, 'staffDashboard']);

/*
|--------------------------------------------------------------------------
| Student Submissions (Old)
|--------------------------------------------------------------------------
*/
/*Route::get('/submissions', [SubmissionController::class, 'index']);
Route::post('/submissions', [SubmissionController::class, 'upload']);
Route::put('/submissions/{id}/status', [SubmissionController::class, 'updateStatus']);
*/
//Route::get('/applications', [UploadController::class, 'index']);

/*
|--------------------------------------------------------------------------
| File Uploads (New) - replaces old SubmissionController in future
|--------------------------------------------------------------------------
*/
// File Uploads (Student + Staff)
Route::post('/upload', [UploadController::class, 'upload']); // Student upload
Route::get('/uploads', [UploadController::class, 'index']); // Staff view
Route::get('/uploads/{id}/download', [UploadController::class, 'download']); // Download file
Route::post('/uploads/{id}/return', [UploadController::class, 'returnToStudent']); // Return to student
Route::get('/uploads/{id}/download', [UploadController::class, 'download']); // Staff download

/*
|--------------------------------------------------------------------------
| Excel File Management
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/excel/upload', [\App\Http\Controllers\Api\ExcelController::class, 'upload']);
    Route::get('/excel', [\App\Http\Controllers\Api\ExcelController::class, 'index']);
    Route::get('/excel/{id}/data', [\App\Http\Controllers\Api\ExcelController::class, 'getData']);
    Route::put('/excel/{id}/data', [\App\Http\Controllers\Api\ExcelController::class, 'updateData']);
    Route::get('/excel/{id}/preview', [\App\Http\Controllers\Api\ExcelController::class, 'getHtmlPreview']);
    Route::get('/excel/{id}/pdf', [\App\Http\Controllers\Api\ExcelController::class, 'exportToPdf']);
    Route::delete('/excel/{id}', [\App\Http\Controllers\Api\ExcelController::class, 'delete']);
});

/*
|--------------------------------------------------------------------------
| Endorsed Forms (Staff -> Director)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/endorsed-forms', [\App\Http\Controllers\Api\EndorsedFormController::class, 'index']);
    Route::post('/endorsed-forms', [\App\Http\Controllers\Api\EndorsedFormController::class, 'store']);
    Route::get('/endorsed-forms/{id}', [\App\Http\Controllers\Api\EndorsedFormController::class, 'show']);
    Route::put('/endorsed-forms/{id}', [\App\Http\Controllers\Api\EndorsedFormController::class, 'update']);
    Route::post('/endorsed-forms/{id}/submit', [\App\Http\Controllers\Api\EndorsedFormController::class, 'submit']);
    Route::post('/endorsed-forms/{id}/return', [\App\Http\Controllers\Api\EndorsedFormController::class, 'returnForRevision']);
    Route::post('/endorsed-forms/{id}/approve', [\App\Http\Controllers\Api\EndorsedFormController::class, 'approve']);
    Route::get('/endorsed-forms/{id}/export', [\App\Http\Controllers\Api\EndorsedFormController::class, 'exportXlsx']);
    Route::delete('/endorsed-forms/{id}', [\App\Http\Controllers\Api\EndorsedFormController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| Outgoing Documents (LBC Tracking - Director Only)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/outgoing-documents', [\App\Http\Controllers\Api\OutgoingDocumentController::class, 'index']);
    Route::post('/outgoing-documents', [\App\Http\Controllers\Api\OutgoingDocumentController::class, 'store']);
    Route::get('/outgoing-documents/{id}', [\App\Http\Controllers\Api\OutgoingDocumentController::class, 'show']);
    Route::put('/outgoing-documents/{id}', [\App\Http\Controllers\Api\OutgoingDocumentController::class, 'update']);
    Route::post('/outgoing-documents/{id}/mark-received', [\App\Http\Controllers\Api\OutgoingDocumentController::class, 'markAsReceived']);
    Route::post('/outgoing-documents/{id}/mark-not-received', [\App\Http\Controllers\Api\OutgoingDocumentController::class, 'markAsNotReceived']);
    Route::delete('/outgoing-documents/{id}', [\App\Http\Controllers\Api\OutgoingDocumentController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    // Export Logs Management
    Route::get('/export-logs', [\App\Http\Controllers\Api\Admin\ExportLogController::class, 'index']);
    Route::get('/export-logs/stats', [\App\Http\Controllers\Api\Admin\ExportLogController::class, 'stats']);
    Route::get('/export-logs/{exportLog}', [\App\Http\Controllers\Api\Admin\ExportLogController::class, 'show']);
    Route::post('/export-logs/{exportLog}/retry', [\App\Http\Controllers\Api\Admin\ExportLogController::class, 'retry']);
    Route::post('/export-logs/clear', [\App\Http\Controllers\Api\Admin\ExportLogController::class, 'clear']);
});

/*
|--------------------------------------------------------------------------
| Authenticated User (for Sanctum, optional)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
