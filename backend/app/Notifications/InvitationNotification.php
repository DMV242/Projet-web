<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent during the request: no queue worker runs on the servers.
 */
class InvitationNotification extends Notification
{
    public function __construct(
        private readonly string $inviterName,
        private readonly string $organizationName,
        public readonly string $url,
    ) {}

    /**
     * @return list<string>
     */
    public function via(): array
    {
        return ['mail'];
    }

    public function toMail(): MailMessage
    {
        return (new MailMessage)
            ->view(['emails.action', 'emails.action-text'])
            ->subject("Rejoignez {$this->organizationName} sur Nexora")
            ->greeting('Bonjour,')
            ->line("{$this->inviterName} vous invite à rejoindre {$this->organizationName}.")
            ->action('Rejoindre l’entreprise', $this->url)
            ->line('Cette invitation est valable 7 jours et ne sert qu’une fois.')
            ->line('Si vous ne connaissez pas cette personne, ignorez cet e-mail.')
            ->salutation('L’équipe Nexora');
    }
}
