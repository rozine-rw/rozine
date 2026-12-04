<?php

declare(strict_types=1);

namespace App\Notifications\Investor;

use App\Notifications\RozineMail;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * A sealed Flash audit of a business the Investor holds found a serious problem: the Audit Partner
 * recorded a fail, or could not get into the business (BRS v4.1 AUD-R07). The note says what the
 * partner sealed; it is not advice and changes no term of the note.
 */
class FlashAuditRedFlag extends RozineMail
{
    public function __construct(
        public readonly string $businessName,
        public readonly string $outcome,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Audit alert for :business', ['business' => $this->businessName]))
            ->markdown('mail.investor.flash-audit-red-flag', [
                'businessName' => $this->businessName,
                'finding' => $this->outcome === 'no_access'
                    ? __('The Audit Partner could not get into the business during an unannounced Flash audit.')
                    : __('An unannounced Flash audit found a serious problem with the business\'s stock or records.'),
                'url' => $this->url,
            ]);
    }
}
