<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\EndorsedForm;
use App\Models\Transmittal;
use App\Models\ExportLog;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use Illuminate\Support\Facades\Log;

class EndorsedFormController extends Controller
{
    // List forms: staff sees own, director sees submitted/all
    public function index(Request $request)
    {
        try {
            $user = $request->user();

            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);
            }

            if ($user->role === 'director') {
                // directors can filter by status
                $query = EndorsedForm::query();
                if ($request->has('status')) $query->where('status', $request->status);
                $forms = $query->latest()->paginate(20);
            } else if ($user->role === 'admin') {
                $forms = EndorsedForm::latest()->paginate(20);
            } else {
                $forms = EndorsedForm::where('created_by', $user->id)->latest()->paginate(20);
            }

            return response()->json(['success' => true, 'data' => $forms]);
        } catch (\Exception $e) {
            // log full exception to help debugging 500s
            Log::error('EndorsedFormController@index error: ' . $e->getMessage(), ['exception' => $e]);
            return response()->json(['success' => false, 'message' => 'Failed to load endorsed forms', 'error' => $e->getMessage()], 500);
        }
    }

    // Create a new form (upload template optional)
    public function store(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);
            }

            $request->validate([
                'title' => 'sometimes|string',
                'template' => 'sometimes|file|mimes:xlsx,xls,csv',
                'data' => 'sometimes|array'
            ]);

            $templateName = null;
            $templatePath = null;
            $data = $request->input('data', []);

            if ($request->hasFile('template')) {
                $file = $request->file('template');
                $templateName = time() . '_' . $file->getClientOriginalName();
                $templatePath = $file->storeAs('endorsed_templates', $templateName, 'public');

                // Parse template into array if no data provided
                if (empty($data)) {
                    $fullPath = Storage::disk('public')->path($templatePath);
                    $spreadsheet = IOFactory::load($fullPath);
                    $sheet = $spreadsheet->getActiveSheet();
                    $data = $sheet->toArray(null, true, true, false);
                }
            }

            $form = EndorsedForm::create([
                'created_by' => $user->id,
                'title' => $request->input('title'),
                'template_name' => $templateName,
                'template_path' => $templatePath,
                'data' => $data,
                'status' => 'draft',
            ]);

            return response()->json(['success' => true, 'data' => $form], 201);
        } catch (\Exception $e) {
            Log::error('EndorsedFormController@store error: ' . $e->getMessage(), ['exception' => $e]);
            return response()->json(['success' => false, 'message' => 'Failed to create endorsed form', 'error' => $e->getMessage()], 500);
        }
    }

    public function show($id)
    {
        $form = EndorsedForm::findOrFail($id);
        return response()->json(['success' => true, 'data' => $form]);
    }

    // Autosave/update
    public function update(Request $request, $id)
    {
        $form = EndorsedForm::findOrFail($id);
        $user = $request->user();
        if (!$user) return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);

        if ($form->created_by !== $user->id && $user->role !== 'admin') {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        if ($form->status !== 'draft' && $form->status !== 'returned') {
            return response()->json(['error' => 'Cannot edit a submitted or approved form'], 403);
        }

        $request->validate(['data' => 'required|array']);

        $form->data = $request->input('data');
        $form->title = $request->input('title', $form->title);
        $form->save();

        return response()->json(['success' => true, 'data' => $form]);
    }

    public function submit(Request $request, $id)
    {
        $form = EndorsedForm::findOrFail($id);
        $user = $request->user();
        if (!$user) return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);

        if ($form->created_by !== $user->id) {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        $form->status = 'submitted';
        $form->submitted_at = now();
        $form->save();

        // TODO: notify director(s)

        // Additionally, create a Transmittal record so directors can see the submitted form in Transmittals review
        try {
            $data = $form->data ?? [];
            // build spreadsheet from AOA
            $spreadsheet = new Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();
            $rowNum = 1;
            foreach ($data as $r) {
                $col = 1;
                foreach ($r as $cell) {
                    $coord = Coordinate::stringFromColumnIndex($col) . $rowNum;
                    $sheet->setCellValue($coord, $cell);
                    $col++;
                }
                $rowNum++;
            }

            $fileName = 'endorsed_form_' . $form->id . '_' . time() . '.xlsx';
            $path = 'transmittals/' . $fileName;
            $fullPath = Storage::disk('public')->path($path);
            $dir = dirname($fullPath);
            if (!file_exists($dir)) mkdir($dir, 0755, true);

            $writer = new Xlsx($spreadsheet);
            $writer->save($fullPath);

            // create transmittal record
            $transmittal = Transmittal::create([
                'staff_id' => $form->created_by,
                'filename' => $fileName,
                'filepath' => $path,
                'status' => 'Pending'
            ]);

            // create export log (do this first so it's always available for preview/download)
            $exportLog = ExportLog::create([
                'user_id' => $form->created_by,
                'exportable_type' => Transmittal::class,
                'exportable_id' => $transmittal->id,
                'action' => 'send',
                'status' => 'success',
                'meta' => [
                    'local_path' => $path,
                    'original_filename' => $fileName,
                ],
            ]);

            // attempt to attach application IDs if present in first column of data rows (non-blocking)
            try {
                $appIds = [];
                if (is_array($data) && count($data) > 1) {
                    for ($i = 1; $i < count($data); $i++) {
                        $val = $data[$i][0] ?? null;
                        if (is_numeric($val)) $appIds[] = intval($val);
                    }
                }
                if (!empty($appIds)) {
                    // verify IDs exist before attaching to avoid foreign key errors
                    $existingIds = \App\Models\Application::whereIn('id', $appIds)->pluck('id')->toArray();
                    if (!empty($existingIds)) {
                        $transmittal->applications()->attach($existingIds);
                    }
                }
            } catch (\Exception $attachErr) {
                Log::warning('Failed to attach applications to transmittal: ' . $attachErr->getMessage());
            }

            // attach export_log_id for frontend convenience
            $transData = $transmittal->toArray();
            $transData['export_log_id'] = $exportLog->id;
        } catch (\Exception $e) {
            Log::error('EndorsedFormController@submit transmittal creation failed: ' . $e->getMessage(), ['exception' => $e]);
            // do not fail the submit; just return the form response
            return response()->json(['success' => true, 'data' => $form]);
        }

        return response()->json(['success' => true, 'data' => $form, 'transmittal' => $transData], 200);
    }

    public function returnForRevision(Request $request, $id)
    {
        $request->validate(['comment' => 'required|string']);
        $form = EndorsedForm::findOrFail($id);
        $user = $request->user();
        if (!$user) return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);

        if ($user->role !== 'director' && $user->role !== 'admin') {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        $comments = $form->comments ?? [];
        $comments[] = ['by' => $user->id, 'role' => $user->role, 'comment' => $request->comment, 'at' => now()->toDateTimeString()];
        $form->comments = $comments;
        $form->status = 'returned';
        $form->director_id = $user->id;
        $form->reviewed_at = now();
        $form->save();

        return response()->json(['success' => true, 'data' => $form]);
    }

    public function approve(Request $request, $id)
    {
        $form = EndorsedForm::findOrFail($id);
        $user = $request->user();
        if (!$user) return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);

        if ($user->role !== 'director' && $user->role !== 'admin') {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        $form->status = 'approved';
        $form->director_id = $user->id;
        $form->approved_at = now();
        $form->save();

        return response()->json(['success' => true, 'data' => $form]);
    }

    public function exportXlsx($id)
    {
        $form = EndorsedForm::findOrFail($id);
        // guard unauthenticated callers
        // note: $request isn't available here so this method should be protected by auth middleware in routes

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        $data = $form->data ?? [];
        $row = 1;
        foreach ($data as $r) {
            $col = 1;
            foreach ($r as $cell) {
                // Use Coordinate::stringFromColumnIndex to build A1-style coordinate
                $coord = Coordinate::stringFromColumnIndex($col) . $row;
                $sheet->setCellValue($coord, $cell);
                $col++;
            }
            $row++;
        }

        $fileName = 'endorsed_form_' . $form->id . '_' . time() . '.xlsx';
        $path = 'endorsed_exports/' . $fileName;
        $fullPath = Storage::disk('public')->path($path);
        $dir = dirname($fullPath);
        if (!file_exists($dir)) mkdir($dir, 0755, true);

        $writer = new Xlsx($spreadsheet);
        $writer->save($fullPath);

        return response()->download($fullPath, $fileName, ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);
    }

    // Delete a form (soft delete by removing record)
    public function destroy(Request $request, $id)
    {
        $form = EndorsedForm::findOrFail($id);

        $user = $request->user();
        if (!$user) return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);

        if ($form->created_by !== $user->id && $user->role !== 'admin') {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        // delete template file if exists
        if ($form->template_path && Storage::disk('public')->exists($form->template_path)) {
            Storage::disk('public')->delete($form->template_path);
        }

        $form->delete();

        return response()->json(['success' => true, 'message' => 'Form deleted']);
    }
}
