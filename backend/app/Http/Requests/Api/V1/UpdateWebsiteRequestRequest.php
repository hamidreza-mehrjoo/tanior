<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\RequestType;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * A customer edits the information of their own request. The request type
 * itself cannot be changed after submission.
 */
class UpdateWebsiteRequestRequest extends FormRequest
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
            'business_address' => is_string($this->business_address) ? trim($this->business_address) : $this->business_address,
            'description' => is_string($this->description) ? trim($this->description) : $this->description,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $websiteRequest = $this->route('websiteRequest');
        $type = $websiteRequest instanceof WebsiteRequest ? $websiteRequest->type : RequestType::WebsiteDesign;
        $needsWebsiteDetails = $type === RequestType::WebsiteDesign;

        return [
            'business_name' => [Rule::requiredIf($needsWebsiteDetails), 'nullable', 'string', 'max:150'],
            'business_activity' => [Rule::requiredIf($needsWebsiteDetails), 'nullable', 'string', 'max:150'],
            'business_address' => [Rule::requiredIf($needsWebsiteDetails), 'nullable', 'string', 'max:500'],
            'description' => ['required', 'string', 'max:2000'],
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
            'business_name.required' => 'نام کسب‌وکار را وارد کنید.',
            'business_activity.required' => 'زمینه فعالیت کسب‌وکار را وارد کنید.',
            'business_address.required' => 'آدرس کسب‌وکار را وارد کنید.',
            'description.required' => 'توضیحات را وارد کنید.',
            'description.max' => 'توضیحات حداکثر می‌تواند ۲۰۰۰ کاراکتر باشد.',
            'contacts.array' => 'فهرست شماره‌های تماس معتبر نیست.',
            'contacts.max' => 'حداکثر ۵ شماره تماس می‌توانید ثبت کنید.',
            'contacts.*.title.required' => 'عنوان شماره تماس را وارد کنید.',
            'contacts.*.phone_number.required' => 'شماره تماس را وارد کنید.',
        ];
    }
}
