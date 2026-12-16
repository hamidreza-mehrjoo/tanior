<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\RequestType;
use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreWebsiteRequestRequest;
use App\Http\Requests\Api\V1\UpdateWebsiteRequestRequest;
use App\Http\Resources\WebsiteRequestResource;
use App\Models\WebsiteRequest;
use App\Services\WebsiteRequestManager;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class WebsiteRequestController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): AnonymousResourceCollection
    {
        $requests = WebsiteRequest::query()
            ->with('contacts')
            ->forUser($request->user())
            ->latest()
            ->paginate($this->perPage($request))
            ->withQueryString();

        return WebsiteRequestResource::collection($requests);
    }

    public function store(StoreWebsiteRequestRequest $request): JsonResponse
    {
        $data = $request->validated();
        $contacts = $data['contacts'] ?? [];
        unset($data['contacts']);

        if (! RequestType::from($data['type'])->needsWebsiteDetails()) {
            $data['site_title'] = $data['site_title'] ?? null;
            $data['business_name'] = $data['business_name'] ?? null;
            $data['business_activity'] = $data['business_activity'] ?? null;
            $data['business_address'] = $data['business_address'] ?? null;
            $data['website_type'] = null;
        }

        $websiteRequest = WebsiteRequestManager::transaction(function () use ($request, $data, $contacts) {
            $websiteRequest = $request->user()->websiteRequests()->create([
                ...$data,
                'status' => WebsiteRequestStatus::PendingReview,
            ]);

            if ($contacts !== []) {
                WebsiteRequestManager::replaceContacts($websiteRequest, $contacts);
            }

            WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'created');

            return $websiteRequest;
        });

        return response()->json([
            'message' => 'درخواست شما ثبت شد. کارشناسان تانیور آن را بررسی می‌کنند.',
            'data' => new WebsiteRequestResource($websiteRequest->load('contacts')),
        ], 201);
    }

    public function show(Request $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $this->authorize('view', $websiteRequest);

        return response()->json([
            'data' => new WebsiteRequestResource($websiteRequest->load('contacts')),
        ]);
    }

    /**
     * The customer can correct their own request while it is still editable.
     */
    public function update(UpdateWebsiteRequestRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $this->authorize('updateByCustomer', $websiteRequest);

        $data = $request->validated();
        $hasContacts = array_key_exists('contacts', $data);
        $contacts = $data['contacts'] ?? [];
        unset($data['contacts']);

        WebsiteRequestManager::transaction(function () use ($request, $websiteRequest, $data, $hasContacts, $contacts) {
            $before = $this->snapshot($websiteRequest);
            $websiteRequest->update($data);
            $after = $this->snapshot($websiteRequest->fresh());
            $changes = WebsiteRequestManager::diff($before, $after);

            if ($hasContacts) {
                $oldContacts = $this->contactSnapshot($websiteRequest);
                WebsiteRequestManager::replaceContacts($websiteRequest, $contacts);
                $newContacts = $this->contactSnapshot($websiteRequest->fresh());
                if ($oldContacts !== $newContacts) {
                    $changes['contacts'] = ['from' => $oldContacts, 'to' => $newContacts];
                }
            }

            if ($changes !== []) {
                WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'customer_updated', $changes);
            }
        });

        return response()->json([
            'message' => 'اطلاعات درخواست به‌روزرسانی شد.',
            'data' => new WebsiteRequestResource($websiteRequest->fresh()->load('contacts')),
        ]);
    }

    public function cancel(Request $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $this->authorize('cancelByCustomer', $websiteRequest);

        $previous = $websiteRequest->status;
        $websiteRequest->update(['status' => WebsiteRequestStatus::Cancelled]);
        WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'customer_cancelled', [
            'status' => ['from' => $previous->value, 'to' => WebsiteRequestStatus::Cancelled->value],
        ]);

        return response()->json([
            'message' => 'درخواست شما لغو شد.',
            'data' => new WebsiteRequestResource($websiteRequest->fresh()->load('contacts')),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function snapshot(WebsiteRequest $websiteRequest): array
    {
        return [
            'site_title' => $websiteRequest->site_title,
            'business_name' => $websiteRequest->business_name,
            'business_activity' => $websiteRequest->business_activity,
            'business_address' => $websiteRequest->business_address,
            'website_type' => $websiteRequest->website_type?->value,
            'description' => $websiteRequest->description,
        ];
    }

    /**
     * @return list<array{title: string, phone_number: string}>
     */
    private function contactSnapshot(WebsiteRequest $websiteRequest): array
    {
        return $websiteRequest->contacts()
            ->get()
            ->map(fn ($contact) => ['title' => $contact->title, 'phone_number' => $contact->phone_number])
            ->all();
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
