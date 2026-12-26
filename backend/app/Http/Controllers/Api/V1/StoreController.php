<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\RequestType;
use App\Enums\StoreStatus;
use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\CustomerStoreRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use App\Models\WebsiteRequest;
use App\Services\CustomerSiteProject;
use App\Services\WebsiteRequestManager;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StoreController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): AnonymousResourceCollection
    {
        $stores = Store::query()
            ->with(['customer', 'modules'])
            ->forCustomer($request->user())
            ->latest()
            ->paginate(min(max((int) $request->query('per_page', 10), 1), 50))
            ->withQueryString();

        return StoreResource::collection($stores);
    }

    public function show(Request $request, Store $store): JsonResponse
    {
        $this->authorize('view', $store);

        return response()->json([
            'data' => new StoreResource($store->load(['customer', 'domains', 'modules'])),
        ]);
    }

    /**
     * Check whether a website slug has a valid format and is not taken yet.
     */
    public function checkSlug(Request $request): JsonResponse
    {
        $slug = is_string($request->query('slug')) ? strtolower(trim($request->query('slug'))) : '';
        $valid = $slug !== ''
            && mb_strlen($slug) <= 150
            && preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug) === 1;
        $available = $valid && ! Store::query()->where('slug', $slug)->exists();

        return response()->json([
            'data' => [
                'slug' => $slug,
                'valid' => $valid,
                'available' => $available,
            ],
        ]);
    }

    /**
     * Create a website for the customer from their own website design request.
     * Also creates a separate Next.js project under websites/<slug>/.
     */
    public function storeFromRequest(CustomerStoreRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        // Customers cannot create websites themselves; only staff do it from the admin panel.
        if (! $request->user()->isStaff()) {
            abort(403, 'ساخت وب‌سایت فقط توسط تیم تانیور انجام می‌شود.');
        }

        if ($websiteRequest->user_id !== $request->user()->id) {
            abort(403, 'این درخواست متعلق به شما نیست.');
        }

        if ($websiteRequest->type !== RequestType::WebsiteDesign) {
            throw ValidationException::withMessages([
                'request' => 'ساخت وب‌سایت فقط برای درخواست طراحی وب‌سایت امکان‌پذیر است.',
            ]);
        }

        if (in_array($websiteRequest->status, [WebsiteRequestStatus::Cancelled, WebsiteRequestStatus::Rejected], true)) {
            throw ValidationException::withMessages([
                'request' => 'برای درخواست لغو یا رد شده نمی‌توان وب‌سایت ساخت.',
            ]);
        }

        if (Store::query()->where('website_request_id', $websiteRequest->id)->exists()) {
            throw ValidationException::withMessages([
                'request' => 'برای این درخواست قبلاً وب‌سایت ساخته شده است.',
            ]);
        }

        $data = $request->validated();
        $hasContacts = array_key_exists('contacts', $data);
        $contacts = $data['contacts'] ?? [];
        unset($data['contacts']);
        $infoFields = array_intersect_key($data, array_flip(['business_name', 'business_activity', 'business_address', 'description']));
        $data = array_diff_key($data, $infoFields);

        $store = DB::transaction(function () use ($data, $websiteRequest, $request, $hasContacts, $contacts, $infoFields) {
            $domain = $data['primary_domain'] ?? null;

            if ($infoFields !== [] || $hasContacts) {
                $before = [
                    'business_name' => $websiteRequest->business_name,
                    'business_activity' => $websiteRequest->business_activity,
                    'business_address' => $websiteRequest->business_address,
                    'description' => $websiteRequest->description,
                ];

                if ($infoFields !== []) {
                    $websiteRequest->update($infoFields);
                }

                $fresh = $websiteRequest->fresh();
                $changes = WebsiteRequestManager::diff($before, [
                    'business_name' => $fresh->business_name,
                    'business_activity' => $fresh->business_activity,
                    'business_address' => $fresh->business_address,
                    'description' => $fresh->description,
                ]);

                if ($hasContacts) {
                    $oldContacts = $websiteRequest->contacts()
                        ->get()
                        ->map(fn ($contact) => ['title' => $contact->title, 'phone_number' => $contact->phone_number])
                        ->all();
                    WebsiteRequestManager::replaceContacts($websiteRequest, $contacts);
                    $newContacts = $websiteRequest->contacts()
                        ->get()
                        ->map(fn ($contact) => ['title' => $contact->title, 'phone_number' => $contact->phone_number])
                        ->all();
                    if ($oldContacts !== $newContacts) {
                        $changes['contacts'] = ['from' => $oldContacts, 'to' => $newContacts];
                    }
                }

                if ($changes !== []) {
                    WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'customer_updated', $changes);
                }
            }

            $websiteRequest->refresh()->load('contacts');

            $store = Store::query()->create([
                'customer_id' => $request->user()->id,
                'website_request_id' => $websiteRequest->id,
                'name' => $data['name'],
                'slug' => $data['slug'],
                'status' => StoreStatus::Active,
                'primary_domain' => $domain,
                'configuration' => [
                    'website_request_id' => $websiteRequest->id,
                    'business_name' => $websiteRequest->business_name,
                    'business_activity' => $websiteRequest->business_activity,
                    'business_address' => $websiteRequest->business_address,
                    'description' => $websiteRequest->description,
                    'contacts' => $websiteRequest->contacts
                        ->map(fn ($contact) => [
                            'title' => $contact->title,
                            'phone_number' => $contact->phone_number,
                        ])
                        ->all(),
                ],
            ]);

            if ($domain) {
                $store->domains()->create([
                    'domain' => $domain,
                    'type' => 'custom',
                    'is_primary' => true,
                ]);
            }

            return $store;
        });

        CustomerSiteProject::createFor($store);

        return response()->json([
            'message' => 'وب‌سایت ساخته شد.',
            'data' => new StoreResource($store->fresh()->load(['customer', 'domains', 'modules'])),
        ], 201);
    }
}
