<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\CategoryData;
use App\Models\Category;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

final class SaveCategoryRequest extends FormRequest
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
        $category = $this->route('category');

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                static function (
                    string $attribute,
                    mixed $value,
                    Closure $fail,
                ) use ($category): void {
                    if (! is_string($value)) {
                        return;
                    }

                    $exists = Category::query()
                        ->whereRaw('LOWER(name) = ?', [mb_strtolower($value)])
                        ->when(
                            $category instanceof Category,
                            static fn (
                                Builder $query,
                            ): Builder => $query->whereKeyNot($category->id),
                        )
                        ->exists();

                    if ($exists) {
                        $fail('Category name already exists.');
                    }
                },
            ],
            'slug' => [
                'required',
                'string',
                'max:255',
                'alpha_dash:ascii',
                Rule::unique('categories', 'slug')->ignore(
                    $category instanceof Category ? $category->id : null,
                ),
            ],
        ];
    }

    public function toDto(): CategoryData
    {
        $data = $this->validated();

        return new CategoryData(name: $data['name'], slug: $data['slug']);
    }
}
