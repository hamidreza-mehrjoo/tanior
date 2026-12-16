<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\StoreStatus;
use App\Models\Project;
use App\Models\StoreDomain;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAbility('manage-stores') === true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'slug' => is_string($this->slug) ? strtolower(trim($this->slug)) : $this->slug,
            'primary_domain' => is_string($this->primary_domain) && trim($this->primary_domain) !== ''
                ? strtolower(trim($this->primary_domain))
                : null,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'customer_id' => ['required', Rule::exists('users', 'id')->where('role', 'customer')],
            'project_id' => ['nullable', 'integer', Rule::exists('projects', 'id')],
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['required', 'string', 'max:150', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('stores', 'slug')],
            'status' => ['nullable', Rule::enum(StoreStatus::class)],
            'primary_domain' => ['nullable', 'string', 'max:255', 'regex:/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$/', Rule::unique('store_domains', 'domain')],
            'configuration' => ['nullable', 'array'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $projectId = $this->input('project_id');
                $project = $projectId ? Project::query()->find($projectId) : null;

                if ($project && $project->user_id !== (int) $this->input('customer_id')) {
                    $validator->errors()->add('project_id', 'پروژه انتخاب‌شده متعلق به این مشتری نیست.');
                }

                if ($this->input('primary_domain') && StoreDomain::query()->where('domain', $this->input('primary_domain'))->exists()) {
                    $validator->errors()->add('primary_domain', 'این دامنه قبلاً برای وب‌سایت دیگری ثبت شده است.');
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
            'customer_id.required' => 'مشتری وب‌سایت را انتخاب کنید.',
            'customer_id.exists' => 'مشتری انتخاب‌شده معتبر نیست.',
            'project_id.exists' => 'پروژه انتخاب‌شده معتبر نیست.',
            'name.required' => 'نام وب‌سایت را وارد کنید.',
            'slug.required' => 'نشانه (slug) وب‌سایت را وارد کنید.',
            'slug.regex' => 'نشانه فقط می‌تواند حروف کوچک انگلیسی، عدد و خط تیره داشته باشد.',
            'slug.unique' => 'این نشانه قبلاً ثبت شده است.',
            'primary_domain.regex' => 'دامنه وارد‌شده معتبر نیست.',
            'primary_domain.unique' => 'این دامنه قبلاً ثبت شده است.',
            'status.enum' => 'وضعیت وب‌سایت معتبر نیست.',
        ];
    }
}
