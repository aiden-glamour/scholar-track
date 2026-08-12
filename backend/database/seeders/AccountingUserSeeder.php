<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AccountingUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::create([
            'user_id' => 'ACC001',
            'name' => 'Accounting Officer',
            'email' => 'accounting@test.com',
            'pin' => '1234', // 4-digit PIN
            'role' => 'accounting',
        ]);

        $this->command->info('Accounting user created successfully!');
        $this->command->info('Login credentials: user_id=ACC001, pin=1234');
    }
}
