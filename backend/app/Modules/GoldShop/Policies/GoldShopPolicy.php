<?php

namespace App\Modules\GoldShop\Policies;

use App\Enums\StoreStatus;
use App\Models\Store;
use App\Models\User;

class GoldShopPolicy
{
    /**
     * Customers can manage GoldShop only in their own active Store.
     * Staff with the module permission can also manage it.
     */
    public function access(User $user, Store $store): bool
    {
        if ($user->isStaff() && $user->hasAbility('manage-gold-shop')) {
            return true;
        }

        return $store->customer_id === $user->id
            && $store->status === StoreStatus::Active;
    }
}
