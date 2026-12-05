<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Illuminate\Notifications\Messages\MailMessage;

/** PAR30 reached the 3% internal alert (BRS v4.1 ADM-R08); sent to every console user once a day. */
class Par30AlertRaised extends RozineMail
{
    public function __construct(
        public readonly string $percent,
        public readonly string $thresholdPercent,
        public readonly string $sandboxTargetPercent,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        $shown = (string) BigDecimal::of($this->percent)->toScale(2, RoundingMode::HalfUp).'%';

        return (new MailMessage)
            ->subject(__('Arrears alert: PAR30 is :percent', ['percent' => $shown]))
            ->markdown('mail.staff.par30-alert', [
                'details' => [
                    __('PAR30 now') => $shown,
                    __('Internal alert at') => $this->thresholdPercent.'%',
                    __('Sandbox target') => __('Below :percent', ['percent' => $this->sandboxTargetPercent.'%']),
                ],
                'url' => $this->url,
            ]);
    }
}
