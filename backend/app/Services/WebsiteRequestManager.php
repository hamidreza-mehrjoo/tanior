<?php

namespace App\Services;

use App\Models\WebsiteRequest;
use App\Models\WebsiteRequestRevision;
use Illuminate\Support\Facades\DB;

/**
 * Shared write operations for website requests: contact lists and audit entries.
 */
class WebsiteRequestManager
{
    /**
     * Replace the contact numbers of a request. Callers validate the max of 5.
     *
     * @param  array<int, array{title: string, phone_number: string, sort_order?: int|null}>  $contacts
     */
    public static function replaceContacts(WebsiteRequest $websiteRequest, array $contacts): void
    {
        $websiteRequest->contacts()->delete();

        foreach (array_values($contacts) as $index => $contact) {
            $websiteRequest->contacts()->create([
                'title' => $contact['title'],
                'phone_number' => $contact['phone_number'],
                'sort_order' => (int) ($contact['sort_order'] ?? $index),
            ]);
        }
    }

    /**
     * Record an append-only audit entry.
     *
     * @param  array<string, mixed>  $changes
     */
    public static function record(WebsiteRequest $websiteRequest, ?int $actorId, string $action, array $changes = []): WebsiteRequestRevision
    {
        return $websiteRequest->revisions()->create([
            'user_id' => $actorId,
            'action' => $action,
            'changes' => $changes ?: null,
        ]);
    }

    /**
     * Compare tracked fields and keep only real changes.
     *
     * @param  array<string, mixed>  $before
     * @param  array<string, mixed>  $after
     * @return array<string, array{from: mixed, to: mixed}>
     */
    public static function diff(array $before, array $after): array
    {
        $changes = [];

        foreach ($after as $field => $value) {
            $old = $before[$field] ?? null;

            if ($old !== $value) {
                $changes[$field] = ['from' => $old, 'to' => $value];
            }
        }

        return $changes;
    }

    /**
     * Run a write block in a database transaction.
     *
     * @template T
     *
     * @param  callable(): T  $callback
     * @return T
     */
    public static function transaction(callable $callback): mixed
    {
        return DB::transaction($callback);
    }
}
