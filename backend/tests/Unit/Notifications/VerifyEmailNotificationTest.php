<?php

namespace Tests\Unit\Notifications;

use App\Notifications\VerifyEmailNotification;
use Illuminate\Mail\Events\MessageSent;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class VerifyEmailNotificationTest extends TestCase
{
    public function test_the_email_is_in_french_and_holds_the_link(): void
    {
        $mail = (new VerifyEmailNotification('https://nexora.test/valider-email#token=abc'))->toMail();

        $this->assertSame('Validez votre adresse e-mail', $mail->subject);
        $this->assertStringContainsString('https://nexora.test/valider-email#token=abc', (string) $mail->render());
    }

    public function test_the_sent_email_has_the_brand_and_a_text_version_with_the_full_link(): void
    {
        $url = 'https://nexora.test/valider-email#token=abc&next=1';

        Event::fake([MessageSent::class]);

        Notification::route('mail', 'alice@acme.test')->notify(new VerifyEmailNotification($url));

        Event::assertDispatched(MessageSent::class, function (MessageSent $event) use ($url): bool {
            $html = (string) $event->message->getHtmlBody();
            $this->assertStringContainsString('Nexora', $html);
            $this->assertStringNotContainsString('Laravel', $html);
            $this->assertStringContainsString("Valider mon adresse :\n{$url}\n", (string) $event->message->getTextBody());

            return true;
        });
    }
}
