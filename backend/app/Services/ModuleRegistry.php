<?php

namespace App\Services;

use InvalidArgumentException;

/**
 * Discovers trusted developer-controlled modules from app/Modules.
 * Manifests are read only from fixed local files; uploaded code is never loaded.
 */
class ModuleRegistry
{
    /**
     * @return array<string, array{manifest: array<string, mixed>, path: string}>
     */
    public function all(): array
    {
        $base = app_path('Modules');
        if (! is_dir($base)) {
            return [];
        }

        $entries = [];
        foreach (glob($base.DIRECTORY_SEPARATOR.'*'.DIRECTORY_SEPARATOR.'module.json') ?: [] as $file) {
            $manifest = json_decode((string) file_get_contents($file), true);
            if (! is_array($manifest)) {
                throw new InvalidArgumentException('Manifest ماژول معتبر نیست: '.$file);
            }

            $this->validate($manifest, $file);
            $entries[$manifest['id']] = [
                'manifest' => $manifest,
                'path' => dirname($file),
            ];
        }

        ksort($entries);

        return $entries;
    }

    /**
     * @return array{manifest: array<string, mixed>, path: string}|null
     */
    public function find(string $id): ?array
    {
        return $this->all()[$id] ?? null;
    }

    /**
     * @param  array<string, mixed>  $manifest
     */
    private function validate(array $manifest, string $file): void
    {
        $required = ['id', 'name', 'version', 'description', 'category', 'permissions', 'migrations', 'initializer'];

        foreach ($required as $key) {
            if (! array_key_exists($key, $manifest) || $manifest[$key] === '' || $manifest[$key] === null) {
                throw new InvalidArgumentException("فیلد {$key} در manifest ماژول لازم است: {$file}");
            }
        }

        if (! is_string($manifest['id']) || ! preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $manifest['id'])) {
            throw new InvalidArgumentException('شناسه ماژول باید حروف کوچک انگلیسی، عدد و خط تیره باشد.');
        }

        if (! is_string($manifest['version']) || ! preg_match('/^\d+\.\d+\.\d+$/', $manifest['version'])) {
            throw new InvalidArgumentException('نسخه ماژول باید به شکل semantic version باشد.');
        }

        if (! is_array($manifest['permissions'])) {
            throw new InvalidArgumentException('permissions در manifest ماژول باید آرایه باشد.');
        }

        if (! is_string($manifest['migrations']) || str_contains($manifest['migrations'], '..')) {
            throw new InvalidArgumentException('مسیر migrations ماژول معتبر نیست.');
        }

        if (! is_string($manifest['initializer']) || ! class_exists($manifest['initializer'])) {
            throw new InvalidArgumentException('کلاس initializer ماژول پیدا نشد: '.$file);
        }
    }
}
