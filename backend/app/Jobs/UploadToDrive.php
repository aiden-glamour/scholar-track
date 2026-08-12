<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use App\Models\ExportLog;
use Illuminate\Support\Facades\Storage;

class UploadToDrive implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $exportId;

    public function __construct($exportId)
    {
        $this->exportId = $exportId;
    }

    public function handle()
    {
        $export = ExportLog::find($this->exportId);
        if (!$export) return;

        $export->update(['status' => 'processing']);

        $exportable = $export->exportable;

        // try to find a file path / attribute on the related model
        $possible = ['file_path','path','file','filename','file_name','document','excel_path','attachment','filepath'];
        $found = null;
        foreach ($possible as $p) {
            if (isset($exportable->{$p}) && $exportable->{$p}) {
                $found = $exportable->{$p};
                break;
            }
        }

        if (!$found) {
            // Attempt common download attributes or a storage relation
            if (method_exists($exportable, 'getFilePath')) {
                $found = $exportable->getFilePath();
            }
        }

        if (!$found) {
            $export->update(['status' => 'failed', 'error' => 'No file attribute found for exportable']);
            return;
        }

        // Read file content from storage (assume public disk or full path)
        try {
            if (Storage::disk('public')->exists($found)) {
                // optional size guard
                $size = Storage::disk('public')->size($found) ?? null;
                $max = env('EXPORT_MAX_BYTES', 52428800); // default 50MB
                if ($size !== null && $size > $max) {
                    $export->update(['status' => 'failed', 'error' => "File too large ({$size} bytes). Max allowed: {$max} bytes"]);
                    return;
                }

                $content = Storage::disk('public')->get($found);
                // Determine mime type from content using finfo (safe and avoids adapter-specific methods)
                $mime = null;
                if (function_exists('finfo_open')) {
                    $finfo = finfo_open(FILEINFO_MIME_TYPE);
                    if ($finfo) {
                        $mime = finfo_buffer($finfo, $content);
                        finfo_close($finfo);
                    }
                }
                if (!$mime) $mime = 'application/octet-stream';
                $filename = basename($found);
            } else if (file_exists($found)) {
                $size = filesize($found) ?? null;
                $max = env('EXPORT_MAX_BYTES', 52428800);
                if ($size !== null && $size > $max) {
                    $export->update(['status' => 'failed', 'error' => "File too large ({$size} bytes). Max allowed: {$max} bytes"]);
                    return;
                }

                $content = file_get_contents($found);
                if (function_exists('mime_content_type')) {
                    $mime = mime_content_type($found) ?: 'application/octet-stream';
                } else {
                    $finfo = finfo_open(FILEINFO_MIME_TYPE);
                    $mime = $finfo ? finfo_file($finfo, $found) : 'application/octet-stream';
                    if ($finfo) finfo_close($finfo);
                }
                $filename = basename($found);
            } else {
                $export->update(['status' => 'failed', 'error' => 'File not found on disk: ' . $found]);
                return;
            }
        } catch (\Exception $e) {
            $export->update(['status' => 'failed', 'error' => 'Failed to read file: ' . $e->getMessage()]);
            return;
        }

        // If google client is not installed, fail gracefully with a helpful message
        if (!class_exists('\\Google_Client') || !class_exists('\\Google_Service_Drive')) {
            $export->update(['status' => 'failed', 'error' => 'google/apiclient not installed. Run: composer require google/apiclient']);
            return;
        }

        try {
            // instantiate via variable to avoid static-analysis errors in environments without the package
            $clientClass = '\\Google_Client';
            $driveClass = '\\Google_Service_Drive';
            $driveFileClass = '\\Google_Service_Drive_DriveFile';

            $client = new $clientClass();
            $jsonPath = config('services.google.service_account_json_path') ?: env('GOOGLE_SERVICE_ACCOUNT_JSON');
            if (!$jsonPath) {
                $export->update(['status' => 'failed', 'error' => 'Google service account not configured (GOOGLE_SERVICE_ACCOUNT_JSON)']);
                return;
            }

            // allow passing JSON content directly (safe for PHP versions without str_starts_with)
            if (is_string($jsonPath) && isset($jsonPath[0]) && $jsonPath[0] === '{') {
                $client->setAuthConfig(json_decode($jsonPath, true));
            } else {
                $client->setAuthConfig($jsonPath);
            }

            // use scope string to avoid referencing class constants directly
            $client->addScope('https://www.googleapis.com/auth/drive.file');
            $service = new $driveClass($client);

            $fileMetadata = new $driveFileClass([
                'name' => $filename,
            ]);

            if ($folder = env('GOOGLE_DRIVE_FOLDER_ID')) {
                $fileMetadata->setParents([$folder]);
            }

            $result = $service->files->create($fileMetadata, [
                'data' => $content,
                'mimeType' => $mime,
                'uploadType' => 'multipart',
                'fields' => 'id,webViewLink,webContentLink',
            ]);

            $gdriveId = $result->id ?? null;
            $gdriveLink = $result->webViewLink ?? $result->webContentLink ?? null;

            $export->update([
                'status' => 'success',
                'gdrive_file_id' => $gdriveId,
                'gdrive_link' => $gdriveLink,
            ]);
        } catch (\Exception $e) {
            $export->update(['status' => 'failed', 'error' => 'Drive upload failed: ' . $e->getMessage()]);
            return;
        }
    }
}
