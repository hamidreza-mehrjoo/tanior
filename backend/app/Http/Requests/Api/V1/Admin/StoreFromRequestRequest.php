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
        $merge = [
            'name' => is_string($this->name) ? trim($this->name) : $this->name,
            'slug' => is_string($this->slug) ? strtolower(trim($this->slug)) : $this->slug,
            'primary_domain' => is_string($this->primary_domain) && trim($this->primary_domain) !== ''
                ? strtolower(trim($this->primary_domain))
                : null,
        ];

        foreach (['business_name', 'business_activity', 'business_address', 'description'] as $field) {
            if (is_string($this->input($field))) {
                $merge[$field] = trim($this->input($field));
            }
        }

        if (is_array($this->input('contacts'))) {
            $merge['contacts'] = array_map(function ($contact) {
                if (is_array($contact)) {
                    if (isset($contact['title']) && is_string($contact['title'])) {
                        $contact['title'] = trim($contact['title']);
                    }
                    if (isset($contact['phone_number']) && is_string($contact['phone_number'])) {
                        $contact['phone_number'] = trim($contact['phone_number']);
                    }
                }

                return $contact;
            }, $this->input('contacts'));
        }

        $this->merge($merge);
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
            'business_name' => ['sometimes', 'nullable', 'string', 'max:150'],
            'business_activity' => ['sometimes', 'nullable', 'string', 'max:150'],
            'business_address' => ['sometimes', 'nullable', 'string', 'max:500'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'contacts' => ['sometimes', 'array', 'max:5'],
            'contacts.*.title' => ['required', 'string', 'max:100'],
            'contacts.*.phone_number' => ['required', 'string', 'max:20'],
            'contacts.*.sort_order' => ['nullable', 'integer', 'min:0', 'max:1000'],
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
            'business_name.max' => 'نام کسب‌وکار حداکثر ۱۵۰ کاراکتر است.',
            'business_activity.max' => 'زمینه فعالیت حداکثر ۱۵۰ کاراکتر است.',
            'business_address.max' => 'آدرس حداکثر ۵۰۰ کاراکتر است.',
            'description.max' => 'توضیحات حداکثر ۲۰۰۰ کاراکتر است.',
            'contacts.array' => 'فهرست شماره‌های تماس معتبر نیست.',
            'contacts.max' => 'حداکثر ۵ شماره تماس مجاز است.',
            'contacts.*.title.required' => 'عنوان شماره تماس را وارد کنید.',
            'contacts.*.phone_number.required' => 'شماره تماس را وارد کنید.',
        ];
    }
}
