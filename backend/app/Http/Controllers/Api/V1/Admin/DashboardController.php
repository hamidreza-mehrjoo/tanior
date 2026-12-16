<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\AdminWebsiteRequestResource;
use App\Http\Resources\CustomerResource;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\StoreResource;
use App\Models\Project;
use App\Models\Store;
use App\Models\User;
use App\Models\WebsiteRequest;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $counts = WebsiteRequest::query()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $byStatus = [];
        foreach (WebsiteRequestStatus::cases() as $status) {
            $byStatus[$status->value] = (int) ($counts[$status->value] ?? 0);
        }

        $recentCustomers = User::query()
            ->where('role', 'customer')
            ->latest()
            ->limit(5)
            ->withCount('websiteRequests')
            ->get();

        $recentRequests = WebsiteRequest::query()
            ->with(['user', 'contacts'])
            ->latest()
            ->limit(5)
            ->get();

        $recentProjects = Project::query()
            ->with(['customer', 'websiteRequest', 'assignee'])
            ->latest()
            ->limit(5)
            ->get();

        $recentStores = Store::query()
            ->with(['customer', 'project'])
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'data' => [
                'stats' => [
                    'total_customers' => User::query()->where('role', 'customer')->count(),
                    'total_requests' => array_sum($byStatus),
                    'total_projects' => Project::query()->count(),
                    'total_stores' => Store::query()->count(),
                    'by_status' => $byStatus,
                ],
                'recent_customers' => CustomerResource::collection($recentCustomers),
                'recent_requests' => AdminWebsiteRequestResource::collection($recentRequests),
                'recent_projects' => ProjectResource::collection($recentProjects),
                'recent_stores' => StoreResource::collection($recentStores),
            ],
        ]);
    }
}
