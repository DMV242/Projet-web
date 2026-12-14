<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent during the request: no queue worker runs on the servers.
 */
class ResetPasswordNotification extends Notification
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
            ->subject('Choisissez un nouveau mot de passe')
            ->greeting('Bonjour,')
            ->line('Vous avez demandé à réinitialiser votre mot de passe.')
            ->action('Choisir un mot de passe', $this->url)
            ->line('Ce lien est valable 60 minutes et ne sert qu’une fois.')
            ->line('Si vous n’avez rien demandé, ignorez cet e-mail : votre mot de passe ne change pas.')
            ->salutation('L’équipe Nexora');
    }
}
