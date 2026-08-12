<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class QuickTestSeeder extends Seeder
{
    public function run(): void
    {
        // Create test users (skip if already exists)
        $users = [
            [
                'user_id' => '2024-12345',
                'name' => 'Juan Dela Cruz',
                'email' => 'juan.delacruz@minsu.edu.ph',
                'section' => 'BSIT 3-A',
                'program' => 'Bachelor of Science in Information Technology',
                'pin' => '1234',
                'role' => 'student',
            ],
            [
                'user_id' => 'STF001',
                'name' => 'Staff User',
                'email' => 'staff@minsu.edu.ph',
                'section' => null,
                'program' => null,
                'pin' => '1111',
                'role' => 'staff',
            ],
            [
                'user_id' => 'DIR001',
                'name' => 'Director User',
                'email' => 'director@minsu.edu.ph',
                'section' => null,
                'program' => null,
                'pin' => '2222',
                'role' => 'director',
            ],
            [
                'user_id' => 'ACC001',
                'name' => 'Accounting User',
                'email' => 'accounting@minsu.edu.ph',
                'section' => null,
                'program' => null,
                'pin' => '3333',
                'role' => 'accounting',
            ],
            [
                'user_id' => 'ADM001',
                'name' => 'Admin User',
                'email' => 'admin@minsu.edu.ph',
                'section' => null,
                'program' => null,
                'pin' => '9999',
                'role' => 'admin',
            ],
        ];

        foreach ($users as $userData) {
            User::create($userData);
        }

        $this->command->info('✓ Created 5 test users');
        $this->command->info('');
        $this->command->info('Test Users:');
        $this->command->info('Student: 2024-12345 / PIN: 1234');
        $this->command->info('Staff: STF001 / PIN: 1111');
        $this->command->info('Director: DIR001 / PIN: 2222');
        $this->command->info('Accounting: ACC001 / PIN: 3333');
        $this->command->info('Admin: ADM001 / PIN: 9999');
    }
}
