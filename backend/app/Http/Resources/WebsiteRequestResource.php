<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Customer-facing representation. It never includes administrative notes.
 *
 * @mixin \App\Models\WebsiteRequest
 */
class WebsiteRequestResource extends JsonResource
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
            'website_type' => $this->website_type?->value,
            'website_type_label' => $this->website_type?->label(),
            'description' => $this->description,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'contacts' => WebsiteRequestContactResource::collection($this->whenLoaded('contacts')),
            'can_edit' => $this->status->isEditableByCustomer(),
            'can_cancel' => $this->status->isCancellableByCustomer(),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'submitted_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
