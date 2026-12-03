<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\Contracts\ComplaintAlerts;
use App\Models\StaffAccount;
use App\Models\User;
use App\Notifications\Staff\ComplaintBreached;
use App\Notifications\Staff\ComplaintEscalated;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * E-mails every enabled staff member whose role grants `complaints.answer`, with a link that opens
 * the complaint on the console's Complaints page.
 */
final readonly class MailComplaintAlerts implements ComplaintAlerts
{
    public function breached(array $complaint): void
    {
        $this->send(new ComplaintBreached($complaint['reference'], $complaint['customer'], $complaint['stage'], $complaint['due_at'],
            route('staff.complaints.index', ['complaint' => $complaint['id']])));
    }

    public function escalated(string $complaintId, string $reference, string $level, int $staffId): void
    {
        $this->send(new ComplaintEscalated($reference, $level, (string) User::query()->whereKey($staffId)->value('name'),
            route('staff.complaints.index', ['complaint' => $complaintId])));
    }

    private function send(Notification $message): void
    {
        $recipients = DB::table('staff_accounts as staff')
            ->join('model_has_roles as grants', fn (JoinClause $join) => $join->on('grants.model_id', 'staff.user_id')->where('grants.model_type', StaffAccount::class))
            ->join('role_has_permissions as granted', 'granted.role_id', 'grants.role_id')
            ->join('permissions as permission', 'permission.id', 'granted.permission_id')
            ->where('permission.name', 'complaints.answer')->where('permission.guard_name', 'staff')->where('staff.enabled', true)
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
