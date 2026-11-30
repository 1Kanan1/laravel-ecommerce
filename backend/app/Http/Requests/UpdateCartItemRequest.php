<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\DTOs\UpdateCartItemData;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class UpdateCartItemRequest extends FormRequest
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
            'quantity' => ['required', 'integer', 'min:1'],
        ];
    }

    public function toDto(): UpdateCartItemData
    {
        $data = $this->validated();

        return new UpdateCartItemData(quantity: (int) $data['quantity']);
    }
}
