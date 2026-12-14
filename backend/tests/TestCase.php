<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // The TANIOR SPA talks to the API from the Next.js origin, which makes
        // Sanctum treat requests as stateful (session + CSRF cookie auth).
        // FRONTEND_URL can list several origins, so use the first one.
        $origins = array_filter(array_map('trim', explode(',', (string) config('app.frontend_url'))));
        $this->withHeader('Origin', $origins[0] ?? 'http://localhost:3001');
    }
}
