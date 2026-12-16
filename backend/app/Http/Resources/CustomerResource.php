<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A customer row for the administration panel, with request statistics.
 *
 * @mixin \App\Models\User
 */
class CustomerResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->full_name,
            'username' => $this->username,
            'mobile' => $this->mobile,
            'email' => $this->email,
            'is_active' => (bool) $this->is_active,
            'requests_count' => $this->whenCounted('websiteRequests'),
            'registered_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
