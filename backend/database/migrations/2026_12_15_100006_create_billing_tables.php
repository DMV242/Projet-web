<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('credit_packs', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedInteger('credits');
            // Price in euros, tax included, as paid by the buyer.
            $table->decimal('price', 8, 2);
            // A one-shot pack or a monthly subscription.
            $table->enum('kind', ['pack', 'subscription'])->default('pack');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('purchases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->foreignId('credit_pack_id')->constrained()->restrictOnDelete();
            $table->unsignedInteger('credits');
            $table->decimal('amount', 8, 2);
            // Simulated payment, or Stripe in sandbox.
            $table->string('payment_reference');
            // Number of the invoice, sequential and gap-free: "FA-2026-0001".
            $table->string('invoice_number', 20)->unique();
            $table->timestamps();

            $table->index(['organization_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchases');
        Schema::dropIfExists('credit_packs');
    }
};
