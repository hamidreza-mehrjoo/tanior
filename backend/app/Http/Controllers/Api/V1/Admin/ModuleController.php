<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Module;
use App\Services\ModuleRegistry;
use Illuminate\Http\JsonResponse;

class ModuleController extends Controller
{
    public function index(ModuleRegistry $registry): JsonResponse
    {
        $installed = Module::query()->get()->keyBy('slug');
        $manifests = $registry->all();

        $modules = collect($manifests)->map(function (array $entry, string $slug) use ($installed) {
            $manifest = $entry['manifest'];
            $module = $installed->get($slug);

            return [
                'id' => $module?->id,
                'slug' => $slug,
                'name' => $manifest['name'],
                'name_fa' => $manifest['name_fa'] ?? null,
                'version' => $manifest['version'],
                'description' => $manifest['description'],
                'category' => $manifest['category'],
                'website_categories' => $manifest['website_categories'] ?? [],
                'permissions' => $manifest['permissions'],
                'dependencies' => $manifest['dependencies'] ?? [],
                'installed' => $module !== null && $module->migration_status === 'migrated',
                'installed_at' => $module?->installed_at?->toIso8601String(),
                'migration_status' => $module?->migration_status ?? 'not_installed',
                'core_active' => (bool) $module?->is_active,
            ];
        })->values();

        return response()->json(['data' => $modules]);
    }
}
