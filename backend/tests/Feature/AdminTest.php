<?php

namespace Tests\Feature;

use App\Enums\WebsiteRequestStatus;
use App\Models\User;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_admin_can_log_in_to_the_admin_panel(): void
    {
        $admin = User::factory()->admin()->create(['username' => 'tanior.admin', 'password' => 'admin-secret-1234']);

        $this->postJson('/api/v1/admin/auth/login', [
            'username' => 'tanior.admin',
            'password' => 'admin-secret-1234',
        ])->assertOk()->assertJsonPath('data.role', 'admin');

        $this->assertAuthenticatedAs($admin);
    }

    public function test_a_customer_cannot_use_the_admin_login(): void
    {
        User::factory()->create(['username' => 'customer1', 'password' => 'customer-secret']);

        $this->postJson('/api/v1/admin/auth/login', [
            'username' => 'customer1',
            'password' => 'customer-secret',
        ])->assertForbidden();

        $this->assertGuest();
    }

    public function test_customers_cannot_reach_admin_endpoints(): void
    {
        $customer = User::factory()->create();

        $this->actingAs($customer)->getJson('/api/v1/admin/dashboard')->assertForbidden();
        $this->actingAs($customer)->getJson('/api/v1/admin/customers')->assertForbidden();
        $this->actingAs($customer)->getJson('/api/v1/admin/website-requests')->assertForbidden();
    }

    public function test_guests_cannot_reach_admin_endpoints(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
    }

    public function test_the_admin_dashboard_reports_platform_statistics(): void
    {
        $admin = User::factory()->admin()->create();
        $customers = User::factory()->count(3)->create();
        WebsiteRequest::factory()->create(['user_id' => $customers[0]->id, 'status' => WebsiteRequestStatus::PendingReview]);
        WebsiteRequest::factory()->create(['user_id' => $customers[1]->id, 'status' => WebsiteRequestStatus::UnderReview]);

        $this->actingAs($admin)->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.stats.total_customers', 3)
            ->assertJsonPath('data.stats.total_requests', 2)
            ->assertJsonPath('data.stats.by_status.pending_review', 1)
            ->assertJsonPath('data.stats.by_status.under_review', 1)
            ->assertJsonPath('data.stats.total_projects', 0)
            ->assertJsonPath('data.stats.total_stores', 0)
            ->assertJsonCount(3, 'data.recent_customers');
    }

    public function test_the_admin_can_toggle_customer_status_and_log_in_as_a_customer(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create(['is_active' => true, 'password' => 'old-secret-1234']);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/customers/{$customer->id}/status", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->assertFalse($customer->fresh()->is_active);

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/customers/{$customer->id}/impersonate")
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['customer']);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/customers/{$customer->id}/status", ['is_active' => true])
            ->assertOk()
            ->assertJsonPath('data.is_active', true);

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/customers/{$customer->id}/impersonate")
            ->assertOk()
            ->assertJsonPath('data.id', $customer->id);

        Auth::forgetGuards();

        $this->assertAuthenticatedAs($customer);
    }

    public function test_the_admin_can_generate_a_new_customer_password(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create(['password' => 'old-secret-1234']);

        $response = $this->actingAs($admin)
            ->postJson("/api/v1/admin/customers/{$customer->id}/password")
            ->assertOk()
            ->assertJsonStructure(['message', 'data' => ['username', 'password']]);

        $password = $response->json('data.password');

        $this->assertNotEmpty($password);
        $this->assertTrue(password_verify($password, $customer->fresh()->password));
        $this->assertFalse(password_verify('old-secret-1234', $customer->fresh()->password));
    }

    public function test_the_admin_can_change_a_customer_username(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create(['username' => '09121234567']);
        User::factory()->create(['username' => 'taken.name']);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/customers/{$customer->id}/username", [
                'username' => 'New.Name',
            ])
            ->assertOk()
            ->assertJsonPath('data.username', 'new.name');

        $this->assertSame('new.name', $customer->fresh()->username);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/customers/{$customer->id}/username", [
                'username' => 'taken.name',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['username']);
    }

    public function test_the_admin_can_search_customers(): void
    {
        $admin = User::factory()->admin()->create();
        User::factory()->create(['first_name' => 'زهرا', 'last_name' => 'موسوی', 'username' => 'zahra.m']);

        $this->actingAs($admin)->getJson('/api/v1/admin/customers?search=زهرا')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.username', 'zahra.m');
    }

    public function test_the_admin_can_view_and_filter_website_requests(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        WebsiteRequest::factory()->create(['user_id' => $customer->id, 'status' => WebsiteRequestStatus::PendingReview]);
        WebsiteRequest::factory()->create(['user_id' => $customer->id, 'status' => WebsiteRequestStatus::Approved]);

        $this->actingAs($admin)->getJson('/api/v1/admin/website-requests')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->actingAs($admin)->getJson('/api/v1/admin/website-requests?status=approved')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.status', 'approved');
    }

    public function test_the_admin_can_filter_requests_by_type(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        WebsiteRequest::factory()->create(['user_id' => $customer->id]);
        WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'type' => 'password_change',
            'business_name' => null,
            'business_activity' => null,
            'website_type' => null,
        ]);

        $this->actingAs($admin)->getJson('/api/v1/admin/website-requests?type=password_change')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.type_label', 'تغییر رمز عبور');
    }

    public function test_the_admin_can_update_status_and_leave_an_internal_note(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $customer->id]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/website-requests/{$websiteRequest->id}/status", ['status' => 'under_review'])
            ->assertOk()
            ->assertJsonPath('data.status', 'under_review');

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/website-requests/{$websiteRequest->id}/notes", ['note' => 'تماس تلفنی انجام شد.'])
            ->assertOk();

        $this->assertStringContainsString('تماس تلفنی انجام شد.', $websiteRequest->fresh()->admin_notes);

        // The customer sees the new status but never the internal note.
        $this->actingAs($customer)
            ->getJson("/api/v1/website-requests/{$websiteRequest->id}")
            ->assertOk()
            ->assertJsonPath('data.status', 'under_review')
            ->assertJsonMissingPath('data.admin_notes');
    }

    public function test_an_admin_can_open_a_customer_profile_with_requests(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        WebsiteRequest::factory()->count(2)->create(['user_id' => $customer->id]);

        $this->actingAs($admin)->getJson('/api/v1/admin/customers/'.$customer->id)
            ->assertOk()
            ->assertJsonPath('data.customer.id', $customer->id)
            ->assertJsonPath('data.stats.total', 2)
            ->assertJsonPath('data.requests.meta.total', 2);
    }

    public function test_the_admin_can_apply_a_password_change_request(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create(['password' => 'old-secret-1234']);
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'type' => 'password_change',
            'business_name' => null,
            'business_activity' => null,
            'website_type' => null,
        ]);

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/website-requests/{$websiteRequest->id}/apply-change", [
                'password' => 'new-secret-1234',
                'password_confirmation' => 'new-secret-1234',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'approved');

        $this->assertTrue(password_verify('new-secret-1234', $customer->fresh()->password));
        $this->assertStringContainsString('رمز عبور', $websiteRequest->fresh()->admin_notes);
    }

    public function test_the_admin_can_apply_a_username_change_request(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create(['username' => 'old.name']);
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'type' => 'username_change',
            'business_name' => null,
            'business_activity' => null,
            'website_type' => null,
        ]);

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/website-requests/{$websiteRequest->id}/apply-change", [
                'username' => 'New.Name',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'approved')
            ->assertJsonPath('data.customer.username', 'new.name');

        $this->assertSame('new.name', $customer->fresh()->username);
    }

    public function test_username_change_rejects_a_username_that_is_taken(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create(['username' => 'first.customer']);
        User::factory()->create(['username' => 'taken.name']);
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'type' => 'username_change',
        ]);

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/website-requests/{$websiteRequest->id}/apply-change", [
                'username' => 'taken.name',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['username']);
    }

    public function test_account_changes_are_rejected_for_other_request_types(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $customer->id]);

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/website-requests/{$websiteRequest->id}/apply-change", [
                'password' => 'new-secret-1234',
                'password_confirmation' => 'new-secret-1234',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['type']);
    }

    public function test_customers_cannot_apply_account_changes(): void
    {
        $customer = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create([
            'user_id' => $customer->id,
            'type' => 'password_change',
        ]);

        $this->actingAs($customer)
            ->postJson("/api/v1/admin/website-requests/{$websiteRequest->id}/apply-change", [
                'password' => 'new-secret-1234',
                'password_confirmation' => 'new-secret-1234',
            ])
            ->assertForbidden();
    }
}
