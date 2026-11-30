<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\DTOs\AddCartItemData;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class AddCartItemRequest extends FormRequest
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
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ];
    }

    public function toDto(): AddCartItemData
    {
        $data = $this->validated();

        return new AddCartItemData(
            productId: (int) $data['product_id'],
            quantity: (int) $data['quantity'],
        );
    }
}
