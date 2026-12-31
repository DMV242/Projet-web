<?php

declare(strict_types=1);

namespace Tests\Unit\Services;

use App\Exceptions\AiServiceException;
use App\Services\LlmService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class LlmServiceTest extends TestCase
{
    public function test_generate_rag_answer_returns_formatted_response_and_tokens(): void
    {
        Http::fake([
            '*' => Http::response([
                'choices' => [
                    [
                        'message' => [
                            'content' => 'Le délai de préavis est de 3 mois. (Source : Contrat.pdf)',
                        ],
                    ],
                ],
                'usage' => [
                    'prompt_tokens' => 120,
                    'completion_tokens' => 18,
                    'total_tokens' => 138,
                ],
            ], 200),
        ]);

        $service = app(LlmService::class);
        $result = $service->generateRagAnswer('Quel est le délai de préavis ?', [
            ['document_title' => 'Contrat.pdf', 'content' => 'Le délai de préavis est de 3 mois.'],
        ]);

        $this->assertSame('Le délai de préavis est de 3 mois. (Source : Contrat.pdf)', $result['answer']);
        $this->assertSame(120, $result['prompt_tokens']);
        $this->assertSame(18, $result['completion_tokens']);
        $this->assertSame(138, $result['total_tokens']);
        $this->assertGreaterThanOrEqual(0, $result['latency_ms']);
    }

    public function test_generate_rag_answer_throws_quota_exceeded_on_429(): void
    {
        Http::fake([
            '*' => Http::response(['error' => 'Rate limit'], 429),
        ]);

        $this->expectException(AiServiceException::class);

        app(LlmService::class)->generateRagAnswer('Quel est le délai de préavis ?', [
            ['document_title' => 'Contrat.pdf', 'content' => 'Le délai de préavis est de 3 mois.'],
        ]);
    }

    public function test_generate_rag_answer_throws_timeout_on_connection_error(): void
    {
        Http::fake([
            '*' => fn () => throw new ConnectionException('Connection timed out'),
        ]);

        $this->expectException(AiServiceException::class);

        app(LlmService::class)->generateRagAnswer('Quel est le délai de préavis ?', [
            ['document_title' => 'Contrat.pdf', 'content' => 'Le délai de préavis est de 3 mois.'],
        ]);
    }

    public function test_generate_rag_answer_throws_invalid_response_when_content_empty(): void
    {
        Http::fake([
            '*' => Http::response([
                'choices' => [['message' => ['content' => '']]],
            ], 200),
        ]);

        $this->expectException(AiServiceException::class);

        app(LlmService::class)->generateRagAnswer('Quel est le délai de préavis ?', [
            ['document_title' => 'Contrat.pdf', 'content' => 'Le délai de préavis est de 3 mois.'],
        ]);
    }
}
