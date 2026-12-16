<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\WebsiteType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Administrators can correct any customer-submitted information and manage
 * the contact number list (max 5, enforced on the server).
 */
class UpdateWebsiteRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAbility('manage-requests') === true;
    }

    protected function prepareForValidation(): void
    {
        foreach (['site_title', 'business_name', 'business_activity', 'business_address', 'description'] as $field) {
            if (is_string($this->input($field))) {
                $this->merge([$field => trim($this->input($field))]);
            }
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'site_title' => ['sometimes', 'nullable', 'string', 'max:150'],
            'business_name' => ['sometimes', 'nullable', 'string', 'max:150'],
            'business_activity' => ['sometimes', 'nullable', 'string', 'max:150'],
            'business_address' => ['sometimes', 'nullable', 'string', 'max:500'],
            'website_type' => ['sometimes', 'nullable', Rule::enum(WebsiteType::class)],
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
            'contacts.array' => 'فهرست شماره‌های تماس معتبر نیست.',
            'contacts.max' => 'حداکثر ۵ شماره تماس مجاز است.',
            'contacts.*.title.required' => 'عنوان شماره تماس را وارد کنید.',
            'contacts.*.phone_number.required' => 'شماره تماس را وارد کنید.',
            'website_type.enum' => 'نوع وب‌سایت انتخاب شده معتبر نیست.',
        ];
    }
}
