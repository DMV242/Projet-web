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
        // Must match the VECTOR(n) column of document_chunks.
        'dimensions' => (int) env('AI_EMBEDDING_DIMENSIONS', 1024),
        'timeout_seconds' => (int) env('AI_EMBEDDING_TIMEOUT_SECONDS', 30),
    ],

    'rag' => [
        // How many chunks are sent to the LLM.
        'top_k' => (int) env('AI_RAG_TOP_K', 5),
    ],

    'credits' => [
        // Free requests per organization and per month, before any purchase.
        'free_per_month' => (int) env('AI_FREE_REQUESTS_PER_MONTH', 10),
    ],

    'prices' => [
        /*
        |----------------------------------------------------------------------
        | Price grid, per million tokens
        |----------------------------------------------------------------------
        | The only place a cost is computed from. Keys are model names, values
        | are input and output prices in euros. A model missing here costs 0:
        | the call is still logged with its tokens.
        |
        */

        'text-embedding-3-small' => ['input' => (float) env('AI_PRICE_EMBEDDING_INPUT', 0.02)],
        'gpt-4o-mini' => [
            'input' => (float) env('AI_PRICE_GPT4O_MINI_INPUT', 0.15),
            'output' => (float) env('AI_PRICE_GPT4O_MINI_OUTPUT', 0.60),
        ],
    ],
];
