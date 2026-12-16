<?php

namespace App\Services;

use App\Models\Module;
use Illuminate\Support\Facades\Artisan;
use InvalidArgumentException;
use RuntimeException;

/**
 * Installs a trusted module once in the central database. Laravel's migration
 * repository tracks each module migration, so repeated installs do not recreate
 * tables or delete existing records.
 */
class ModuleInstaller
{
    public function __construct(private readonly ModuleRegistry $registry) {}

    public function install(string $slug): Module
    {
        $entry = $this->registry->find($slug);
        if (! $entry) {
            throw new InvalidArgumentException("ماژول «{$slug}» در پوشه ماژول‌های معتبر تانیور پیدا نشد.");
        }

        $manifest = $entry['manifest'];
        $migrationPath = $entry['path'].DIRECTORY_SEPARATOR.$manifest['migrations'];

        if (! is_dir($migrationPath)) {
            throw new RuntimeException("پوشه migrations ماژول پیدا نشد: {$migrationPath}");
        }

        $exitCode = Artisan::call('migrate', [
            '--path' => $migrationPath,
            '--realpath' => true,
            '--force' => true,
        ]);

        if ($exitCode !== 0) {
            throw new RuntimeException('اجرای migrations ماژول ناموفق بود: '.trim(Artisan::output()));
        }

        $module = Module::query()->firstOrNew(['slug' => $slug]);
        $module->fill([
            'name' => $manifest['name'],
            'version' => $manifest['version'],
            'description' => $manifest['description'],
            'manifest' => $manifest,
        ]);

        if (! $module->exists) {
            $module->is_active = true;
        }

        if (! $module->installed_at) {
            $module->installed_at = now();
        }

        $module->migration_status = 'migrated';
        $module->save();

        return $module;
    }
}
