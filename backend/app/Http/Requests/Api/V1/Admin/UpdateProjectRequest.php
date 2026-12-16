<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\ProjectStatus;
use App\Models\Project;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateProjectRequest extends FormRequest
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
            'user_id' => ['sometimes', Rule::exists('users', 'id')->where('role', 'customer')],
            'website_request_id' => ['sometimes', 'nullable', 'integer', Rule::exists('website_requests', 'id')],
            'title' => ['sometimes', 'required', 'string', 'max:150'],
            'description' => ['sometimes', 'nullable', 'string', 'max:3000'],
            'status' => ['sometimes', Rule::enum(ProjectStatus::class)],
            'start_date' => ['sometimes', 'nullable', 'date'],
            'expected_delivery_date' => ['sometimes', 'nullable', 'date'],
            'completed_at' => ['sometimes', 'nullable', 'date'],
            'assigned_to' => ['sometimes', 'nullable', 'integer', Rule::exists('users', 'id')->whereIn('role', ['admin', 'manager', 'support_staff', 'developer'])],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $project = $this->route('project');
                $customerId = (int) ($this->input('user_id') ?? ($project instanceof Project ? $project->user_id : 0));
                $requestId = $this->input('website_request_id', $project instanceof Project ? $project->website_request_id : null);

                if ($requestId) {
                    $websiteRequest = WebsiteRequest::query()->find($requestId);
                    if ($websiteRequest && $websiteRequest->user_id !== $customerId) {
                        $validator->errors()->add('website_request_id', 'درخواست انتخاب‌شده متعلق به این مشتری نیست.');
                    }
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
            'title.required' => 'عنوان پروژه را وارد کنید.',
            'status.enum' => 'وضعیت پروژه معتبر نیست.',
            'user_id.exists' => 'مشتری انتخاب‌شده معتبر نیست.',
            'website_request_id.exists' => 'درخواست انتخاب‌شده معتبر نیست.',
        ];
    }
}
