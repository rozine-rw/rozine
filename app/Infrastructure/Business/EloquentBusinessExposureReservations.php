<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Business\Contracts\BusinessExposureStore;
use App\Application\Business\Contracts\CampaignClosureEvidence;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Domain\Operations\CommandRejection;
use App\Domain\Underwriting\ExactFinancialValue;
use App\Domain\Underwriting\LoanCapacity;
use App\Models\BusinessApplication;
use App\Models\BusinessApplicationClosure;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessApplicationSubmission;
use App\Models\BusinessExposureReservation;
use App\Models\BusinessProfile;
use Brick\Math\BigRational;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/** @phpstan-import-type Commitment from \App\Domain\Underwriting\AcceptedExposure */
final class EloquentBusinessExposureReservations implements BusinessExposureStore
{
    public function __construct(private CanonicalJson $json, private CampaignClosureEvidence $closures, private ServicingRecord $servicing) {}

    /**
     * Internal source read; the enclosing application command retains the Business lock
     * through quote calculation or the final signature. Never use a client total. A note repaid in
     * full no longer holds its exposure: its principal is no longer owed (BRS v3 REP-R05).
     *
     * @return list<Commitment>
     */
    public function current(string $businessId): array
    {
        return DB::transaction(function () use ($businessId): array {
            BusinessProfile::query()->lockForUpdate()->findOrFail($businessId);

            $released = $this->closures->released($businessId);
            $repaid = array_column($this->servicing->forBusiness($businessId)['repaid'], 'exposure_reservation_id');
            // A submission closed because it can never be released (#820) frees the exposure it reserved.
            $closed = BusinessApplicationClosure::query()->where('business_id', $businessId)->pluck('business_application_id')->all();

            return array_values(BusinessExposureReservation::query()->where('business_id', $businessId)
                ->whereNotIn('business_application_id', $closed)->orderBy('id')->get()
                ->map(function (BusinessExposureReservation $record) use ($released, $repaid): ?array {
                    $payload = $record->payload;
                    if (! hash_equals($record->sha256, hash('sha256', $this->json->encode($payload)))
                        || $payload['reservation_id'] !== $record->id || $payload['business_id'] !== $record->business_id
                        || $payload['application_id'] !== $record->business_application_id
                        || $payload['submission_id'] !== $record->business_application_submission_id
                        || $payload['principal'] !== $record->principal) {
                        throw new RuntimeException('BUSINESS_EXPOSURE_INTEGRITY_FAILED');
                    }

                    $principalReleased = $released[$record->id] ?? null;
                    if ($principalReleased !== null) {
                        if ($principalReleased !== $record->principal) {
                            throw new RuntimeException('CAMPAIGN_CLOSURE_INTEGRITY_FAILED');
                        }

                        return null;
                    }

                    return in_array($record->id, $repaid, true) ? null : ['id' => $record->id, 'principal' => $record->principal];
                })->filter()->all());
        });
    }

    /** The caller has verified every required signature and holds current source/authority locks. */
    public function reserve(string $businessId, string $submissionId): void
    {
        DB::transaction(function () use ($businessId, $submissionId): void {
            $current = $this->current($businessId);
            $submission = BusinessApplicationSubmission::query()->whereKey($submissionId)->firstOrFail();
            $application = BusinessApplication::query()->where('business_id', $businessId)->whereKey($submission->business_application_id)->firstOrFail();
            $quote = BusinessApplicationQuote::query()->where('business_application_id', $application->id)->whereKey($submission->business_application_quote_id)->firstOrFail();
            if (($quote->payload['accepted_commitments'] ?? []) !== $current) {
                throw new CommandRejection('QUOTE_STALE', 409, $application->revision);
            }
            $principal = $quote->payload['result']['capacity']['offer']['principal']['amount'];
            $room = $quote->payload['result']['cash_flow']['remaining_room'];
            if (ExactFinancialValue::amount($principal)->toBigRational()->isGreaterThan(BigRational::ofFraction($room['numerator'], $room['denominator']))) {
                throw new CommandRejection('EXPOSURE_LIMIT', 422, $application->revision);
            }
            // The raise keeps the unit price its quote was sized under (Erastus, 24 Dec 2026); RWF 5,000 for a quote made before it was kept.
            $unitPrice = $quote->payload['result']['policy']['unit_price'] ?? LoanCapacity::ISSUANCE_UNIT;
            $record = new BusinessExposureReservation;
            $record->id = $submission->id;
            $payload = ['reservation_id' => $record->id, 'business_id' => $application->business_id,
                'application_id' => $application->id, 'submission_id' => $submission->id, 'submission_sha256' => $submission->sha256,
                'quote_id' => $quote->id, 'quote_sha256' => $quote->sha256, 'principal' => $principal,
                'accepted_at' => $submission->payload['submitted_at'], 'policy_version' => $quote->payload['policy_version']];
            $record->forceFill(['business_id' => $application->business_id, 'business_application_id' => $application->id,
                'business_application_submission_id' => $submission->id, 'principal' => $principal, 'unit_price' => (string) $unitPrice, 'payload' => $payload,
                'sha256' => hash('sha256', $this->json->encode($payload))])->save();
        });
    }
}
