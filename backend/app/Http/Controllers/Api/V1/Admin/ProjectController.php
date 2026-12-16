<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Admin\StoreProjectRequest;
use App\Http\Requests\Api\V1\Admin\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', '');
        $customerId = (int) $request->query('customer_id', 0);

        $projects = Project::query()
            ->with(['customer', 'websiteRequest', 'assignee'])
            ->withCount('stores')
            ->when(ProjectStatus::tryFrom($status), fn ($query, $value) => $query->where('status', $value))
            ->when($customerId > 0, fn ($query, $value) => $query->where('user_id', $value))
            ->when($search !== '', function ($query) use ($search) {
                $like = '%'.$search.'%';
                $query->where(function ($inner) use ($like) {
                    $inner->whereLike('title', $like)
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

        return ProjectResource::collection($projects);
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['status'] = $data['status'] ?? ProjectStatus::Pending->value;

        $project = Project::query()->create($data);

        return response()->json([
            'message' => 'پروژه ساخته شد.',
            'data' => new ProjectResource($project->load(['customer', 'websiteRequest', 'assignee'])),
        ], 201);
    }

    public function show(Project $project): JsonResponse
    {
        $project->load(['customer', 'websiteRequest', 'assignee'])->loadCount('stores');

        return response()->json([
            'data' => new ProjectResource($project),
        ]);
    }

    public function update(UpdateProjectRequest $request, Project $project): JsonResponse
    {
        $data = $request->validated();

        if (array_key_exists('status', $data) && $data['status'] === ProjectStatus::Completed->value && empty($data['completed_at'])) {
            $data['completed_at'] = now()->toDateString();
        }

        $project->update($data);

        return response()->json([
            'message' => 'پروژه به‌روزرسانی شد.',
            'data' => new ProjectResource($project->fresh()->load(['customer', 'websiteRequest', 'assignee'])->loadCount('stores')),
        ]);
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
