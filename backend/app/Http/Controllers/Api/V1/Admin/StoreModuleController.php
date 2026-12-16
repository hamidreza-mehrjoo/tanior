<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Store;
use App\Modules\GoldShop\Requests\AssignStoreModuleRequest;
use App\Modules\GoldShop\Requests\ToggleStoreModuleRequest;
use App\Services\StoreModuleManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class StoreModuleController extends Controller
{
    public function __construct(private readonly StoreModuleManager $manager) {}

    public function index(Store $store): JsonResponse
    {
        return response()->json([
            'data' => $this->manager->availableForStore($store),
        ]);
    }

    public function store(AssignStoreModuleRequest $request, Store $store): JsonResponse
    {
        $slug = (string) $request->validated('module');
        $this->manager->assign($store, $slug);

        return response()->json([
            'message' => 'ماژول به وب‌سایت اختصاص داده شد و فعال است.',
            'data' => $this->moduleStatus($store, $slug),
        ]);
    }

    public function update(ToggleStoreModuleRequest $request, Store $store, string $moduleSlug): JsonResponse
    {
        $active = $request->boolean('is_active');
        $this->manager->setActive($store, $moduleSlug, $active);

        return response()->json([
            'message' => $active ? 'ماژول فعال شد.' : 'ماژول غیرفعال شد. داده‌های آن حفظ می‌شود.',
            'data' => $this->moduleStatus($store, $moduleSlug),
        ]);
    }

    public function destroy(Store $store, string $moduleSlug): JsonResponse
    {
        $this->manager->detach($store, $moduleSlug);

        return response()->json([
            'message' => 'تخصیص ماژول برداشته شد. داده‌های ماژول حذف نشدند و با تخصیص دوباره برمی‌گردند.',
            'data' => $this->moduleStatus($store, $moduleSlug),
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    private function moduleStatus(Store $store, string $slug): ?array
    {
        foreach ($this->manager->availableForStore($store) as $item) {
            if ($item['slug'] === $slug) {
                return $item;
            }
        }

        return null;
    }
}
