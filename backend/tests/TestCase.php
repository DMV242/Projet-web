<?php

namespace Tests;

use App\Models\User;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    /**
     * Refuse any database that is not a test one: RefreshDatabase wipes it.
     */
    public function createApplication(): Application
    {
        $app = parent::createApplication();
        $connection = $app['config']['database.default'];
        $database = (string) $app['config']["database.connections.{$connection}.database"];

        if (! str_ends_with($database, '_test')) {
            throw new RuntimeException(
                "Tests would run on [{$database}] and could wipe it. "
                .'Run `php artisan config:clear`, then check that phpunit.xml sets DB_DATABASE to a name ending in _test.'
            );
        }

        return $app;
    }

    /**
     * Next requests use a real token of this user, as the frontend does.
     */
    protected function asUser(User $user): static
    {
        return $this->withBearer($user->createToken('test')->plainTextToken);
    }

    protected function withBearer(string $token): static
    {
        // The guard remembers its user between two requests of the same test.
        $this->app->make('auth')->forgetGuards();

        return $this->withToken($token);
    }
}
