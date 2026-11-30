<?php

declare(strict_types=1);

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_health_endpoint_returns_ok_json(): void
    {
        $this
            ->getJson('/api/health')
            ->assertOk()
            ->assertJsonStructure([
                'status',
                'app',
                'laravel_version',
                'php_version',
            ])
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('echo', null);
    }

    public function test_health_endpoint_echoes_msg_query_param(): void
    {
        $this
            ->getJson('/api/health?msg=hello')
            ->assertOk()
            ->assertJsonPath('echo', 'hello');
    }
}
