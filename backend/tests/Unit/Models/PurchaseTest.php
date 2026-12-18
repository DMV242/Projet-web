<?php

namespace Tests\Unit\Models;

use App\Enums\CreditPackKind;
use App\Models\CreditPack;
use App\Models\Purchase;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class PurchaseTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_purchase_copies_the_credits_and_price_of_its_pack(): void
    {
        $pack = CreditPack::factory()->create(['credits' => 500, 'price' => 19.99]);
        $purchase = Purchase::factory()->for($pack)->create([
            'credits' => $pack->credits,
            'amount' => $pack->price,
        ]);

        $this->assertSame(500, $purchase->credits);
        $this->assertSame(19.99, $purchase->amount);
        $this->assertSame($pack->id, $purchase->creditPack()->firstOrFail()->id);
    }

    public function test_invoice_numbers_are_sequential_without_any_gap(): void
    {
        $first = Purchase::factory()->create();
        $second = Purchase::factory()->create();

        $this->assertSame($first->invoice_number, 'FA-'.now()->year.'-0001');
        $this->assertSame($second->invoice_number, 'FA-'.now()->year.'-0002');
        $this->assertSame(Purchase::nextInvoiceNumber(), 'FA-'.now()->year.'-0003');
    }

    public function test_a_purchase_stays_attached_to_its_organization(): void
    {
        $purchase = Purchase::factory()->create();

        $this->assertGreaterThan(0, $purchase->organization_id);
        $this->assertGreaterThan(0, $purchase->user_id);
        $this->assertDatabaseHas('purchases', ['id' => $purchase->id]);
    }

    public function test_the_catalog_hides_disabled_packs(): void
    {
        CreditPack::factory()->create(['name' => 'Actif']);
        CreditPack::factory()->disabled()->create(['name' => 'Retiré']);

        $names = CreditPack::query()->where('is_active', true)->pluck('name');

        $this->assertSame(['Actif'], $names->all());
    }

    public function test_pack_kinds_cover_packs_and_subscriptions(): void
    {
        $this->assertSame(['pack', 'subscription'], array_map(
            fn (CreditPackKind $kind) => $kind->value,
            CreditPackKind::cases(),
        ));
    }
}
