<?php

namespace Tests\Unit\Notifications;

use App\Notifications\InvitationNotification;
use Tests\TestCase;

class InvitationNotificationTest extends TestCase
{
    public function test_the_email_says_who_invites_and_holds_the_link(): void
    {
        $mail = (new InvitationNotification('Alice Martin', 'Acme', 'https://nexora.test/invitation#token=abc'))->toMail();
        $html = (string) $mail->render();

        $this->assertSame('Rejoignez Acme sur Nexora', $mail->subject);
        $this->assertStringContainsString('Alice Martin vous invite à rejoindre Acme.', $html);
        $this->assertStringContainsString('https://nexora.test/invitation#token=abc', $html);
    }

    public function test_a_name_cannot_add_html_to_the_email(): void
    {
        $mail = (new InvitationNotification('<a href="https://evil.test">Alice</a>', 'Acme', 'https://nexora.test'))->toMail();

        $this->assertStringNotContainsString('<a href="https://evil.test">', (string) $mail->render());
    }
}
