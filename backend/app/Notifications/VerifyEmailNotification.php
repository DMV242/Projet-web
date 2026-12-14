<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent during the request: no queue worker runs on the servers.
 */
class VerifyEmailNotification extends Notification
{
    public function __construct(public readonly string $url) {}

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
            ->subject('Validez votre adresse e-mail')
            ->greeting('Bonjour,')
            ->line('Cliquez sur le bouton pour confirmer que cette adresse est bien la vôtre.')
            ->action('Valider mon adresse', $this->url)
            ->line('Ce lien est valable 60 minutes.')
            ->line('Si vous n’avez rien demandé, ignorez cet e-mail.')
            ->salutation('L’équipe Nexora');
    }
}
