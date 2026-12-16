<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\InvoiceStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInvoiceRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:150'],
            'status' => ['required', Rule::enum(InvoiceStatus::class)],
            'issued_at' => ['nullable', 'date'],
            'due_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.title' => ['required', 'string', 'max:150'],
            'items.*.subject' => ['nullable', 'string', 'max:100'],
            'items.*.type' => ['nullable', 'string', 'max:100'],
            'items.*.start_date' => ['nullable', 'date'],
            'items.*.end_date' => ['nullable', 'date'],
            'items.*.amount' => ['required', 'integer', 'min:0', 'max:999999999'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'عنوان فاکتور را وارد کنید.',
            'status.required' => 'وضعیت فاکتور را انتخاب کنید.',
            'status.enum' => 'وضعیت فاکتور معتبر نیست.',
            'issued_at.date' => 'تاریخ صورتحساب معتبر نیست.',
            'due_at.date' => 'تاریخ سررسید معتبر نیست.',
            'items.required' => 'حداقل یک قلم برای فاکتور وارد کنید.',
            'items.min' => 'حداقل یک قلم برای فاکتور وارد کنید.',
            'items.*.title.required' => 'عنوان قلم را وارد کنید.',
            'items.*.amount.required' => 'مبلغ قلم را وارد کنید.',
            'items.*.amount.integer' => 'مبلغ قلم باید عدد باشد.',
            'items.*.amount.min' => 'مبلغ قلم نمی‌تواند منفی باشد.',
            'items.*.start_date.date' => 'تاریخ شروع معتبر نیست.',
            'items.*.end_date.date' => 'تاریخ پایان معتبر نیست.',
        ];
    }
}
