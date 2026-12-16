<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InvoiceTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'ثبت دامنه tanior.ir',
            'status' => 'expired',
            'issued_at' => '2026-12-14',
            'due_at' => '2026-12-15',
            'items' => [
                [
                    'title' => 'ثبت دامنه tanior.ir',
                    'subject' => 'دامنه',
                    'type' => 'ثبت',
                    'start_date' => '2026-12-14',
                    'end_date' => '2027-12-14',
                    'amount' => 163000,
                ],
                ['title' => 'مالیات', 'amount' => 16300],
            ],
        ], $overrides);
    }

    public function test_the_admin_can_create_an_invoice_and_the_customer_sees_it(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();

        $response = $this->actingAs($admin)
            ->postJson("/api/v1/admin/customers/{$customer->id}/invoices", $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.title', 'ثبت دامنه tanior.ir')
            ->assertJsonPath('data.status', 'expired')
            ->assertJsonPath('data.status_label', 'منقضی شده')
            ->assertJsonPath('data.total_amount', 179300)
            ->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0.subject', 'دامنه');

        $this->assertMatchesRegularExpression('/^\d{8}$/', $response->json('data.number'));

        $this->assertDatabaseHas('invoices', [
            'user_id' => $customer->id,
            'total_amount' => 179300,
            'status' => 'expired',
        ]);

        $this->actingAs($customer)
            ->getJson('/api/v1/invoices')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'ثبت دامنه tanior.ir')
            ->assertJsonPath('data.0.items.0.amount', 163000)
            ->assertJsonPath('meta.counts.all', 1)
            ->assertJsonPath('meta.counts.expired', 1)
            ->assertJsonPath('meta.counts.unpaid', 0)
            ->assertJsonPath('meta.counts.paid', 0);
    }

    public function test_a_customer_only_sees_their_own_invoices(): void
    {
        $customer = User::factory()->create();
        $other = User::factory()->create();
        Invoice::create([
            'user_id' => $other->id,
            'number' => '12345678',
            'title' => 'فاکتور دیگر',
            'status' => 'paid',
            'total_amount' => 50000,
        ]);

        $this->actingAs($customer)
            ->getJson('/api/v1/invoices')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_creating_an_invoice_needs_a_title_and_at_least_one_item(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/customers/{$customer->id}/invoices", [
                'title' => '',
                'status' => 'unpaid',
                'items' => [],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'items']);
    }

    public function test_the_admin_can_change_the_invoice_status_and_delete_it(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $invoice = Invoice::create([
            'user_id' => $customer->id,
            'number' => '87654321',
            'title' => 'فاکتور',
            'status' => 'unpaid',
            'total_amount' => 100000,
        ]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/customers/{$customer->id}/invoices/{$invoice->id}/status", [
                'status' => 'paid',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.status_label', 'پرداخت شده');

        $this->assertSame('paid', $invoice->fresh()->status->value);

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/customers/{$customer->id}/invoices/{$invoice->id}")
            ->assertOk();

        $this->assertDatabaseMissing('invoices', ['id' => $invoice->id]);
    }

    public function test_an_admin_cannot_touch_an_invoice_of_another_customer(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $other = User::factory()->create();
        $invoice = Invoice::create([
            'user_id' => $other->id,
            'number' => '11223344',
            'title' => 'فاکتور',
            'status' => 'unpaid',
            'total_amount' => 100000,
        ]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/customers/{$customer->id}/invoices/{$invoice->id}/status", [
                'status' => 'paid',
            ])
            ->assertNotFound();

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/customers/{$customer->id}/invoices/{$invoice->id}")
            ->assertNotFound();
    }

    public function test_customers_cannot_use_the_admin_invoice_endpoints(): void
    {
        $customer = User::factory()->create();

        $this->actingAs($customer)
            ->getJson("/api/v1/admin/customers/{$customer->id}/invoices")
            ->assertForbidden();

        $this->actingAs($customer)
            ->postJson("/api/v1/admin/customers/{$customer->id}/invoices", $this->payload())
            ->assertForbidden();
    }
}
