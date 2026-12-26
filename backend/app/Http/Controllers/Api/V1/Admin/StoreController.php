<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\RequestType;
use App\Enums\StoreStatus;
use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Admin\StoreFromRequestRequest;
use App\Http\Requests\Api\V1\Admin\UpdateStoreRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use App\Models\StoreDomain;
use App\Models\WebsiteRequest;
use App\Services\CustomerSiteProject;
use App\Services\WebsiteRequestManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StoreController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', '');
        $customerId = (int) $request->query('customer_id', 0);

        $stores = Store::query()
            ->with(['customer'])
            ->when(StoreStatus::tryFrom($status), fn ($query, $value) => $query->where('status', $value))
            ->when($customerId > 0, fn ($query, $value) => $query->where('customer_id', $customerId))
            ->when($search !== '', function ($query) use ($search) {
                $like = '%'.$search.'%';
                $query->where(function ($inner) use ($like) {
                    $inner->whereLike('name', $like)
                        ->orWhereLike('slug', $like)
                        ->orWhereLike('primary_domain', $like)
                        ->orWhereHas('customer', function ($owner) use ($like) {
                            $owner->whereLike('first_name', $like)
                                ->orWhereLike('last_name', $like)
                                ->orWhereLike('username', $like)
                                ->orWhereLike('mobile', $like);
                        });
                });
            })
            ->latest()
            ->paginate($this->perPage($request))
            ->withQueryString();

        return StoreResource::collection($stores);
    }

    /**
     * Create a website from a website design request and create a separate
     * Next.js project for it under websites/<slug>/.
     */
    public function storeFromRequest(StoreFromRequestRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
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

        $customer = $websiteRequest->user;

        if (! $customer) {
            abort(404, 'مشتری این درخواست پیدا نشد.');
        }

        $data = $request->validated();
        $hasContacts = array_key_exists('contacts', $data);
        $contacts = $data['contacts'] ?? [];
        unset($data['contacts']);
        $infoFields = array_intersect_key($data, array_flip(['business_name', 'business_activity', 'business_address', 'description']));
        $data = array_diff_key($data, $infoFields);

        $store = DB::transaction(function () use ($data, $websiteRequest, $request, $customer, $hasContacts, $contacts, $infoFields) {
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
                    WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'admin_updated', $changes);
                }
            }

            $websiteRequest->refresh()->load('contacts');

            $store = Store::query()->create([
                'customer_id' => $customer->id,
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

            WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'website_created', [
                'summary' => 'وب‌سایت «'.$store->name.'» ساخته شد.',
            ]);

            return $store;
        });

        CustomerSiteProject::createFor($store);

        return response()->json([
            'message' => 'وب‌سایت ساخته شد.',
            'data' => new StoreResource($store->fresh()->load(['customer', 'domains', 'modules'])),
        ], 201);
    }

    public function show(Store $store): JsonResponse
    {
        $store->load(['customer', 'domains', 'modules']);

        return response()->json([
            'data' => new StoreResource($store),
        ]);
    }

    public function update(UpdateStoreRequest $request, Store $store): JsonResponse
    {
        $data = $request->validated();
        $hasDomain = array_key_exists('primary_domain', $data);
        $domain = $data['primary_domain'] ?? null;
        unset($data['primary_domain']);

        DB::transaction(function () use ($store, $data, $hasDomain, $domain) {
            $store->update($data);

            if ($hasDomain) {
                $store->domains()->where('is_primary', true)->where('type', 'custom')->where('domain', '!=', (string) $domain)->delete();

                if ($domain) {
                    StoreDomain::query()->updateOrCreate(
                        ['domain' => $domain],
                        ['store_id' => $store->id, 'type' => 'custom', 'is_primary' => true],
                    );
                }

                $store->update(['primary_domain' => $domain]);
            }
        });

        return response()->json([
            'message' => 'وب‌سایت به‌روزرسانی شد.',
            'data' => new StoreResource($store->fresh()->load(['customer', 'domains', 'modules'])),
        ]);
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
