<?php

namespace App\Http\Middleware;

use App\Models\Store;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Rejects requests when the requested module is not assigned and active for the
 * route Store. Store ownership is still enforced by the module policy.
 */
class EnsureStoreModuleActive
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string $slug): Response
    {
        $store = $request->route('store');

        if (! $store instanceof Store) {
            abort(404);
        }

        $active = $store->modules()
            ->where('modules.slug', $slug)
            ->where('modules.is_active', true)
            ->wherePivot('is_active', true)
            ->exists();

        if (! $active) {
            abort(403, 'این ماژول برای این وب‌سایت فعال نیست.');
        }

        return $next($request);
    }
}
