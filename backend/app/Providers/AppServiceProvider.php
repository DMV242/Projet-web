<?php

namespace App\Providers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\ServiceProvider;
use LogicException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->preventLazyLoading();
    }

    /**
     * Turn N+1 queries into errors, except in production.
     */
    private function preventLazyLoading(): void
    {
        Model::preventLazyLoading(! $this->app->isProduction());

        Model::handleLazyLoadingViolationUsing(function (Model $model, string $relation): never {
            $class = class_basename($model);

            throw new LogicException(
                "N+1 query: relation [{$relation}] is lazy loaded on [{$class}]. "
                ."Eager load it: {$class}::with('{$relation}')->get(), or \$models->load('{$relation}') if you already have the models."
            );
        });
    }
}
