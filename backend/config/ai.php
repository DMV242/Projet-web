<?php

return [

    /*
    |--------------------------------------------------------------------------
    | AI providers
    |--------------------------------------------------------------------------
    |
    | The generation model and the embedding model are configured separately:
    | switching a provider is a .env change, never a code change.
    |
    */

    'llm' => [
        'provider' => env('AI_LLM_PROVIDER', 'openrouter'),
        'base_url' => env('AI_LLM_BASE_URL', 'https://openrouter.ai/api/v1'),
        'api_key' => env('AI_LLM_API_KEY'),
        'model' => env('AI_LLM_MODEL'),
        // Seconds before an unanswered request is given up.
        'timeout' => (int) env('AI_LLM_TIMEOUT', 30),
    ],

    'embedding' => [
        'provider' => env('AI_EMBEDDING_PROVIDER', 'openai'),
        'base_url' => env('AI_EMBEDDING_BASE_URL', 'https://api.openai.com/v1'),
        'api_key' => env('AI_EMBEDDING_API_KEY'),
        'model' => env('AI_EMBEDDING_MODEL', 'text-embedding-3-small'),
        // Must match the VECTOR(n) column of document_chunks.
        'dimensions' => (int) env('AI_EMBEDDING_DIMENSIONS', 1536),
        'timeout' => (int) env('AI_EMBEDDING_TIMEOUT', 30),
    ],

    'rag' => [
        // How many chunks are sent to the LLM.
        'top_k' => (int) env('RAG_TOP_K', 5),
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
