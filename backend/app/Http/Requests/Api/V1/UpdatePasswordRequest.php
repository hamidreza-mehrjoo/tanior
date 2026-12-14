<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class UpdatePasswordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'current_password' => ['required', 'string', 'current_password:web'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->max(72)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'current_password.required' => 'گذرواژه فعلی را وارد کنید.',
            'current_password.current_password' => 'گذرواژه فعلی درست نیست.',
            'password.required' => 'گذرواژه جدید را وارد کنید.',
            'password.confirmed' => 'گذرواژه جدید و تکرار آن یکسان نیستند.',
            'password.min' => 'گذرواژه جدید باید حداقل ۸ کاراکتر باشد.',
        ];
    }
}
