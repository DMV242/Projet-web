<?php

namespace App\Models;

use App\Enums\DocumentFormat;
use App\Enums\Role;
use App\Enums\SharePermission;
use Database\Factories\DocumentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use InvalidArgumentException;

/**
 * One uploaded file, with its metadata. The bytes live on the "local" disk,
 * the extracted text lives in the chunks.
 *
 * @property int $id
 * @property int $organization_id
 * @property int $user_id
 * @property string $title
 * @property string|null $description
 * @property string $disk_path
 * @property string $mime_type
 * @property DocumentFormat $format
 * @property int $size
 * @property string $checksum
 * @property Carbon|null $text_extracted_at
 * @property int|null $deleted_by
 * @property Carbon|null $deleted_at
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
#[Fillable(['title', 'description'])]
class Document extends Model
{
    /** @use HasFactory<DocumentFactory> */
    use HasFactory, SoftDeletes;

    /**
     * A document stays 30 days in the trash, then it is deleted for good.
     */
    public const TRASH_RETENTION_DAYS = 30;

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * The owner: the only one who can share and delete for good.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class)->withTrashed();
    }

    /**
     * Who moved the document to the trash, if it was.
     *
     * @return BelongsTo<User, $this>
     */
    public function deletedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'deleted_by')->withTrashed();
    }

    /**
     * @return HasMany<DocumentChunk, $this>
     */
    public function chunks(): HasMany
    {
        return $this->hasMany(DocumentChunk::class);
    }

    /**
     * @return HasMany<DocumentShare, $this>
     */
    public function shares(): HasMany
    {
        return $this->hasMany(DocumentShare::class);
    }

    /**
     * True when the text extraction ran, chunks or not: an empty TXT is valid.
     */
    public function isIndexed(): bool
    {
        return $this->text_extracted_at !== null;
    }

    /**
     * Every document of an organization, trashed ones included: the admin view.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    #[Scope]
    protected function ofOrganization(Builder $query, int $organizationId): Builder
    {
        return $query->where('organization_id', $organizationId);
    }

    /**
     * The RAG never sees a trashed document, even before its rows are gone.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    #[Scope]
    protected function active(Builder $query): Builder
    {
        return $query->whereNull('deleted_at');
    }

    /**
     * The documents one member may read and query: their own, and the ones
     * shared with them, inside their organization only. Admins get nothing:
     * they browse the admin views instead, which never open a document.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    #[Scope]
    protected function accessibleTo(Builder $query, User $user): Builder
    {
        if ($user->organization_id === null || $user->role !== Role::Member) {
            return $query->whereKey([]);
        }

        return $query
            ->active()
            ->ofOrganization((int) $user->organization_id)
            ->where(fn (Builder $query) => $query
                ->where('user_id', $user->id)
                ->orWhereHas('shares', fn (Builder $query) => $query->where('user_id', $user->id)));
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    #[Scope]
    protected function expiredInTrash(Builder $query): Builder
    {
        return $query->onlyTrashed()
            ->where('deleted_at', '<', now()->subDays(self::TRASH_RETENTION_DAYS));
    }

    /**
     * One share at most per beneficiary: give, never a list. The beneficiary
     * must belong to the same organization: the database cannot check it
     * (MariaDB CHECK accepts no subquery), so the code does, with a test.
     */
    public function shareWith(User $beneficiary, SharePermission $permission, User $grantedBy): DocumentShare
    {
        if ($beneficiary->organization_id !== $this->organization_id) {
            throw new InvalidArgumentException(
                'A document is shared inside its organization only.'
            );
        }

        return $this->shares()->updateOrCreate(
            ['user_id' => $beneficiary->id],
            ['permission' => $permission, 'granted_by' => $grantedBy->id],
        );
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'format' => DocumentFormat::class,
            'size' => 'integer',
            'text_extracted_at' => 'datetime',
            'deleted_by' => 'integer',
        ];
    }
}
