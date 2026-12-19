<?php

namespace Database\Factories;

use App\Models\CreditPack;
use App\Models\Purchase;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Purchase>
 */
class PurchaseFactory extends Factory
{
    /**
     * The pack is charged as it was at payment time: credits and amount are
     * copied, never recomputed. The organization is derived from the buyer.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $pack = CreditPack::factory()->create();

        return [
            'user_id' => User::factory(),
            'organization_id' => fn (array $attributes) => User::query()
                ->whereKey($attributes['user_id'])
                ->value('organization_id'),
            'credit_pack_id' => $pack->id,
            'credits' => $pack->credits,
            'amount' => $pack->price,
            'payment_reference' => 'SIM-'.strtoupper(Str::random(12)),
            'invoice_number' => $this->nextInvoiceNumber(),
        ];
    }

    /**
     * Gap-free invoice number, by year: "FA-2026-0001".
     */
    private function nextInvoiceNumber(): string
    {
        $count = Purchase::query()
            ->whereBetween('created_at', [now()->startOfYear(), now()->endOfYear()])
            ->count();

        return sprintf('FA-%d-%04d', now()->year, $count + 1);
    }
}
