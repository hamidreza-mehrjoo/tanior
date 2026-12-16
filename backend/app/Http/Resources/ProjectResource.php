<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Project
 */
class ProjectResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'website_request_id' => $this->website_request_id,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'start_date' => $this->start_date?->toDateString(),
            'expected_delivery_date' => $this->expected_delivery_date?->toDateString(),
            'completed_at' => $this->completed_at?->toDateString(),
            'assigned_to' => $this->assigned_to,
            'customer' => $this->whenLoaded('customer', fn () => [
                'id' => $this->customer->id,
                'full_name' => $this->customer->full_name,
                'username' => $this->customer->username,
                'mobile' => $this->customer->mobile,
            ]),
            'website_request' => $this->whenLoaded('websiteRequest', fn () => $this->websiteRequest ? [
                'id' => $this->websiteRequest->id,
                'site_title' => $this->websiteRequest->site_title,
                'business_name' => $this->websiteRequest->business_name,
                'status' => $this->websiteRequest->status->value,
                'status_label' => $this->websiteRequest->status->label(),
            ] : null),
            'assignee' => $this->whenLoaded('assignee', fn () => $this->assignee ? [
                'id' => $this->assignee->id,
                'full_name' => $this->assignee->full_name,
            ] : null),
            'stores_count' => $this->whenCounted('stores'),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
