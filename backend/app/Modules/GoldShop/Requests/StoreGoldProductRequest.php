<?php

namespace App\Modules\GoldShop\Requests;

use App\Models\Store;
use App\Modules\GoldShop\Models\GoldProduct;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreGoldProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        $store = $this->route('store');

        return $store instanceof Store && $this->user()?->can('gold-shop.access', $store) === true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->slug)) {
            $this->merge(['slug' => strtolower(trim($this->slug))]);
        }
        if ($this->has('product_code') && is_string($this->product_code)) {
            $code = trim($this->product_code);
            $this->merge(['product_code' => $code === '' ? null : $code]);
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $store = $this->route('store');
        $storeId = $store instanceof Store ? $store->id : 0;

        return [
            'category_id' => [
                'nullable', 'integer',
                Rule::exists('gold_categories', 'id')->where(fn ($query) => $query->where('store_id', $storeId)),
            ],
            'name' => ['required', 'string', 'max:150'],
            'slug' => [
                'required', 'string', 'max:150',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('gold_products', 'slug')->where(fn ($query) => $query->where('store_id', $storeId)->whereNull('deleted_at')),
            ],
            'description' => ['nullable', 'string', 'max:5000'],
            'product_code' => [
                'nullable', 'string', 'max:100',
                Rule::unique('gold_products', 'product_code')->where(fn ($query) => $query->where('store_id', $storeId)->whereNull('deleted_at')),
            ],
            'weight' => ['required', 'numeric', 'gt:0', 'decimal:0,3', 'max:999999999'],
            'purity' => ['required', 'integer', 'min:1', 'max:999'],
            'workmanship_type' => ['required', Rule::in(GoldProduct::WORKMANSHIP_TYPES)],
            'workmanship_value' => ['required', 'numeric', 'min:0', 'decimal:0,3', 'max:99999999999'],
            'stone_description' => ['nullable', 'string', 'max:3000'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:100000'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                if ($this->input('workmanship_type') === GoldProduct::WORKMANSHIP_PERCENTAGE
                    && (float) $this->input('workmanship_value') > 100) {
                    $validator->errors()->add('workmanship_value', 'اجرت درصدی نمی‌تواند بیشتر از ۱۰۰ درصد باشد.');
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'نام محصول را وارد کنید.',
            'slug.required' => 'نشانه (slug) محصول را وارد کنید.',
            'slug.regex' => 'نشانه فقط می‌تواند حروف کوچک انگلیسی، عدد و خط تیره داشته باشد.',
            'slug.unique' => 'این نشانه در همین وب‌سایت قبلاً ثبت شده است.',
            'product_code.unique' => 'این کد محصول در همین وب‌سایت قبلاً ثبت شده است.',
            'category_id.exists' => 'دسته‌بندی انتخاب‌شده باید متعلق به همین وب‌سایت باشد.',
            'weight.decimal' => 'وزن حداکثر می‌تواند ۳ رقم اعشار داشته باشد.',
            'purity.min' => 'عیار باید بین ۱ تا ۹۹۹ باشد.',
            'purity.max' => 'عیار باید بین ۱ تا ۹۹۹ باشد.',
            'workmanship_type.in' => 'نوع اجرت معتبر نیست.',
            'workmanship_value.decimal' => 'مقدار اجرت حداکثر می‌تواند ۳ رقم اعشار داشته باشد.',
        ];
    }
}
