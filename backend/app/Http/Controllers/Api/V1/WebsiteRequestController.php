<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\RequestType;
use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreWebsiteRequestRequest;
use App\Http\Resources\WebsiteRequestResource;
use App\Models\WebsiteRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class WebsiteRequestController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): AnonymousResourceCollection
    {
        $requests = WebsiteRequest::query()
            ->forUser($request->user())
            ->latest()
            ->paginate($this->perPage($request))
            ->withQueryString();

        return WebsiteRequestResource::collection($requests);
    }

    public function store(StoreWebsiteRequestRequest $request): JsonResponse
    {
        $data = $request->validated();

        if (! RequestType::from($data['type'])->needsWebsiteDetails()) {
            $data['business_name'] = $data['business_name'] ?? null;
            $data['business_activity'] = $data['business_activity'] ?? null;
            $data['website_type'] = null;
        }

        $websiteRequest = $request->user()->websiteRequests()->create([
            ...$data,
            'status' => WebsiteRequestStatus::Pending,
        ]);

        return response()->json([
            'message' => 'درخواست شما ثبت شد. کارشناسان تانیور آن را بررسی می‌کنند.',
            'data' => new WebsiteRequestResource($websiteRequest),
        ], 201);
    }

    public function show(Request $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $this->authorize('view', $websiteRequest);

        return response()->json([
            'data' => new WebsiteRequestResource($websiteRequest),
        ]);
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
