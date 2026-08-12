<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OutgoingDocument;
use App\Models\Billing;
use App\Models\Certification;
use App\Models\FundUtilizationReport;
use App\Models\AdaReport;
use App\Models\Transmittal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class OutgoingDocumentController extends Controller
{
    /**
     * Get all outgoing documents
     */
    public function index()
    {
        $documents = OutgoingDocument::orderBy('created_at', 'desc')->get();
        
        return response()->json([
            'success' => true,
            'data' => $documents
        ]);
    }

    /**
     * Store a new outgoing document
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'document_type' => 'required|in:billing,certification,fund_utilization,ada_report,transmittal',
            'document_id' => 'required|integer',
            'tracking_number' => 'nullable|string|max:255',
            'recipient_name' => 'required|string|max:255',
            'recipient_address' => 'required|string',
            'date_sent' => 'nullable|date',
            'notes' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Get filename from related document
        $filename = $this->getDocumentFilename($request->document_type, $request->document_id);

        $document = OutgoingDocument::create([
            'document_type' => $request->document_type,
            'document_id' => $request->document_id,
            'tracking_number' => $request->tracking_number,
            'recipient_name' => $request->recipient_name,
            'recipient_address' => $request->recipient_address,
            'date_sent' => $request->date_sent ?: now()->toDateString(),
            'notes' => $request->notes,
            'filename' => $filename
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Outgoing document added successfully',
            'data' => $document
        ], 201);
    }

    /**
     * Get a specific outgoing document
     */
    public function show($id)
    {
        $document = OutgoingDocument::find($id);

        if (!$document) {
            return response()->json([
                'success' => false,
                'message' => 'Document not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $document
        ]);
    }

    /**
     * Update an outgoing document
     */
    public function update(Request $request, $id)
    {
        $document = OutgoingDocument::find($id);

        if (!$document) {
            return response()->json([
                'success' => false,
                'message' => 'Document not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'tracking_number' => 'nullable|string|max:255',
            'recipient_name' => 'sometimes|required|string|max:255',
            'recipient_address' => 'sometimes|required|string',
            'date_sent' => 'nullable|date',
            'notes' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $document->update($request->only([
            'tracking_number',
            'recipient_name',
            'recipient_address',
            'date_sent',
            'notes'
        ]));

        return response()->json([
            'success' => true,
            'message' => 'Document updated successfully',
            'data' => $document
        ]);
    }

    /**
     * Mark document as received
     */
    public function markAsReceived(Request $request, $id)
    {
        $document = OutgoingDocument::find($id);

        if (!$document) {
            return response()->json([
                'success' => false,
                'message' => 'Document not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'received_by' => 'nullable|string|max:255',
            'date_received' => 'nullable|date'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $document->update([
            'is_received' => true,
            'date_received' => $request->date_received ?: now()->toDateString(),
            'received_by' => $request->received_by
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Document marked as received',
            'data' => $document
        ]);
    }

    /**
     * Mark document as not received (undo)
     */
    public function markAsNotReceived($id)
    {
        $document = OutgoingDocument::find($id);

        if (!$document) {
            return response()->json([
                'success' => false,
                'message' => 'Document not found'
            ], 404);
        }

        $document->update([
            'is_received' => false,
            'date_received' => null,
            'received_by' => null
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Document marked as not received',
            'data' => $document
        ]);
    }

    /**
     * Delete an outgoing document
     */
    public function destroy($id)
    {
        $document = OutgoingDocument::find($id);

        if (!$document) {
            return response()->json([
                'success' => false,
                'message' => 'Document not found'
            ], 404);
        }

        $document->delete();

        return response()->json([
            'success' => true,
            'message' => 'Document removed from tracking'
        ]);
    }

    /**
     * Helper function to get filename from related document
     */
    private function getDocumentFilename($type, $id)
    {
        switch ($type) {
            case 'billing':
                $doc = Billing::find($id);
                return $doc ? $doc->filename : null;
            
            case 'certification':
                $doc = Certification::find($id);
                return $doc ? $doc->filename : null;
            
            case 'fund_utilization':
                $doc = FundUtilizationReport::find($id);
                return $doc ? $doc->filename : null;
            
            case 'ada_report':
                $doc = AdaReport::find($id);
                return $doc ? $doc->filename : null;
            
            case 'transmittal':
                $doc = Transmittal::find($id);
                return $doc ? $doc->filename : null;
            
            default:
                return null;
        }
    }
}
