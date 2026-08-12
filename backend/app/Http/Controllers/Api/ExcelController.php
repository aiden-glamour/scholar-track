<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Writer\Pdf\Mpdf;
use PhpOffice\PhpSpreadsheet\Writer\Html;
use App\Models\ExportLog;

class ExcelController extends Controller
{
    /**
     * Upload an Excel file
     */
    public function upload(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv|max:20480', // 20MB
            'user_id' => 'required|exists:users,id',
            'type' => 'sometimes|string',
            'description' => 'sometimes|string'
        ]);

        try {
            $file = $request->file('file');
            $fileName = time() . '_' . $file->getClientOriginalName();
            $filePath = $file->storeAs('excel_files', $fileName, 'public');

            // Create export log for tracking
            $exportLog = ExportLog::create([
                'user_id' => $request->user_id,
                'exportable_type' => 'App\Models\ExcelFile',
                'exportable_id' => null,
                'action' => 'upload',
                'status' => 'success',
                'meta' => [
                    'local_path' => $filePath,
                    'original_filename' => $file->getClientOriginalName(),
                    'type' => $request->input('type', 'general'),
                    'description' => $request->input('description', ''),
                    'size' => $file->getSize(),
                ],
            ]);

            return response()->json([
                'success' => true,
                'message' => 'File uploaded successfully',
                'data' => [
                    'export_log_id' => $exportLog->id,
                    'filename' => $fileName,
                    'filepath' => $filePath,
                ]
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Upload failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get Excel data as JSON for preview/editing
     */
    public function getData($id)
    {
        try {
            $exportLog = ExportLog::findOrFail($id);
            $filePath = $exportLog->meta['local_path'] ?? null;

            if (!$filePath || !Storage::disk('public')->exists($filePath)) {
                return response()->json(['error' => 'File not found'], 404);
            }

            $fullPath = Storage::disk('public')->path($filePath);
            $spreadsheet = IOFactory::load($fullPath);
            $sheet = $spreadsheet->getActiveSheet();

            // Convert to array
            $data = $sheet->toArray(null, true, true, true);

            // Get cell styles and formatting
            $highestRow = $sheet->getHighestRow();
            $highestColumn = $sheet->getHighestColumn();

            $formattedData = [];
            foreach ($data as $rowIndex => $row) {
                $formattedRow = [];
                foreach ($row as $colIndex => $value) {
                    $cell = $sheet->getCell($colIndex . $rowIndex);
                    $formattedRow[] = [
                        'value' => $value,
                        'formatted' => $cell->getFormattedValue(),
                        'style' => [
                            'bold' => $cell->getStyle()->getFont()->getBold(),
                            'italic' => $cell->getStyle()->getFont()->getItalic(),
                            'color' => $cell->getStyle()->getFont()->getColor()->getRGB(),
                            'bgColor' => $cell->getStyle()->getFill()->getStartColor()->getRGB(),
                        ]
                    ];
                }
                $formattedData[] = $formattedRow;
            }

            return response()->json([
                'success' => true,
                'data' => $formattedData,
                'metadata' => [
                    'rows' => $highestRow,
                    'columns' => $highestColumn,
                    'sheetName' => $sheet->getTitle(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update Excel data (edit cells, add/remove rows)
     */
    public function updateData(Request $request, $id)
    {
        $request->validate([
            'data' => 'required|array',
            'data.*' => 'array',
        ]);

        try {
            $exportLog = ExportLog::findOrFail($id);
            $filePath = $exportLog->meta['local_path'] ?? null;

            if (!$filePath || !Storage::disk('public')->exists($filePath)) {
                return response()->json(['error' => 'File not found'], 404);
            }

            $fullPath = Storage::disk('public')->path($filePath);
            $spreadsheet = IOFactory::load($fullPath);
            $sheet = $spreadsheet->getActiveSheet();

            // Clear existing data
            $sheet->removeRow(1, $sheet->getHighestRow());

            // Write new data
            $data = $request->input('data');
            $rowIndex = 1;
            foreach ($data as $row) {
                $colIndex = 'A';
                foreach ($row as $cellData) {
                    $cellValue = is_array($cellData) ? ($cellData['value'] ?? '') : $cellData;
                    $sheet->setCellValue($colIndex . $rowIndex, $cellValue);
                    $colIndex++;
                }
                $rowIndex++;
            }

            // Save the updated file
            $writer = new Xlsx($spreadsheet);
            $writer->save($fullPath);

            // Update export log
            $meta = $exportLog->meta;
            $meta['last_edited'] = now()->toDateTimeString();
            $meta['edited_by'] = $request->input('user_id');
            $exportLog->update(['meta' => $meta]);

            return response()->json([
                'success' => true,
                'message' => 'File updated successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export Excel as PDF
     */
    public function exportToPdf($id)
    {
        try {
            $exportLog = ExportLog::findOrFail($id);
            $filePath = $exportLog->meta['local_path'] ?? null;

            if (!$filePath || !Storage::disk('public')->exists($filePath)) {
                return response()->json(['error' => 'File not found'], 404);
            }

            $fullPath = Storage::disk('public')->path($filePath);
            $spreadsheet = IOFactory::load($fullPath);

            // Set PDF writer
            $writer = new \PhpOffice\PhpSpreadsheet\Writer\Pdf\Dompdf($spreadsheet);
            
            // Generate PDF filename
            $originalName = $exportLog->meta['original_filename'] ?? 'document';
            $pdfName = pathinfo($originalName, PATHINFO_FILENAME) . '_' . time() . '.pdf';
            $pdfPath = 'pdf_exports/' . $pdfName;
            
            // Ensure directory exists
            $pdfFullPath = Storage::disk('public')->path($pdfPath);
            $pdfDir = dirname($pdfFullPath);
            if (!file_exists($pdfDir)) {
                mkdir($pdfDir, 0755, true);
            }

            // Save PDF
            $writer->save($pdfFullPath);

            // Return PDF file for download
            return response()->download($pdfFullPath, $pdfName, [
                'Content-Type' => 'application/pdf',
            ])->deleteFileAfterSend(false);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get HTML preview of Excel file
     */
    public function getHtmlPreview($id)
    {
        try {
            $exportLog = ExportLog::findOrFail($id);
            $filePath = $exportLog->meta['local_path'] ?? null;

            if (!$filePath || !Storage::disk('public')->exists($filePath)) {
                return response()->json(['error' => 'File not found'], 404);
            }

            $fullPath = Storage::disk('public')->path($filePath);
            $spreadsheet = IOFactory::load($fullPath);

            // Convert to HTML
            $writer = new Html($spreadsheet);
            $html = $writer->generateHTMLAll();

            return response()->json([
                'success' => true,
                'html' => $html
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete Excel file
     */
    public function delete($id)
    {
        try {
            $exportLog = ExportLog::findOrFail($id);
            $filePath = $exportLog->meta['local_path'] ?? null;

            if ($filePath && Storage::disk('public')->exists($filePath)) {
                Storage::disk('public')->delete($filePath);
            }

            $exportLog->update(['status' => 'deleted']);

            return response()->json([
                'success' => true,
                'message' => 'File deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * List all Excel files
     */
    public function index(Request $request)
    {
        try {
            $query = ExportLog::with('user:id,name,email')
                ->where('action', 'upload')
                ->whereNotNull('meta->local_path');

            // Filter by user if specified
            if ($request->has('user_id')) {
                $query->where('user_id', $request->user_id);
            }

            // Filter by type if specified
            if ($request->has('type')) {
                $query->whereJsonContains('meta->type', $request->type);
            }

            $files = $query->latest()->paginate(20);

            return response()->json([
                'success' => true,
                'data' => $files
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage()
            ], 500);
        }
    }
}