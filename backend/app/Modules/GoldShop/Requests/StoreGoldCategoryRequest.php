<?php

namespace App\Modules\GoldShop\Requests;

use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreGoldCategoryRequest extends FormRequest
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
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $store = $this->route('store');
        $storeId = $store instanceof Store ? $store->id : 0;

        return [
            'name' => ['required', 'string', 'max:150'],
            'slug' => [
                'required', 'string', 'max:150',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('gold_categories', 'slug')->where(fn ($query) => $query->where('store_id', $storeId)),
            ],
            'description' => ['nullable', 'string', 'max:3000'],
            'parent_id' => [
                'nullable', 'integer',
                Rule::exists('gold_categories', 'id')->where(fn ($query) => $query->where('store_id', $storeId)),
            ],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'نام دسته‌بندی را وارد کنید.',
            'slug.required' => 'نشانه (slug) دسته‌بندی را وارد کنید.',
            'slug.regex' => 'نشانه فقط می‌تواند حروف کوچک انگلیسی، عدد و خط تیره داشته باشد.',
            'slug.unique' => 'این نشانه در همین وب‌سایت قبلاً ثبت شده است.',
            'parent_id.exists' => 'دسته‌بندی والد باید متعلق به همین وب‌سایت باشد.',
        ];
    }
}
