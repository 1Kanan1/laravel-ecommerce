<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\ProductData;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

final class SaveProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    #[\Override]
    protected function prepareForValidation(): void
    {
        $slug = $this->input('slug');
        $name = $this->input('name');

        if (($slug === null || $slug === '') && is_string($name)) {
            $this->merge([
                'slug' => Str::slug($name),
            ]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash:ascii'],
            'description' => ['nullable', 'string'],
            'price_cents' => ['required', 'integer', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function toDto(): ProductData
    {
        $data = $this->validated();

        return new ProductData(
            categoryId: (int) $data['category_id'],
            name: $data['name'],
            slug: $data['slug'],
            priceCents: (int) $data['price_cents'],
            stockQuantity: (int) $data['stock_quantity'],
            description: $data['description'] ?? null,
            imageUrl: $data['image_url'] ?? null,
            isActive: (bool) ($data['is_active'] ?? true),
        );
    }
}
