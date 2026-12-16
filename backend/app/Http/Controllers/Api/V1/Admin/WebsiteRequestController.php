<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\RequestType;
use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Admin\ApplyAccountChangeRequest;
use App\Http\Requests\Api\V1\Admin\StoreRequestNoteRequest;
use App\Http\Requests\Api\V1\Admin\UpdateRequestStatusRequest;
use App\Http\Requests\Api\V1\Admin\UpdateWebsiteRequestRequest;
use App\Http\Resources\AdminWebsiteRequestResource;
use App\Models\WebsiteRequest;
use App\Services\WebsiteRequestManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

class WebsiteRequestController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', '');
        $type = (string) $request->query('type', '');
        $from = $this->parseDate($request->query('date_from'));
        $to = $this->parseDate($request->query('date_to'));

        $requests = WebsiteRequest::query()
            ->with(['user', 'contacts'])
            ->withCount('projects')
            ->when(WebsiteRequestStatus::tryFrom($status), fn ($query, $value) => $query->where('status', $value))
            ->when(RequestType::tryFrom($type), fn ($query, $value) => $query->where('type', $value))
            ->when($from, fn ($query, $value) => $query->whereDate('created_at', '>=', $value))
            ->when($to, fn ($query, $value) => $query->whereDate('created_at', '<=', $value))
            ->when($search !== '', function ($query) use ($search) {
                $like = '%'.$search.'%';
                $query->where(function ($inner) use ($like) {
                    $inner->whereLike('site_title', $like)
                        ->orWhereLike('business_name', $like)
                        ->orWhereLike('business_activity', $like)
                        ->orWhereLike('business_address', $like)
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
        $websiteRequest->load(['user', 'contacts', 'revisions.user', 'reviewer']);

        return response()->json([
            'data' => new AdminWebsiteRequestResource($websiteRequest),
        ]);
    }

    /**
     * The administrator can correct the information submitted by the customer
     * and manage the contact numbers. Every edit is stored in the audit history.
     */
    public function update(UpdateWebsiteRequestRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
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
                WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'admin_updated', $changes);
            }
        });

        return response()->json([
            'message' => 'اطلاعات درخواست ویرایش شد.',
            'data' => new AdminWebsiteRequestResource($websiteRequest->fresh()->load(['user', 'contacts', 'revisions.user', 'reviewer'])),
        ]);
    }

    public function updateStatus(UpdateRequestStatusRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $newStatus = WebsiteRequestStatus::from($request->string('status')->toString());
        $oldStatus = $websiteRequest->status;

        WebsiteRequestManager::transaction(function () use ($request, $websiteRequest, $oldStatus, $newStatus) {
            $attributes = ['status' => $newStatus];

            if (in_array($newStatus, [WebsiteRequestStatus::Reviewed, WebsiteRequestStatus::Approved, WebsiteRequestStatus::Rejected], true)) {
                $attributes['reviewed_by'] = $request->user()->id;
                $attributes['reviewed_at'] = now();
            }

            $websiteRequest->update($attributes);

            if ($oldStatus !== $newStatus) {
                WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'status_changed', [
                    'status' => ['from' => $oldStatus->value, 'to' => $newStatus->value],
                ]);
            }
        });

        return response()->json([
            'message' => 'وضعیت درخواست به «'.$newStatus->label().'» تغییر کرد.',
            'data' => new AdminWebsiteRequestResource($websiteRequest->fresh()->load(['user', 'contacts', 'reviewer'])),
        ]);
    }

    public function storeNote(StoreRequestNoteRequest $request, WebsiteRequest $websiteRequest): JsonResponse
    {
        $note = $request->string('note')->toString();
        $this->appendNote($websiteRequest, $note);
        WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'note_added', ['note' => $note]);

        return response()->json([
            'message' => 'یادداشت داخلی ثبت شد.',
            'data' => new AdminWebsiteRequestResource($websiteRequest->fresh()->load(['user', 'contacts', 'revisions.user', 'reviewer'])),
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

        $previousStatus = $websiteRequest->status;
        $websiteRequest->update([
            'status' => WebsiteRequestStatus::Approved,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);
        WebsiteRequestManager::record($websiteRequest, $request->user()->id, 'account_change', [
            'status' => ['from' => $previousStatus->value, 'to' => WebsiteRequestStatus::Approved->value],
            'summary' => $message,
        ]);

        return response()->json([
            'message' => $message,
            'data' => new AdminWebsiteRequestResource($websiteRequest->fresh()->load(['user', 'contacts', 'revisions.user', 'reviewer'])),
        ]);
    }

    private function appendNote(WebsiteRequest $websiteRequest, string $note): void
    {
        $entry = '['.now()->format('Y-m-d H:i').'] '.$note;

        $websiteRequest->forceFill([
            'admin_notes' => trim(($websiteRequest->admin_notes ? $websiteRequest->admin_notes."\n" : '').$entry),
        ])->save();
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

    private function parseDate(mixed $value): ?string
    {
        if (! is_string($value) || trim($value) === '') {
            return null;
        }

        try {
            return Carbon::createFromFormat('Y-m-d', $value)->toDateString();
        } catch (\Throwable) {
            return null;
        }
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
