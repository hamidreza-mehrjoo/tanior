<?php

namespace Tests\Feature;

use App\Models\Store;
use App\Models\User;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class StoreFromRequestTest extends TestCase
{
    use RefreshDatabase;

    private string $websitesPath;

    protected function setUp(): void
    {
        parent::setUp();

        $this->websitesPath = sys_get_temp_dir().DIRECTORY_SEPARATOR.'tanior-websites-'.uniqid();
        config(['filesystems.websites_path' => $this->websitesPath]);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->websitesPath);

        parent::tearDown();
    }

    public function test_the_owner_can_create_a_website_from_their_request_and_its_folder(): void
    {
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $owner->id,
            'business_name' => 'گالری طلای افتخاری',
            'business_activity' => 'طلا فروشی',
            'business_address' => 'تهران، خیابان ولیعصر',
            'description' => 'سایت معرفی فروشگاه',
        ]);

        $response = $this->actingAs($owner)->postJson(
            '/api/v1/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'گالری طلای افتخاری',
                'slug' => 'eftekhari-gold',
                'primary_domain' => 'eftekhari-gold.ir',
            ],
        );

        $response->assertCreated()
            ->assertJsonPath('message', 'وب‌سایت ساخته شد.')
            ->assertJsonPath('data.customer_id', $owner->id)
            ->assertJsonPath('data.website_request_id', $websiteRequest->id)
            ->assertJsonPath('data.name', 'گالری طلای افتخاری')
            ->assertJsonPath('data.slug', 'eftekhari-gold')
            ->assertJsonPath('data.primary_domain', 'eftekhari-gold.ir');

        $store = Store::query()->where('slug', 'eftekhari-gold')->firstOrFail();

        $this->assertSame($owner->id, $store->customer_id);
        $this->assertSame($websiteRequest->id, $store->website_request_id);
        $this->assertSame('طلا فروشی', $store->configuration['business_activity']);
        $this->assertSame('تهران، خیابان ولیعصر', $store->configuration['business_address']);

        $this->assertDatabaseHas('store_domains', [
            'store_id' => $store->id,
            'domain' => 'eftekhari-gold.ir',
            'is_primary' => true,
        ]);
        $this->assertDatabaseCount('store_modules', 0);

        $directory = $this->websitesPath.DIRECTORY_SEPARATOR.'eftekhari-gold';
        $this->assertFileExists($directory.DIRECTORY_SEPARATOR.'index.html');
        $this->assertFileExists($directory.DIRECTORY_SEPARATOR.'style.css');

        $html = (string) file_get_contents($directory.DIRECTORY_SEPARATOR.'index.html');
        $this->assertStringContainsString('سایت در حال توسعه می باشد', $html);
        $this->assertStringContainsString('گالری طلای افتخاری', $html);
        $this->assertStringContainsString('طلا فروشی', $html);
        $this->assertStringContainsString('href="style.css"', $html);
        $this->assertStringContainsString('/site-assets/vazirmatn.css', $html);

        $css = (string) file_get_contents($directory.DIRECTORY_SEPARATOR.'style.css');
        $this->assertStringContainsString('font-family', $css);
    }

    public function test_creating_a_website_keeps_existing_site_files(): void
    {
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $owner->id]);

        $directory = $this->websitesPath.DIRECTORY_SEPARATOR.'custom-built-site';
        File::ensureDirectoryExists($directory);
        File::put($directory.DIRECTORY_SEPARATOR.'index.html', '<html><body>سایت دستی</body></html>');

        $this->actingAs($owner)->postJson(
            '/api/v1/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'سایت دستی',
                'slug' => 'custom-built-site',
            ],
        )->assertCreated();

        $this->assertSame(
            '<html><body>سایت دستی</body></html>',
            File::get($directory.DIRECTORY_SEPARATOR.'index.html'),
        );
        $this->assertFileExists($directory.DIRECTORY_SEPARATOR.'style.css');
    }

    public function test_another_customer_cannot_create_a_website_from_someone_elses_request(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $owner->id]);

        $this->actingAs($other)->postJson(
            '/api/v1/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'سایت غیرمجاز',
                'slug' => 'unauthorized-site',
            ],
        )->assertForbidden();

        $this->assertDatabaseCount('stores', 0);
        $this->assertDirectoryDoesNotExist($this->websitesPath.DIRECTORY_SEPARATOR.'unauthorized-site');
    }

    public function test_an_admin_can_create_a_website_from_a_customers_request_and_its_folder(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'business_name' => 'کافه راز',
        ]);

        $response = $this->actingAs($admin)->postJson(
            '/api/v1/admin/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'کافه راز',
                'slug' => 'cafe-raz',
            ],
        );

        $response->assertCreated()
            ->assertJsonPath('data.customer_id', $customer->id)
            ->assertJsonPath('data.website_request_id', $websiteRequest->id);

        $this->assertDatabaseHas('stores', [
            'customer_id' => $customer->id,
            'website_request_id' => $websiteRequest->id,
            'slug' => 'cafe-raz',
        ]);
        $this->assertFileExists(
            $this->websitesPath.DIRECTORY_SEPARATOR.'cafe-raz'.DIRECTORY_SEPARATOR.'index.html',
        );
        $this->assertFileExists(
            $this->websitesPath.DIRECTORY_SEPARATOR.'cafe-raz'.DIRECTORY_SEPARATOR.'style.css',
        );

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/website-requests/'.$websiteRequest->id)
            ->assertOk()
            ->assertJsonPath('data.store.slug', 'cafe-raz');

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/website-requests/'.$websiteRequest->id.'/store', [
                'name' => 'کافه دوم',
                'slug' => 'cafe-second',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['request']);

        $this->assertDatabaseCount('stores', 1);
    }

    public function test_a_customer_cannot_use_the_admin_endpoint(): void
    {
        $customer = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $customer->id]);

        $this->actingAs($customer)->postJson(
            '/api/v1/admin/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'سایت غیرمجاز',
                'slug' => 'unauthorized-admin-site',
            ],
        )->assertForbidden();

        $this->assertDatabaseCount('stores', 0);
    }

    public function test_a_request_cannot_create_a_second_website(): void
    {
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $owner->id]);

        $this->actingAs($owner)
            ->postJson('/api/v1/website-requests/'.$websiteRequest->id.'/store', [
                'name' => 'سایت اول',
                'slug' => 'first-site',
            ])
            ->assertCreated();

        $this->actingAs($owner)
            ->postJson('/api/v1/website-requests/'.$websiteRequest->id.'/store', [
                'name' => 'سایت دوم',
                'slug' => 'second-site',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['request']);

        $this->assertDatabaseCount('stores', 1);
    }
}
