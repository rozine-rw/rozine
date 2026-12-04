<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use DateTimeInterface;
use Illuminate\Notifications\Messages\MailMessage;

/** Dispatch found no Audit Partner who can take an audit, so it waits on Audit Operations. */
class AuditNeedsPartner extends RozineMail
{
    public function __construct(
        public readonly string $businessName,
        public readonly string $kind,
        public readonly ?DateTimeInterface $dueAt,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        $flash = $this->kind === 'flash';

        return (new MailMessage)
            ->subject($flash
                ? __('No Audit Partner can take the Flash audit of :business', ['business' => $this->businessName])
                : __('No Audit Partner can take the audit of :business', ['business' => $this->businessName]))
            ->markdown('mail.staff.audit-needs-partner', [
                'flash' => $flash,
                'details' => array_filter([
                    __('Business') => $this->businessName,
                    __('Audit') => $flash ? __('Flash audit') : __('Monthly audit'),
                    __('Must be completed by') => $this->dueAt === null ? null : $this->moment($this->dueAt),
                ]),
                'url' => $this->url,
            ]);
    }
}
