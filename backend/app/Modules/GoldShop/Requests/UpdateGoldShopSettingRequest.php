<?php

namespace App\Modules\GoldShop\Requests;

use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;

class UpdateGoldShopSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        $store = $this->route('store');

        return $store instanceof Store && $this->user()?->can('gold-shop.access', $store) === true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->currency)) {
            $this->merge(['currency' => strtoupper(trim($this->currency))]);
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'shop_display_name' => ['sometimes', 'nullable', 'string', 'max:150'],
            'currency' => ['sometimes', 'required', 'string', 'size:3', 'regex:/^[A-Z]{3}$/'],
            'default_purity' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:999'],
            'show_product_weight' => ['sometimes', 'boolean'],
            'show_workmanship' => ['sometimes', 'boolean'],
            'show_product_code' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'currency.size' => 'واحد پول باید یک کد سه‌حرفی باشد؛ مثلاً IRT.',
            'currency.regex' => 'واحد پول باید فقط حروف انگلیسی داشته باشد.',
            'default_purity.min' => 'عیار پیش‌فرض باید بین ۱ تا ۹۹۹ باشد.',
            'default_purity.max' => 'عیار پیش‌فرض باید بین ۱ تا ۹۹۹ باشد.',
        ];
    }
}
