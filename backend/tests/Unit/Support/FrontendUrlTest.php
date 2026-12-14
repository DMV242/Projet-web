<?php

namespace Tests\Unit\Support;

use App\Support\FrontendUrl;
use Tests\TestCase;

class FrontendUrlTest extends TestCase
{
    public function test_values_go_after_the_hash_and_are_encoded(): void
    {
        config(['app.frontend_url' => 'https://nexora.test/']);

        $url = FrontendUrl::to('/valider-email', ['token' => 'a+b=', 'email' => 'alice@acme.test']);

        $this->assertSame('https://nexora.test/valider-email#token=a%2Bb%3D&email=alice%40acme.test', $url);
    }
}
