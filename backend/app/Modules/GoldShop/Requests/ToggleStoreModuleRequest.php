<?php

namespace App\Modules\GoldShop\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ToggleStoreModuleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAbility('manage-stores') === true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'is_active.required' => 'وضعیت فعال یا غیرفعال بودن ماژول را مشخص کنید.',
        ];
    }
}
