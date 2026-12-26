<?php

namespace App\Services;

use App\Models\Store;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;

/**
 * Creates the Next.js source of one customer website under websites/<slug>/.
 * The site runs inside the platform Next.js app (shared React and Next
 * runtime), so no package.json, node_modules or extra install is created
 * for each website. Existing files are never overwritten.
 */
class CustomerSiteProject
{
    private const SLUG_PATTERN = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';

    /** @var array<int, string> */
    private const FILES = [
        'README.md',
        'tsconfig.json',
        'src/site.d.ts',
        'src/app/page.tsx',
        'src/app/globals.css',
    ];

    public static function createFor(Store $store): ?string
    {
        $slug = (string) $store->slug;

        if (preg_match(self::SLUG_PATTERN, $slug) !== 1) {
            return null;
        }

        $directory = CustomerSiteFolder::root().DIRECTORY_SEPARATOR.$slug;

        try {
            foreach (self::FILES as $relative) {
                $target = $directory.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $relative);

                if (File::exists($target)) {
                    continue;
                }

                $stub = resource_path('site-stubs/'.$relative);
                if (! File::exists($stub)) {
                    continue;
                }

                $content = str_replace('__SLUG__', $slug, File::get($stub));
                File::ensureDirectoryExists(dirname($target), 0755);
                File::put($target, $content);
            }

            return $directory.DIRECTORY_SEPARATOR.'src'.DIRECTORY_SEPARATOR.'app'.DIRECTORY_SEPARATOR.'page.tsx';
        } catch (\Throwable $exception) {
            Log::warning('Could not create customer Next.js site.', [
                'store_id' => $store->id,
                'slug' => $slug,
                'error' => $exception->getMessage(),
            ]);

            return null;
        }
    }
}
