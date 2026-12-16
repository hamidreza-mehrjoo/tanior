<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\StoreStatus;
use App\Models\Project;
use App\Models\Store;
use App\Models\StoreDomain;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAbility('manage-stores') === true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('slug') && is_string($this->slug)) {
            $this->merge(['slug' => strtolower(trim($this->slug))]);
        }

        if ($this->has('primary_domain')) {
            $this->merge([
                'primary_domain' => is_string($this->primary_domain) && trim($this->primary_domain) !== ''
                    ? strtolower(trim($this->primary_domain))
                    : null,
            ]);
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $store = $this->route('store');
        $storeId = $store instanceof Store ? $store->id : null;

        return [
            'customer_id' => ['sometimes', Rule::exists('users', 'id')->where('role', 'customer')],
            'project_id' => ['sometimes', 'nullable', 'integer', Rule::exists('projects', 'id')],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'slug' => ['sometimes', 'required', 'string', 'max:150', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('stores', 'slug')->ignore($storeId)],
            'status' => ['sometimes', Rule::enum(StoreStatus::class)],
            'primary_domain' => [
                'sometimes',
                'nullable',
                'string',
                'max:255',
                'regex:/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$/',
                Rule::unique('store_domains', 'domain')->ignore(
                    $storeId ? StoreDomain::query()->where('store_id', $storeId)->where('is_primary', true)->value('id') : null,
                ),
            ],
            'configuration' => ['sometimes', 'nullable', 'array'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $store = $this->route('store');
                if (! $store instanceof Store) {
                    return;
                }

                $customerId = (int) ($this->input('customer_id') ?? $store->customer_id);
                $projectId = $this->input('project_id', $store->project_id);
                $project = $projectId ? Project::query()->find($projectId) : null;

                if ($project && $project->user_id !== $customerId) {
                    $validator->errors()->add('project_id', 'پروژه انتخاب‌شده متعلق به این مشتری نیست.');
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
            'name.required' => 'نام وب‌سایت را وارد کنید.',
            'slug.regex' => 'نشانه فقط می‌تواند حروف کوچک انگلیسی، عدد و خط تیره داشته باشد.',
            'slug.unique' => 'این نشانه قبلاً ثبت شده است.',
            'primary_domain.regex' => 'دامنه وارد‌شده معتبر نیست.',
            'primary_domain.unique' => 'این دامنه قبلاً ثبت شده است.',
            'status.enum' => 'وضعیت وب‌سایت معتبر نیست.',
        ];
    }
}
