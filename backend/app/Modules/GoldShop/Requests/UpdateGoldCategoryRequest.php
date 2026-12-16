<?php

namespace App\Modules\GoldShop\Requests;

use App\Models\Store;
use App\Modules\GoldShop\Models\GoldCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateGoldCategoryRequest extends FormRequest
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
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $store = $this->route('store');
        $category = $this->route('category');
        $storeId = $store instanceof Store ? $store->id : 0;
        $categoryId = $category instanceof GoldCategory ? $category->id : null;

        return [
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'slug' => [
                'sometimes', 'required', 'string', 'max:150',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('gold_categories', 'slug')
                    ->where(fn ($query) => $query->where('store_id', $storeId))
                    ->ignore($categoryId),
            ],
            'description' => ['sometimes', 'nullable', 'string', 'max:3000'],
            'parent_id' => [
                'sometimes', 'nullable', 'integer',
                Rule::exists('gold_categories', 'id')->where(fn ($query) => $query->where('store_id', $storeId)),
            ],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:100000'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $category = $this->route('category');
                if (! $category instanceof GoldCategory || ! $this->has('parent_id') || ! $this->input('parent_id')) {
                    return;
                }

                $parentId = (int) $this->input('parent_id');
                if ($parentId === $category->id) {
                    $validator->errors()->add('parent_id', 'دسته‌بندی نمی‌تواند والد خودش باشد.');

                    return;
                }

                $cursor = GoldCategory::query()->find($parentId);
                while ($cursor) {
                    if ($cursor->id === $category->id) {
                        $validator->errors()->add('parent_id', 'این والد باعث ایجاد چرخه در دسته‌بندی‌ها می‌شود.');

                        return;
                    }
                    $cursor = $cursor->parent_id
                        ? GoldCategory::query()->find($cursor->parent_id)
                        : null;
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
            'name.required' => 'نام دسته‌بندی را وارد کنید.',
            'slug.required' => 'نشانه (slug) دسته‌بندی را وارد کنید.',
            'slug.regex' => 'نشانه فقط می‌تواند حروف کوچک انگلیسی، عدد و خط تیره داشته باشد.',
            'slug.unique' => 'این نشانه در همین وب‌سایت قبلاً ثبت شده است.',
            'parent_id.exists' => 'دسته‌بندی والد باید متعلق به همین وب‌سایت باشد.',
        ];
    }
}
