#!/usr/bin/env php
<?php

echo "=== Google Drive Integration Setup Check ===\n\n";

// Check if we're in the right directory
$envPath = __DIR__ . '/.env';
if (!file_exists($envPath)) {
    echo "❌ Error: .env file not found. Run this from the backend directory.\n";
    exit(1);
}

// Load environment variables
$env = parse_ini_file($envPath);

echo "1. Checking Google Drive Configuration...\n";

// Check GOOGLE_SERVICE_ACCOUNT_JSON
if (isset($env['GOOGLE_SERVICE_ACCOUNT_JSON'])) {
    echo "   ✓ GOOGLE_SERVICE_ACCOUNT_JSON is set\n";
    
    // Replace ${APP_DIR} with actual path
    $jsonPath = str_replace('${APP_DIR}', __DIR__, $env['GOOGLE_SERVICE_ACCOUNT_JSON']);
    
    if (file_exists($jsonPath)) {
        echo "   ✓ Service account JSON file exists at: $jsonPath\n";
        
        // Validate JSON
        $jsonContent = file_get_contents($jsonPath);
        $decoded = json_decode($jsonContent, true);
        
        if ($decoded && isset($decoded['type']) && $decoded['type'] === 'service_account') {
            echo "   ✓ Service account JSON is valid\n";
            echo "   → Service account email: " . ($decoded['client_email'] ?? 'N/A') . "\n";
        } else {
            echo "   ❌ Service account JSON is invalid or corrupted\n";
        }
    } else {
        echo "   ❌ Service account JSON file NOT FOUND at: $jsonPath\n";
        echo "   → You need to create this file with your Google Cloud credentials\n";
    }
} else {
    echo "   ❌ GOOGLE_SERVICE_ACCOUNT_JSON is not set in .env\n";
}

// Check GOOGLE_DRIVE_FOLDER_ID
if (isset($env['GOOGLE_DRIVE_FOLDER_ID']) && !empty($env['GOOGLE_DRIVE_FOLDER_ID'])) {
    echo "   ✓ GOOGLE_DRIVE_FOLDER_ID is set: " . $env['GOOGLE_DRIVE_FOLDER_ID'] . "\n";
} else {
    echo "   ❌ GOOGLE_DRIVE_FOLDER_ID is not set\n";
}

echo "\n2. Checking Queue Configuration...\n";

// Check QUEUE_CONNECTION
if (isset($env['QUEUE_CONNECTION'])) {
    echo "   ✓ QUEUE_CONNECTION: " . $env['QUEUE_CONNECTION'] . "\n";
    
    if ($env['QUEUE_CONNECTION'] === 'database') {
        echo "   → Using database queue driver (recommended)\n";
    }
} else {
    echo "   ❌ QUEUE_CONNECTION is not set\n";
}

echo "\n3. Checking Google API Client...\n";

// Check if composer packages are installed
$composerLock = __DIR__ . '/vendor/composer/installed.json';
if (file_exists($composerLock)) {
    $installed = json_decode(file_get_contents($composerLock), true);
    $packages = $installed['packages'] ?? [];
    
    $hasGoogleClient = false;
    foreach ($packages as $package) {
        if ($package['name'] === 'google/apiclient') {
            $hasGoogleClient = true;
            echo "   ✓ google/apiclient is installed (version: " . $package['version'] . ")\n";
            break;
        }
    }
    
    if (!$hasGoogleClient) {
        echo "   ❌ google/apiclient is NOT installed\n";
        echo "   → Run: composer require google/apiclient\n";
    }
} else {
    echo "   ⚠ Cannot verify composer packages (vendor/composer/installed.json not found)\n";
}

echo "\n4. Checking Database Tables...\n";

// Check if we can connect to database
try {
    require __DIR__ . '/vendor/autoload.php';
    
    $dbHost = $env['DB_HOST'] ?? 'localhost';
    $dbName = $env['DB_DATABASE'] ?? '';
    $dbUser = $env['DB_USERNAME'] ?? 'root';
    $dbPass = $env['DB_PASSWORD'] ?? '';
    
    $pdo = new PDO("mysql:host=$dbHost;dbname=$dbName", $dbUser, $dbPass);
    echo "   ✓ Database connection successful\n";
    
    // Check for required tables
    $tables = ['export_logs', 'transmittals', 'jobs'];
    foreach ($tables as $table) {
        $stmt = $pdo->query("SHOW TABLES LIKE '$table'");
        if ($stmt->rowCount() > 0) {
            echo "   ✓ Table '$table' exists\n";
        } else {
            echo "   ❌ Table '$table' does not exist\n";
        }
    }
    
    // Check for pending jobs
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM jobs");
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    echo "   → Pending queue jobs: " . $result['count'] . "\n";
    
} catch (Exception $e) {
    echo "   ❌ Database connection failed: " . $e->getMessage() . "\n";
}

echo "\n=== Setup Status Summary ===\n\n";

// Determine overall status
$serviceAccountExists = false;
if (isset($env['GOOGLE_SERVICE_ACCOUNT_JSON'])) {
    $jsonPath = str_replace('${APP_DIR}', __DIR__, $env['GOOGLE_SERVICE_ACCOUNT_JSON']);
    $serviceAccountExists = file_exists($jsonPath);
}

if ($serviceAccountExists && isset($env['GOOGLE_DRIVE_FOLDER_ID'])) {
    echo "✅ Configuration is COMPLETE!\n\n";
    echo "To start uploading files to Google Drive:\n";
    echo "1. Start the queue worker:\n";
    echo "   php artisan queue:work\n\n";
    echo "2. In another terminal, start your Laravel server:\n";
    echo "   php artisan serve\n\n";
} else {
    echo "⚠️  Configuration is INCOMPLETE\n\n";
    echo "Next steps:\n\n";
    
    if (!$serviceAccountExists) {
        echo "1. Create Google Service Account:\n";
        echo "   - Go to: https://console.cloud.google.com/\n";
        echo "   - Enable Google Drive API\n";
        echo "   - Create Service Account\n";
        echo "   - Generate JSON key\n";
        echo "   - Save to: storage/app/google-service-account.json\n\n";
        
        echo "2. Share your Drive folder with service account:\n";
        echo "   - Open: https://drive.google.com/drive/folders/" . ($env['GOOGLE_DRIVE_FOLDER_ID'] ?? 'YOUR_FOLDER_ID') . "\n";
        echo "   - Click 'Share'\n";
        echo "   - Add service account email (from JSON)\n";
        echo "   - Set permission to 'Editor'\n\n";
    }
    
    echo "3. Start the queue worker:\n";
    echo "   php artisan queue:work\n\n";
    
    echo "See DRIVE_SETUP_CHECKLIST.md for detailed instructions.\n";
}

echo "\n";
