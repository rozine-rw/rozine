<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use DateTimeInterface;
use Illuminate\Notifications\Messages\MailMessage;

/** A Flash audit passed its 24-hour clock without a sealed report (BRS v4.1 AUD-R07). */
class FlashAuditOverdue extends RozineMail
{
    public function __construct(
        public readonly string $businessName,
        public readonly ?string $partner,
        public readonly DateTimeInterface $dueAt,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Flash audit overdue: :business', ['business' => $this->businessName]))
            ->markdown('mail.staff.flash-audit-overdue', [
                'details' => [
                    __('Business') => $this->businessName,
                    __('Audit Partner') => $this->partner ?? __('None has accepted it'),
                    __('Deadline') => $this->moment($this->dueAt),
                ],
                'url' => $this->url,
            ]);
    }
}
