<?php

namespace Tests\Feature;

use App\Enums\StoreStatus;
use App\Models\Module;
use App\Models\Store;
use App\Models\StoreModule;
use App\Models\User;
use App\Modules\GoldShop\Models\GoldCategory;
use App\Modules\GoldShop\Models\GoldProduct;
use App\Modules\GoldShop\Models\GoldProductImage;
use App\Modules\GoldShop\Models\GoldShopSetting;
use App\Services\ModuleInstaller;
use App\Services\StoreModuleManager;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GoldShopTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        app(ModuleInstaller::class)->install('gold-shop');
        Storage::fake('public');
    }

    private function makeStore(User $customer, string $slug): Store
    {
        return Store::query()->create([
            'customer_id' => $customer->id,
            'name' => 'فروشگاه '.$slug,
            'slug' => $slug,
            'status' => StoreStatus::Active,
        ]);
    }

    private function assign(Store $store): void
    {
        app(StoreModuleManager::class)->assign($store, 'gold-shop');
    }

    /**
     * @return array<string, mixed>
     */
    private function categoryPayload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'انگشتر',
            'slug' => 'rings',
            'description' => 'انگشترهای طلا',
            'sort_order' => 1,
            'is_active' => true,
        ], $overrides);
    }

    /**
     * @return array<string, mixed>
     */
    private function productPayload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'انگشتر طرح رز',
            'slug' => 'rose-ring',
            'description' => 'انگشتر طلای ۱۸ عیار',
            'product_code' => 'RG-001',
            'weight' => '4.250',
            'purity' => 750,
            'workmanship_type' => 'percentage',
            'workmanship_value' => '12.500',
            'stone_description' => 'سنگ نگین‌دار',
            'sort_order' => 1,
            'is_active' => true,
        ], $overrides);
    }

    private function pngUpload(string $name = 'ring.png'): UploadedFile
    {
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl9sAAAAASUVORK5CYII=');

        return UploadedFile::fake()->createWithContent($name, $png);
    }

    public function test_admin_can_assign_activate_deactivate_detach_and_reassign_without_losing_data(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $store = $this->makeStore($customer, 'gold-admin');

        $this->actingAs($admin)
            ->getJson("/api/v1/admin/stores/{$store->id}/modules")
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'gold-shop')
            ->assertJsonPath('data.0.installed', true)
            ->assertJsonPath('data.0.migration_status', 'migrated')
            ->assertJsonPath('data.0.is_assigned', false);

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/stores/{$store->id}/modules", ['module' => 'gold-shop'])
            ->assertOk()
            ->assertJsonPath('data.is_assigned', true)
            ->assertJsonPath('data.is_active', true)
            ->assertJsonPath('data.core_active', true);

        $this->assertDatabaseCount('store_modules', 1);
        $this->assertDatabaseCount('gold_shop_settings', 1);
        $setting = GoldShopSetting::query()->where('store_id', $store->id)->firstOrFail();
        $this->assertSame('IRT', $setting->currency);
        $this->assertTrue($setting->show_product_weight);

        // Configure settings and add a product.
        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/settings", [
                'shop_display_name' => 'طلای درخشان',
                'currency' => 'USD',
                'default_purity' => 750,
                'show_product_weight' => false,
                'show_workmanship' => true,
                'show_product_code' => false,
            ])
            ->assertOk()
            ->assertJsonPath('data.shop_display_name', 'طلای درخشان');

        $product = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload())
            ->assertCreated()
            ->json('data');

        // Duplicate assignment is idempotent and does not reset settings.
        $this->actingAs($admin)
            ->postJson("/api/v1/admin/stores/{$store->id}/modules", ['module' => 'gold-shop'])
            ->assertOk();

        $this->assertDatabaseCount('store_modules', 1);
        $this->assertDatabaseCount('gold_shop_settings', 1);
        $this->assertSame('طلای درخشان', $setting->fresh()->shop_display_name);
        $this->assertSame('USD', $setting->fresh()->currency);

        // Deactivation blocks customer APIs but preserves data.
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/stores/{$store->id}/modules/gold-shop", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->actingAs($customer)
            ->getJson("/api/v1/stores/{$store->id}/gold-shop/products")
            ->assertForbidden();
        $this->actingAs($customer)
            ->getJson("/api/v1/stores/{$store->id}/gold-shop/settings")
            ->assertForbidden();

        $this->assertDatabaseHas('gold_products', ['id' => $product['id']]);
        $this->assertDatabaseHas('gold_shop_settings', ['store_id' => $store->id, 'currency' => 'USD']);

        // Reactivation restores access and keeps everything.
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/stores/{$store->id}/modules/gold-shop", ['is_active' => true])
            ->assertOk();

        $this->actingAs($customer)
            ->getJson("/api/v1/stores/{$store->id}/gold-shop/products")
            ->assertOk()
            ->assertJsonPath('data.0.id', $product['id']);
        $this->assertSame('طلای درخشان', $setting->fresh()->shop_display_name);

        // If the core module is disabled, customer access is blocked too.
        Module::query()->where('slug', 'gold-shop')->update(['is_active' => false]);
        $this->actingAs($customer)
            ->getJson("/api/v1/stores/{$store->id}/gold-shop/categories")
            ->assertForbidden();
        Module::query()->where('slug', 'gold-shop')->update(['is_active' => true]);

        // Detach keeps all module data, and reassignment restores the same settings.
        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/stores/{$store->id}/modules/gold-shop")
            ->assertOk();

        $this->assertDatabaseCount('store_modules', 0);
        $this->assertDatabaseHas('gold_products', ['id' => $product['id']]);
        $this->assertDatabaseHas('gold_shop_settings', ['store_id' => $store->id, 'shop_display_name' => 'طلای درخشان']);

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/stores/{$store->id}/modules", ['module' => 'gold-shop'])
            ->assertOk();

        $this->assertSame('طلای درخشان', $setting->fresh()->shop_display_name);
        $this->assertSame(1, GoldShopSetting::query()->where('store_id', $store->id)->count());
        $this->assertDatabaseHas('gold_products', ['id' => $product['id']]);
    }

    public function test_assignment_requires_installed_module_and_staff_permission(): void
    {
        $customer = User::factory()->create();
        $support = User::factory()->create(['role' => \App\Enums\UserRole::SupportStaff]);
        $store = $this->makeStore($customer, 'gold-perm');

        $this->actingAs($customer)
            ->postJson("/api/v1/admin/stores/{$store->id}/modules", ['module' => 'gold-shop'])
            ->assertForbidden();

        $this->actingAs($support)
            ->postJson("/api/v1/admin/stores/{$store->id}/modules", ['module' => 'gold-shop'])
            ->assertForbidden();

        $this->actingAs($support)
            ->getJson("/api/v1/admin/stores/{$store->id}/modules")
            ->assertForbidden();

        $this->assertDatabaseCount('store_modules', 0);

        // A module that is not installed cannot be assigned.
        $developer = User::factory()->create(['role' => \App\Enums\UserRole::Developer]);
        Module::query()->where('slug', 'gold-shop')->update(['migration_status' => 'pending']);

        $this->actingAs($developer)
            ->postJson("/api/v1/admin/stores/{$store->id}/modules", ['module' => 'gold-shop'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['module']);

        $this->assertDatabaseCount('store_modules', 0);
    }

    public function test_tenant_isolation_blocks_cross_store_reads_writes_and_relationships(): void
    {
        $ownerA = User::factory()->create();
        $ownerB = User::factory()->create();
        $outsider = User::factory()->create();
        $storeA = $this->makeStore($ownerA, 'gold-tenant-a');
        $storeB = $this->makeStore($ownerB, 'gold-tenant-b');
        $this->assign($storeA);
        $this->assign($storeB);

        $categoryA = $this->actingAs($ownerA)
            ->postJson("/api/v1/stores/{$storeA->id}/gold-shop/categories", $this->categoryPayload(['slug' => 'rings-a']))
            ->assertCreated()
            ->json('data');

        $categoryB = $this->actingAs($ownerB)
            ->postJson("/api/v1/stores/{$storeB->id}/gold-shop/categories", $this->categoryPayload(['slug' => 'rings-b']))
            ->assertCreated()
            ->json('data');

        $productA = $this->actingAs($ownerA)
            ->postJson("/api/v1/stores/{$storeA->id}/gold-shop/products", $this->productPayload([
                'slug' => 'product-a',
                'product_code' => 'A-001',
                'category_id' => $categoryA['id'],
                'store_id' => $storeB->id, // must be ignored
            ]))
            ->assertCreated()
            ->assertJsonPath('data.store_id', $storeA->id)
            ->json('data');

        $productB = $this->actingAs($ownerB)
            ->postJson("/api/v1/stores/{$storeB->id}/gold-shop/products", $this->productPayload([
                'slug' => 'product-b',
                'product_code' => 'B-001',
                'category_id' => $categoryB['id'],
            ]))
            ->assertCreated()
            ->assertJsonPath('data.store_id', $storeB->id)
            ->json('data');

        // Lists only return the route Store's records.
        $this->actingAs($ownerA)
            ->getJson("/api/v1/stores/{$storeA->id}/gold-shop/products")
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $productA['id']);

        $this->actingAs($ownerA)
            ->getJson("/api/v1/stores/{$storeA->id}/gold-shop/categories")
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $categoryA['id']);

        // Owner A cannot use Store B's URL.
        $this->actingAs($ownerA)->getJson("/api/v1/stores/{$storeB->id}/gold-shop/categories")->assertForbidden();
        $this->actingAs($ownerA)->getJson("/api/v1/stores/{$storeB->id}/gold-shop/products")->assertForbidden();
        $this->actingAs($ownerA)->getJson("/api/v1/stores/{$storeB->id}/gold-shop/settings")->assertForbidden();
        $this->actingAs($ownerA)->patchJson("/api/v1/stores/{$storeB->id}/gold-shop/settings", ['currency' => 'USD'])->assertForbidden();

        // Manual ID changes inside owner A's URL cannot touch Store B records.
        $this->actingAs($ownerA)->getJson("/api/v1/stores/{$storeA->id}/gold-shop/products/{$productB['id']}")->assertNotFound();
        $this->actingAs($ownerA)->patchJson("/api/v1/stores/{$storeA->id}/gold-shop/products/{$productB['id']}", ['name' => 'هک'])->assertNotFound();
        $this->actingAs($ownerA)->deleteJson("/api/v1/stores/{$storeA->id}/gold-shop/products/{$productB['id']}")->assertNotFound();
        $this->actingAs($ownerA)->patchJson("/api/v1/stores/{$storeA->id}/gold-shop/categories/{$categoryB['id']}", ['name' => 'هک'])->assertNotFound();
        $this->actingAs($ownerA)->deleteJson("/api/v1/stores/{$storeA->id}/gold-shop/categories/{$categoryB['id']}")->assertNotFound();

        // Cross-store relations are rejected by validation.
        $this->actingAs($ownerA)
            ->postJson("/api/v1/stores/{$storeA->id}/gold-shop/products", $this->productPayload([
                'slug' => 'bad-category',
                'product_code' => 'BAD-1',
                'category_id' => $categoryB['id'],
            ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category_id']);

        $this->actingAs($ownerA)
            ->postJson("/api/v1/stores/{$storeA->id}/gold-shop/categories", $this->categoryPayload([
                'slug' => 'bad-parent',
                'parent_id' => $categoryB['id'],
            ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['parent_id']);

        // Settings are separate per Store.
        $this->actingAs($ownerA)
            ->patchJson("/api/v1/stores/{$storeA->id}/gold-shop/settings", ['shop_display_name' => 'فروشگاه الف'])
            ->assertOk();
        $this->actingAs($ownerB)
            ->getJson("/api/v1/stores/{$storeB->id}/gold-shop/settings")
            ->assertOk()
            ->assertJsonPath('data.store_id', $storeB->id)
            ->assertJsonPath('data.shop_display_name', null);

        // Outsiders cannot read or write any Store.
        $this->actingAs($outsider)->getJson("/api/v1/stores/{$storeA->id}/gold-shop/categories")->assertForbidden();
        $this->actingAs($outsider)->patchJson("/api/v1/stores/{$storeA->id}/gold-shop/products/{$productA['id']}", ['name' => 'هک'])->assertForbidden();
        $this->actingAs($outsider)->getJson("/api/v1/stores/{$storeA->id}/gold-shop/settings")->assertForbidden();

        // Data of Store B is unchanged.
        $this->assertDatabaseHas('gold_products', ['id' => $productB['id'], 'name' => 'انگشتر طرح رز', 'store_id' => $storeB->id]);
        $this->assertDatabaseHas('gold_categories', ['id' => $categoryB['id'], 'name' => 'انگشتر', 'store_id' => $storeB->id]);
    }

    public function test_business_rules_for_categories_products_workmanship_and_precision(): void
    {
        $customer = User::factory()->create();
        $store = $this->makeStore($customer, 'gold-rules');
        $otherStore = $this->makeStore($customer, 'gold-rules-other');
        $this->assign($store);
        $this->assign($otherStore);

        $parent = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/categories", $this->categoryPayload(['name' => 'النگو', 'slug' => 'bracelets']))
            ->assertCreated()
            ->json('data');

        $child = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/categories", $this->categoryPayload([
                'name' => 'النگوی کودک',
                'slug' => 'kids-bracelets',
                'parent_id' => $parent['id'],
            ]))
            ->assertCreated()
            ->assertJsonPath('data.parent.id', $parent['id'])
            ->json('data');

        // Same slug is allowed in another Store.
        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$otherStore->id}/gold-shop/categories", $this->categoryPayload(['slug' => 'bracelets']))
            ->assertCreated();

        // Duplicate slug in the same Store is rejected.
        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/categories", $this->categoryPayload(['slug' => 'bracelets']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['slug']);

        // Self-parent and cycle are rejected.
        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/categories/{$parent['id']}", ['parent_id' => $parent['id']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['parent_id']);

        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/categories/{$parent['id']}", ['parent_id' => $child['id']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['parent_id']);

        // Product weight precision is preserved as decimal.
        $product = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload([
                'category_id' => $child['id'],
                'weight' => '4.125',
                'purity' => 999,
                'workmanship_type' => 'percentage',
                'workmanship_value' => '12.500',
                'tax_percent' => '9.00',
                'sale_profit' => '50000',
                'accessories' => '15000',
            ]))
            ->assertCreated()
            ->assertJsonPath('data.weight', '4.125')
            ->assertJsonPath('data.workmanship_type', 'percentage')
            ->assertJsonPath('data.workmanship_value', '12.500')
            ->assertJsonPath('data.tax_percent', '9.00')
            ->assertJsonPath('data.sale_profit', '50000.00')
            ->assertJsonPath('data.accessories', '15000.00')
            ->assertJsonPath('data.purity', 999)
            ->json('data');

        $this->assertSame('4.125', (string) GoldProduct::query()->findOrFail($product['id'])->weight);
        $this->assertDatabaseHas('gold_products', ['id' => $product['id'], 'weight' => 4.125, 'store_id' => $store->id]);

        // Same product slug is allowed in another Store.
        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$otherStore->id}/gold-shop/products", $this->productPayload([
                'slug' => 'rose-ring',
                'product_code' => 'RG-001',
            ]))
            ->assertCreated();

        // Validation: purity range, workmanship type/value, weight decimals, duplicate code.
        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload(['slug' => 'bad-purity', 'product_code' => 'BAD-1', 'purity' => 1000]))
            ->assertUnprocessable()->assertJsonValidationErrors(['purity']);

        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload(['slug' => 'bad-type', 'product_code' => 'BAD-2', 'workmanship_type' => 'unknown']))
            ->assertUnprocessable()->assertJsonValidationErrors(['workmanship_type']);

        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload(['slug' => 'bad-percent', 'product_code' => 'BAD-3', 'workmanship_type' => 'percentage', 'workmanship_value' => '120']))
            ->assertUnprocessable()->assertJsonValidationErrors(['workmanship_value']);

        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload(['slug' => 'bad-weight', 'product_code' => 'BAD-4', 'weight' => '1.2345']))
            ->assertUnprocessable()->assertJsonValidationErrors(['weight']);

        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload(['slug' => 'dup-code']))
            ->assertUnprocessable()->assertJsonValidationErrors(['product_code']);

        // Fixed workmanship accepts zero; update validates percentage against existing values.
        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}", [
                'workmanship_type' => 'percentage',
                'workmanship_value' => '150',
            ])
            ->assertUnprocessable()->assertJsonValidationErrors(['workmanship_value']);

        // Category with children or products cannot be deleted.
        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/categories/{$parent['id']}")
            ->assertUnprocessable();

        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/categories/{$child['id']}")
            ->assertUnprocessable();

        // Soft delete product, then its category can be deleted.
        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}")
            ->assertOk();
        $this->assertSoftDeleted('gold_products', ['id' => $product['id']]);
        $this->actingAs($customer)
            ->getJson("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}")
            ->assertNotFound();

        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/categories/{$child['id']}")
            ->assertOk();
        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/categories/{$parent['id']}")
            ->assertOk();
    }

    public function test_product_images_are_validated_related_and_primary_management_works(): void
    {
        $customer = User::factory()->create();
        $store = $this->makeStore($customer, 'gold-images');
        $this->assign($store);

        $product = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload())
            ->assertCreated()
            ->json('data');

        $first = $this->actingAs($customer)
            ->post("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}/images", [
                'image' => $this->pngUpload('first.png'),
                'alt_text' => 'تصویر اول',
                'is_primary' => false,
            ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.store_id', $store->id)
            ->assertJsonPath('data.product_id', $product['id'])
            ->assertJsonPath('data.is_primary', true)
            ->json('data');

        $this->assertStringStartsWith("gold-shop/{$store->id}/products/{$product['id']}/", $first['image_path']);
        Storage::disk('public')->assertExists($first['image_path']);

        $second = $this->actingAs($customer)
            ->post("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}/images", [
                'image' => $this->pngUpload('second.png'),
                'alt_text' => 'تصویر دوم',
                'is_primary' => false,
            ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.is_primary', false)
            ->json('data');

        // Only one image is primary.
        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}/images/{$second['id']}", [
                'is_primary' => true,
                'alt_text' => 'تصویر اصلی',
            ])
            ->assertOk()
            ->assertJsonPath('data.is_primary', true)
            ->assertJsonPath('data.alt_text', 'تصویر اصلی');

        $this->assertFalse(GoldProductImage::query()->findOrFail($first['id'])->is_primary);
        $this->assertTrue(GoldProductImage::query()->findOrFail($second['id'])->is_primary);

        $detail = $this->actingAs($customer)
            ->getJson("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}")
            ->assertOk()
            ->assertJsonCount(2, 'data.images');

        $this->assertSame($second['id'], $detail->json('data.images.1.id'));
        $this->assertStringContainsString('/storage/', $detail->json('data.images.1.url'));

        // Invalid file type is rejected.
        $this->actingAs($customer)
            ->post("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}/images", [
                'image' => UploadedFile::fake()->create('notes.txt', 5, 'text/plain'),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['image']);

        // An image of one product cannot be changed through another product URL.
        $otherProduct = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload(['slug' => 'other-ring', 'product_code' => 'RG-002']))
            ->assertCreated()
            ->json('data');

        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/products/{$otherProduct['id']}/images/{$first['id']}", ['is_primary' => true])
            ->assertNotFound();

        // Deleting primary image promotes another and removes the file.
        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}/images/{$second['id']}")
            ->assertOk();

        Storage::disk('public')->assertMissing($second['image_path']);
        Storage::disk('public')->assertExists($first['image_path']);
        $this->assertTrue(GoldProductImage::query()->findOrFail($first['id'])->is_primary);

        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}/images/{$first['id']}")
            ->assertOk();
        $this->assertDatabaseCount('gold_product_images', 0);
    }

    public function test_slug_and_product_code_of_soft_deleted_product_can_be_reused(): void
    {
        $customer = User::factory()->create();
        $store = $this->makeStore($customer, 'gold-reuse');
        $this->assign($store);

        $product = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload())
            ->assertCreated()
            ->json('data');

        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/products/{$product['id']}")
            ->assertOk();

        $this->assertSoftDeleted('gold_products', ['id' => $product['id']]);

        $recreated = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload([
                'name' => 'انگشتر طرح رز جدید',
                'slug' => 'rose-ring',
                'product_code' => 'RG-001',
            ]))
            ->assertCreated()
            ->assertJsonPath('data.slug', 'rose-ring')
            ->assertJsonPath('data.product_code', 'RG-001')
            ->json('data');

        $this->assertNotSame($product['id'], $recreated['id']);

        // Another live product can also take a soft-deleted product's slug/code.
        $second = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload([
                'slug' => 'chain',
                'product_code' => 'CH-001',
            ]))
            ->assertCreated()
            ->json('data');

        $this->actingAs($customer)
            ->deleteJson("/api/v1/stores/{$store->id}/gold-shop/products/{$second['id']}")
            ->assertOk();

        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/products/{$recreated['id']}", [
                'slug' => 'chain',
                'product_code' => 'CH-001',
            ])
            ->assertOk()
            ->assertJsonPath('data.slug', 'chain')
            ->assertJsonPath('data.product_code', 'CH-001');

        // Other Stores can still use the same identifiers independently.
        $otherStore = $this->makeStore($customer, 'gold-reuse-other');
        $this->assign($otherStore);
        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$otherStore->id}/gold-shop/products", $this->productPayload())
            ->assertCreated();
    }

    public function test_settings_defaults_are_unique_per_store_and_validated(): void
    {
        $customer = User::factory()->create();
        $store = $this->makeStore($customer, 'gold-settings');
        $this->assign($store);
        app(StoreModuleManager::class)->assign($store, 'gold-shop');

        $this->assertDatabaseCount('gold_shop_settings', 1);
        $this->assertSame(1, StoreModule::query()->where('store_id', $store->id)->count());

        $this->actingAs($customer)
            ->getJson("/api/v1/stores/{$store->id}/gold-shop/settings")
            ->assertOk()
            ->assertJsonPath('data.currency', 'IRT')
            ->assertJsonPath('data.show_product_weight', true)
            ->assertJsonPath('data.show_workmanship', true)
            ->assertJsonPath('data.show_product_code', true);

        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/settings", ['currency' => '12'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['currency']);

        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/settings", ['default_purity' => 1000])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['default_purity']);

        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/settings", [
                'shop_display_name' => 'گالری طلا',
                'currency' => 'irt',
                'default_purity' => 750,
                'show_product_weight' => false,
            ])
            ->assertOk()
            ->assertJsonPath('data.currency', 'IRT')
            ->assertJsonPath('data.shop_display_name', 'گالری طلا')
            ->assertJsonPath('data.show_product_weight', false);

        $this->assertDatabaseCount('gold_shop_settings', 1);
    }

    public function test_public_storefront_exposes_only_active_data_of_visible_stores_with_settings_applied(): void
    {
        $customer = User::factory()->create();
        $store = $this->makeStore($customer, 'gold-showcase');
        $this->assign($store);

        $activeCategory = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/categories", $this->categoryPayload(['slug' => 'rings']))
            ->assertCreated()
            ->json('data');

        $inactiveCategory = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/categories", $this->categoryPayload([
                'name' => 'دسته غیرفعال',
                'slug' => 'hidden-category',
                'is_active' => false,
            ]))
            ->assertCreated()
            ->json('data');

        $activeProduct = $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload([
                'category_id' => $activeCategory['id'],
            ]))
            ->assertCreated()
            ->json('data');

        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload([
                'name' => 'محصول غیرفعال',
                'slug' => 'hidden-product',
                'product_code' => 'RG-999',
                'is_active' => false,
            ]))
            ->assertCreated();

        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$store->id}/gold-shop/products", $this->productPayload([
                'name' => 'محصول در دسته غیرفعال',
                'slug' => 'in-hidden-category',
                'product_code' => 'RG-998',
                'category_id' => $inactiveCategory['id'],
            ]))
            ->assertCreated();

        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/settings", [
                'shop_display_name' => 'گالری درخشان',
                'currency' => 'IRT',
                'default_purity' => 750,
            ])
            ->assertOk();

        // Another store's data never leaks into this storefront.
        $otherStore = $this->makeStore($customer, 'gold-showcase-other');
        $this->assign($otherStore);
        $this->actingAs($customer)
            ->postJson("/api/v1/stores/{$otherStore->id}/gold-shop/products", $this->productPayload([
                'name' => 'محصول فروشگاه دیگر',
                'slug' => 'other-product',
                'product_code' => 'OT-001',
            ]))
            ->assertCreated();

        $this->getJson('/api/v1/shops/gold-showcase')
            ->assertOk()
            ->assertJsonPath('data.store.slug', 'gold-showcase')
            ->assertJsonPath('data.shop.display_name', 'گالری درخشان')
            ->assertJsonPath('data.shop.default_purity', 750)
            ->assertJsonCount(1, 'data.categories')
            ->assertJsonPath('data.categories.0.slug', 'rings')
            ->assertJsonPath('data.categories.0.products_count', 1)
            ->assertJsonCount(2, 'data.products');

        $products = collect($this->getJson('/api/v1/shops/gold-showcase')->json('data.products'));
        $visible = $products->firstWhere('slug', 'rose-ring');
        $this->assertSame('RG-001', $visible['product_code']);
        $this->assertSame('4.250', $visible['weight']);
        $this->assertSame('12.500', $visible['workmanship_value']);
        $this->assertNull($products->firstWhere('slug', 'in-hidden-category')['category']);
        $this->assertNull($products->firstWhere('slug', 'hidden-product'));
        $this->assertNull($products->firstWhere('slug', 'other-product'));

        $this->getJson('/api/v1/shops/gold-showcase/products/rose-ring')
            ->assertOk()
            ->assertJsonPath('data.product.id', $activeProduct['id'])
            ->assertJsonPath('data.shop.display_name', 'گالری درخشان');

        $this->getJson('/api/v1/shops/gold-showcase/products/hidden-product')->assertNotFound();
        $this->getJson('/api/v1/shops/gold-showcase/products/other-product')->assertNotFound();
        $this->getJson('/api/v1/shops/gold-showcase-other/products/other-product')->assertOk();

        // Hidden settings omit weight, workmanship and product code.
        $this->actingAs($customer)
            ->patchJson("/api/v1/stores/{$store->id}/gold-shop/settings", [
                'show_product_weight' => false,
                'show_workmanship' => false,
                'show_product_code' => false,
            ])
            ->assertOk();

        $hidden = collect($this->getJson('/api/v1/shops/gold-showcase')->json('data.products'))
            ->firstWhere('slug', 'rose-ring');
        $this->assertArrayNotHasKey('weight', $hidden);
        $this->assertArrayNotHasKey('workmanship_type', $hidden);
        $this->assertArrayNotHasKey('workmanship_value', $hidden);
        $this->assertArrayNotHasKey('product_code', $hidden);

        // Inactive module assignment hides the storefront; detaching does too.
        $admin = User::factory()->admin()->create();
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/stores/{$store->id}/modules/gold-shop", ['is_active' => false])
            ->assertOk();
        $this->getJson('/api/v1/shops/gold-showcase')->assertNotFound();
        $this->getJson('/api/v1/shops/gold-showcase/products/rose-ring')->assertNotFound();

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/stores/{$store->id}/modules/gold-shop", ['is_active' => true])
            ->assertOk();
        $this->getJson('/api/v1/shops/gold-showcase')->assertOk();

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/stores/{$store->id}/modules/gold-shop")
            ->assertOk();
        $this->getJson('/api/v1/shops/gold-showcase')->assertNotFound();

        // Inactive store and disabled core module also hide the storefront.
        $this->startSession();
        $this->actingAs($admin)
            ->postJson("/api/v1/admin/stores/{$store->id}/modules", ['module' => 'gold-shop'])
            ->assertOk();
        $store->update(['status' => StoreStatus::Inactive]);
        $this->getJson('/api/v1/shops/gold-showcase')->assertNotFound();

        $store->update(['status' => StoreStatus::Active]);
        Module::query()->where('slug', 'gold-shop')->update(['is_active' => false]);
        $this->getJson('/api/v1/shops/gold-showcase')->assertNotFound();
    }
}
