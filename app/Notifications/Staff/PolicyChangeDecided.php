<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * A founder approved or refused a policy change (Erastus, 23 Dec 2026: "The email should also go out
 * when an approval had been given"). The proposer and every other founder hear whether it is now in
 * force, still waiting, or refused.
 */
class PolicyChangeDecided extends RozineMail
{
    /** @param  'approve'|'reject'  $decision */
    public function __construct(
        public readonly string $policy,
        public readonly string $from,
        public readonly string $to,
        public readonly string $decidedBy,
        public readonly string $decision,
        public readonly string $outcome,
        public readonly string $reason,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        $change = ['policy' => $this->policy, 'from' => $this->from, 'to' => $this->to, 'name' => $this->decidedBy];
        [$subject, $headline, $next] = match (true) {
            $this->decision === 'reject' => [__(':policy :from → :to: refused by :name', $change), __(':name refused a policy change', $change),
                __('The change is closed and :from stays in force. Anyone may propose it again.', $change)],
            $this->outcome === 'applied' => [__(':policy :from → :to: approved by :name, now in force', $change), __(':name approved a policy change', $change),
                __('Both founders have approved it, so :to is in force from now on. Records already made keep the value they were made under.', $change)],
            default => [__(':policy :from → :to: approved by :name', $change), __(':name approved a policy change', $change),
                __('It takes effect once the other founder approves it too.')],
        };

        return (new MailMessage)
            ->subject($subject)
            ->markdown('mail.staff.policy-change-decided', [
                'headline' => $headline,
                'details' => [
                    __('Policy') => $this->policy,
                    __('Change') => $this->from.' → '.$this->to,
                    __('Decided by') => $this->decidedBy,
                    __('Reason') => $this->reason,
                ],
                'next' => $next,
                'url' => $this->url,
            ]);
    }
}
