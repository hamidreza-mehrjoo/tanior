<?php

namespace App\Contracts;

use App\Models\Store;

/**
 * A trusted module can initialize per-store data after it is assigned.
 * Implementations must be idempotent and must never reset existing data.
 */
interface StoreModuleInitializer
{
    public function initializeStore(Store $store): void;
}
