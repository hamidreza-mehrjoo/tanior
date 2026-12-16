<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): AnonymousResourceCollection
    {
        $projects = Project::query()
            ->with(['customer', 'websiteRequest', 'assignee'])
            ->withCount('stores')
            ->forCustomer($request->user())
            ->latest()
            ->paginate(min(max((int) $request->query('per_page', 10), 1), 50))
            ->withQueryString();

        return ProjectResource::collection($projects);
    }

    public function show(Request $request, Project $project): JsonResponse
    {
        $this->authorize('view', $project);

        return response()->json([
            'data' => new ProjectResource($project->load(['customer', 'websiteRequest', 'assignee'])->loadCount('stores')),
        ]);
    }
}
