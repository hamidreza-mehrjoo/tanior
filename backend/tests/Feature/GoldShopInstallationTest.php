<?php

namespace Tests\Feature;

use App\Models\Store;
use App\Models\User;
use App\Modules\GoldShop\Models\GoldCategory;
use App\Services\ModuleInstaller;
use App\Services\StoreModuleManager;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class GoldShopInstallationTest extends TestCase
{
    use RefreshDatabase;

    public function test_gold_shop_installs_once_and_repeated_install_preserves_data_and_migration_history(): void
    {
        $this->assertFalse(Schema::hasTable('gold_categories'));
        $this->assertFalse(Schema::hasTable('gold_products'));

        $installer = app(ModuleInstaller::class);
        $first = $installer->install('gold-shop');

        $this->assertTrue(Schema::hasTable('gold_categories'));
        $this->assertTrue(Schema::hasTable('gold_products'));
        $this->assertTrue(Schema::hasTable('gold_product_images'));
        $this->assertTrue(Schema::hasTable('gold_shop_settings'));
        $this->assertSame('1.0.0', $first->version);
        $this->assertSame('migrated', $first->migration_status);
        $this->assertNotNull($first->installed_at);

        $moduleMigrations = DB::table('migrations')
            ->where('migration', 'like', '2026_12_16_150%')
            ->count();
        $this->assertSame(5, $moduleMigrations);

        $customer = User::factory()->create();
        $store = Store::query()->create([
            'customer_id' => $customer->id,
            'name' => 'فروشگاه طلای یک',
            'slug' => 'gold-one',
            'status' => 'active',
        ]);
        app(StoreModuleManager::class)->assign($store, 'gold-shop');

        $category = GoldCategory::query()->create([
            'store_id' => $store->id,
            'name' => 'انگشتر',
            'slug' => 'rings',
        ]);

        $migrationCount = DB::table('migrations')->count();
        $second = $installer->install('gold-shop');

        $this->assertSame($migrationCount, DB::table('migrations')->count());
        $this->assertDatabaseCount('modules', 1);
        $this->assertDatabaseHas('gold_categories', ['id' => $category->id, 'name' => 'انگشتر']);
        $this->assertDatabaseHas('gold_shop_settings', ['store_id' => $store->id]);
        $this->assertSame('1.0.0', $second->version);
        $this->assertTrue($second->installed_at->equalTo($first->installed_at));
    }

    public function test_assigning_module_to_another_store_reuses_tables_and_isolates_settings(): void
    {
        app(ModuleInstaller::class)->install('gold-shop');

        $customer = User::factory()->create();
        $storeA = Store::query()->create([
            'customer_id' => $customer->id,
            'name' => 'فروشگاه الف',
            'slug' => 'gold-a',
            'status' => 'active',
        ]);
        $storeB = Store::query()->create([
            'customer_id' => $customer->id,
            'name' => 'فروشگاه ب',
            'slug' => 'gold-b',
            'status' => 'active',
        ]);

        $manager = app(StoreModuleManager::class);
        $manager->assign($storeA, 'gold-shop');
        $manager->assign($storeB, 'gold-shop');

        $this->assertDatabaseCount('store_modules', 2);
        $this->assertDatabaseCount('gold_shop_settings', 2);
        $this->assertDatabaseHas('gold_shop_settings', ['store_id' => $storeA->id]);
        $this->assertDatabaseHas('gold_shop_settings', ['store_id' => $storeB->id]);
    }
}
