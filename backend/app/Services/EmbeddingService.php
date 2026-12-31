<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\AiServiceException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

class EmbeddingService
{
    /**
     * @return array<int, float>
     */
    public function embed(string $text): array
    {
        if (trim($text) === '') {
            throw AiServiceException::fromStatus(
                AiServiceException::STATUS_INVALID_RESPONSE,
                'Le texte à vectoriser ne peut pas être vide.'
            );
        }

        $apiUrl = (string) config('ai.embedding.api_url');
        $apiKey = (string) config('ai.embedding.api_key');
        $model = (string) config('ai.embedding.model');
        $timeout = (int) config('ai.embedding.timeout_seconds');

        try {
            $response = Http::withToken($apiKey)
                ->timeout($timeout)
                ->acceptJson()
                ->post($apiUrl, [
                    'model' => $model,
                    'input' => $text,
                ]);
        } catch (ConnectionException $e) {
            throw AiServiceException::fromStatus(
                AiServiceException::STATUS_TIMEOUT,
                'Délai de connexion dépassé : '.$e->getMessage()
            );
        }

        $this->assertValidResponse($response);

        /** @var array<string, mixed> $data */
        $data = $response->json();
        $embedding = data_get($data, 'data.0.embedding');

        if (! is_array($embedding) || ! array_is_list($embedding) || $embedding === []) {
            throw AiServiceException::fromStatus(
                AiServiceException::STATUS_INVALID_RESPONSE,
                'Le fournisseur a retourné un vecteur invalide.'
            );
        }

        $vector = [];
        foreach ($embedding as $value) {
            if ((! is_int($value) && ! is_float($value)) || ! is_finite((float) $value)) {
                throw AiServiceException::fromStatus(
                    AiServiceException::STATUS_INVALID_RESPONSE,
                    'Le fournisseur a retourné un vecteur invalide.'
                );
            }

            $vector[] = (float) $value;
        }

        $dimensions = (int) config('ai.embedding.dimensions');
        if (count($vector) !== $dimensions) {
            throw AiServiceException::fromStatus(
                AiServiceException::STATUS_INVALID_RESPONSE,
                'La dimension du vecteur retourné ne correspond pas à la configuration.'
            );
        }

        return $vector;
    }

    private function assertValidResponse(Response $response): void
    {
        if (! $response->successful()) {
            throw AiServiceException::fromHttpStatus($response->status());
        }
    }
}
