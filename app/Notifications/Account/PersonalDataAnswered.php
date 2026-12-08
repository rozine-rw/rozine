<?php

declare(strict_types=1);

namespace App\Notifications\Account;

use App\Notifications\RozineMail;
use Carbon\CarbonImmutable;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * Compliance answered a personal-data request (BRS v4.2 OD-33): the copy is ready to download
 * (`ready`), the data was deleted with what the law keeps and until when (`erased`), or the request
 * was refused with a reason (`refused`).
 */
class PersonalDataAnswered extends RozineMail
{
    /** @param 'ready'|'erased'|'refused' $outcome */
    public function __construct(
        public readonly string $outcome,
        public readonly string $reference,
        public readonly string $url,
        public readonly ?CarbonImmutable $until = null,
        public readonly ?string $reason = null,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(match ($this->outcome) {
                'ready' => __('Your Rozine data copy is ready'),
                'erased' => __('Your Rozine personal data was deleted'),
                default => __('About your Rozine personal-data request'),
            })
            ->markdown('mail.account.personal-data-answered', [
                'outcome' => $this->outcome,
                'reference' => $this->reference,
                'until' => $this->until === null ? null : $this->moment($this->until),
                'reason' => $this->reason,
                'url' => $this->url,
            ]);
    }
}
