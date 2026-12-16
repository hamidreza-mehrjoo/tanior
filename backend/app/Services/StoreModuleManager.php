<?php

namespace App\Services;

use App\Contracts\StoreModuleInitializer;
use App\Models\Module;
use App\Models\Store;
use App\Models\StoreModule;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class StoreModuleManager
{
    public function __construct(private readonly ModuleRegistry $registry) {}

    /**
     * Assign and activate a module for one Store. Safe to call more than once.
     */
    public function assign(Store $store, string $slug): StoreModule
    {
        $module = $this->installedModule($slug, true);
        $manifest = $this->manifestFor($module);
        $initializerClass = $manifest['initializer'] ?? null;

        if (! is_string($initializerClass) || ! class_exists($initializerClass) || ! is_subclass_of($initializerClass, StoreModuleInitializer::class)) {
            throw ValidationException::withMessages([
                'module' => 'راه‌انداز این ماژول معتبر نیست.',
            ]);
        }

        return DB::transaction(function () use ($store, $module, $initializerClass) {
            $assignment = StoreModule::query()->firstOrCreate(
                ['store_id' => $store->id, 'module_id' => $module->id],
                ['is_active' => true, 'assigned_at' => now()],
            );

            if (! $assignment->wasRecentlyCreated) {
                $changes = [];
                if (! $assignment->is_active) {
                    $changes['is_active'] = true;
                }
                if (! $assignment->assigned_at) {
                    $changes['assigned_at'] = now();
                }
                if ($changes !== []) {
                    $assignment->update($changes);
                }
            }

            $initializer = app($initializerClass);
            if (! $initializer instanceof StoreModuleInitializer) {
                throw new RuntimeException('Store module initializer is invalid.');
            }

            // Idempotent per-store initialization. Existing data is never reset.
            $initializer->initializeStore($store);

            return $assignment->fresh();
        });
    }

    public function setActive(Store $store, string $slug, bool $active): StoreModule
    {
        $module = $this->installedModule($slug, $active);

        $assignment = StoreModule::query()
            ->where('store_id', $store->id)
            ->where('module_id', $module->id)
            ->first();

        if (! $assignment) {
            throw ValidationException::withMessages([
                'module' => 'ابتدا این ماژول را به وب‌سایت اختصاص دهید.',
            ]);
        }

        DB::transaction(function () use ($assignment, $active, $store, $module): void {
            if ($assignment->is_active !== $active) {
                $assignment->update(['is_active' => $active]);
            }

            if ($active) {
                $manifest = $this->manifestFor($module);
                $initializerClass = $manifest['initializer'] ?? null;
                if (is_string($initializerClass) && class_exists($initializerClass)) {
                    $initializer = app($initializerClass);
                    if ($initializer instanceof StoreModuleInitializer) {
                        $initializer->initializeStore($store);
                    }
                }
            }
        });

        return $assignment->fresh();
    }

    /**
     * Detaches the module from the Store without deleting any module business data.
     */
    public function detach(Store $store, string $slug): void
    {
        $module = Module::query()->where('slug', $slug)->first();
        if (! $module) {
            throw ValidationException::withMessages(['module' => 'ماژول پیدا نشد.']);
        }

        StoreModule::query()
            ->where('store_id', $store->id)
            ->where('module_id', $module->id)
            ->delete();
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function availableForStore(Store $store): array
    {
        $manifests = $this->registry->all();
        $installed = Module::query()->get()->keyBy('slug');
        $assignments = StoreModule::query()
            ->where('store_id', $store->id)
            ->get()
            ->keyBy('module_id');

        $slugs = array_values(array_unique(array_merge(
            array_keys($manifests),
            $installed->keys()->all(),
        )));

        sort($slugs);

        $result = [];
        foreach ($slugs as $slug) {
            $entry = $manifests[$slug] ?? null;
            $module = $installed->get($slug);
            $manifest = $entry['manifest'] ?? ($module?->manifest ?? []);
            $assignment = $module ? $assignments->get($module->id) : null;

            $result[] = [
                'id' => $module?->id,
                'slug' => $slug,
                'name' => $module?->name ?? ($manifest['name'] ?? $slug),
                'name_fa' => $manifest['name_fa'] ?? null,
                'version' => $module?->version ?? ($manifest['version'] ?? null),
                'latest_version' => $manifest['version'] ?? null,
                'description' => $module?->description ?? ($manifest['description'] ?? null),
                'category' => $manifest['category'] ?? null,
                'website_categories' => $manifest['website_categories'] ?? [],
                'permissions' => $manifest['permissions'] ?? [],
                'installed' => $module !== null && $module->migration_status === 'migrated',
                'installed_at' => $module?->installed_at?->toIso8601String(),
                'migration_status' => $module?->migration_status ?? 'not_installed',
                'core_active' => (bool) $module?->is_active,
                'is_assigned' => $assignment !== null,
                'is_active' => (bool) $assignment?->is_active,
                'assigned_at' => $assignment?->assigned_at?->toIso8601String(),
            ];
        }

        return $result;
    }

    private function installedModule(string $slug, bool $requireActive): Module
    {
        $module = Module::query()->where('slug', $slug)->first();

        if (! $module || $module->migration_status !== 'migrated') {
            throw ValidationException::withMessages([
                'module' => 'این ماژول هنوز در هسته تانیور نصب نشده است. ابتدا فرمان modules:install را اجرا کنید.',
            ]);
        }

        if ($requireActive && ! $module->is_active) {
            throw ValidationException::withMessages([
                'module' => 'این ماژول در هسته تانیور غیرفعال است.',
            ]);
        }

        return $module;
    }

    /**
     * @return array<string, mixed>
     */
    private function manifestFor(Module $module): array
    {
        $entry = $this->registry->find($module->slug);
        if ($entry) {
            return $entry['manifest'];
        }

        return is_array($module->manifest) ? $module->manifest : [];
    }
}
