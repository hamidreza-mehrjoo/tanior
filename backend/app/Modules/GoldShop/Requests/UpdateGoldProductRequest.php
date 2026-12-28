<?php

namespace App\Modules\GoldShop\Requests;

use App\Models\Store;
use App\Modules\GoldShop\Models\GoldProduct;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateGoldProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        $store = $this->route('store');

        return $store instanceof Store && $this->user()?->can('gold-shop.access', $store) === true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('slug') && is_string($this->slug)) {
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
        $product = $this->route('product');
        $storeId = $store instanceof Store ? $store->id : 0;
        $productId = $product instanceof GoldProduct ? $product->id : null;

        return [
            'category_id' => [
                'sometimes', 'nullable', 'integer',
                Rule::exists('gold_categories', 'id')->where(fn ($query) => $query->where('store_id', $storeId)),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'slug' => [
                'sometimes', 'required', 'string', 'max:150',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('gold_products', 'slug')
                    ->where(fn ($query) => $query->where('store_id', $storeId)->whereNull('deleted_at'))
                    ->ignore($productId),
            ],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'product_code' => [
                'sometimes', 'nullable', 'string', 'max:100',
                Rule::unique('gold_products', 'product_code')
                    ->where(fn ($query) => $query->where('store_id', $storeId)->whereNull('deleted_at'))
                    ->ignore($productId),
            ],
            'weight' => ['sometimes', 'required', 'numeric', 'gt:0', 'decimal:0,3', 'max:999999999'],
            'purity' => ['sometimes', 'required', 'integer', Rule::in([750, 999])],
            'workmanship_type' => ['sometimes', 'required', Rule::in([GoldProduct::WORKMANSHIP_PERCENTAGE])],
            'workmanship_value' => ['sometimes', 'required', 'numeric', 'min:0', 'max:100', 'decimal:0,3'],
            'tax_percent' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100', 'decimal:0,2'],
            'sale_profit' => ['sometimes', 'nullable', 'numeric', 'min:0', 'decimal:0,2', 'max:999999999999'],
            'accessories' => ['sometimes', 'nullable', 'numeric', 'min:0', 'decimal:0,2', 'max:999999999999'],
            'stone_description' => ['sometimes', 'nullable', 'string', 'max:3000'],
            'is_active' => ['sometimes', 'boolean'],
            'is_available' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:100000'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $product = $this->route('product');
                if (! $product instanceof GoldProduct) {
                    return;
                }

                $value = $this->input('workmanship_value', $product->workmanship_value);

                if ((float) $value > 100) {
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
            'purity.in' => 'عیار فقط می‌تواند ۱۸ (۷۵۰) یا ۲۴ (۹۹۹) باشد.',
            'purity.integer' => 'عیار فقط می‌تواند ۱۸ (۷۵۰) یا ۲۴ (۹۹۹) باشد.',
            'workmanship_type.in' => 'نوع اجرت همیشه درصدی است.',
            'workmanship_value.decimal' => 'مقدار اجرت حداکثر می‌تواند ۳ رقم اعشار داشته باشد.',
            'workmanship_value.max' => 'اجرت درصدی نمی‌تواند بیشتر از ۱۰۰ درصد باشد.',
            'tax_percent.max' => 'مالیات نمی‌تواند بیشتر از ۱۰۰ درصد باشد.',
            'tax_percent.decimal' => 'مالیات حداکثر می‌تواند ۲ رقم اعشار داشته باشد.',
            'sale_profit.decimal' => 'سود فروش حداکثر می‌تواند ۲ رقم اعشار داشته باشد.',
            'accessories.decimal' => 'متعلقات حداکثر می‌تواند ۲ رقم اعشار داشته باشد.',
        ];
    }
}
