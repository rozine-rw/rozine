<?php

declare(strict_types=1);

namespace App\Notifications\Staff;

use App\Notifications\RozineMail;
use Illuminate\Notifications\Messages\MailMessage;

/** A market balance figure turned red (BRS v4.1 ADM-R10); sent to every console user on the day it turns. */
class MarketBalanceTurnedRed extends RozineMail
{
    /**
     * @param  list<string>  $turnedRed
     * @param  array<string, mixed>  $figures
     */
    public function __construct(
        public readonly array $turnedRed,
        public readonly array $figures,
        public readonly string $url,
    ) {}

    public function toMail(object $notifiable): MailMessage
    {
        $names = ['balance' => __('Market balance'), 'queue_wait' => __('Queue wait'), 'idle' => __('Idle money'), 'distressed' => __('Distressed room')];
        $balance = data_get($this->figures, 'balance.balance');
        $queue = data_get($this->figures, 'queue_wait.days');
        $idle = data_get($this->figures, 'idle.average');
        $rows = [
            __('Turned red') => implode(', ', array_map(fn (string $figure): string => (string) ($names[$figure] ?? $figure), $this->turnedRed)),
            __('Market balance') => $balance === null ? __('No approved raises due') : (string) $balance,
            __('Usable investor money') => 'RWF '.number_format((int) data_get($this->figures, 'balance.usable', 0)),
            __('Approved raises due') => 'RWF '.number_format((int) data_get($this->figures, 'balance.approved', 0)),
            __('Queue wait') => $queue === null ? __('Not known yet') : __(':days days', ['days' => $queue]),
            __('Idle money, average') => $idle === null ? __('No money waiting') : __(':days days', ['days' => $idle]),
        ];

        return (new MailMessage)
            ->subject(__('Market balance alert: :figures turned red', ['figures' => $rows[__('Turned red')]]))
            ->markdown('mail.staff.market-balance-alert', ['details' => $rows, 'url' => $this->url]);
    }
}
