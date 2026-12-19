<?php

declare(strict_types=1);

namespace Tests\Unit\Services;

use App\Exceptions\AiServiceException;
use App\Services\EmbeddingService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class EmbeddingServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'ai.embedding.api_url' => 'https://embeddings.test/v1/embeddings',
            'ai.embedding.api_key' => 'test-key',
            'ai.embedding.model' => 'test-embedding-model',
            'ai.embedding.dimensions' => 3,
            'ai.embedding.timeout_seconds' => 5,
        ]);
    }

    public function test_it_returns_the_embedding_from_the_provider(): void
    {
        Http::fake([
            '*' => Http::response([
                'data' => [
                    ['embedding' => [0.1, 0.2, 0.3]],
                ],
            ], 200),
        ]);

        $vector = app(EmbeddingService::class)->embed('known passage');

        $this->assertSame([0.1, 0.2, 0.3], $vector);
        Http::assertSent(fn (Request $request): bool => $request->url() === 'https://embeddings.test/v1/embeddings'
            && $request->hasHeader('Authorization', 'Bearer test-key')
            && $request['model'] === 'test-embedding-model'
            && $request['input'] === 'known passage');
    }

    public function test_it_rejects_an_empty_input_without_calling_the_provider(): void
    {
        Http::fake();

        try {
            app(EmbeddingService::class)->embed('  ');
            $this->fail('An empty input should be rejected.');
        } catch (AiServiceException $exception) {
            $this->assertSame(AiServiceException::STATUS_INVALID_RESPONSE, $exception->status);
        }

        Http::assertNothingSent();
    }

    public function test_it_rejects_a_vector_with_the_wrong_dimensions(): void
    {
        Http::fake([
            '*' => Http::response([
                'data' => [
                    ['embedding' => [0.1, 0.2]],
                ],
            ], 200),
        ]);

        $this->expectException(AiServiceException::class);
        $this->expectExceptionMessage(AiServiceException::STATUS_INVALID_RESPONSE);

        app(EmbeddingService::class)->embed('known passage');
    }

    public function test_it_maps_provider_quota_errors(): void
    {
        Http::fake([
            '*' => Http::response(['error' => 'Rate limit'], 429),
        ]);

        $this->expectException(AiServiceException::class);
        $this->expectExceptionMessage(AiServiceException::STATUS_QUOTA_EXCEEDED);

        app(EmbeddingService::class)->embed('known passage');
    }

    public function test_it_maps_connection_errors_to_timeouts(): void
    {
        Http::fake([
            '*' => fn () => throw new ConnectionException('Connection timed out'),
        ]);

        $this->expectException(AiServiceException::class);
        $this->expectExceptionMessage(AiServiceException::STATUS_TIMEOUT);

        app(EmbeddingService::class)->embed('known passage');
    }
}
