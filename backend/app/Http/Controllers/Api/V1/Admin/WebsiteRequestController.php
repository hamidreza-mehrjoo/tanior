<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\RequestType;
use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Admin\ApplyAccountChangeRequest;
use App\Http\Requests\Api\V1\Admin\StoreRequestNoteRequest;
use App\Http\Requests\Api\V1\Admin\UpdateRequestStatusRequest;
use App\Http\Resources\AdminWebsiteRequestResource;
use App\Models\WebsiteRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

class WebsiteRequestController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', '');
        $type = (string) $request->query('type', '');

        $requests = WebsiteRequest::query()
            ->with('user')
            ->when(WebsiteRequestStatus::tryFrom($status), fn ($query, $value) => $query->where('status', $value))
            ->when(RequestType::tryFrom($type), fn ($query, $value) => $query->where('type', $value))
            ->when($search !== '', function ($query) use ($search) {
                $like = '%'.$search.'%';
                $query->where(function ($inner) use ($like) {
                    $inner->whereLike('business_name', $like)
                        ->orWhereLike('business_activity', $like)
                        ->orWhereHas('user', function ($owner) use ($like) {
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

        return AdminWebsiteRequestResource::collection($requests);
    }

    public function show(WebsiteRequest $websiteRequest): JsonResponse
    {
        $websiteRequest->load('user');

        return response()->json([
            'data' => new AdminWebsiteRequestResource($websiteRequest),
        ]);
    }

    public function updateStatus(UpdateRequestStatusRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $websiteRequest->update([
            'status' => $request->string('status')->toString(),
        ]);

        return response()->json([
            'message' => 'وضعیت درخواست به «'.$websiteRequest->status->label().'» تغییر کرد.',
            'data' => new AdminWebsiteRequestResource($websiteRequest->load('user')),
        ]);
    }

    public function storeNote(StoreRequestNoteRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $this->appendNote($websiteRequest, $request->string('note')->toString());

        return response()->json([
            'message' => 'یادداشت داخلی ثبت شد.',
            'data' => new AdminWebsiteRequestResource($websiteRequest->load('user')),
        ]);
    }

    /**
     * Apply a real account change for password and username requests.
     */
    public function applyAccountChange(ApplyAccountChangeRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $customer = $websiteRequest->user;

        if (! $customer) {
            abort(404, 'مشتری این درخواست پیدا نشد.');
        }

        if ($websiteRequest->type === RequestType::PasswordChange) {
            $customer->update(['password' => $request->string('password')->toString()]);
            $message = 'رمز عبور مشتری تغییر کرد.';
            $this->appendNote($websiteRequest, 'رمز عبور مشتری توسط مدیر تغییر کرد.');
        } elseif ($websiteRequest->type === RequestType::UsernameChange) {
            $previous = $customer->username;
            $customer->update(['username' => $request->string('username')->toString()]);
            $message = 'نام کاربری مشتری از «'.$previous.'» به «'.$customer->username.'» تغییر کرد.';
            $this->appendNote($websiteRequest, $message);
        } else {
            throw ValidationException::withMessages([
                'type' => 'برای این نوع درخواست امکان اعمال تغییر حساب وجود ندارد.',
            ]);
        }

        $websiteRequest->update(['status' => WebsiteRequestStatus::Completed]);

        return response()->json([
            'message' => $message,
            'data' => new AdminWebsiteRequestResource($websiteRequest->fresh()->load('user')),
        ]);
    }

    private function appendNote(WebsiteRequest $websiteRequest, string $note): void
    {
        $entry = '['.now()->format('Y-m-d H:i').'] '.$note;

        $websiteRequest->forceFill([
            'admin_notes' => trim(($websiteRequest->admin_notes ? $websiteRequest->admin_notes."\n" : '').$entry),
        ])->save();
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
