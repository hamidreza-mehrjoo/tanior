<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\ProjectStatus;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAbility('manage-projects') === true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'user_id' => ['required', Rule::exists('users', 'id')->where('role', 'customer')],
            'website_request_id' => ['nullable', 'integer', Rule::exists('website_requests', 'id')],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:3000'],
            'status' => ['nullable', Rule::enum(ProjectStatus::class)],
            'start_date' => ['nullable', 'date'],
            'expected_delivery_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'completed_at' => ['nullable', 'date'],
            'assigned_to' => ['nullable', 'integer', Rule::exists('users', 'id')->whereIn('role', ['admin', 'manager', 'support_staff', 'developer'])],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $requestId = $this->input('website_request_id');
                if (! $requestId) {
                    return;
                }

                $websiteRequest = WebsiteRequest::query()->find($requestId);
                if ($websiteRequest && $websiteRequest->user_id !== (int) $this->input('user_id')) {
                    $validator->errors()->add('website_request_id', 'درخواست انتخاب‌شده متعلق به این مشتری نیست.');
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
            'user_id.required' => 'مشتری پروژه را انتخاب کنید.',
            'user_id.exists' => 'مشتری انتخاب‌شده معتبر نیست.',
            'website_request_id.exists' => 'درخواست انتخاب‌شده معتبر نیست.',
            'title.required' => 'عنوان پروژه را وارد کنید.',
            'expected_delivery_date.after_or_equal' => 'تاریخ تحویل نمی‌تواند قبل از تاریخ شروع باشد.',
            'assigned_to.exists' => 'کارشناس انتخاب‌شده معتبر نیست.',
            'status.enum' => 'وضعیت پروژه معتبر نیست.',
        ];
    }
}
