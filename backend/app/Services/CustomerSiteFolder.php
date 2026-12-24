<?php

namespace App\Services;

use App\Models\Store;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;

/**
 * Creates the raw website folder: websites/<slug>/ with index.html and style.css.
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
        $stylesheet = $directory.DIRECTORY_SEPARATOR.'style.css';

        try {
            File::ensureDirectoryExists($directory, 0755);

            if (! File::exists($index)) {
                File::put($index, self::renderHtml($store));
            }

            if (! File::exists($stylesheet)) {
                File::put($stylesheet, self::stylesheet());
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

    public static function renderHtml(Store $store): string
    {
        $configuration = is_array($store->configuration) ? $store->configuration : [];

        $name = self::text($configuration['business_name'] ?? $store->name);
        $activity = self::text($configuration['business_activity'] ?? null);
        $address = self::text($configuration['business_address'] ?? null);
        $description = self::text($configuration['description'] ?? null);

        $contacts = array_values(array_filter(
            is_array($configuration['contacts'] ?? null) ? $configuration['contacts'] : [],
            fn ($contact) => is_array($contact) && ! empty($contact['phone_number']),
        ));

        $safeName = self::escape($name);
        $details = '';

        if ($activity !== '') {
            $details .= '<div class="card"><span class="label">زمینه فعالیت</span><strong>'.self::escape($activity).'</strong></div>';
        }

        if ($address !== '') {
            $details .= '<div class="card"><span class="label">آدرس</span><strong>'.self::escape($address).'</strong></div>';
        }

        if ($contacts !== []) {
            $rows = '';
            foreach ($contacts as $contact) {
                $title = self::text($contact['title'] ?? null);
                $phone = self::escape((string) $contact['phone_number']);
                $prefix = $title !== '' ? self::escape($title).': ' : '';
                $rows .= '<p>'.$prefix.'<span dir="ltr">'.$phone.'</span></p>';
            }
            $details .= '<div class="card"><span class="label">شماره‌های تماس</span><div class="contacts">'.$rows.'</div></div>';
        }

        if ($description !== '') {
            $details .= '<div class="card wide"><span class="label">توضیحات</span><p>'.nl2br(self::escape($description)).'</p></div>';
        }

        $detailsSection = $details !== '' ? '<section class="details">'.$details.'</section>' : '';

        return <<<HTML
<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{$safeName}</title>
  <link rel="stylesheet" href="/site-assets/vazirmatn.css">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>{$safeName}</header>
  <main>
    <section class="hero">
      <h1>سایت در حال توسعه می باشد</h1>
      <p>وب‌سایت «{$safeName}» به‌زودی آماده می‌شود. لطفاً بعداً دوباره سر بزنید.</p>
    </section>
    {$detailsSection}
  </main>
  <footer>© {$safeName}</footer>
</body>
</html>
HTML;
    }

    public static function stylesheet(): string
    {
        return <<<'CSS'
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; background: #fbf8f2; color: #1c1917; font-family: var(--font-vazirmatn, "Vazirmatn", Tahoma, "Segoe UI", sans-serif); }
header { border-bottom: 1px solid #e9dfcc; padding: 16px 20px; text-align: center; font-weight: bold; }
main { width: 100%; max-width: 760px; margin: 0 auto; padding: 48px 20px; flex: 1; }
.hero { border: 1px solid #eadfc9; border-radius: 24px; padding: 48px 24px; text-align: center; background: linear-gradient(200deg, #fffaf0, #f2e6cf); }
.hero h1 { margin: 0 0 12px; font-size: 26px; }
.hero p { margin: 0; color: #57534e; line-height: 2; font-size: 14px; }
.details { display: grid; gap: 12px; grid-template-columns: 1fr; margin-top: 24px; }
.card { background: #fff; border: 1px solid #eadfc9; border-radius: 16px; padding: 16px; }
.card.wide { grid-column: 1 / -1; }
.label { display: block; margin-bottom: 6px; color: #8a7a5c; font-size: 12px; }
.card p { margin: 0; line-height: 1.9; font-size: 14px; }
.contacts p + p { margin-top: 4px; }
footer { border-top: 1px solid #e9dfcc; background: #fffdf9; padding: 20px; text-align: center; color: #78716c; font-size: 12px; }
@media (min-width: 640px) { .details { grid-template-columns: 1fr 1fr; } }
CSS;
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
