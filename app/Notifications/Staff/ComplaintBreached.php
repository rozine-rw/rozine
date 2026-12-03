<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use Carbon\CarbonImmutable;
use Illuminate\Notifications\Messages\MailMessage;

/** A complaint passed its 4-hour acknowledgement or 48-hour resolution clock (BRS v4.1 CMP-R03, #819). */
class ComplaintBreached extends RozineMail
{
    /** @param  'acknowledge'|'resolve'  $stage */
    public function __construct(
        public readonly string $reference,
        public readonly string $customer,
        public readonly string $stage,
        public readonly string $dueAt,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        $acknowledge = $this->stage === 'acknowledge';

        return (new MailMessage)
            ->subject($acknowledge ? __('Complaint :reference is not acknowledged after 4 hours', ['reference' => $this->reference])
                : __('Complaint :reference is not resolved after 48 hours', ['reference' => $this->reference]))
            ->markdown('mail.staff.complaint-breached', [
                'acknowledge' => $acknowledge,
                'details' => [
                    __('Complaint') => $this->reference,
                    __('From') => $this->customer,
                    __('Was due') => CarbonImmutable::parse($this->dueAt)->setTimezone('Africa/Kigali')->format('j M Y, H:i').' (Kigali)',
                ],
                'url' => $this->url,
            ]);
    }
}
