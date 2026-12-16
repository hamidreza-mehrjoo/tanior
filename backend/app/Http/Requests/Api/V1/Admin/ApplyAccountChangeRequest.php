<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\RequestType;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ApplyAccountChangeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'username' => is_string($this->username) ? strtolower(trim($this->username)) : $this->username,
        ]);
    }

    /**
     * The fields depend on the type of the request that is being handled.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $websiteRequest = $this->route('websiteRequest');
        $type = $websiteRequest instanceof WebsiteRequest ? $websiteRequest->type : null;

        return match ($type) {
            RequestType::PasswordChange => [
                'password' => ['required', 'string', 'min:8', 'max:72', 'confirmed'],
            ],
            RequestType::UsernameChange => [
                'username' => [
                    'required',
                    'string',
                    'min:3',
                    'max:60',
                    'regex:/^[a-z0-9_.]+$/',
                    Rule::unique('users', 'username')->ignore(
                        $websiteRequest instanceof WebsiteRequest ? $websiteRequest->user_id : null,
                    ),
                ],
            ],
            default => [],
        };
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'password.required' => 'رمز عبور جدید را وارد کنید.',
            'password.min' => 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.',
            'password.confirmed' => 'رمز عبور جدید و تکرار آن یکسان نیستند.',
            'username.required' => 'نام کاربری جدید را وارد کنید.',
            'username.min' => 'نام کاربری باید حداقل ۳ کاراکتر باشد.',
            'username.max' => 'نام کاربری حداکثر ۶۰ کاراکتر است.',
            'username.regex' => 'نام کاربری فقط می‌تواند شامل حروف انگلیسی، عدد، نقطه و زیرخط باشد.',
            'username.unique' => 'این نام کاربری قبلاً ثبت شده است.',
        ];
    }
}
