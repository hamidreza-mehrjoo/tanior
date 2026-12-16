<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminCustomerResource extends JsonResource
{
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
            'is_active' => $this->is_active,
            'request_count' => $this->whenCounted('websiteRequests'),
            'registered_at' => $this->created_at?->toIso8601String(),
            'admin_notes' => $this->when($request->routeIs('admin.customers.notes'), $this->admin_notes),
        ];
    }
}
