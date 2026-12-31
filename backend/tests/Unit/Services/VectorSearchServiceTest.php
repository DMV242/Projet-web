<?php

declare(strict_types=1);

namespace Tests\Unit\Services;

use App\Enums\SharePermission;
use App\Models\Document;
use App\Models\DocumentChunk;
use App\Models\User;
use App\Services\VectorSearchService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class VectorSearchServiceTest extends TestCase
{
    use LazilyRefreshDatabase;

    /**
     * A unit vector pointing to its own direction.
     *
     * @return list<float>
     */
    private function unitVector(int $dimension): array
    {
        $vector = array_fill(0, $dimension, 0.0);
        $vector[0] = 1.0;

        return $vector;
    }

    /**
     * The opposite of unitVector(): the farthest direction there is.
     *
     * @return list<float>
     */
    private function oppositeVector(int $dimension): array
    {
        $vector = $this->unitVector($dimension);
        $vector[0] = -1.0;

        return $vector;
    }

    public function test_it_returns_the_closest_passage_with_its_document(): void
    {
        $dimensions = (int) config('ai.embedding.dimensions');
        $bruno = User::factory()->create();
        $document = Document::factory()->for($bruno, 'user')->for($bruno->organization()->firstOrFail())->create(['title' => 'Congés.pdf']);
        $chunk = DocumentChunk::factory()
            ->for($document, 'document')
            ->create(['position' => 1, 'content' => 'Un salarié acquiert 2,5 jours par mois.', 'embedding' => $this->unitVector($dimensions)]);
        $far = DocumentChunk::factory()
            ->for($document, 'document')
            ->create(['position' => 2, 'content' => 'Le catalogue produit est en ligne.', 'embedding' => $this->oppositeVector($dimensions)]);

        $passages = app(VectorSearchService::class)->search($bruno, $this->unitVector($dimensions));

        $this->assertCount(1, $passages);
        $this->assertSame($chunk->id, $passages[0]['chunk_id']);
        $this->assertSame($document->id, $passages[0]['document_id']);
        $this->assertSame('Congés.pdf', $passages[0]['document_title']);
        $this->assertSame('Un salarié acquiert 2,5 jours par mois.', $passages[0]['content']);
        $this->assertSame(1.0, $passages[0]['similarity']);
        $this->assertNotSame($far->id, $passages[0]['chunk_id']);
    }

    public function test_it_limits_the_results_to_the_top_k(): void
    {
        $dimensions = (int) config('ai.embedding.dimensions');
        $bruno = User::factory()->create();
        $document = Document::factory()->for($bruno, 'user')->for($bruno->organization()->firstOrFail())->create();
        DocumentChunk::factory()
            ->for($document, 'document')
            ->sequencePositions()
            ->count(3)
            ->create(['embedding' => $this->unitVector($dimensions)]);

        $passages = app(VectorSearchService::class)->search($bruno, $this->unitVector($dimensions), 2);

        $this->assertCount(2, $passages);
    }

    public function test_it_returns_an_empty_list_when_nothing_is_close_enough(): void
    {
        $dimensions = (int) config('ai.embedding.dimensions');
        $bruno = User::factory()->create();
        $document = Document::factory()->for($bruno, 'user')->for($bruno->organization()->firstOrFail())->create();
        DocumentChunk::factory()
            ->for($document, 'document')
            ->create(['embedding' => $this->oppositeVector($dimensions)]);

        $passages = app(VectorSearchService::class)->search($bruno, $this->unitVector($dimensions));

        $this->assertSame([], $passages);
    }

    public function test_it_returns_an_empty_list_when_the_member_has_no_document(): void
    {
        $bruno = User::factory()->create();
        Document::factory()->create(); // someone else, in another organization

        $passages = app(VectorSearchService::class)
            ->search($bruno, $this->unitVector((int) config('ai.embedding.dimensions')));

        $this->assertSame([], $passages);
    }

    public function test_a_shared_document_is_searched_but_not_a_colleague_s_private_one(): void
    {
        $dimensions = (int) config('ai.embedding.dimensions');
        $bruno = User::factory()->create();
        $alice = User::factory()->state(['organization_id' => $bruno->organization_id])->create();
        $shared = Document::factory()->for($alice, 'user')->for($bruno->organization()->firstOrFail())->create(['title' => 'Partagé.pdf']);
        $shared->shareWith($bruno, SharePermission::Read, $alice);
        $sharedChunk = DocumentChunk::factory()
            ->for($shared, 'document')
            ->create(['embedding' => $this->unitVector($dimensions)]);
        $private = Document::factory()->for($alice, 'user')->for($bruno->organization()->firstOrFail())->create(['title' => 'Privé.pdf']);
        DocumentChunk::factory()
            ->for($private, 'document')
            ->create(['embedding' => $this->unitVector($dimensions)]);

        $passages = app(VectorSearchService::class)->search($bruno, $this->unitVector($dimensions));

        $this->assertCount(1, $passages);
        $this->assertSame($sharedChunk->id, $passages[0]['chunk_id']);
    }

    public function test_a_trashed_document_is_never_searched(): void
    {
        $dimensions = (int) config('ai.embedding.dimensions');
        $bruno = User::factory()->create();
        $document = Document::factory()->for($bruno, 'user')->for($bruno->organization()->firstOrFail())->trashed()->create();
        DocumentChunk::factory()
            ->for($document, 'document')
            ->create(['embedding' => $this->unitVector($dimensions)]);

        $passages = app(VectorSearchService::class)->search($bruno, $this->unitVector($dimensions));

        $this->assertSame([], $passages);
    }

    public function test_passages_never_cross_organizations(): void
    {
        $dimensions = (int) config('ai.embedding.dimensions');
        $bruno = User::factory()->create();
        $globex = Document::factory()->create(['title' => 'Globex.pdf']); // another organization
        DocumentChunk::factory()
            ->for($globex, 'document')
            ->create(['embedding' => $this->unitVector($dimensions)]);

        $passages = app(VectorSearchService::class)->search($bruno, $this->unitVector($dimensions));

        $this->assertSame([], $passages);
    }

    public function test_results_are_ranked_best_first(): void
    {
        $dimensions = (int) config('ai.embedding.dimensions');
        $bruno = User::factory()->create();
        $document = Document::factory()->for($bruno, 'user')->for($bruno->organization()->firstOrFail())->create();

        // A direction between "same" (similarity 1) and "far" (similarity 0).
        $inBetween = $this->unitVector($dimensions);
        $inBetween[1] = 1.0;

        $best = DocumentChunk::factory()->for($document, 'document')->create(['position' => 1, 'embedding' => $this->unitVector($dimensions)]);
        $second = DocumentChunk::factory()->for($document, 'document')->create(['position' => 2, 'embedding' => $inBetween]);

        $passages = app(VectorSearchService::class)->search($bruno, $this->unitVector($dimensions));

        $this->assertCount(2, $passages);
        $this->assertSame($best->id, $passages[0]['chunk_id']);
        $this->assertSame($second->id, $passages[1]['chunk_id']);
        $this->assertGreaterThan($passages[1]['similarity'], $passages[0]['similarity']);
    }
}
