<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\AdminWebsiteRequestResource;
use App\Http\Resources\CustomerResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CustomerController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));

        $customers = User::query()
            ->where('role', 'customer')
            ->withCount('websiteRequests')
            ->when($search !== '', function ($query) use ($search) {
                $like = '%'.$search.'%';
                $query->where(function ($inner) use ($like) {
                    $inner->whereLike('first_name', $like)
                        ->orWhereLike('last_name', $like)
                        ->orWhereLike('username', $like)
                        ->orWhereLike('mobile', $like)
                        ->orWhereLike('email', $like);
                });
            })
            ->latest()
            ->paginate($this->perPage($request))
            ->withQueryString();

        return CustomerResource::collection($customers);
    }

    public function show(User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $counts = $customer->websiteRequests()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $byStatus = [];
        foreach (WebsiteRequestStatus::cases() as $status) {
            $byStatus[$status->value] = (int) ($counts[$status->value] ?? 0);
        }

        $requests = $customer->websiteRequests()
            ->with(['user', 'contacts'])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return response()->json([
            'data' => [
                'customer' => new CustomerResource($customer->loadCount('websiteRequests')),
                'stats' => [
                    'total' => array_sum($byStatus),
                    'pending_review' => $byStatus['pending_review'],
                    'under_review' => $byStatus['under_review'],
                    'reviewed' => $byStatus['reviewed'],
                    'approved' => $byStatus['approved'],
                    'rejected' => $byStatus['rejected'],
                    'cancelled' => $byStatus['cancelled'],
                    'projects' => $customer->projects()->count(),
                    'stores' => $customer->stores()->count(),
                ],
                'requests' => [
                    'data' => AdminWebsiteRequestResource::collection($requests->items()),
                    'meta' => [
                        'current_page' => $requests->currentPage(),
                        'last_page' => $requests->lastPage(),
                        'per_page' => $requests->perPage(),
                        'total' => $requests->total(),
                    ],
                ],
            ],
        ]);
    }

    /**
     * Log the browser session in as the customer to open the customer panel.
     */
    public function impersonate(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        if (! $customer->is_active) {
            throw ValidationException::withMessages([
                'customer' => 'حساب این مشتری غیرفعال است. اول حساب را فعال کنید.',
            ]);
        }

        Auth::guard('web')->login($customer);
        $request->session()->regenerate();

        return response()->json([
            'message' => 'به پنل مشتری وارد شدید.',
            'data' => new UserResource($customer),
        ]);
    }

    public function updateUsername(Request $request, User $customer): JsonResponse
    {
        abort_unless($customer->isCustomer(), 404);

        $request->merge([
            'username' => is_string($request->username) ? strtolower(trim($request->username)) : $request->username,
        ]);

        $request->validate([
            'username' => [
                'required',
                'string',
                'min:3',
                'max:60',
                'regex:/^[a-z0-9_.]+$/',
                Rule::unique('users', 'username')->ignore($customer->id),
            ],
        ], [
            'username.required' => 'نام کاربری جدید را وارد کنید.',
            'username.min' => 'نام کاربری حداقل ۳ کاراکتر است.',
            'username.max' => 'نام کاربری حداکثر ۶۰ کاراکتر است.',
            'username.regex' => 'فقط حروف انگلیسی، عدد، نقطه و زیرخط مجاز است.',
            'username.unique' => 'این نام کاربری قبلاً ثبت شده است.',
        ]);

        $customer->update(['username' => $request->string('username')->toString()]);

        return response()->json([
            'message' => 'نام کاربری مشتری تغییر کرد.',
            'data' => new CustomerResource($customer->loadCount('websiteRequests')),
        ]);
    }

    private function perPage(Request $request): int
    {
        return min(max((int) $request->query('per_page', 10), 1), 50);
    }
}
