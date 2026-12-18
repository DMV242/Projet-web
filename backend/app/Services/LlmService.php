<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\AiServiceException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

class LlmService
{
    private const NANOSECONDS_PER_MILLISECOND = 1_000_000;

    /**
     * @param  array<int, array{document_title: string, content: string}>  $chunks
     * @return array{answer: string, provider: string, model: string, prompt_tokens: int, completion_tokens: int, total_tokens: int, latency_ms: int}
     */
    public function generateRagAnswer(string $question, array $chunks): array
    {
        $provider = (string) config('ai.llm.provider');
        $apiUrl = (string) config('ai.llm.api_url');
        $apiKey = (string) config('ai.llm.api_key');
        $model = (string) config('ai.llm.model');
        $timeout = (int) config('ai.llm.timeout_seconds');
        $maxTokens = (int) config('ai.llm.max_tokens');
        $temperature = (float) config('ai.llm.temperature');

        $context = $this->formatContext($chunks);

        $systemPrompt = <<<'PROMPT'
Tu es un assistant documentaire d'entreprise strict et fiable.
Réponds uniquement à partir des extraits documentaires fournis ci-dessous.
Cite systématiquement la source exacte entre parenthèses à la fin de ta réponse : (Source : nom_du_fichier).
Si l'information n'est pas présente dans les extraits, réponds exactement : "Je n'ai pas trouvé cette information dans les documents fournis."
PROMPT;

        $userPrompt = "Contexte documentaire :\n{$context}\n\nQuestion : {$question}";

        $startTime = hrtime(true);

        try {
            $response = Http::withToken($apiKey)
                ->timeout($timeout)
                ->acceptJson()
                ->post($apiUrl, [
                    'model' => $model,
                    'messages' => [
                        ['role' => 'system', 'content' => $systemPrompt],
                        ['role' => 'user', 'content' => $userPrompt],
                    ],
                    'max_tokens' => $maxTokens,
                    'temperature' => $temperature,
                ]);
        } catch (ConnectionException $e) {
            throw AiServiceException::fromStatus(
                AiServiceException::STATUS_TIMEOUT,
                'Délai de connexion dépassé : '.$e->getMessage()
            );
        }

        $latencyMs = (int) round((hrtime(true) - $startTime) / self::NANOSECONDS_PER_MILLISECOND);

        $this->assertValidResponse($response);

        /** @var array<string, mixed> $data */
        $data = $response->json();
        $answer = trim((string) data_get($data, 'choices.0.message.content', ''));

        if ($answer === '') {
            throw AiServiceException::fromStatus(
                AiServiceException::STATUS_INVALID_RESPONSE,
                'La réponse du modèle est vide.'
            );
        }

        $promptTokens = (int) data_get($data, 'usage.prompt_tokens', 0);
        $completionTokens = (int) data_get($data, 'usage.completion_tokens', 0);
        $totalTokens = (int) data_get($data, 'usage.total_tokens', $promptTokens + $completionTokens);

        return [
            'answer' => $answer,
            'provider' => $provider,
            'model' => $model,
            'prompt_tokens' => $promptTokens,
            'completion_tokens' => $completionTokens,
            'total_tokens' => $totalTokens,
            'latency_ms' => $latencyMs,
        ];
    }

    /**
     * @param  array<int, array{document_title: string, content: string}>  $chunks
     */
    private function formatContext(array $chunks): string
    {
        if ($chunks === []) {
            return 'Aucun extrait documentaire fourni.';
        }

        $parts = [];
        foreach ($chunks as $chunk) {
            $title = $chunk['document_title'];
            $content = $chunk['content'];
            $parts[] = "[Source : {$title}]\n{$content}";
        }

        return implode("\n\n---\n\n", $parts);
    }

    private function assertValidResponse(Response $response): void
    {
        if (! $response->successful()) {
            throw AiServiceException::fromHttpStatus($response->status());
        }
    }
}
