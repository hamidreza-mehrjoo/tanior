<?php

namespace App\Policies;

use App\Models\User;
use App\Models\WebsiteRequest;

class WebsiteRequestPolicy
{
    /**
     * Customers only ever see their own website requests.
     */
    public function view(User $user, WebsiteRequest $websiteRequest): bool
    {
        return $user->isAdmin() || $websiteRequest->user_id === $user->id;
    }

    public function update(User $user, WebsiteRequest $websiteRequest): bool
    {
        return $user->isAdmin();
    }

    /**
     * A customer can edit a request only while the platform still allows it.
     */
    public function updateByCustomer(User $user, WebsiteRequest $websiteRequest): bool
    {
        return $websiteRequest->user_id === $user->id
            && $websiteRequest->status->isEditableByCustomer();
    }

    public function cancelByCustomer(User $user, WebsiteRequest $websiteRequest): bool
    {
        return $websiteRequest->user_id === $user->id
            && $websiteRequest->status->isCancellableByCustomer();
    }

    public function delete(User $user, WebsiteRequest $websiteRequest): bool
    {
        return $user->isAdmin();
    }
}
