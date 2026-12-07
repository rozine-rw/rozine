<?php

declare(strict_types=1);

namespace App\Notifications\Account;

use App\Notifications\RozineMail;
use Carbon\CarbonImmutable;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * Rozine staff recovered the account (#822): its two-factor sign-in was reset (`two_factor`), or
 * its sign-in email was changed (`email`, sent to both the old and the new address).
 */
class AccountRecovered extends RozineMail
{
    /** @param 'two_factor'|'email' $kind */
    public function __construct(
        public readonly string $kind,
        public readonly CarbonImmutable $recoveredAt,
        public readonly string $url,
        public readonly ?string $newEmail = null,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->kind === 'two_factor' ? __('Your Rozine two-factor sign-in was reset') : __('Your Rozine sign-in email was changed'))
            ->markdown('mail.account.account-recovered', [
                'kind' => $this->kind,
                'moment' => $this->moment($this->recoveredAt),
                'email' => $this->newEmail,
                'url' => $this->url,
            ]);
    }
}
