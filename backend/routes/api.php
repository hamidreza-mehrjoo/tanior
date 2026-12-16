<?php

use App\Enums\WebsiteType;
use App\Enums\RequestType;
use App\Enums\WebsiteRequestStatus;
use App\Http\Controllers\Api\V1\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Api\V1\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Api\V1\Admin\CustomerInvoiceController;
use App\Http\Controllers\Api\V1\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\CustomerStatusController;
use App\Http\Controllers\Api\V1\Admin\CustomerNotesController;
use App\Http\Controllers\Api\V1\Admin\CustomerPanelsController;
use App\Http\Controllers\Api\V1\Admin\CustomerPenaltiesController;
use App\Http\Controllers\Api\V1\Admin\CustomerPasswordController;
use App\Http\Controllers\Api\V1\Admin\WebsiteRequestController as AdminWebsiteRequestController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\InvoiceController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\WebsiteRequestController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    Route::get('/health', fn () => response()->json([
        'data' => ['status' => 'ok', 'service' => 'tanior-api', 'version' => 'v1'],
    ]));

    Route::get('/website-types', fn () => response()->json([
        'data' => collect(WebsiteType::cases())->map(fn (WebsiteType $type) => [
            'value' => $type->value,
            'label' => $type->label(),
        ])->all(),
    ]));

    Route::get('/request-types', fn () => response()->json([
        'data' => collect(RequestType::cases())->map(fn (RequestType $type) => [
            'value' => $type->value,
            'label' => $type->label(),
        ])->all(),
    ]));

    Route::get('/request-statuses', fn () => response()->json([
        'data' => collect(WebsiteRequestStatus::cases())->map(fn ($status) => [
            'value' => $status->value,
            'label' => $status->label(),
        ])->all(),
    ]));

    // Customer authentication
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/user', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/dashboard', [DashboardController::class, 'summary']);

        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::put('/profile/password', [ProfileController::class, 'updatePassword']);

        Route::get('/website-requests', [WebsiteRequestController::class, 'index']);
        Route::post('/website-requests', [WebsiteRequestController::class, 'store']);
        Route::get('/website-requests/{websiteRequest}', [WebsiteRequestController::class, 'show'])->whereNumber('websiteRequest');

        Route::get('/invoices', [InvoiceController::class, 'index']);
    });

    // Administration
    Route::prefix('admin')->group(function () {
        Route::post('/auth/login', [AdminAuthController::class, 'login'])->middleware('throttle:login');

        Route::middleware(['auth:sanctum', 'admin'])->group(function () {
            Route::get('/auth/user', [AdminAuthController::class, 'me']);
            Route::post('/auth/logout', [AdminAuthController::class, 'logout']);

            Route::get('/dashboard', [AdminDashboardController::class, 'index']);

            // Customers
            Route::get('/customers', [AdminCustomerController::class, 'index']);
            Route::get('/customers/{customer}', [AdminCustomerController::class, 'show'])->whereNumber('customer');
            Route::patch('/customers/{customer}/status', [CustomerStatusController::class, 'update'])->whereNumber('customer');
            Route::get('/customers/{customer}/notes', [CustomerNotesController::class, 'index'])->whereNumber('customer');
            Route::post('/customers/{customer}/notes', [CustomerNotesController::class, 'store'])->whereNumber('customer');
            Route::post('/customers/{customer}/password', [CustomerPasswordController::class, 'generate'])->whereNumber('customer');
            Route::post('/customers/{customer}/impersonate', [AdminCustomerController::class, 'impersonate'])->whereNumber('customer');
            Route::patch('/customers/{customer}/username', [AdminCustomerController::class, 'updateUsername'])->whereNumber('customer');

            // Customer invoices
            Route::get('/customers/{customer}/invoices', [CustomerInvoiceController::class, 'index'])->whereNumber('customer');
            Route::post('/customers/{customer}/invoices', [CustomerInvoiceController::class, 'store'])->whereNumber('customer');
            Route::patch('/customers/{customer}/invoices/{invoice}/status', [CustomerInvoiceController::class, 'updateStatus'])->whereNumber(['customer', 'invoice']);
            Route::delete('/customers/{customer}/invoices/{invoice}', [CustomerInvoiceController::class, 'destroy'])->whereNumber(['customer', 'invoice']);

            // Website requests
            Route::get('/website-requests', [AdminWebsiteRequestController::class, 'index']);
            Route::get('/website-requests/{websiteRequest}', [AdminWebsiteRequestController::class, 'show'])->whereNumber('websiteRequest');
            Route::patch('/website-requests/{websiteRequest}/status', [AdminWebsiteRequestController::class, 'updateStatus'])->whereNumber('websiteRequest');
            Route::post('/website-requests/{websiteRequest}/notes', [AdminWebsiteRequestController::class, 'storeNote'])->whereNumber('websiteRequest');
            Route::post('/website-requests/{websiteRequest}/apply-change', [AdminWebsiteRequestController::class, 'applyAccountChange'])->whereNumber('websiteRequest');

            // Customer panels
            Route::get('/customers/{customer}/customer-panels', [CustomerPanelsController::class, 'index'])->whereNumber('customer');
            Route::get('/customers/{customer}/customer-admin-panels', [CustomerPanelsController::class, 'index'])->whereNumber('customer');
            Route::get('/customers/{customer}/customer-admin-panels/internal', [CustomerPanelsController::class, 'index'])->whereNumber('customer');
            Route::get('/customers/{customer}/customer-admin-panels/internal/internal', [CustomerPanelsController::class, 'index'])->whereNumber('customer');
            Route::get('/customers/{customer}/customer-admin-panels/internal/internal/internal', [CustomerPanelsController::class, 'index'])->whereNumber('customer');
        });
    });
});
