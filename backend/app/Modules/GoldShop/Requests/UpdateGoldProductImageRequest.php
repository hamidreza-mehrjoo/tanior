<?php

namespace App\Modules\GoldShop\Requests;

use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;

class UpdateGoldProductImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $store = $this->route('store');

        return $store instanceof Store && $this->user()?->can('gold-shop.access', $store) === true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'alt_text' => ['sometimes', 'nullable', 'string', 'max:255'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:100000'],
            'is_primary' => ['sometimes', 'boolean'],
        ];
    }
}
