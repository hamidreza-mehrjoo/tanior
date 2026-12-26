<?php

namespace Tests\Feature;

use App\Models\Store;
use App\Models\User;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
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

    public function test_a_customer_cannot_create_a_website_from_their_request(): void
    {
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $owner->id,
            'business_name' => 'گالری طلای افتخاری',
        ]);

        $this->actingAs($owner)->postJson(
            '/api/v1/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'گالری طلای افتخاری',
                'slug' => 'eftekhari-gold',
                'primary_domain' => 'eftekhari-gold.ir',
            ],
        )->assertForbidden();

        $this->assertDatabaseCount('stores', 0);
        $this->assertDirectoryDoesNotExist($this->websitesPath.DIRECTORY_SEPARATOR.'eftekhari-gold');
    }

    public function test_a_staff_member_can_create_a_website_from_a_request_and_its_nextjs_source(): void
    {
        $admin = User::factory()->admin()->create();
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $owner->id,
            'business_name' => 'گالری طلای افتخاری',
            'business_activity' => 'طلا فروشی',
            'business_address' => 'تهران، خیابان ولیعصر',
            'description' => 'سایت معرفی فروشگاه',
        ]);

        $response = $this->actingAs($admin)->postJson(
            '/api/v1/admin/website-requests/'.$websiteRequest->id.'/store',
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
        $this->assertTrue(Str::isUuid((string) $store->uuid));
        $this->assertSame($store->uuid, $store->toArray()['uuid']);
        $this->assertSame('طلا فروشی', $store->configuration['business_activity']);
        $this->assertSame('تهران، خیابان ولیعصر', $store->configuration['business_address']);

        $this->assertDatabaseHas('store_domains', [
            'store_id' => $store->id,
            'domain' => 'eftekhari-gold.ir',
            'is_primary' => true,
        ]);
        $this->assertDatabaseCount('store_modules', 0);

        $directory = $this->websitesPath.DIRECTORY_SEPARATOR.'eftekhari-gold';

        foreach ([
            'README.md',
            'tsconfig.json',
            'src/site.d.ts',
            'src/app/page.tsx',
            'src/app/globals.css',
        ] as $file) {
            $this->assertFileExists($directory.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $file));
        }

        // The site uses the platform Next.js: no separate install or env files.
        $this->assertFileDoesNotExist($directory.DIRECTORY_SEPARATOR.'package.json');
        $this->assertFileDoesNotExist($directory.DIRECTORY_SEPARATOR.'node_modules');
        $this->assertFileDoesNotExist($directory.DIRECTORY_SEPARATOR.'.env.local');

        $page = (string) file_get_contents(
            $directory.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, 'src/app/page.tsx'),
        );
        $this->assertStringContainsString('getSiteData', $page);
        $this->assertStringContainsString('@/lib/site', $page);

        $css = (string) file_get_contents(
            $directory.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, 'src/app/globals.css'),
        );
        $this->assertStringContainsString('font-family', $css);
    }

    public function test_creating_a_website_keeps_existing_site_files(): void
    {
        $admin = User::factory()->admin()->create();
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $owner->id]);

        $directory = $this->websitesPath.DIRECTORY_SEPARATOR.'custom-built-site';
        $customPage = $directory.DIRECTORY_SEPARATOR.'src'.DIRECTORY_SEPARATOR.'app'.DIRECTORY_SEPARATOR.'page.tsx';
        File::ensureDirectoryExists(dirname($customPage));
        File::put($customPage, 'export default function Custom() { return null; }');
        File::put($directory.DIRECTORY_SEPARATOR.'index.html', '<html><body>سایت دستی</body></html>');

        $this->actingAs($admin)->postJson(
            '/api/v1/admin/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'سایت دستی',
                'slug' => 'custom-built-site',
            ],
        )->assertCreated();

        $this->assertSame(
            'export default function Custom() { return null; }',
            File::get($customPage),
        );
        $this->assertSame(
            '<html><body>سایت دستی</body></html>',
            File::get($directory.DIRECTORY_SEPARATOR.'index.html'),
        );
        $this->assertFileExists($directory.DIRECTORY_SEPARATOR.'README.md');
        $this->assertFileExists($directory.DIRECTORY_SEPARATOR.'src'.DIRECTORY_SEPARATOR.'app'.DIRECTORY_SEPARATOR.'globals.css');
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

    public function test_an_admin_can_create_a_website_from_a_customers_request_and_its_source(): void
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
            $this->websitesPath.DIRECTORY_SEPARATOR.'cafe-raz'.DIRECTORY_SEPARATOR.'src'.DIRECTORY_SEPARATOR.'app'.DIRECTORY_SEPARATOR.'page.tsx',
        );
        $this->assertFileExists(
            $this->websitesPath.DIRECTORY_SEPARATOR.'cafe-raz'.DIRECTORY_SEPARATOR.'README.md',
        );
        $this->assertFileDoesNotExist(
            $this->websitesPath.DIRECTORY_SEPARATOR.'cafe-raz'.DIRECTORY_SEPARATOR.'package.json',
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
        $admin = User::factory()->admin()->create();
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $owner->id]);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/website-requests/'.$websiteRequest->id.'/store', [
                'name' => 'سایت اول',
                'slug' => 'first-site',
            ])
            ->assertCreated();

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/website-requests/'.$websiteRequest->id.'/store', [
                'name' => 'سایت دوم',
                'slug' => 'second-site',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['request']);

        $this->assertDatabaseCount('stores', 1);
    }

    public function test_creating_a_website_can_update_customer_information_and_contacts(): void
    {
        $admin = User::factory()->admin()->create();
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $owner->id,
            'business_name' => 'نام قدیمی',
            'business_activity' => 'فعالیت قدیمی',
            'business_address' => 'آدرس قدیمی',
            'description' => 'توضیح قدیمی',
        ]);

        $this->actingAs($admin)->postJson(
            '/api/v1/admin/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'گالری طلای افتخاری',
                'slug' => 'edited-customer-info',
                'business_name' => 'گالری طلای افتخاری',
                'business_activity' => 'طلا فروشی',
                'business_address' => 'تهران، ونک',
                'description' => 'توضیح جدید',
                'contacts' => [
                    ['title' => 'فروش', 'phone_number' => '02112345678'],
                ],
            ],
        )->assertCreated();

        $websiteRequest->refresh();
        $this->assertSame('گالری طلای افتخاری', $websiteRequest->business_name);
        $this->assertSame('طلا فروشی', $websiteRequest->business_activity);
        $this->assertSame('تهران، ونک', $websiteRequest->business_address);
        $this->assertSame('توضیح جدید', $websiteRequest->description);
        $this->assertDatabaseHas('website_request_contacts', [
            'website_request_id' => $websiteRequest->id,
            'title' => 'فروش',
            'phone_number' => '02112345678',
        ]);

        $store = Store::query()->where('slug', 'edited-customer-info')->firstOrFail();
        $this->assertSame('طلا فروشی', $store->configuration['business_activity']);
        $this->assertSame('تهران، ونک', $store->configuration['business_address']);
        $this->assertSame('02112345678', $store->configuration['contacts'][0]['phone_number']);

        $this->actingAs($owner)
            ->getJson('/api/v1/sites/edited-customer-info')
            ->assertOk()
            ->assertJsonPath('data.business_name', 'گالری طلای افتخاری')
            ->assertJsonPath('data.business_activity', 'طلا فروشی')
            ->assertJsonPath('data.business_address', 'تهران، ونک')
            ->assertJsonPath('data.description', 'توضیح جدید')
            ->assertJsonPath('data.contacts.0.phone_number', '02112345678');
    }

    public function test_an_admin_can_update_customer_information_while_creating_a_website(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'business_name' => 'نام قبلی',
        ]);

        $this->actingAs($admin)->postJson(
            '/api/v1/admin/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'کافه راز',
                'slug' => 'cafe-raz-edited',
                'business_name' => 'کافه راز',
                'business_activity' => 'کافه و رستوران',
                'business_address' => 'تهران، تجریش',
                'description' => 'توضیح ویرایش‌شده',
                'contacts' => [
                    ['title' => 'مدیر', 'phone_number' => '09120000000'],
                ],
            ],
        )->assertCreated();

        $websiteRequest->refresh();
        $this->assertSame('کافه راز', $websiteRequest->business_name);
        $this->assertSame('کافه و رستوران', $websiteRequest->business_activity);
        $this->assertDatabaseHas('website_request_contacts', [
            'website_request_id' => $websiteRequest->id,
            'phone_number' => '09120000000',
        ]);
        $this->assertDatabaseHas('website_request_revisions', [
            'website_request_id' => $websiteRequest->id,
            'action' => 'admin_updated',
        ]);

        $store = Store::query()->where('slug', 'cafe-raz-edited')->firstOrFail();
        $this->assertSame('کافه و رستوران', $store->configuration['business_activity']);
    }

    public function test_the_public_site_endpoint_reads_the_latest_database_information(): void
    {
        $admin = User::factory()->admin()->create();
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $owner->id,
            'business_name' => 'نام اولیه',
            'business_activity' => 'فعالیت اولیه',
            'business_address' => 'آدرس اولیه',
            'description' => 'توضیح اولیه',
        ]);
        $websiteRequest->contacts()->create([
            'title' => 'فروش',
            'phone_number' => '02111111111',
            'sort_order' => 0,
        ]);

        $this->actingAs($admin)->postJson(
            '/api/v1/admin/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'سایت داینامیک',
                'slug' => 'dynamic-site',
            ],
        )->assertCreated();

        $this->getJson('/api/v1/sites/dynamic-site')
            ->assertOk()
            ->assertJsonPath('data.business_name', 'نام اولیه')
            ->assertJsonPath('data.business_activity', 'فعالیت اولیه')
            ->assertJsonPath('data.contacts.0.phone_number', '02111111111');

        $websiteRequest->update([
            'business_name' => 'نام جدید',
            'business_activity' => 'فعالیت جدید',
            'business_address' => 'آدرس جدید',
            'description' => 'توضیح جدید',
        ]);
        $websiteRequest->contacts()->delete();
        $websiteRequest->contacts()->create([
            'title' => 'پشتیبانی',
            'phone_number' => '09990000000',
            'sort_order' => 0,
        ]);

        $this->getJson('/api/v1/sites/dynamic-site')
            ->assertOk()
            ->assertJsonPath('data.business_name', 'نام جدید')
            ->assertJsonPath('data.business_activity', 'فعالیت جدید')
            ->assertJsonPath('data.business_address', 'آدرس جدید')
            ->assertJsonPath('data.description', 'توضیح جدید')
            ->assertJsonPath('data.contacts.0.title', 'پشتیبانی')
            ->assertJsonPath('data.contacts.0.phone_number', '09990000000');
    }

    public function test_a_registered_custom_domain_resolves_to_its_active_store_slug(): void
    {
        $admin = User::factory()->admin()->create();
        $owner = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $owner->id]);

        $this->actingAs($admin)->postJson(
            '/api/v1/admin/website-requests/'.$websiteRequest->id.'/store',
            [
                'name' => 'سایت دامنه اختصاصی',
                'slug' => 'custom-domain-site',
                'primary_domain' => 'example.ir',
            ],
        )->assertCreated();

        $this->getJson('/api/v1/sites/resolve-domain?domain=EXAMPLE.IR')
            ->assertOk()
            ->assertJsonPath('data.slug', 'custom-domain-site');

        $this->getJson('/api/v1/sites/resolve-domain?domain=unknown-domain.ir')->assertNotFound();
        $this->getJson('/api/v1/sites/resolve-domain?domain=not-a-domain')->assertNotFound();
        $this->getJson('/api/v1/sites/resolve-domain')->assertNotFound();

        $store = Store::query()->where('slug', 'custom-domain-site')->firstOrFail();
        $store->update(['status' => \App\Enums\StoreStatus::Inactive]);

        $this->getJson('/api/v1/sites/resolve-domain?domain=example.ir')->assertNotFound();
    }
}
