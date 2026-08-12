<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Application>
 */
class ApplicationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $statuses = ['Pending', 'Validated', 'Forwarded', 'Rejected'];

        return [
            //
            'name' => $this->faker->name(),
            'course' => $this->faker->randomElement(['BSIT', 'BSCS', 'BSEd', 'BSBA']),
            'scholarship' => $this->faker->randomElement(['TDP', 'CHED', 'DOST']),
            'status' => $this->faker->randomElement($statuses),
        ];
    }
}
