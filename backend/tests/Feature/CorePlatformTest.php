<?php

namespace Tests\Feature;

use App\Enums\ProjectStatus;
use App\Enums\StoreStatus;
use App\Enums\UserRole;
use App\Enums\WebsiteRequestStatus;
use App\Models\Project;
use App\Models\Store;
use App\Models\User;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CorePlatformTest extends TestCase
{
    use RefreshDatabase;

    private function designPayload(array $overrides = []): array
    {
        return array_merge([
            'type' => 'website_design',
            'site_title' => 'سایت کافه راز',
            'business_name' => 'کافه راز',
            'business_activity' => 'کافه و رستوران',
            'business_address' => 'تهران، ولیعصر',
            'website_type' => 'corporate',
            'description' => 'یک وب‌سایت شرکتی می‌خواهم.',
            'contacts' => [
                ['title' => 'دفتر مرکزی', 'phone_number' => '02112345678', 'sort_order' => 0],
                ['title' => 'پشتیبانی', 'phone_number' => '09121234567', 'sort_order' => 1],
            ],
        ], $overrides);
    }

    public function test_a_customer_can_submit_a_request_with_contacts(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/v1/website-requests', $this->designPayload())
            ->assertCreated()
            ->assertJsonPath('data.site_title', 'سایت کافه راز')
            ->assertJsonPath('data.business_address', 'تهران، ولیعصر')
            ->assertJsonCount(2, 'data.contacts')
            ->assertJsonPath('data.contacts.0.title', 'دفتر مرکزی')
            ->assertJsonPath('data.can_edit', true)
            ->assertJsonPath('data.can_cancel', true);

        $this->assertDatabaseCount('website_request_contacts', 2);
        $this->assertDatabaseHas('website_request_revisions', ['action' => 'created']);
    }

    public function test_a_request_cannot_have_more_than_five_contacts(): void
    {
        $user = User::factory()->create();
        $contacts = [];
        for ($i = 0; $i < 6; $i++) {
            $contacts[] = ['title' => 'تماس '.$i, 'phone_number' => '0912000000'.$i];
        }

        $this->actingAs($user)
            ->postJson('/api/v1/website-requests', $this->designPayload(['contacts' => $contacts]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['contacts']);

        $this->assertDatabaseCount('website_requests', 0);
    }

    public function test_submitting_and_approving_a_request_creates_no_project_or_store(): void
    {
        $user = User::factory()->create();
        $admin = User::factory()->admin()->create();

        $id = $this->actingAs($user)
            ->postJson('/api/v1/website-requests', $this->designPayload())
            ->assertCreated()
            ->json('data.id');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/website-requests/{$id}/status", ['status' => 'approved'])
            ->assertOk();

        $this->assertDatabaseCount('projects', 0);
        $this->assertDatabaseCount('stores', 0);
        $this->assertDatabaseCount('store_modules', 0);
    }

    public function test_a_customer_can_edit_and_cancel_their_request_while_allowed(): void
    {
        $user = User::factory()->create();
        $request = WebsiteRequest::factory()->create(['user_id' => $user->id]);
        $request->contacts()->create(['title' => 'دفتر', 'phone_number' => '02111111111', 'sort_order' => 0]);

        $this->actingAs($user)
            ->patchJson("/api/v1/website-requests/{$request->id}", [
                'site_title' => 'عنوان تازه',
                'business_name' => 'نام تازه',
                'business_activity' => 'فعالیت تازه',
                'business_address' => 'نشانی تازه',
                'website_type' => 'service',
                'description' => 'توضیح تازه',
                'contacts' => [
                    ['title' => 'فروش', 'phone_number' => '02122222222'],
                    ['title' => 'مدیریت', 'phone_number' => '09123333333'],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('data.site_title', 'عنوان تازه')
            ->assertJsonCount(2, 'data.contacts');

        $this->assertDatabaseHas('website_request_revisions', [
            'website_request_id' => $request->id,
            'action' => 'customer_updated',
        ]);

        $this->actingAs($user)
            ->postJson("/api/v1/website-requests/{$request->id}/cancel")
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled');

        $this->assertDatabaseHas('website_request_revisions', [
            'website_request_id' => $request->id,
            'action' => 'customer_cancelled',
        ]);
    }

    public function test_a_customer_cannot_edit_or_cancel_a_decided_or_foreign_request(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $approved = WebsiteRequest::factory()->create([
            'user_id' => $owner->id,
            'status' => WebsiteRequestStatus::Approved,
        ]);
        $foreign = WebsiteRequest::factory()->create(['user_id' => $owner->id]);

        $payload = ['site_title' => 'تغییر', 'business_name' => 'تغییر', 'business_activity' => 'تغییر', 'business_address' => 'تغییر', 'website_type' => 'corporate'];

        $this->actingAs($owner)->patchJson("/api/v1/website-requests/{$approved->id}", $payload)->assertForbidden();
        $this->actingAs($owner)->postJson("/api/v1/website-requests/{$approved->id}/cancel")->assertForbidden();
        $this->actingAs($other)->patchJson("/api/v1/website-requests/{$foreign->id}", $payload)->assertForbidden();
        $this->actingAs($other)->postJson("/api/v1/website-requests/{$foreign->id}/cancel")->assertForbidden();
    }

    public function test_an_admin_can_edit_a_request_manage_contacts_and_see_the_audit_history(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $request = WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'site_title' => 'قبل',
            'business_name' => 'کسب‌وکار مشتری',
        ]);
        $request->contacts()->create(['title' => 'دفتر', 'phone_number' => '02111111111', 'sort_order' => 0]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/website-requests/{$request->id}", [
                'site_title' => 'بعد',
                'business_address' => 'نشانی اصلاح‌شده',
                'contacts' => [
                    ['title' => 'تلفن اصلی', 'phone_number' => '02199999999'],
                    ['title' => 'واتساپ', 'phone_number' => '09120000000'],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('data.site_title', 'بعد')
            ->assertJsonPath('data.business_name', 'کسب‌وکار مشتری')
            ->assertJsonCount(2, 'data.contacts');

        $response = $this->actingAs($admin)
            ->getJson("/api/v1/admin/website-requests/{$request->id}")
            ->assertOk()
            ->assertJsonPath('data.site_title', 'بعد')
            ->assertJsonPath('data.revisions.0.action', 'admin_updated');

        $changes = $response->json('data.revisions.0.changes');
        $this->assertSame('قبل', $changes['site_title']['from']);
        $this->assertSame('بعد', $changes['site_title']['to']);
        $this->assertArrayHasKey('contacts', $changes);

        // Correcting six contacts is rejected on the server.
        $six = [];
        for ($i = 0; $i < 6; $i++) {
            $six[] = ['title' => 'تماس '.$i, 'phone_number' => '0912000000'.$i];
        }

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/website-requests/{$request->id}", ['contacts' => $six])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['contacts']);
    }

    public function test_admin_status_change_records_reviewer_and_history_and_can_filter_by_date(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $old = WebsiteRequest::factory()->create(['user_id' => $customer->id]);
        $old->forceFill(['created_at' => now()->subDays(10)])->save();
        $fresh = WebsiteRequest::factory()->create(['user_id' => $customer->id]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/website-requests/{$fresh->id}/status", ['status' => 'reviewed'])
            ->assertOk()
            ->assertJsonPath('data.status', 'reviewed')
            ->assertJsonPath('data.reviewer.id', $admin->id);

        $fresh->refresh();
        $this->assertNotNull($fresh->reviewed_at);
        $this->assertDatabaseHas('website_request_revisions', [
            'website_request_id' => $fresh->id,
            'action' => 'status_changed',
        ]);

        $today = now()->toDateString();

        $this->actingAs($admin)->getJson("/api/v1/admin/website-requests?date_from={$today}")
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $fresh->id);

        $from = now()->subDays(3)->toDateString();
        $to = now()->subDays(1)->toDateString();
        $this->actingAs($admin)->getJson("/api/v1/admin/website-requests?date_from={$from}&date_to={$to}")
            ->assertOk()
            ->assertJsonPath('meta.total', 0);
    }

    public function test_an_admin_can_create_a_project_from_an_approved_request_and_customers_only_see_their_own(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $other = User::factory()->create();
        $request = WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'status' => WebsiteRequestStatus::Approved,
        ]);

        $project = $this->actingAs($admin)
            ->postJson('/api/v1/admin/projects', [
                'user_id' => $customer->id,
                'website_request_id' => $request->id,
                'title' => 'پروژه سایت کافه',
                'status' => 'planning',
                'start_date' => '2026-12-20',
                'expected_delivery_date' => '2027-01-20',
                'assigned_to' => $admin->id,
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'planning')
            ->assertJsonPath('data.customer.id', $customer->id)
            ->json('data');

        $this->assertDatabaseCount('projects', 1);
        $this->assertDatabaseCount('stores', 0);

        // The request of another customer is rejected.
        $this->actingAs($admin)
            ->postJson('/api/v1/admin/projects', [
                'user_id' => $other->id,
                'website_request_id' => $request->id,
                'title' => 'پروژه نامعتبر',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['website_request_id']);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/projects/{$project['id']}", [
                'status' => 'completed',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'completed')
            ->assertJsonPath('data.completed_at', now()->toDateString());

        $this->actingAs($customer)->getJson('/api/v1/projects')->assertOk()->assertJsonPath('meta.total', 1);
        $this->actingAs($customer)->getJson('/api/v1/projects/'.$project['id'])->assertOk();

        $this->actingAs($other)->getJson('/api/v1/projects')->assertOk()->assertJsonPath('meta.total', 0);
        $this->actingAs($other)->getJson('/api/v1/projects/'.$project['id'])->assertForbidden();
        $this->actingAs($customer)->getJson('/api/v1/admin/projects')->assertForbidden();
    }

    public function test_stores_belong_to_a_customer_and_keep_tenant_isolation_and_no_auto_modules(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $other = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $customer->id]);

        $store = $this->actingAs($admin)
            ->postJson('/api/v1/admin/stores', [
                'customer_id' => $customer->id,
                'project_id' => $project->id,
                'name' => 'سایت کافه راز',
                'slug' => 'cafe-raz',
                'primary_domain' => 'cafe-raz.ir',
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'active')
            ->assertJsonPath('data.primary_domain', 'cafe-raz.ir')
            ->assertJsonPath('data.modules', [])
            ->json('data');

        $this->assertDatabaseHas('store_domains', ['domain' => 'cafe-raz.ir', 'store_id' => $store['id']]);
        $this->assertDatabaseCount('store_modules', 0);

        // Domains are unique across all stores.
        $this->actingAs($admin)
            ->postJson('/api/v1/admin/stores', [
                'customer_id' => $customer->id,
                'name' => 'سایت دوم',
                'slug' => 'second-site',
                'primary_domain' => 'cafe-raz.ir',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['primary_domain']);

        // The project of another customer is rejected.
        $this->actingAs($admin)
            ->postJson('/api/v1/admin/stores', [
                'customer_id' => $other->id,
                'project_id' => $project->id,
                'name' => 'سایت نامعتبر',
                'slug' => 'invalid-site',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['project_id']);

        // Deactivate and reactivate.
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/stores/{$store['id']}", ['status' => 'inactive'])
            ->assertOk()
            ->assertJsonPath('data.status', 'inactive');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/stores/{$store['id']}", ['status' => 'active'])
            ->assertOk()
            ->assertJsonPath('data.status', 'active');

        // Tenant isolation on customer endpoints.
        $this->actingAs($customer)->getJson('/api/v1/stores')->assertOk()->assertJsonPath('meta.total', 1);
        $this->actingAs($customer)->getJson('/api/v1/stores/'.$store['id'])->assertOk();
        $this->actingAs($other)->getJson('/api/v1/stores')->assertOk()->assertJsonPath('meta.total', 0);
        $this->actingAs($other)->getJson('/api/v1/stores/'.$store['id'])->assertForbidden();
        $this->actingAs($customer)->getJson('/api/v1/admin/stores')->assertForbidden();
    }

    public function test_module_assignment_is_not_part_of_the_request_workflow(): void
    {
        $routes = collect(app('router')->getRoutes())->map->uri()->all();

        $this->assertEmpty(array_filter($routes, fn ($uri) => str_contains($uri, 'request') && str_contains($uri, 'module')));
        $this->assertFalse(\Illuminate\Support\Facades\Schema::hasTable('website_request_modules'));
        $this->assertDatabaseCount('store_modules', 0);
    }

    public function test_staff_roles_are_permission_based(): void
    {
        $support = User::factory()->create(['role' => UserRole::SupportStaff]);
        $developer = User::factory()->create(['role' => UserRole::Developer]);
        $manager = User::factory()->create(['role' => UserRole::Manager]);

        $this->actingAs($support)->getJson('/api/v1/admin/website-requests')->assertOk();
        $this->actingAs($support)->getJson('/api/v1/admin/projects')->assertForbidden();
        $this->actingAs($support)->getJson('/api/v1/admin/customers')->assertOk();

        $this->actingAs($developer)->getJson('/api/v1/admin/projects')->assertOk();
        $this->actingAs($developer)->getJson('/api/v1/admin/stores')->assertOk();
        $this->actingAs($developer)->getJson('/api/v1/admin/customers')->assertForbidden();

        $this->actingAs($manager)->getJson('/api/v1/admin/dashboard')->assertOk();
        $this->actingAs($manager)->getJson('/api/v1/admin/customers')->assertOk();

        $customer = User::factory()->create();
        $this->actingAs($customer)->getJson('/api/v1/admin/website-requests')->assertForbidden();
    }

    public function test_store_status_enum_and_project_status_enum_have_persian_labels(): void
    {
        $this->assertSame('فعال', StoreStatus::Active->label());
        $this->assertSame('آماده تحویل', ProjectStatus::ReadyForDelivery->label());
        $this->assertSame('pending_review', WebsiteRequestStatus::PendingReview->value);
    }
}
