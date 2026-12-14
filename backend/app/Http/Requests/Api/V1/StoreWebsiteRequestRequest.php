<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\RequestType;
use App\Enums\WebsiteType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWebsiteRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'business_name' => is_string($this->business_name) ? trim($this->business_name) : $this->business_name,
            'business_activity' => is_string($this->business_activity) ? trim($this->business_activity) : $this->business_activity,
            'description' => is_string($this->description) ? trim($this->description) : $this->description,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $needsWebsiteDetails = $this->input('type') === RequestType::WebsiteDesign->value;

        return [
            'type' => ['required', Rule::enum(RequestType::class)],
            'business_name' => [Rule::requiredIf($needsWebsiteDetails), 'nullable', 'string', 'max:150'],
            'business_activity' => [Rule::requiredIf($needsWebsiteDetails), 'nullable', 'string', 'max:150'],
            'website_type' => [Rule::requiredIf($needsWebsiteDetails), 'nullable', Rule::enum(WebsiteType::class)],
            'description' => [$needsWebsiteDetails ? 'nullable' : 'required', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'type.required' => 'نوع درخواست را انتخاب کنید.',
            'type.enum' => 'نوع درخواست انتخاب شده معتبر نیست.',
            'business_name.required' => 'نام کسب‌وکار را وارد کنید.',
            'business_activity.required' => 'زمینه فعالیت کسب‌وکار را وارد کنید.',
            'website_type.required' => 'نوع وب‌سایت را انتخاب کنید.',
            'website_type.enum' => 'نوع وب‌سایت انتخاب شده معتبر نیست.',
            'description.required' => 'توضیح درخواست را وارد کنید.',
            'description.max' => 'توضیحات حداکثر می‌تواند ۲۰۰۰ کاراکتر باشد.',
        ];
    }
}
