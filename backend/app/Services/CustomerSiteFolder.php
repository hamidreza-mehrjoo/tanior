<?php

namespace App\Services;

use App\Models\Store;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;

/**
 * Creates the raw website folder: websites/<slug>/ with an index.html page.
 * The folder name is the Store slug and every site is served from that folder.
 * Existing files are never overwritten so manual work stays safe.
 */
class CustomerSiteFolder
{
    public static function createFor(Store $store): ?string
    {
        $slug = (string) $store->slug;

        if (preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug) !== 1) {
            return null;
        }

        $directory = self::root().DIRECTORY_SEPARATOR.$slug;
        $index = $directory.DIRECTORY_SEPARATOR.'index.html';

        try {
            File::ensureDirectoryExists($directory, 0755);

            if (! File::exists($index)) {
                File::put($index, self::renderHtml($store));
            }

            return $index;
        } catch (\Throwable $exception) {
            Log::warning('Could not create customer site folder.', [
                'store_id' => $store->id,
                'slug' => $slug,
                'error' => $exception->getMessage(),
            ]);

            return null;
        }
    }

    public static function root(): string
    {
        $configured = config('filesystems.websites_path');

        $path = is_string($configured) && trim($configured) !== ''
            ? $configured
            : base_path('../websites');

        return rtrim($path, '/\\');
    }

    /**
     * The initial HTML is a template: {{placeholders}} are filled with the
     * current database values every time /site/<slug> is requested.
     */
    public static function renderHtml(Store $store): string
    {
        return <<<HTML
<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{business_name}}</title>
  <link rel="stylesheet" href="/site-assets/vazirmatn.css">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
</head>
<body class="flex min-h-screen flex-col bg-[#fbf8f2] font-[var(--font-vazirmatn)] text-[#1c1917]">
  <header class="border-b border-[#e9dfcc] px-5 py-4 text-center font-bold">{{business_name}}</header>
  <main class="mx-auto w-full max-w-[760px] flex-1 px-5 py-12">
    <section class="rounded-3xl border border-[#eadfc9] bg-gradient-to-br from-[#fffaf0] to-[#f2e6cf] px-6 py-12 text-center">
      <h1 class="mb-3 text-[26px] font-bold">سایت در حال توسعه می باشد</h1>
      <p class="text-sm leading-8 text-[#57534e]">وب‌سایت «{{business_name}}» به‌زودی آماده می‌شود. لطفاً بعداً دوباره سر بزنید.</p>
    </section>
    <section class="mt-6 grid gap-3 sm:grid-cols-2">
      <div class="rounded-2xl border border-[#eadfc9] bg-white p-4"><span class="mb-1.5 block text-xs text-[#8a7a5c]">زمینه فعالیت</span><strong class="text-sm leading-7">{{business_activity}}</strong></div>
      <div class="rounded-2xl border border-[#eadfc9] bg-white p-4"><span class="mb-1.5 block text-xs text-[#8a7a5c]">آدرس</span><strong class="text-sm leading-7">{{business_address}}</strong></div>
      <div class="rounded-2xl border border-[#eadfc9] bg-white p-4 sm:col-span-2"><span class="mb-1.5 block text-xs text-[#8a7a5c]">شماره‌های تماس</span><div class="space-y-1 text-sm leading-7">{{contacts}}</div></div>
    </section>
  </main>
  <footer class="border-t border-[#e9dfcc] bg-[#fffdf9] px-5 py-5 text-center text-xs text-[#78716c]">© {{business_name}}</footer>
</body>
</html>
HTML;
    }

    private static function text(mixed $value): string
    {
        return is_string($value) || is_numeric($value) ? trim((string) $value) : '';
    }

    private static function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
