<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use Illuminate\Notifications\Messages\MailMessage;

/** A policy change waits for this founder's approval or refusal (Erastus, 23 Dec 2026). */
class PolicyChangeWaiting extends RozineMail
{
    public function __construct(
        public readonly string $policy,
        public readonly string $from,
        public readonly string $to,
        public readonly string $proposer,
        public readonly string $reason,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Your decision: :policy from :from to :to', ['policy' => $this->policy, 'from' => $this->from, 'to' => $this->to]))
            ->markdown('mail.staff.policy-change-waiting', [
                'details' => [
                    __('Policy') => $this->policy,
                    __('Change') => $this->from.' → '.$this->to,
                    __('Proposed by') => $this->proposer,
                    __('Reason') => $this->reason,
                ],
                'url' => $this->url,
            ]);
    }
}
