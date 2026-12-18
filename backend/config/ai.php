<?php

declare(strict_types=1);

return [
    'llm' => [
        'provider' => env('AI_LLM_PROVIDER', 'scaleway'),
        'api_url' => env('AI_LLM_BASE_URL', 'https://api.scaleway.ai/v1/chat/completions'),
        'api_key' => env('AI_LLM_API_KEY', ''),
        'model' => env('AI_LLM_MODEL', 'mistral-small-3.2-24b-instruct-2506'),
        'timeout_seconds' => (int) env('AI_LLM_TIMEOUT_SECONDS', 30),
        'max_tokens' => (int) env('AI_LLM_MAX_TOKENS', 1000),
        'temperature' => (float) env('AI_LLM_TEMPERATURE', 0.1),
    ],
    'embedding' => [
        'provider' => env('AI_EMBEDDING_PROVIDER', 'scaleway'),
        'api_url' => env('AI_EMBEDDING_BASE_URL', 'https://api.scaleway.ai/v1/embeddings'),
        'api_key' => env('AI_EMBEDDING_API_KEY', ''),
        'model' => env('AI_EMBEDDING_MODEL', 'qwen3-embedding-8b'),
        'dimensions' => (int) env('AI_EMBEDDING_DIMENSIONS', 1024),
        'timeout_seconds' => (int) env('AI_EMBEDDING_TIMEOUT_SECONDS', 30),
    ],
    'rag' => [
        'top_k' => (int) env('AI_RAG_TOP_K', 5),
    ],
];
