<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Administrative representation. It includes internal notes and the owner.
 *
 * @mixin \App\Models\WebsiteRequest
 */
class AdminWebsiteRequestResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type->value,
            'type_label' => $this->type->label(),
            'business_name' => $this->business_name,
            'business_activity' => $this->business_activity,
            'website_type' => $this->website_type?->value,
            'website_type_label' => $this->website_type?->label(),
            'description' => $this->description,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'admin_notes' => $this->admin_notes,
            'customer' => new UserResource($this->whenLoaded('user')),
            'requests_count' => $this->when(isset($this->requests_count), fn () => (int) $this->requests_count),
            'submitted_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
