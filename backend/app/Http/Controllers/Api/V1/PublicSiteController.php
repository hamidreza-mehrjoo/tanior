<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\StoreStatus;
use App\Http\Controllers\Controller;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Public information for one customer website. Data is read from the
 * database on every request, so edits appear on the site immediately.
 */
class PublicSiteController extends Controller
{
    /**
     * Public information by website address (slug). Used by the platform
     * renderer and preview. Only public business fields are returned.
     */
    public function show(Store $store): JsonResponse
    {
        if ($store->status !== StoreStatus::Active) {
            abort(404);
        }

        return response()->json(['data' => $this->payload($store)])
            ->header('Cache-Control', 'no-store');
    }

    /**
     * Returns the slug of the active store that owns a registered custom
     * domain (store_domains). Used by the Next.js middleware only.
     */
    public function resolveDomain(Request $request): JsonResponse
    {
        $raw = $request->query('domain');
        $domain = is_string($raw) ? strtolower(rtrim(trim($raw), '.')) : '';

        if ($domain === ''
            || strlen($domain) > 255
            || preg_match('/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/', $domain) !== 1) {
            abort(404);
        }

        $slug = Store::query()
            ->where('status', StoreStatus::Active)
            ->whereHas('domains', fn ($query) => $query->where('domain', $domain))
            ->value('slug');

        if (! is_string($slug) || $slug === '') {
            abort(404);
        }

        return response()->json(['data' => ['slug' => $slug]])
            ->header('Cache-Control', 'no-store')
            ->header('X-Robots-Tag', 'noindex');
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Store $store): array
    {
        $store->loadMissing(['websiteRequest.contacts']);
        $websiteRequest = $store->websiteRequest;
        $configuration = is_array($store->configuration) ? $store->configuration : [];

        if ($websiteRequest) {
            $businessName = $websiteRequest->business_name;
            $businessActivity = $websiteRequest->business_activity;
            $businessAddress = $websiteRequest->business_address;
            $description = $websiteRequest->description;
            $contacts = $websiteRequest->contacts
                ->map(fn ($contact) => [
                    'title' => (string) ($contact->title ?? ''),
                    'phone_number' => (string) ($contact->phone_number ?? ''),
                ])
                ->all();
        } else {
            $businessName = $configuration['business_name'] ?? null;
            $businessActivity = $configuration['business_activity'] ?? null;
            $businessAddress = $configuration['business_address'] ?? null;
            $description = $configuration['description'] ?? null;
            $rawContacts = is_array($configuration['contacts'] ?? null) ? $configuration['contacts'] : [];
            $contacts = array_values(array_map(
                fn ($contact) => [
                    'title' => (string) ($contact['title'] ?? ''),
                    'phone_number' => (string) ($contact['phone_number'] ?? ''),
                ],
                array_filter(
                    $rawContacts,
                    fn ($contact) => is_array($contact) && ! empty($contact['phone_number']),
                ),
            ));
        }

        return [
            'store' => [
                'name' => $store->name,
                'slug' => $store->slug,
            ],
            'business_name' => $businessName ?: $store->name,
            'business_activity' => $businessActivity,
            'business_address' => $businessAddress,
            'description' => $description,
            'contacts' => $contacts,
        ];
    }
}
