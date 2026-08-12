<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'user_id' => 'ADM001',
                'name' => 'Admin User',
                'email' => 'admin@minsu.edu.ph',
                'pin' => '1234',
                'role' => 'admin',
            ],
            [
                'user_id' => 'DIR001',
                'name' => 'Director User',
                'email' => 'director@minsu.edu.ph',
                'pin' => '2345',
                'role' => 'director',
            ],
            [
                'user_id' => 'STF001',
                'name' => 'Staff User',
                'email' => 'staff@minsu.edu.ph',
                'pin' => '3456',
                'role' => 'staff',
            ],
            [
                'user_id' => 'STD001',
                'name' => 'Student User',
                'email' => 'student@minsu.edu.ph',
                'pin' => '4567',
                'role' => 'student',
            ],
        ];

        foreach ($users as $u) {
            // Use updateOrInsert so seeding is idempotent and won't fail on duplicate keys
            DB::table('users')->updateOrInsert(
                ['user_id' => $u['user_id']],
                array_merge($u, [
                    'remember_token' => Str::random(10),
                    'updated_at' => now(),
                    'created_at' => now(),
                ])
            );
        }
    }
}
