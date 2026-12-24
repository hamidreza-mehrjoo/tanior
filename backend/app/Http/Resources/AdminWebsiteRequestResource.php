<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Administrative representation. It includes internal notes, the owner and the audit history.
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
            'site_title' => $this->site_title,
            'business_name' => $this->business_name,
            'business_activity' => $this->business_activity,
            'business_address' => $this->business_address,
            'description' => $this->description,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'admin_notes' => $this->admin_notes,
            'contacts' => WebsiteRequestContactResource::collection($this->whenLoaded('contacts')),
            'revisions' => WebsiteRequestRevisionResource::collection($this->whenLoaded('revisions')),
            'reviewer' => $this->whenLoaded('reviewer', fn () => $this->reviewer ? [
                'id' => $this->reviewer->id,
                'full_name' => $this->reviewer->full_name,
            ] : null),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'customer' => new UserResource($this->whenLoaded('user')),
            'store' => $this->whenLoaded('store', fn () => $this->store ? [
                'id' => $this->store->id,
                'name' => $this->store->name,
                'slug' => $this->store->slug,
            ] : null),
            'submitted_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
