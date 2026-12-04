<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Business\Contracts\AcceptedApplicationStore;
use App\Application\Business\Contracts\ApplicationClosures;
use App\Application\Business\Contracts\BusinessNoticeAudience;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\ChangeFeed;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\ChangeScope;
use App\Domain\Operations\CommandRejection;
use App\Models\BusinessApplication;
use App\Models\BusinessApplicationClosure;
use App\Models\BusinessApplicationRelease;
use App\Models\BusinessProfile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Runs each waiting submission through the same release gates staff release uses (#820; BRS GEN-R04).
 * A submission is immutable, so a stale quote, a changed mandate or consent release, an engine result
 * the stored inputs no longer reproduce, or signatures that no longer bind it can never pass again:
 * the application closes with that reason. Anything else (a report still awaited, a freeze, or every
 * gate passing) leaves it waiting, as does a record the gates cannot read, which is logged. The gates hold the Business's locks until the closure commits.
 */
final class EloquentApplicationClosures implements ApplicationClosures
{
    /** The release refusals no immutable submission can recover from. */
    public const UNRELEASABLE = ['QUOTE_STALE', 'AUTHORITY_CHANGED', 'TERMS_CHANGED', 'ENGINE_GATE_FAILED', 'SIGNATURES_REQUIRED'];

    public function __construct(private AcceptedApplicationStore $accepted, private PartyNotices $notices,
        private BusinessNoticeAudience $audience, private ChangeFeed $changes) {}

    public function closeUnreleasable(int $limit): int
    {
        $waiting = BusinessApplication::query()->where('status', 'submitted')
            ->whereNotIn('id', BusinessApplicationRelease::query()->select('business_application_id'))
            ->whereNotIn('id', BusinessApplicationClosure::query()->select('business_application_id'))
            ->orderBy('id')->limit($limit)->get();
        $closed = 0;
        foreach ($waiting as $application) {
            try {
                $closed += DB::transaction(function () use ($application): int {
                    try {
                        $this->accepted->withReleaseInput($application->business_id, $application->id, fn (): bool => true);

                        return 0;
                    } catch (CommandRejection $refusal) {
                        if (! in_array($refusal->reason, self::UNRELEASABLE, true)) {
                            return 0;
                        }
                        $this->close($application, $refusal->reason);

                        return 1;
                    }
                });
            } catch (Throwable $failure) {
                // One unreadable record must not stop the sweep for every other Business; it stays waiting and is logged.
                Log::warning('Application closure check failed.', ['application_id' => $application->id,
                    'business_id' => $application->business_id, 'exception' => $failure::class, 'message' => $failure->getMessage()]);
            }
        }

        return $closed;
    }

    private function close(BusinessApplication $application, string $reason): void
    {
        $closure = new BusinessApplicationClosure;
        $closure->forceFill(['business_application_id' => $application->id, 'business_id' => $application->business_id,
            'reason_code' => $reason, 'closed_at' => now('UTC')])->save();
        $this->changes->record(ChangeScope::staffQueue('applications'), 'staff_queue', 'applications');
        $this->notices->record($this->audience->entityParty($application->business_id), PartyNoticeKind::BusinessApplicationClosed, [
            'business' => (string) BusinessProfile::query()->whereKey($application->business_id)->value('profile->name'),
            'title' => (string) $application->draft['title'], 'amount' => (string) $application->draft['target'], 'currency' => 'RWF',
            'term_months' => (string) $application->draft['term_months'], 'reason' => $reason,
            'business_id' => $application->business_id, 'application_id' => $application->id,
        ], 'business-application-closed:'.$application->id, $this->audience->recipients($application->business_id));
    }
}
