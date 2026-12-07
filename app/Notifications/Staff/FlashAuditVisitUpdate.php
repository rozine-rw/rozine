<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * A step of a Flash audit's on-site visit, for the staff who manage audits (Erastus, 4 Dec 2026):
 * the partner accepted the job, checked in, finished fieldwork, recorded findings or sealed, or could not get into
 * the business. A fail or no access reads as a red flag.
 */
class FlashAuditVisitUpdate extends RozineMail
{
    public function __construct(
        public readonly string $businessName,
        public readonly string $partner,
        public readonly string $event,
        public readonly ?string $outcome,
        public readonly string $detail,
        public readonly string $url,
    ) {}

    public function redFlag(): bool
    {
        return $this->event === 'no_access' || $this->outcome === 'fail';
    }

    public function toMail(object $notifiable): MailMessage
    {
        $headline = match ($this->event) {
            'accepted' => __(':partner accepted the Flash audit of :business', ['partner' => $this->partner, 'business' => $this->businessName]),
            'checked_in' => __(':partner checked in at :business', ['partner' => $this->partner, 'business' => $this->businessName]),
            'fieldwork' => __(':partner finished fieldwork at :business', ['partner' => $this->partner, 'business' => $this->businessName]),
            'findings' => __(':partner recorded findings for :business', ['partner' => $this->partner, 'business' => $this->businessName]),
            'sealed' => __(':partner sealed the Flash audit of :business', ['partner' => $this->partner, 'business' => $this->businessName]),
            default => __(':partner could not get into :business', ['partner' => $this->partner, 'business' => $this->businessName]),
        };
        $outcome = match ($this->outcome) {
            'pass' => __('Pass'),
            'concern' => __('Concern'),
            'fail' => __('Fail'),
            'no_access' => __('Could not access the business'),
            default => null,
        };

        return (new MailMessage)
            ->subject(($this->redFlag() ? __('Red flag: ') : '').__('Flash audit: :headline', ['headline' => $headline]))
            ->markdown('mail.staff.flash-audit-visit', [
                'headline' => $headline,
                'redFlag' => $this->redFlag(),
                'details' => array_filter([
                    __('Business') => $this->businessName,
                    __('Audit Partner') => $this->partner,
                    __('Outcome') => $outcome,
                    __('Detail') => $this->detail === '' ? null : $this->detail,
                ], fn (mixed $value): bool => $value !== null),
                'url' => $this->url,
            ]);
    }
}
