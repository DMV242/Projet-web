<?php

namespace Tests\Unit\Services;

use App\Models\User;
use App\Services\EmailLink;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class EmailLinkTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_token_finds_its_user_until_it_expires(): void
    {
        $user = User::factory()->unverified()->create();
        $token = $this->tokenFor($user);

        $this->travel(59)->minutes();
        [$found, $address] = (new EmailLink)->open($token);
        $this->assertTrue($user->is($found));
        $this->assertSame($user->email, $address);

        $this->travel(2)->minutes();
        $this->expectException(ValidationException::class);
        (new EmailLink)->open($token);
    }

    public function test_a_link_sent_to_an_old_address_is_refused(): void
    {
        $user = User::factory()->unverified()->create(['email' => 'old@acme.test']);
        $token = $this->tokenFor($user);
        $user->update(['email' => 'new@acme.test']);

        $this->expectException(ValidationException::class);

        (new EmailLink)->open($token);
    }

    public function test_a_used_link_stays_refused_when_the_user_comes_back_to_the_first_address(): void
    {
        $user = User::factory()->create(['email' => 'old@acme.test']);
        $token = $this->tokenFor($user, 'new@acme.test');
        $this->travel(1)->minutes();
        $user->forceFill(['email' => 'old@acme.test', 'email_verified_at' => now()])->save();

        $this->expectException(ValidationException::class);

        (new EmailLink)->open($token);
    }

    /**
     * @return array<string, array{string}>
     */
    public static function unreadableContents(): array
    {
        return ['empty object' => ['{}'], 'not an object' => ['"text"'], 'not JSON' => ['text']];
    }

    #[DataProvider('unreadableContents')]
    public function test_an_unexpected_content_is_refused(string $content): void
    {
        $this->expectException(ValidationException::class);

        (new EmailLink)->open(Crypt::encryptString($content));
    }

    private function tokenFor(User $user, ?string $newAddress = null): string
    {
        return rawurldecode(Str::after((new EmailLink)->create($user, $newAddress), '#token='));
    }
}
