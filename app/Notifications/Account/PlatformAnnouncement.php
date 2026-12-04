<?php

declare(strict_types=1);

namespace App\Notifications\Account;

use App\Notifications\RozineMail;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * A message from Rozine to every account or one audience (#823), such as a market halt or a
 * wind-down notice (BRS SEC-R08, SBX-R02), with the subject and words staff wrote.
 */
class PlatformAnnouncement extends RozineMail
{
    public function __construct(
        public readonly string $subject,
        public readonly string $body,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Rozine: :subject', ['subject' => $this->subject]))
            ->markdown('mail.account.platform-announcement', ['subject' => $this->subject, 'body' => $this->body, 'url' => $this->url]);
    }
}
