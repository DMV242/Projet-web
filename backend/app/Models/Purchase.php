<?php

namespace App\Models;

use Database\Factories\PurchaseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One paid purchase of credits. The invoice (PDF and XML) is generated from
 * this row: amount and credits are copied at payment time, on purpose.
 *
 * @property int $id
 * @property int $organization_id
 * @property int $user_id
 * @property int $credit_pack_id
 * @property int $credits
 * @property float $amount
 * @property string $payment_reference
 * @property string $invoice_number
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
class Purchase extends Model
{
    /** @use HasFactory<PurchaseFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * Who bought, for the invoice.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class)->withTrashed();
    }

    /**
     * @return BelongsTo<CreditPack, $this>
     */
    public function creditPack(): BelongsTo
    {
        return $this->belongsTo(CreditPack::class);
    }

    /**
     * Gap-free invoice number, by year: "FA-2026-0001".
     */
    public static function nextInvoiceNumber(): string
    {
        $year = now()->year;
        $count = (int) static::query()
            ->whereBetween('created_at', [
                now()->startOfYear(),
                now()->endOfYear(),
            ])
            ->count();

        return sprintf('FA-%d-%04d', $year, $count + 1);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'credits' => 'integer',
            'amount' => 'float',
        ];
    }
}
