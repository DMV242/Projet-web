<?php

declare(strict_types=1);

namespace App\Services;

use App\Casts\VectorExpression;
use App\Models\Document;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Finds the document chunks closest to a question embedding, inside the
 * documents one member may read. A raw SQL query: the vector distance and
 * the access filter (owner or share, organization, trash excluded) must sit
 * in the same WHERE clause, which Eloquent cannot express.
 */
class VectorSearchService
{
    /**
     * VEC_DISTANCE_COSINE returns a cosine distance in [0, 2]: 0 for the
     * same direction, 2 for opposite ones. A similarity is 1 - distance / 2,
     * so it stays in [0, 1], like the message_sources.similarity column.
     */
    private const SIMILARITY_MAXIMUM = 1.0;

    private const DISTANCE_MAXIMUM = 2.0;

    /**
     * Passages below this score are noise: answering "not found" is better
     * than answering from a passage unrelated to the question.
     */
    private const MIN_SIMILARITY = 0.30;

    /**
     * How many decimals survive in message_sources.similarity, DECIMAL(5, 4).
     */
    private const SIMILARITY_PRECISION = 4;

    /**
     * Fallback top-K when the configuration is missing.
     */
    private const DEFAULT_TOP_K = 5;

    /**
     * Top-K passages for a question, best first.
     *
     * @param  list<float>  $questionEmbedding  the question vector, from EmbeddingService::embed().
     * @param  positive-int|null  $limit  how many passages to return, RAG_TOP_K by default.
     * @return list<array{chunk_id: int, document_id: int, document_title: string, content: string, similarity: float}>
     *                                                                                                                  an empty list when nothing is accessible or close enough.
     */
    public function search(User $user, array $questionEmbedding, ?int $limit = null): array
    {
        $limit ??= max(1, (int) config('ai.rag.top_k', self::DEFAULT_TOP_K));

        // VEC_FromText('[f1,f2,...]') is embedded as SQL, not bound: a bound
        // binary blob is mangled by the utf8mb4 connection. VectorExpression
        // builds that SQL; getValue() hands it back. It needs the grammar of
        // the connection the query below runs on, and wraps nothing.
        $questionVector = (string) (new VectorExpression($questionEmbedding))
            ->getValue(DB::connection()->getQueryGrammar());
        $similarity = self::SIMILARITY_MAXIMUM.' - VEC_DISTANCE_COSINE(chunk.embedding, '.$questionVector.') / '.self::DISTANCE_MAXIMUM;

        // The documents this member may read: their own and the ones shared
        // with them, in their organization, trash excluded. Same rule as the
        // accessibleTo() scope, inlined as a subquery.
        $accessibleDocuments = Document::query()->accessibleTo($user)->select('id');

        $rows = DB::select(
            'select chunk.id as chunk_id,
                    document.id as document_id,
                    document.title as document_title,
                    chunk.content,
                    '.$similarity.' as similarity
             from document_chunks chunk
             inner join documents document on document.id = chunk.document_id
             where chunk.document_id in ('.$accessibleDocuments->toSql().')
               and '.$similarity.' >= '.self::MIN_SIMILARITY.'
             order by similarity desc
             limit '.(int) $limit,
            $accessibleDocuments->getBindings(),
        );

        // array_values(): array_map keeps the keys of $rows, a list is promised.
        return array_values(array_map($this->toPassage(...), $rows));
    }

    /**
     * One row of the query, read as an array: PHPStan cannot know the
     * columns of a raw SQL result, but it checks array keys.
     *
     * @return array{chunk_id: int, document_id: int, document_title: string, content: string, similarity: float}
     */
    private function toPassage(object $row): array
    {
        /** @var array{chunk_id: mixed, document_id: mixed, document_title: mixed, content: mixed, similarity: mixed} $values */
        $values = (array) $row;

        return [
            'chunk_id' => (int) $values['chunk_id'],
            'document_id' => (int) $values['document_id'],
            'document_title' => (string) $values['document_title'],
            'content' => (string) $values['content'],
            'similarity' => round((float) $values['similarity'], self::SIMILARITY_PRECISION),
        ];
    }
}
