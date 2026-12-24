<?php

namespace App\Http\Requests\Api\V1\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFromRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAbility('manage-stores') === true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->name) ? trim($this->name) : $this->name,
            'slug' => is_string($this->slug) ? strtolower(trim($this->slug)) : $this->slug,
            'primary_domain' => is_string($this->primary_domain) && trim($this->primary_domain) !== ''
                ? strtolower(trim($this->primary_domain))
                : null,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['required', 'string', 'max:150', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('stores', 'slug')],
            'primary_domain' => ['nullable', 'string', 'max:255', 'regex:/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/', Rule::unique('store_domains', 'domain')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'نام وب‌سایت را وارد کنید.',
            'name.max' => 'نام وب‌سایت حداکثر ۱۵۰ کاراکتر است.',
            'slug.required' => 'نشانی وب‌سایت را وارد کنید.',
            'slug.regex' => 'نشانی فقط می‌تواند حروف کوچک انگلیسی، عدد و یک خط تیره بین کلمات داشته باشد.',
            'slug.unique' => 'این نشانی وب سایت قبلا وجود دارد',
            'primary_domain.regex' => 'دامنه وارد‌شده معتبر نیست.',
            'primary_domain.unique' => 'این دامنه قبلاً ثبت شده است.',
        ];
    }
}
