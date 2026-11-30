<?php

declare(strict_types=1);

namespace App\DTOs;

final readonly class CategoryData
{
    public function __construct(
        public string $name,
        public string $slug,
    ) {}
}
