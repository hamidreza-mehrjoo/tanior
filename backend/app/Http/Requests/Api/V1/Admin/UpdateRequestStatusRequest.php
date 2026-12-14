<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\WebsiteRequestStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRequestStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(WebsiteRequestStatus::class)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'وضعیت جدید را انتخاب کنید.',
            'status.enum' => 'وضعیت انتخاب شده معتبر نیست.',
        ];
    }
}
