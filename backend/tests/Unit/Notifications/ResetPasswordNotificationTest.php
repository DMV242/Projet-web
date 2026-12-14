<?php

namespace Tests\Unit\Notifications;

use App\Notifications\ResetPasswordNotification;
use Tests\TestCase;

class ResetPasswordNotificationTest extends TestCase
{
    public function test_the_email_is_in_french_and_holds_the_link(): void
    {
        $mail = (new ResetPasswordNotification('https://nexora.test/nouveau-mot-de-passe#token=abc'))->toMail();

        $this->assertSame('Choisissez un nouveau mot de passe', $mail->subject);
        $this->assertStringContainsString('https://nexora.test/nouveau-mot-de-passe#token=abc', (string) $mail->render());
    }
}
