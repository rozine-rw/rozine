<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Auditor\Contracts\AuditDispatchAlerts;
use App\Models\StaffAccount;
use App\Models\User;
use App\Notifications\RozineMail;
use App\Notifications\Staff\AuditNeedsPartner;
use App\Notifications\Staff\FlashAuditOverdue;
use App\Notifications\Staff\FlashAuditVisitUpdate;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Facades\DB;
use Throwable;

/** E-mails every enabled staff member whose role grants `audit.assignments.manage`. */
final readonly class MailAuditDispatchAlerts implements AuditDispatchAlerts
{
    public function needsPartner(string $assignmentId, string $businessId, string $business, string $kind, ?string $dueAt): void
    {
        $this->send(new AuditNeedsPartner($business, $kind, $dueAt === null ? null : CarbonImmutable::parse($dueAt),
            route('staff.businesses.index', ['business' => $businessId])));
    }

    public function flashOverdue(string $assignmentId, string $businessId, string $business, ?string $partner, string $dueAt): void
    {
        $this->send(new FlashAuditOverdue($business, $partner, CarbonImmutable::parse($dueAt),
            route('staff.businesses.index', ['business' => $businessId])));
    }

    public function flashVisit(string $assignmentId, string $businessId, string $business, string $partner, string $event, ?string $outcome, string $detail): void
    {
        $this->send(new FlashAuditVisitUpdate($business, $partner, $event, $outcome, $detail,
            route('staff.audits.index', in_array($outcome, ['fail', 'no_access'], true) ? [] : ['tab' => 'flash'])));
    }

    private function send(RozineMail $message): void
    {
        $recipients = DB::table('staff_accounts as staff')
            ->join('model_has_roles as grants', fn (JoinClause $join) => $join->on('grants.model_id', 'staff.user_id')->where('grants.model_type', StaffAccount::class))
            ->join('role_has_permissions as granted', 'granted.role_id', 'grants.role_id')
            ->join('permissions as permission', 'permission.id', 'granted.permission_id')
            ->where('permission.name', 'audit.assignments.manage')->where('permission.guard_name', 'staff')->where('staff.enabled', true)
            ->distinct()->orderBy('staff.user_id')->pluck('staff.user_id');
        foreach (User::query()->whereKey($recipients)->orderBy('id')->get() as $user) {
            try {
                $user->notifyNow($message);
            } catch (Throwable $failure) {
                report($failure);
            }
        }
    }
}
