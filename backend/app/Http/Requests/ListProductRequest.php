<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\DTOs\ProductFilterData;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class ListProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'category' => ['nullable', 'string', 'max:255'],
            'search' => ['nullable', 'string', 'max:255'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ];
    }

    public function toDto(): ProductFilterData
    {
        $data = $this->validated();

        return new ProductFilterData(
            categorySlug: $data['category'] ?? null,
            search: $data['search'] ?? null,
            perPage: (int) ($data['per_page'] ?? 12),
        );
    }
}
