<?php

use App\Enums\ProjectStatus;
use App\Enums\RequestType;
use App\Enums\StoreStatus;
use App\Enums\WebsiteRequestStatus;
use App\Enums\WebsiteType;
use App\Http\Controllers\Api\V1\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Api\V1\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Api\V1\Admin\CustomerInvoiceController;
use App\Http\Controllers\Api\V1\Admin\CustomerNotesController;
use App\Http\Controllers\Api\V1\Admin\CustomerPanelsController;
use App\Http\Controllers\Api\V1\Admin\CustomerPasswordController;
use App\Http\Controllers\Api\V1\Admin\CustomerStatusController;
use App\Http\Controllers\Api\V1\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\ModuleController as AdminModuleController;
use App\Http\Controllers\Api\V1\Admin\StoreModuleController as AdminStoreModuleController;
use App\Http\Controllers\Api\V1\Admin\ProjectController as AdminProjectController;
use App\Http\Controllers\Api\V1\Admin\StoreController as AdminStoreController;
use App\Http\Controllers\Api\V1\Admin\WebsiteRequestController as AdminWebsiteRequestController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\InvoiceController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\ProjectController;
use App\Http\Controllers\Api\V1\StoreController;
use App\Http\Controllers\Api\V1\WebsiteRequestController;
use App\Modules\GoldShop\Controllers\GoldCategoryController;
use App\Modules\GoldShop\Controllers\GoldProductController;
use App\Modules\GoldShop\Controllers\GoldProductImageController;
use App\Modules\GoldShop\Controllers\GoldShopSettingController;
use App\Modules\GoldShop\Controllers\StorefrontController;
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

    Route::get('/project-statuses', fn () => response()->json([
        'data' => collect(ProjectStatus::cases())->map(fn ($status) => [
            'value' => $status->value,
            'label' => $status->label(),
        ])->all(),
    ]));

    Route::get('/store-statuses', fn () => response()->json([
        'data' => collect(StoreStatus::cases())->map(fn ($status) => [
            'value' => $status->value,
            'label' => $status->label(),
        ])->all(),
    ]));

    // Public GoldShop storefront (active Store + active GoldShop assignment only)
    Route::prefix('shops/{store:slug}')
        ->where(['store' => '[a-z0-9]+(?:-[a-z0-9]+)*'])
        ->group(function () {
            Route::get('/', [StorefrontController::class, 'show']);
            Route::get('/products/{product}', [StorefrontController::class, 'product'])
                ->where(['product' => '[a-z0-9]+(?:-[a-z0-9]+)*']);
        });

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
        Route::patch('/website-requests/{websiteRequest}', [WebsiteRequestController::class, 'update'])->whereNumber('websiteRequest');
        Route::post('/website-requests/{websiteRequest}/cancel', [WebsiteRequestController::class, 'cancel'])->whereNumber('websiteRequest');

        Route::get('/projects', [ProjectController::class, 'index']);
        Route::get('/projects/{project}', [ProjectController::class, 'show'])->whereNumber('project');

        Route::get('/stores', [StoreController::class, 'index']);
        Route::get('/stores/{store}', [StoreController::class, 'show'])->whereNumber('store');

        Route::get('/invoices', [InvoiceController::class, 'index']);

        // GoldShop module: every route is scoped to one authorised Store and
        // requires an active module assignment for that Store.
        Route::prefix('stores/{store}/gold-shop')
            ->whereNumber('store')
            ->middleware('module.active:gold-shop')
            ->group(function () {
                Route::get('/categories', [GoldCategoryController::class, 'index']);
                Route::post('/categories', [GoldCategoryController::class, 'store']);
                Route::patch('/categories/{category}', [GoldCategoryController::class, 'update'])->whereNumber('category');
                Route::delete('/categories/{category}', [GoldCategoryController::class, 'destroy'])->whereNumber('category');

                Route::get('/products', [GoldProductController::class, 'index']);
                Route::post('/products', [GoldProductController::class, 'store']);
                Route::get('/products/{product}', [GoldProductController::class, 'show'])->whereNumber('product');
                Route::patch('/products/{product}', [GoldProductController::class, 'update'])->whereNumber('product');
                Route::delete('/products/{product}', [GoldProductController::class, 'destroy'])->whereNumber('product');

                Route::post('/products/{product}/images', [GoldProductImageController::class, 'store'])->whereNumber('product');
                Route::patch('/products/{product}/images/{image}', [GoldProductImageController::class, 'update'])->whereNumber(['product', 'image']);
                Route::delete('/products/{product}/images/{image}', [GoldProductImageController::class, 'destroy'])->whereNumber(['product', 'image']);

                Route::get('/settings', [GoldShopSettingController::class, 'show']);
                Route::patch('/settings', [GoldShopSettingController::class, 'update']);
            });
    });

    // Administration
    Route::prefix('admin')->group(function () {
        Route::post('/auth/login', [AdminAuthController::class, 'login'])->middleware('throttle:login');

        Route::middleware(['auth:sanctum', 'admin'])->group(function () {
            Route::get('/auth/user', [AdminAuthController::class, 'me']);
            Route::post('/auth/logout', [AdminAuthController::class, 'logout']);

            Route::get('/dashboard', [AdminDashboardController::class, 'index']);

            // Customers
            Route::middleware('can:manage-customers')->group(function () {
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

                // Customer panels (legacy endpoints kept for compatibility)
                Route::get('/customers/{customer}/customer-panels', [CustomerPanelsController::class, 'index'])->whereNumber('customer');
                Route::get('/customers/{customer}/customer-admin-panels', [CustomerPanelsController::class, 'index'])->whereNumber('customer');
            });

            // Website requests
            Route::middleware('can:manage-requests')->group(function () {
                Route::get('/website-requests', [AdminWebsiteRequestController::class, 'index']);
                Route::get('/website-requests/{websiteRequest}', [AdminWebsiteRequestController::class, 'show'])->whereNumber('websiteRequest');
                Route::patch('/website-requests/{websiteRequest}', [AdminWebsiteRequestController::class, 'update'])->whereNumber('websiteRequest');
                Route::patch('/website-requests/{websiteRequest}/status', [AdminWebsiteRequestController::class, 'updateStatus'])->whereNumber('websiteRequest');
                Route::post('/website-requests/{websiteRequest}/notes', [AdminWebsiteRequestController::class, 'storeNote'])->whereNumber('websiteRequest');
                Route::post('/website-requests/{websiteRequest}/apply-change', [AdminWebsiteRequestController::class, 'applyAccountChange'])->whereNumber('websiteRequest');
            });

            // Projects
            Route::middleware('can:manage-projects')->group(function () {
                Route::get('/staff', [\App\Http\Controllers\Api\V1\Admin\StaffController::class, 'index']);
                Route::get('/projects', [AdminProjectController::class, 'index']);
                Route::post('/projects', [AdminProjectController::class, 'store']);
                Route::get('/projects/{project}', [AdminProjectController::class, 'show'])->whereNumber('project');
                Route::patch('/projects/{project}', [AdminProjectController::class, 'update'])->whereNumber('project');
            });

            // Modules (installed registry)
            Route::middleware('can:manage-stores')->group(function () {
                Route::get('/modules', [AdminModuleController::class, 'index']);
            });

            // Stores (customer websites)
            Route::middleware('can:manage-stores')->group(function () {
                Route::get('/stores', [AdminStoreController::class, 'index']);
                Route::post('/stores', [AdminStoreController::class, 'store']);
                Route::get('/stores/{store}', [AdminStoreController::class, 'show'])->whereNumber('store');
                Route::patch('/stores/{store}', [AdminStoreController::class, 'update'])->whereNumber('store');

                Route::get('/stores/{store}/modules', [AdminStoreModuleController::class, 'index'])->whereNumber('store');
                Route::post('/stores/{store}/modules', [AdminStoreModuleController::class, 'store'])->whereNumber('store');
                Route::patch('/stores/{store}/modules/{moduleSlug}', [AdminStoreModuleController::class, 'update'])->whereNumber('store')->where('moduleSlug', '[a-z0-9-]+');
                Route::delete('/stores/{store}/modules/{moduleSlug}', [AdminStoreModuleController::class, 'destroy'])->whereNumber('store')->where('moduleSlug', '[a-z0-9-]+');
            });
        });
    });
});
