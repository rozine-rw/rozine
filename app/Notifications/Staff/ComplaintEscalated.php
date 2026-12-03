<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use Illuminate\Notifications\Messages\MailMessage;

/** Someone escalated a complaint to the Compliance Officer or the board (BRS v4.1 CMP-R03, #819). */
class ComplaintEscalated extends RozineMail
{
    /** @param  'compliance_officer'|'board'  $level */
    public function __construct(
        public readonly string $reference,
        public readonly string $level,
        public readonly string $actor,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        $to = $this->level === 'board' ? __('the board') : __('the Compliance Officer');

        return (new MailMessage)
            ->subject(__('Complaint :reference escalated to :to', ['reference' => $this->reference, 'to' => $to]))
            ->markdown('mail.staff.complaint-escalated', [
                'to' => $to,
                'details' => [
                    __('Complaint') => $this->reference,
                    __('Escalated to') => ucfirst($to),
                    __('By') => $this->actor,
                ],
                'url' => $this->url,
            ]);
    }
}
