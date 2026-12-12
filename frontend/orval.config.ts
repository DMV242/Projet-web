import { defineConfig } from 'orval'

// Generates the API client from the Laravel contract.
// Output: React Query hooks and Zod schemas, with responses checked at runtime.
export default defineConfig({
  api: {
    input: '../openapi/openapi.json',
    output: {
      client: 'react-query',
      httpClient: 'fetch',
      mode: 'tags-split',
      target: './src/api/generated',
      schemas: { path: './src/api/generated/schemas', type: 'zod' },
      clean: true,
      baseUrl: { runtime: 'import.meta.env.VITE_API_URL' },
      override: {
        fetch: {
          forceSuccessResponse: true,
          includeHttpResponseReturnType: false,
          runtimeValidation: true,
        },
      },
    },
  },
})
