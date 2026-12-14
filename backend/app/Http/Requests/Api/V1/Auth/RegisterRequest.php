<?php

namespace App\Http\Requests\Api\V1\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $digits = ['۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4', '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
            '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9'];

        $this->merge([
            'username' => is_string($this->username) ? strtolower(trim($this->username)) : $this->username,
            'mobile' => is_string($this->mobile) ? strtr(trim($this->mobile), $digits) : $this->mobile,
            'email' => is_string($this->email) && trim($this->email) !== '' ? strtolower(trim($this->email)) : null,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'username' => ['required', 'string', 'min:3', 'max:60', 'regex:/^[a-z0-9_.]+$/', Rule::unique('users', 'username')],
            'mobile' => ['required', 'string', 'regex:/^09[0-9]{9}$/', Rule::unique('users', 'mobile')],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8', 'max:72', 'confirmed'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'first_name.required' => 'نام را وارد کنید.',
            'last_name.required' => 'نام خانوادگی را وارد کنید.',
            'username.required' => 'نام کاربری را وارد کنید.',
            'username.regex' => 'نام کاربری فقط می‌تواند شامل حروف انگلیسی، عدد، نقطه و زیرخط باشد.',
            'username.unique' => 'این نام کاربری قبلاً ثبت شده است.',
            'mobile.required' => 'شماره موبایل را وارد کنید.',
            'mobile.regex' => 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.',
            'mobile.unique' => 'این شماره موبایل قبلاً ثبت شده است.',
            'email.email' => 'ایمیل وارد شده معتبر نیست.',
            'email.unique' => 'این ایمیل قبلاً ثبت شده است.',
            'password.required' => 'گذرواژه را وارد کنید.',
            'password.min' => 'گذرواژه باید حداقل ۸ کاراکتر باشد.',
            'password.confirmed' => 'گذرواژه و تکرار آن یکسان نیستند.',
        ];
    }
}
