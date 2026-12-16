<?php

namespace App\Console\Commands;

use App\Services\ModuleInstaller;
use Illuminate\Console\Command;

class InstallModuleCommand extends Command
{
    protected $signature = 'modules:install {slug=gold-shop : شناسه ماژول}';

    protected $description = 'Install a trusted Tanior module into the central database. Repeated runs are safe.';

    public function handle(ModuleInstaller $installer): int
    {
        $slug = (string) $this->argument('slug');

        try {
            $module = $installer->install($slug);
        } catch (\Throwable $exception) {
            $this->error($exception->getMessage());

            return self::FAILURE;
        }

        $this->info("Module {$module->name} ({$module->slug}) version {$module->version} is installed.");
        $this->line('Migration status: '.$module->migration_status);

        return self::SUCCESS;
    }
}
