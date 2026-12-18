<?php

namespace Tests\Unit\Models;

use App\Enums\SharePermission;
use App\Models\Document;
use App\Models\DocumentChunk;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class DocumentTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_document_carries_its_metadata(): void
    {
        $document = Document::factory()->create(['title' => 'Procédure de remboursement.pdf']);

        $this->assertSame('Procédure de remboursement.pdf', $document->title);
        $this->assertGreaterThan(0, $document->organization_id);
        $this->assertGreaterThan(0, $document->user_id);
        $this->assertMatchesRegularExpression('/^[a-f0-9]{64}$/', $document->checksum);
    }

    public function test_a_member_sees_their_documents_and_their_shares(): void
    {
        $bruno = User::factory()->create();
        $own = Document::factory()->for($bruno, 'user')->for($bruno->organization()->firstOrFail())->create();
        $shared = Document::factory()->for($bruno->organization()->firstOrFail())->create();
        $shared->shareWith($bruno, SharePermission::Read, $shared->user()->firstOrFail());

        $visible = Document::query()->accessibleTo($bruno)->pluck('id');

        $this->assertContains($own->id, $visible);
        $this->assertContains($shared->id, $visible);
    }

    public function test_a_member_does_not_see_a_colleague_s_document(): void
    {
        $bruno = User::factory()->create();
        $hidden = Document::factory()->for($bruno->organization()->firstOrFail())->create();

        $visible = Document::query()->accessibleTo($bruno)->pluck('id');

        $this->assertNotContains($hidden->id, $visible);
    }

    public function test_an_org_admin_does_not_access_documents_directly(): void
    {
        $alice = User::factory()->orgAdmin()->create();
        Document::factory()->for($alice->organization()->firstOrFail())->count(2)->create();

        $this->assertSame([], Document::query()->accessibleTo($alice)->get()->all());
        // The admin view lists them by organization instead.
        $this->assertSame(2, Document::query()->ofOrganization((int) $alice->organization_id)->count());
    }

    public function test_documents_never_cross_organizations(): void
    {
        $acmeMember = User::factory()->create();
        $globexDocument = Document::factory()->create();

        $this->assertNotContains(
            $globexDocument->id,
            Document::query()->accessibleTo($acmeMember)->pluck('id')->all(),
        );
    }

    public function test_a_trashed_document_stays_out_of_the_accessible_ones(): void
    {
        $bruno = User::factory()->create();
        $document = Document::factory()->for($bruno, 'user')->create();
        $document->delete();

        $this->assertSame([], Document::query()->accessibleTo($bruno)->get()->all());
        $this->assertSoftDeleted($document);
    }

    public function test_sharing_twice_updates_the_permission_instead_of_duplicating(): void
    {
        $document = Document::factory()->create();
        $beneficiary = User::factory()->state(['organization_id' => $document->organization_id])->create();
        $grantor = User::query()->whereKey($document->user_id)->firstOrFail();

        $document->shareWith($beneficiary, SharePermission::Read, $grantor);
        $document->shareWith($beneficiary, SharePermission::Write, $grantor);

        $this->assertSame(1, $document->shares()->count());
        $this->assertSame(SharePermission::Write, $document->shares()->firstOrFail()->permission);
    }

    public function test_sharing_outside_the_organization_is_refused(): void
    {
        $outsider = User::factory()->create();
        $acmeDocument = Document::factory()->create();
        $grantor = User::query()->whereKey($acmeDocument->user_id)->firstOrFail();

        $this->expectException(InvalidArgumentException::class);

        $acmeDocument->shareWith($outsider, SharePermission::Read, $grantor);
    }

    public function test_deleting_a_document_deletes_its_chunks(): void
    {
        $document = Document::factory()
            ->has(DocumentChunk::factory()->sequencePositions()->count(2), 'chunks')
            ->create();

        $document->forceDelete();

        $this->assertDatabaseCount('document_chunks', 0);
    }

    public function test_title_and_description_ignore_mass_assignment_of_internal_columns(): void
    {
        $document = Document::factory()->make();

        $document->fill(['title' => 'Nouveau titre', 'organization_id' => 42, 'user_id' => 42, 'checksum' => 'fake']);

        $this->assertSame('Nouveau titre', $document->title);
        $this->assertNotSame(42, $document->organization_id);
        $this->assertNotSame(42, $document->user_id);
        $this->assertNotSame('fake', $document->checksum);
    }
}
