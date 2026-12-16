<?php

namespace App\Modules\GoldShop\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AssignStoreModuleRequest extends FormRequest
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
            'module' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'module.required' => 'شناسه ماژول را ارسال کنید.',
            'module.regex' => 'شناسه ماژول معتبر نیست.',
        ];
    }
}
