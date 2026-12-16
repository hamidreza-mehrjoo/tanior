<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Store
 */
class StoreResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'customer_id' => $this->customer_id,
            'project_id' => $this->project_id,
            'name' => $this->name,
            'slug' => $this->slug,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'primary_domain' => $this->primary_domain,
            'configuration' => $this->configuration,
            'customer' => $this->whenLoaded('customer', fn () => [
                'id' => $this->customer->id,
                'full_name' => $this->customer->full_name,
                'username' => $this->customer->username,
                'mobile' => $this->customer->mobile,
            ]),
            'project' => $this->whenLoaded('project', fn () => $this->project ? [
                'id' => $this->project->id,
                'title' => $this->project->title,
                'status' => $this->project->status->value,
                'status_label' => $this->project->status->label(),
            ] : null),
            'domains' => StoreDomainResource::collection($this->whenLoaded('domains')),
            'modules' => $this->whenLoaded('modules', fn () => $this->modules->map(fn ($module) => [
                'id' => $module->id,
                'name' => $module->name,
                'slug' => $module->slug,
                'version' => $module->version,
                'description' => $module->description,
                'is_active' => (bool) $module->pivot->is_active,
                'assigned_at' => $module->pivot->assigned_at,
                'installed_at' => $module->installed_at?->toIso8601String(),
                'migration_status' => $module->migration_status,
            ])->all()),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
