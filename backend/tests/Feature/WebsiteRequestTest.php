<?php

namespace Tests\Feature;

use App\Enums\WebsiteRequestStatus;
use App\Models\User;
use App\Models\WebsiteRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WebsiteRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_customer_can_submit_a_website_request(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/api/v1/website-requests', [
            'type' => 'website_design',
            'site_title' => 'کافه راز',
            'business_name' => 'کافه راز',
            'business_activity' => 'کافه و رستوران',
            'business_address' => 'تهران، خیابان ولیعصر',
            'website_type' => 'corporate',
            'description' => 'یک وب‌سایت شرکتی با منوی دیجیتال می‌خواهم.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', 'pending_review')
            ->assertJsonPath('data.website_type_label', 'وب‌سایت شرکتی');

        $this->assertDatabaseHas('website_requests', [
            'user_id' => $user->id,
            'business_name' => 'کافه راز',
            'status' => 'pending_review',
        ]);
        $this->assertDatabaseCount('projects', 0);
        $this->assertDatabaseCount('stores', 0);
        $this->assertDatabaseCount('store_modules', 0);
    }

    public function test_a_request_requires_a_type(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/v1/website-requests', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['type']);
    }

    public function test_a_website_design_request_requires_business_information(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/v1/website-requests', [
            'type' => 'website_design',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['site_title', 'business_name', 'business_activity', 'business_address', 'website_type']);
    }

    public function test_a_customer_can_submit_other_request_types(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/api/v1/website-requests', [
            'type' => 'password_change',
            'description' => 'لطفاً رمز عبور حساب من را تغییر دهید.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.type', 'password_change')
            ->assertJsonPath('data.type_label', 'تغییر رمز عبور')
            ->assertJsonPath('data.business_name', null)
            ->assertJsonPath('data.website_type', null);

        $this->assertDatabaseHas('website_requests', [
            'user_id' => $user->id,
            'type' => 'password_change',
        ]);
    }

    public function test_other_request_types_require_a_description(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/v1/website-requests', [
            'type' => 'general',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['description']);
    }

    public function test_guests_cannot_submit_requests(): void
    {
        $this->postJson('/api/v1/website-requests', [])->assertUnauthorized();
    }

    public function test_a_customer_only_sees_their_own_requests(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        WebsiteRequest::factory()->count(2)->create(['user_id' => $owner->id]);
        WebsiteRequest::factory()->create(['user_id' => $other->id]);

        $this->actingAs($owner)->getJson('/api/v1/website-requests')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.total', 2);
    }

    public function test_a_customer_cannot_read_another_customers_request(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $websiteRequest = WebsiteRequest::factory()->create(['user_id' => $owner->id]);

        $this->actingAs($intruder)
            ->getJson('/api/v1/website-requests/'.$websiteRequest->id)
            ->assertForbidden();

        $this->actingAs($owner)
            ->getJson('/api/v1/website-requests/'.$websiteRequest->id)
            ->assertOk()
            ->assertJsonPath('data.id', $websiteRequest->id);
    }

    public function test_customer_endpoints_never_expose_admin_notes(): void
    {
        $owner = User::factory()->create();
        WebsiteRequest::factory()->create([
            'user_id' => $owner->id,
            'admin_notes' => 'مشتری سابقه پرداخت ناموفق دارد.',
        ]);

        $response = $this->actingAs($owner)->getJson('/api/v1/website-requests');

        $response->assertOk();
        $this->assertStringNotContainsString('admin_notes', $response->getContent());
        $this->assertStringNotContainsString('پرداخت ناموفق', $response->getContent());
    }

    public function test_the_customer_dashboard_shows_request_statistics(): void
    {
        $user = User::factory()->create();
        WebsiteRequest::factory()->create(['user_id' => $user->id, 'status' => WebsiteRequestStatus::PendingReview]);
        WebsiteRequest::factory()->create(['user_id' => $user->id, 'status' => WebsiteRequestStatus::Approved]);

        $this->actingAs($user)->getJson('/api/v1/dashboard')
            ->assertOk()
            ->assertJsonPath('data.stats.total', 2)
            ->assertJsonPath('data.stats.pending_review', 1)
            ->assertJsonPath('data.stats.approved', 1)
            ->assertJsonCount(2, 'data.recent_requests');
    }
}
