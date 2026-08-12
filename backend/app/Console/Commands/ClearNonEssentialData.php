<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class ClearNonEssentialData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'data:clear {--force : Force the operation without confirmation}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clear ALL data from the database including seeded users';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        if (!$this->option('force')) {
            if (!$this->confirm('This will delete ALL data including seeded users. Do you want to continue?')) {
                $this->info('Operation cancelled.');
                return 0;
            }
        }

        $this->info('Starting complete data cleanup...');

        try {
            // Disable foreign key checks
            DB::statement('SET FOREIGN_KEY_CHECKS=0');

            // All tables to clear (including users)
            $tablesToClear = [
                'users', // Now clearing users too
                'applications',
                'uploads',
                'transmittals',
                'transmittal_application', // pivot table
                'billings',
                'certifications',
                'fund_utilization_reports',
                'ada_reports',
                'export_logs',
                'endorsed_forms',
                'outgoing_documents',
                'personal_access_tokens', // API tokens
            ];

            $cleared = 0;
            foreach ($tablesToClear as $table) {
                if (Schema::hasTable($table)) {
                    $count = DB::table($table)->count();
                    DB::table($table)->truncate();
                    $this->line("✓ Cleared {$count} records from {$table}");
                    $cleared++;
                }
            }

            // Re-enable foreign key checks
            DB::statement('SET FOREIGN_KEY_CHECKS=1');

            $this->newLine();
            $this->info("✓ Successfully cleared {$cleared} tables!");
            $this->info('✓ All data removed including seeded users');
            
            return 0;

        } catch (\Exception $e) {
            DB::rollBack();
            $this->error('Error: ' . $e->getMessage());
            return 1;
        }
    }
}
