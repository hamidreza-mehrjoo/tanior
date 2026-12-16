<?php

namespace App\Modules\GoldShop\Requests;

use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;

class StoreGoldProductImageRequest extends FormRequest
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
            'image' => ['required', 'file', 'image', 'mimetypes:image/jpeg,image/png,image/webp', 'max:4096'],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'is_primary' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'image.required' => 'فایل تصویر را انتخاب کنید.',
            'image.image' => 'فایل انتخاب‌شده باید تصویر باشد.',
            'image.mimetypes' => 'فقط تصویر JPG، PNG یا WebP مجاز است.',
            'image.max' => 'حجم تصویر حداکثر ۴ مگابایت است.',
        ];
    }
}
