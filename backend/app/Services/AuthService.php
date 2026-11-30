<?php

declare(strict_types=1);

namespace App\Services;

use App\DTOs\RegisterUserData;
use App\Models\User;

final class AuthService
{
    public function register(RegisterUserData $data): User
    {
        return User::create([
            'name' => $data->name,
            'email' => $data->email,
            'password' => $data->password,
        ])->refresh();
    }
}
