<?php

declare(strict_types=1);

namespace App\DTOs;

final readonly class AddCartItemData
{
    public function __construct(
        public int $productId,
        public int $quantity,
    ) {}
}
