<?php

namespace Tests\Unit\Notifications;

use App\Notifications\VerifyEmailNotification;
use Tests\TestCase;

class VerifyEmailNotificationTest extends TestCase
{
    public function test_the_email_is_in_french_and_holds_the_link(): void
    {
        $mail = (new VerifyEmailNotification('https://nexora.test/valider-email#token=abc'))->toMail();

        $this->assertSame('Validez votre adresse e-mail', $mail->subject);
        $this->assertStringContainsString('https://nexora.test/valider-email#token=abc', (string) $mail->render());
    }
}
