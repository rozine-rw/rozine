<?php

declare(strict_types=1);

use App\Application\Auditor\AdvanceAuditAssignment;
use App\Application\Auditor\AdvanceExpiredAuditOffers;
use App\Application\Auditor\FindAuditAssignmentOperation;
use App\Application\Auditor\GetAuditAssignment;
use App\Application\Auditor\RequestAuditAssignment;
use App\Application\Auditor\RespondToAuditAssignment;
use App\Application\Auditor\SetAuditorAvailability;
use App\Application\Identity\Contracts\IdentityAccessStore;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Auditor\AuditEngagementState;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\AuditAssignment;
use App\Models\AuditAssignmentVersion;
use App\Models\AuditConflictDeclaration;
use App\Models\AuditorIndependenceRuling;
use App\Models\AuditorProfile;
use App\Models\CommandOperation;
use App\Models\RoleMembership;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Database\Eloquent\MassAssignmentException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Tests\Support\AuditAssignmentFixture as Fixture;
use Tests\Support\AuditorFixture;
use Tests\Support\AuditorIndependenceFixture;
use Tests\Support\BusinessAuthorityFixture;

beforeEach(function (): void {
    $this->freezeTime();
});

it('persists a deterministic offer and its original clock once and resumes an open engagement', function (): void {
    $fixture = Fixture::make();
    $request = (string) Str::uuid();
    $record = Fixture::request($fixture, requestId: $request);
    $ids = array_column(array_map(fn (array $partner): array => ['id' => $partner['party']->id], $fixture['partners']), 'id');
    sort($ids);
    expect($record->party_id)->toBe($ids[0])->and($record->state['attempt'])->toBe(1)
        ->and($record->state['accept_by'])->toBe(now('UTC')->addHour()->format('Y-m-d\TH:i:s\Z'))
        ->and($record->state['complete_by'])->toBe(now('UTC')->addDay()->format('Y-m-d\TH:i:s\Z'))
        ->and(Fixture::request($fixture, requestId: $request)->id)->toBe($record->id)
        ->and(Fixture::request($fixture)->id)->toBe($record->id);
    $this->assertDatabaseCount('audit_assignments', 1);
    $this->assertDatabaseCount('audit_assignment_versions', 1);
    $version = AuditAssignmentVersion::query()->firstOrFail();
    expect($version->getRawOriginal('snapshot'))->not->toContain('original_dispatch_at')
        ->and($version->getRawOriginal('selection_basis'))->not->toContain('SYNTHETIC-CPA')
        ->and($version->toArray())->not->toHaveKeys(['snapshot', 'selection_basis', 'reason'])
        ->and($record->toArray())->not->toHaveKey('state');
});

it('accepts a current routine offer with a persisted 48 hour visit clock', function (): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture, 'routine');
    $partner = Fixture::recipient($fixture, $record);
    $request = (string) Str::uuid();
    $receipt = Fixture::respond($partner['user'], $record, requestId: $request);
    expect($receipt['code'])->toBe('ASSIGNMENT_ACCEPTED')
        ->and(Fixture::respond($partner['user'], $record, requestId: $request))->toBe($receipt)
        ->and(app(FindAuditAssignmentOperation::class)->handle($partner['user']->id, 1, 'assignment.accept', $request))->toBe($receipt)
        ->and(app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $record->id)['visit_by'])->toBe(now('UTC')->addHours(48)->format('Y-m-d\TH:i:s\Z'));
    expect($record->refresh()->state['complete_by'])->toBeNull()->and($record->status)->toBe('accepted');
});

it('uses the explicit offer instant even when the PostgreSQL session is outside UTC', function (string $zone): void {
    DB::statement("SET LOCAL TIME ZONE '{$zone}'");
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $offeredAt = $record->state['offered_at'];
    expect(Fixture::respond($fixture['partners'][0]['user'], $record)['code'])->toBe('ASSIGNMENT_ACCEPTED');
    $version = AuditAssignmentVersion::query()->where('assignment_id', $record->id)->where('revision', 2)->firstOrFail();
    expect($version->selection_basis['candidates'][0]['last_assigned_at'])->toBe($offeredAt)
        ->and(app(GetAuditAssignment::class)->handle($fixture['partners'][0]['user']->id, 1, $record->id)['status'])->toBe('accepted');
})->with(['America/New_York', 'Asia/Qatar']);

it('returns an expired receipt after a worker or staff member reoffers the former recipient job', function (bool $worker): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    $this->travel(1)->hours();
    if ($worker) {
        expect(app(AdvanceExpiredAuditOffers::class)->handle(100))->toBe(1);
    } else {
        expect(app(AdvanceAuditAssignment::class)->handle($fixture['staff']->id, $record->id, 1, (string) Str::uuid())['code'])->toBe('ASSIGNMENT_ADVANCED');
    }
    foreach (['accept', 'decline'] as $decision) {
        $receipt = Fixture::respond($partner['user'], $record, $decision, 'Cannot attend.');
        expect($receipt['code'])->toBe('ASSIGNMENT_ACCEPTANCE_EXPIRED')->and($receipt['http_status'])->toBe(409)
            ->and(json_encode($receipt, JSON_THROW_ON_ERROR))->not->toContain($record->fresh()->party_id);
    }
    expect(fn () => app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $record->id))
        ->toThrow(CommandRejection::class, 'ASSIGNMENT_ACCEPTANCE_EXPIRED');
    expect($record->refresh()->revision)->toBe(2)->and($record->state['attempt'])->toBe(2);
})->with([true, false]);

it('rejects a late decline before worker pickup but still records a safety conflict', function (): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    $this->travel(1)->hours();
    expect(Fixture::respond($partner['user'], $record, 'decline', 'Cannot attend.')['code'])->toBe('ASSIGNMENT_ACCEPTANCE_EXPIRED')
        ->and($record->refresh()->revision)->toBe(1)
        ->and(AuditAssignmentVersion::query()->count())->toBe(1);
    expect(Fixture::respond($partner['user'], $record, 'conflict', 'New financial interest.', 'financial_interest')['code'])->toBe('CONFLICT_RECORDED')
        ->and($record->refresh()->revision)->toBe(2);
});

it('keeps former declines and conflicts private when a later recipients offer expires', function (string $decision): void {
    $fixture = Fixture::make(3);
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    Fixture::respond($partner['user'], $record, $decision, 'Cannot proceed.', $decision === 'conflict' ? 'other' : null);
    $this->travel(1)->hours();
    expect(app(AdvanceExpiredAuditOffers::class)->handle(100))->toBe(1);
    expect(fn () => app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $record->id))->toThrow(CommandRejection::class, 'ASSIGNMENT_NOT_FOUND');
    expect(Fixture::respond($partner['user'], $record)['code'])->toBe('ASSIGNMENT_NOT_FOUND');
})->with(['decline', 'conflict']);

it('isolates a corrupt expired assignment and continues the remaining batch without logging private payloads', function (): void {
    $first = Fixture::make(1);
    $poisoned = Fixture::request($first);
    $this->travel(1)->seconds();
    $second = Fixture::make(2);
    $healthy = Fixture::request($second);
    DB::table('audit_assignments')->where('id', $poisoned->id)->update(['state' => 'private-corrupt-payload']);
    $this->travel(2)->hours();
    Log::shouldReceive('error')->once()->with('AUDIT_OFFER_ADVANCE_FAILED', [
        'assignment_id' => $poisoned->id, 'exception_type' => DecryptException::class,
    ]);
    expect(app(AdvanceExpiredAuditOffers::class)->handle(100))->toBe(1)
        ->and($healthy->refresh()->revision)->toBe(2)
        ->and($poisoned->refresh()->revision)->toBe(1)
        ->and(AuditAssignmentVersion::query()->where('assignment_id', $poisoned->id)->count())->toBe(1);
});

it('does not disclose Business authority failures to an unrelated Auditor', function (): void {
    $fixture = Fixture::make(2);
    $record = Fixture::request($fixture);
    $other = array_values(array_filter($fixture['partners'], fn (array $partner): bool => $partner['party']->id !== $record->party_id))[0];
    $fixture['authority']['people'][0]->forceFill(['verified_at' => null])->save();
    expect(fn () => app(GetAuditAssignment::class)->handle($other['user']->id, 1, $record->id))->toThrow(CommandRejection::class, 'ASSIGNMENT_NOT_FOUND')
        ->and(fn () => Fixture::respond($other['user'], $record))->toThrow(CommandRejection::class, 'ASSIGNMENT_NOT_FOUND');
});

it('atomically records a private conflict withdraws access and reoffers without resetting the deadline', function (): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    $deadline = $record->state['complete_by'];
    $request = (string) Str::uuid();
    $receipt = Fixture::respond($partner['user'], $record, 'conflict', 'Private family relationship.', 'family_or_business', $request);
    expect($receipt['code'])->toBe('CONFLICT_RECORDED')
        ->and(Fixture::respond($partner['user'], $record, 'conflict', 'Private family relationship.', 'family_or_business', $request))->toBe($receipt)
        ->and(app(FindAuditAssignmentOperation::class)->handle($partner['user']->id, 1, 'conflict.declare', $request))->toBe($receipt)
        ->and($record->refresh()->party_id)->not->toBe($partner['party']->id)
        ->and($record->state['complete_by'])->toBe($deadline)->and($record->state['attempt'])->toBe(2)
        ->and(json_encode($receipt, JSON_THROW_ON_ERROR))->not->toContain($record->party_id, 'Private family');
    expect(fn () => app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $record->id))->toThrow(CommandRejection::class, 'ASSIGNMENT_NOT_FOUND');
    $conflict = AuditConflictDeclaration::query()->firstOrFail();
    expect($conflict->getRawOriginal('reason'))->not->toContain('Private family')->and($conflict->toArray())->not->toHaveKeys(['kind', 'reason']);
});

it('routes exhausted offers to Operations with the original Flash deadline', function (): void {
    $fixture = Fixture::make(4);
    $record = Fixture::request($fixture);
    $deadline = $record->state['complete_by'];
    for ($attempt = 1; $attempt <= 3; $attempt++) {
        $partner = Fixture::recipient($fixture, $record);
        expect(Fixture::respond($partner['user'], $record, 'decline', 'Cannot attend.')['code'])->toBe('ASSIGNMENT_DECLINED');
        $record->refresh();
    }
    expect($record->status)->toBe('operations')->and($record->party_id)->toBeNull()
        ->and($record->state['operations_reason'])->toBe('AUDIT_DISPATCH_EXHAUSTED')->and($record->state['complete_by'])->toBe($deadline);
});

it('records a coded decline and replays its immutable reason without requiring optional explanation', function (string $code, string $reason): void {
    $fixture = Fixture::make(2);
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    $request = (string) Str::uuid();
    $action = app(RespondToAuditAssignment::class);
    $receipt = $action->handle($partner['user']->id, 1, $record->id, 1, 'decline', null, $reason, $request, $code);
    expect($receipt['code'])->toBe('ASSIGNMENT_DECLINED')->and($receipt['data']['reason_code'])->toBe($code)
        ->and($action->handle($partner['user']->id, 1, $record->id, 1, 'decline', null, $reason, $request, $code))->toBe($receipt)
        ->and(app(FindAuditAssignmentOperation::class)->handle($partner['user']->id, 1, 'assignment.decline', $request))->toBe($receipt)
        ->and($record->refresh()->revision)->toBe(2)->and($record->party_id)->not->toBe($partner['party']->id);
    $journal = CommandOperation::query()->where('request_id', $request)->firstOrFail();
    expect($journal->result['data']['reason_code'])->toBe($code);
    expect(fn () => $action->handle($partner['user']->id, 1, $record->id, 1, 'decline', null, $reason, $request, 'changed'))
        ->toThrow(CommandRejection::class, 'IDEMPOTENCY_CONFLICT');
})->with([['unavailable', ''], ['capacity', ''], ['location', ''], ['other', 'A factual explanation.']]);

it('records invalid decline reasons as stable field errors without reoffering the assignment', function (?string $code, string $reason, string $error, string $field): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    $request = (string) Str::uuid();
    $action = app(RespondToAuditAssignment::class);
    $receipt = $action->handle($partner['user']->id, 1, $record->id, 1, 'decline', null, $reason, $request, $code);
    expect($receipt['code'])->toBe($error)->and($receipt['http_status'])->toBe(422)->and($receipt['field_errors'])->toHaveKey($field)
        ->and($action->handle($partner['user']->id, 1, $record->id, 1, 'decline', null, $reason, $request, $code))->toBe($receipt)
        ->and($record->refresh()->revision)->toBe(1);
})->with([
    [null, 'Missing selection.', 'ASSIGNMENT_DECLINE_REASON_INVALID', 'reason_code'],
    ['unknown', 'Unknown selection.', 'ASSIGNMENT_DECLINE_REASON_INVALID', 'reason_code'],
    ['other', '', 'ASSIGNMENT_REASON_REQUIRED', 'reason'],
    ['capacity', "Invalid\nexplanation.", 'ASSIGNMENT_REASON_REQUIRED', 'reason'],
]);

it('advances an expired offer and cannot accept at the acceptance boundary', function (): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    $action = app(AdvanceAuditAssignment::class);
    expect($action->handle($fixture['staff']->id, $record->id, 1, (string) Str::uuid())['code'])->toBe('ASSIGNMENT_NOT_EXPIRED');
    $this->travel(1)->hours();
    expect(Fixture::respond($partner['user'], $record)['code'])->toBe('ASSIGNMENT_ACCEPTANCE_EXPIRED');
    expect($action->handle($fixture['staff']->id, $record->id, 1, (string) Str::uuid())['code'])->toBe('ASSIGNMENT_ADVANCED');
    expect($record->refresh()->state['attempt'])->toBe(2);
});

it('persists an Operations case when no candidate is eligible', function (): void {
    $fixture = Fixture::make(0);
    $record = Fixture::request($fixture);
    expect($record->status)->toBe('operations')->and($record->state['operations_reason'])->toBe('AUDIT_NO_ELIGIBLE_PARTNER');
    expect(app(RequestAuditAssignment::class)->handle($fixture['staff']->id, $fixture['business'], 'other', 'Request.', (string) Str::uuid())['code'])->toBe('AUDIT_CLOCK_INVALID');
});

it('rejects unauthorised staff and current identity changes before replay or lookup', function (): void {
    $fixture = Fixture::make(1);
    $partner = $fixture['partners'][0];
    expect(fn () => app(RequestAuditAssignment::class)->handle($partner['staff']->id, $fixture['business'], 'flash', 'Request.', (string) Str::uuid()))
        ->toThrow(IdentityViolation::class, 'STAFF_PERMISSION_REQUIRED');
    $record = Fixture::request($fixture);
    $request = (string) Str::uuid();
    Fixture::respond($partner['user'], $record, requestId: $request);
    RoleMembership::query()->where('party_id', $partner['party']->id)->update(['status' => 'suspended']);
    expect(fn () => Fixture::respond($partner['user'], $record, requestId: $request))->toThrow(IdentityViolation::class)
        ->and(fn () => app(FindAuditAssignmentOperation::class)->handle($partner['user']->id, 1, 'assignment.accept', $request))->toThrow(IdentityViolation::class);
});

it('does not expose previous recipients or permit another auditor to read or respond', function (): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    $other = array_values(array_filter($fixture['partners'], fn (array $entry): bool => $entry['party']->id !== $partner['party']->id))[0];
    expect(fn () => app(GetAuditAssignment::class)->handle($other['user']->id, 1, $record->id))->toThrow(CommandRejection::class, 'ASSIGNMENT_NOT_FOUND')
        ->and(fn () => Fixture::respond($other['user'], $record))->toThrow(CommandRejection::class, 'ASSIGNMENT_NOT_FOUND');
    $view = app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $record->id);
    expect($view['allowed_actions'])->toContain('assignment.accept', 'assignment.decline', 'conflict.declare')
        ->and($view)->not->toHaveKeys(['state', 'tried', 'selection_basis', 'party_id']);
});

it('keeps expired offers private until the persisted redispatch takes place', function (): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $this->travel(1)->hours();
    expect(fn () => app(GetAuditAssignment::class)->handle($fixture['partners'][0]['user']->id, 1, $record->id))->toThrow(CommandRejection::class, 'ASSIGNMENT_ACCEPTANCE_EXPIRED');
});

it('rechecks standing availability district coverage and a compliance block on acceptance', function (string $change, string $code): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    if ($change === 'block') {
        AuditorIndependenceRuling::factory()->create(['business_id' => $fixture['business'], 'party_id' => $partner['party']->id]);
    } elseif ($change === 'coverage') {
        app(SetAuditorAvailability::class)->handle($partner['user']->id, 1, 3, true, (string) Str::uuid(), ['Rubavu'], 4);
    } else {
        $profile = AuditorProfile::query()->firstOrFail();
        $state = $profile->state;
        if ($change === 'pause') {
            $state['accepting'] = false;
        } else {
            $state['standing']['status'] = 'suspended';
        }
        $profile->forceFill(['state' => $state])->save();
    }
    expect(Fixture::respond($partner['user'], $record)['code'])->toBe($code)->and($record->refresh()->status)->toBe('offered');
    if (! in_array($change, ['standing', 'block'], true)) {
        expect(app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $record->id)['allowed_actions'])->not->toContain('assignment.accept');
    }
})->with([['block', 'AUDITOR_BLOCKED'], ['coverage', 'AUDITOR_OUTSIDE_COVERAGE'], ['pause', 'AUDITOR_UNAVAILABLE'], ['standing', 'ACCREDITATION_SUSPENDED']]);

it('records conflicts after acceptance and when the Business identity or mandate has lapsed', function (string $change): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    Fixture::respond($partner['user'], $record);
    $record->refresh();
    if ($change === 'identity') {
        $fixture['authority']['people'][0]->forceFill(['verified_at' => null])->save();
    } else {
        $authority = $fixture['authority'];
        $authority['terms']['status'] = 'revoked';
        BusinessAuthorityFixture::configure($authority, 1);
    }
    $receipt = Fixture::respond($partner['user'], $record, 'conflict', 'New relationship found.', 'other');
    expect($receipt['code'])->toBe('CONFLICT_RECORDED')->and($record->refresh()->status)->toBe('operations')
        ->and(AuditConflictDeclaration::query()->count())->toBe(1);
})->with(['identity', 'mandate']);

it('excludes one invalid candidate without making the remaining pool unavailable', function (): void {
    $fixture = Fixture::make();
    $fixture['partners'][0]['party']->forceFill(['verified_at' => null])->save();
    $record = Fixture::request($fixture);
    expect($record->party_id)->toBe($fixture['partners'][1]['party']->id);
});

it('retains unresolved declarations even when a new staff review claims no conflict', function (): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    Fixture::respond($partner['user'], $record, 'conflict', 'Financial interest found.', 'financial_interest');
    Fixture::independence($fixture['staff'], $fixture['business'], $partner['party']->id, 1);
    $version = AuditAssignmentVersion::query()->where('assignment_id', $record->id)->latest('revision')->firstOrFail();
    expect($version->snapshot['state']['status'])->toBe('operations');
    expect(Fixture::request($fixture)->status)->toBe('operations');
});

it('records changed revisions validation failures and duplicate bodies without changing the assignment', function (): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    $request = (string) Str::uuid();
    $invalid = Fixture::respond($partner['user'], $record, 'conflict', 'Details.', 'invalid', $request);
    expect($invalid['code'])->toBe('AUDIT_CONFLICT_KIND_INVALID')
        ->and(Fixture::respond($partner['user'], $record, 'conflict', 'Details.', 'invalid', $request))->toBe($invalid)
        ->and(Fixture::respond($partner['user'], $record, 'decline')['code'])->toBe('ASSIGNMENT_REASON_REQUIRED');
    expect(fn () => Fixture::respond($partner['user'], $record, 'conflict', 'Changed.', 'invalid', $request))->toThrow(CommandRejection::class, 'IDEMPOTENCY_CONFLICT');
    $record->revision = 2;
    expect(Fixture::respond($partner['user'], $record)['code'])->toBe('VERSION_CONFLICT');
    expect(fn () => Fixture::respond($partner['user'], $record, 'invented'))->toThrow(CommandRejection::class, 'ASSIGNMENT_DECISION_INVALID');
    $this->assertDatabaseCount('audit_assignment_versions', 1);
    $this->assertDatabaseCount('audit_conflict_declarations', 0);
});

it('does not accept or decline an already accepted engagement under a new command', function (): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    Fixture::respond($partner['user'], $record);
    $record->refresh();
    expect(Fixture::respond($partner['user'], $record)['code'])->toBe('ASSIGNMENT_NOT_OFFERED')
        ->and(Fixture::respond($partner['user'], $record, 'decline', 'Changed mind.')['code'])->toBe('ASSIGNMENT_NOT_OFFERED');
});

it('rolls back conflicts and reassignment when immutable history cannot be appended', function (): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $record);
    Event::listen('eloquent.creating: '.AuditAssignmentVersion::class, function (): void {
        throw new RuntimeException('History storage unavailable.');
    });
    try {
        expect(fn () => Fixture::respond($partner['user'], $record, 'conflict', 'Private evidence.', 'other'))->toThrow(RuntimeException::class, 'History storage unavailable.');
    } finally {
        Event::forget('eloquent.creating: '.AuditAssignmentVersion::class);
    }
    expect($record->refresh()->revision)->toBe(1)->and($record->party_id)->toBe($partner['party']->id);
    $this->assertDatabaseCount('audit_conflict_declarations', 0);
    $this->assertDatabaseCount('audit_assignment_versions', 1);
});

it('refuses unsupported and unknown operation lookups and records', function (): void {
    $fixture = Fixture::make(1);
    $user = $fixture['partners'][0]['user'];
    expect(fn () => app(FindAuditAssignmentOperation::class)->handle($user->id, 1, 'accreditation.submit', (string) Str::uuid()))->toThrow(CommandRejection::class, 'OPERATION_NOT_FOUND')
        ->and(fn () => app(FindAuditAssignmentOperation::class)->handle($user->id, 1, 'assignment.accept', (string) Str::uuid()))->toThrow(CommandRejection::class, 'OPERATION_NOT_FOUND')
        ->and(fn () => app(GetAuditAssignment::class)->handle($user->id, 1, 'missing'))->toThrow(CommandRejection::class, 'ASSIGNMENT_NOT_FOUND');
});

it('makes assignment history and conflicts immutable and protects mass assignment', function (): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    Fixture::respond($fixture['partners'][0]['user'], $record, 'conflict', 'Financial conflict.', 'financial_interest');
    foreach (['audit_assignment_versions', 'audit_conflict_declarations'] as $table) {
        expect(fn () => DB::transaction(fn (): int => DB::table($table)->delete()))->toThrow(QueryException::class)
            ->and(fn () => DB::transaction(fn (): int => DB::table($table)->update(['policy_version' => 'changed'])))->toThrow(QueryException::class);
    }
    foreach ([AuditAssignment::class, AuditAssignmentVersion::class, AuditConflictDeclaration::class] as $model) {
        expect(fn () => new $model(['revision' => 999]))->toThrow(MassAssignmentException::class);
    }
});

it('reverses and reapplies only the assignment schema on the isolated test database', function (): void {
    $migration = require database_path('migrations/2026_09_24_113400_create_audit_assignments_and_conflicts.php');
    $verification = require database_path('migrations/2026_09_24_124527_create_statement_verifications_table.php');
    $reports = require database_path('migrations/2026_09_25_053838_create_audit_reports_and_versions.php');
    $sourceFacts = require database_path('migrations/2026_09_25_102249_create_audit_source_snapshots_table.php');
    $sourceFacts->down();
    $ledgerMigration = require database_path('migrations/2026_09_25_120136_create_audit_ledger_evidence_tables.php');
    $ledgerAuthority = require database_path('migrations/2026_09_25_130201_enforce_audit_ledger_report_authority.php');
    $decisions = require database_path('migrations/2026_09_25_131948_enforce_audit_report_decisions_and_fresh_amendments.php');
    $signing = require database_path('migrations/2026_09_25_134827_create_audit_report_signing_tables.php');
    $publications = require database_path('migrations/2026_09_25_140638_create_audit_report_publication_tables.php');
    $proofLineage = require database_path('migrations/2026_09_25_154051_enforce_audit_seal_proof_and_publication_lineage.php');
    $monthlyReview = require database_path('migrations/2026_09_26_103442_add_monthly_audit_review_policy.php');
    $exposure = require database_path('migrations/2026_09_26_190340_create_business_exposure_reservations_table.php');
    $campaigns = require database_path('migrations/2026_09_27_054238_create_business_application_releases_and_campaigns.php');
    $closures = require database_path('migrations/2026_09_27_230946_create_business_campaign_closures_table.php');
    $primary = require database_path('migrations/2026_09_28_143756_create_primary_reservation_records.php');
    $primaryCapacity = require database_path('migrations/2026_09_28_151253_enforce_primary_campaign_capacity_and_closure.php');
    $primaryCommands = require database_path('migrations/2026_09_28_152823_bind_primary_evidence_to_command_actors.php');
    $primaryOrdinals = require database_path('migrations/2026_09_28_154941_enforce_primary_ordinal_exclusion.php');
    $primaryWalletBindings = require database_path('migrations/2026_09_28_161335_bind_primary_reservations_to_wallet_holds.php');
    $primaryOutcomes = require database_path('migrations/2026_09_28_163057_require_completed_primary_command_outcomes.php');
    $primarySourceGuard = require database_path('migrations/2026_09_28_165949_reject_unbound_primary_commitment_sources.php');
    $primaryTerminalCash = require database_path('migrations/2026_09_28_175455_bind_primary_terminal_versions_to_cash_movements.php');
    $primaryGuardQuery = "SELECT tgname, pg_get_triggerdef(t.oid) AS definition, pg_get_functiondef(t.tgfoid) AS body FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid WHERE NOT t.tgisinternal AND c.relname IN ('primary_reservations', 'primary_reservation_versions', 'primary_commitments', 'ledger_entries') ORDER BY tgname";
    $primaryGuards = DB::select($primaryGuardQuery);
    $functionQuery = "SELECT p.proname, pg_get_function_identity_arguments(p.oid) AS arguments, pg_get_functiondef(p.oid) AS definition FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = current_schema() AND p.prokind = 'f' AND (p.proname LIKE '%primary%' OR p.proname = 'ledger_entry_balance_check') ORDER BY p.proname, arguments";
    $functions = DB::select($functionQuery);
    $constraintQuery = "SELECT conname, pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE conrelid IN ('primary_reservations'::regclass, 'primary_reservation_versions'::regclass, 'primary_commitments'::regclass, 'ledger_entries'::regclass) ORDER BY conname";
    $constraints = DB::select($constraintQuery);
    expect(array_column($primaryGuards, 'tgname'))->toContain('primary_reservation_wallet_bound', 'primary_reservation_outcome_bound',
        'primary_version_outcome_bound', 'primary_version_cash_bound', 'ledger_primary_terminal_bound', 'primary_expiry_outcome_bound');
    $confirmationReceipts = require database_path('migrations/2026_09_28_195022_bind_primary_confirmation_receipts_to_commitments.php');
    $confirmationOperations = require database_path('migrations/2026_09_28_212446_bind_primary_confirmation_operations_to_purchases.php');
    $expiryFailures = require database_path('migrations/2026_09_29_112938_create_primary_expiry_failures_table.php');
    $fundings = require database_path('migrations/2026_09_30_054318_create_primary_campaign_fundings.php');
    $holdingBinding = require database_path('migrations/2026_09_30_084737_bind_primary_holdings_to_retained_commitments.php');
    $holdingIssue = require database_path('migrations/2026_09_30_114217_require_issue_evidence_for_primary_holdings.php');
    $issuedCompleteness = require database_path('migrations/2026_09_30_234802_require_complete_primary_holdings_for_issued_closings.php');
    $heldGenerations = require database_path('migrations/2026_10_03_083345_create_primary_held_claim_generations.php');
    $successfulIssuance = require database_path('migrations/2026_10_12_113137_retain_primary_successful_issuance.php');
    $terminalFailures = require database_path('migrations/2026_10_12_054843_retain_primary_terminal_failed_closings.php');
    // The platform fee and automatic disbursement migrations reference these tables and rebind the closing authority, so they come off first and go back last.
    $platformFee = require database_path('migrations/2026_10_16_161905_add_platform_fee_to_disbursements.php');
    $automaticDisbursement = require database_path('migrations/2026_10_16_180415_disburse_funded_campaigns_automatically.php');
    // The Investor cart references campaigns, so it comes off first and goes back last.
    $cartLines = require database_path('migrations/2026_10_21_203043_create_investor_cart_lines_table.php');
    // The pending-slot key references application_business_key, which the report migration drops, so repeat applications come off first and go back last.
    $repeatApplications = require database_path('migrations/2026_10_22_130000_allow_repeat_business_applications.php');
    // The ledger-precision held release check rewrites check_primary_held_release, so it comes off first and goes back last.
    $heldReleasePrecision = require database_path('migrations/2026_10_30_190000_compare_held_release_cash_at_ledger_precision.php');
    $cartCheckouts = require database_path('migrations/2026_11_02_090000_create_investor_cart_checkouts.php');
    // The secondary market rebinds the ledger entry sources, so it comes off first and goes back last.
    // Servicing payouts reference Business repayments and rebind the ledger kinds after the secondary market, so they come off before it and go back after it.
    $servicingPayouts = require database_path('migrations/2026_11_14_120000_create_servicing_payouts.php');
    $disbursementPayouts = require database_path('migrations/2026_11_19_180000_add_disbursement_payout_entries.php');
    $concurrentReservations = require database_path('migrations/2026_11_19_200000_allow_concurrent_secondary_reservations.php');
    $secondaryMarket = require database_path('migrations/2026_11_11_060000_create_secondary_market_tables.php');
    // Ledger corrections rebind the ledger entry sources after the payouts, so they come off first and go back last.
    $ledgerCorrections = require database_path('migrations/2026_12_03_190000_add_ledger_corrections.php');
    // The BRS v4.1 money model references Business repayments and audit reports and rebinds the fee and ledger checks, so it comes off first and goes back last.
    // Each raise's own unit price binds campaigns, reservations and holdings and rewrites the ordinal guard, so it comes off
    // once the guards are recorded with it in place, before the money model, and goes back last.
    $payoutPrices = require database_path('migrations/2026_12_24_090100_keep_each_payout_unit_price.php');
    $payoutPrices->down();
    $unitPrices = require database_path('migrations/2026_12_24_090000_keep_each_raise_unit_price.php');
    $unitPrices->down();
    $v41MoneyModel = require database_path('migrations/2026_12_07_120000_add_brs_v41_money_model.php');
    $v41MoneyModel->down();
    // Scheduled raises reference business application releases.
    $scheduledRaises = require database_path('migrations/2026_12_05_140000_create_scheduled_raises.php');
    $scheduledRaises->down();
    // The standby reserve references automatic investing settings and primary reservations.
    $automaticStandby = require database_path('migrations/2026_12_05_160000_create_automatic_standby.php');
    $automaticStandby->down();
    $automaticInvesting = require database_path('migrations/2026_12_05_030000_create_automatic_investing_tables.php');
    // The sale proceeds wallet rebinds the ledger entry sources last, so it comes off first and goes back after automatic investing.
    $saleProceeds = require database_path('migrations/2026_12_05_040000_add_sale_proceeds_wallet.php');
    $saleProceeds->down();
    $automaticInvesting->down();
    $ledgerCorrections->down();
    // Verified sites and confirmed perks reference assignments, so they and their perk tables come off first and go back last.
    $businessSites = require database_path('migrations/2026_12_05_050000_create_business_sites.php');
    $investorPerks = require database_path('migrations/2026_12_05_060000_create_investor_perks.php');
    $perkUses = require database_path('migrations/2026_12_05_070000_create_perk_counter_codes_and_uses.php');
    $perkClaims = require database_path('migrations/2026_12_05_080000_create_perk_claims_and_pauses.php');
    $perkClaims->down();
    $perkUses->down();
    $investorPerks->down();
    $businessSites->down();
    // The once-only overdue alert marks reference assignments, so they come off first and go back last.
    $overdueAlerts = require database_path('migrations/2026_12_04_100000_create_flash_audit_overdue_alerts.php');
    $overdueAlerts->down();
    // Flash audit visits reference assignments, so they come off after the alerts and go back before them.
    $flashVisits = require database_path('migrations/2026_12_04_090000_create_flash_audit_visits.php');
    $flashVisits->down();
    $concurrentReservations->down();
    $disbursementPayouts->down();
    $servicingPayouts->down();
    $secondaryMarket->down();
    // Recycling withdrawn commitment claims rewrites check_primary_held_release again, so it comes off before the precision check.
    $withdrawnClaims = require database_path('migrations/2026_11_10_170000_recycle_withdrawn_commitment_claims.php');
    $withdrawnClaims->down();
    $cartCheckouts->down();
    $heldReleasePrecision->down();
    // Application closures reference application_business_key too, so they come off with repeat applications and go back after them.
    $applicationClosures = require database_path('migrations/2026_12_04_040000_create_business_application_closures.php');
    $applicationClosures->down();
    $repeatApplications->down();
    $cartLines->down();
    $automaticDisbursement->down();
    $platformFee->down();
    $successfulIssuance->down();
    $terminalFailures->down();
    $heldGenerations->down();
    $issuedCompleteness->down();
    $holdingIssue->down();
    $holdingBinding->down();
    $closureReturns = require database_path('migrations/2026_09_30_094556_bind_campaign_closures_to_complete_primary_returns.php');
    $entryIndex = require database_path('migrations/2026_09_30_171842_index_wallet_ledger_lines_by_entry.php');
    $expirySettlements = require database_path('migrations/2026_09_30_204213_create_primary_campaign_expiry_settlements_table.php');
    $expirySettlements->down();
    $campaignExpiryFailures = require database_path('migrations/2026_09_30_184347_create_business_campaign_expiry_failures_table.php');
    $campaignExpiryFailures->down();
    $entryIndex->down();
    $refundReceipts = require database_path('migrations/2026_09_30_120729_bind_primary_refund_receipts_to_returned_cash.php');
    $refundReceipts->down();
    $closureReturns->down();
    $fundings->down();
    $expiryFailureReasons = require database_path('migrations/2026_09_30_111709_add_reason_code_to_primary_expiry_failures.php');
    $expiryFailureReasons->down();
    $expiryFailures->down();
    $confirmationOperations->down();
    $confirmationReceipts->down();
    $primaryTerminalCash->down();
    $primarySourceGuard->down();
    $primaryOutcomes->down();
    $primaryWalletBindings->down();
    $primaryOrdinals->down();
    $primaryCommands->down();
    $primaryCapacity->down();
    $primary->down();
    $closures->down();
    $campaigns->down();
    $exposure->down();
    $monthlyReview->down();
    $proofLineage->down();
    $publications->down();
    $signing->down();
    $decisions->down();
    $ledgerAuthority->down();
    $ledgerMigration->down();
    $lineageMigration = require database_path('migrations/2026_09_25_114139_enforce_audit_report_amendment_lineage.php');
    $lineageMigration->down();
    $reports->down();
    $verification->down();
    $migration->down();
    expect(Schema::hasTable('audit_assignments'))->toBeFalse();
    $migration->up();
    expect(Schema::hasTable('audit_conflict_declarations'))->toBeTrue();
    $verification->up();
    $reports->up();
    $lineageMigration->up();
    $decisions->up();
    $ledgerMigration->up();
    $ledgerAuthority->up();
    $sourceFacts->up();
    $signing->up();
    $publications->up();
    $proofLineage->up();
    $monthlyReview->up();
    $exposure->up();
    $campaigns->up();
    $closures->up();
    $primary->up();
    $primaryCapacity->up();
    $primaryCommands->up();
    $primaryOrdinals->up();
    $primaryWalletBindings->up();
    $primaryOutcomes->up();
    $primarySourceGuard->up();
    $primaryTerminalCash->up();
    $confirmationReceipts->up();
    $confirmationOperations->up();
    $expiryFailures->up();
    $expiryFailureReasons->up();
    $fundings->up();
    $closureReturns->up();
    $refundReceipts->up();
    $entryIndex->up();
    $campaignExpiryFailures->up();
    $expirySettlements->up();
    $holdingBinding->up();
    $holdingIssue->up();
    $issuedCompleteness->up();
    $heldGenerations->up();
    $terminalFailures->up();
    $successfulIssuance->up();
    $platformFee->up();
    $automaticDisbursement->up();
    $cartLines->up();
    $repeatApplications->up();
    $applicationClosures->up();
    $heldReleasePrecision->up();
    $cartCheckouts->up();
    $withdrawnClaims->up();
    $secondaryMarket->up();
    $servicingPayouts->up();
    $disbursementPayouts->up();
    $concurrentReservations->up();
    $ledgerCorrections->up();
    $automaticInvesting->up();
    $saleProceeds->up();
    $automaticStandby->up();
    $scheduledRaises->up();
    $flashVisits->up();
    $overdueAlerts->up();
    $businessSites->up();
    $investorPerks->up();
    $perkUses->up();
    $perkClaims->up();
    $v41MoneyModel->up();
    $unitPrices->up();
    $payoutPrices->up();
    expect(Schema::hasTable('flash_audit_overdue_alerts'))->toBeTrue();
    expect(Schema::hasTable('perk_claims'))->toBeTrue();
    expect(DB::scalar("SELECT count(*) FROM pg_trigger WHERE tgname IN ('primary_issued_closing_complete', 'primary_funded_closing_complete')"))->toBe(2);
    expect(DB::select($primaryGuardQuery))->toEqual($primaryGuards)
        ->and(DB::select($functionQuery))->toEqual($functions)->and(DB::select($constraintQuery))->toEqual($constraints);
    expect(DB::selectOne("SELECT count(*) AS total FROM pg_constraint WHERE conname = 'primary_commitment_source_unavailable'")->total)->toBe(1);
});

it('automatically reoffers expired jobs with system history and without impersonating a staff user', function (): void {
    DB::statement("SET LOCAL TIME ZONE 'Asia/Qatar'");
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $deadline = $record->state['complete_by'];
    $journalCount = CommandOperation::query()->count();
    expect(app(AdvanceExpiredAuditOffers::class)->handle(100))->toBe(0);
    $this->travel(1)->hours();
    expect(Artisan::call('audits:advance-offers', ['--limit' => '1']))->toBe(0);
    expect(Artisan::output())->toContain('Advanced 1 expired audit offers.');
    expect($record->refresh()->state['attempt'])->toBe(2)->and($record->state['complete_by'])->toBe($deadline)
        ->and(CommandOperation::query()->count())->toBe($journalCount)
        ->and(AuditAssignmentVersion::query()->where('assignment_id', $record->id)->where('revision', 2)->value('actor_user_id'))->toBeNull()
        ->and(app(AdvanceExpiredAuditOffers::class)->handle(100))->toBe(0);
    $this->travel(24)->hours();
    expect(app(AdvanceExpiredAuditOffers::class)->handle(100))->toBe(1)
        ->and($record->refresh()->status)->toBe('operations')->and($record->state['complete_by'])->toBe($deadline);
    expect(Artisan::call('audits:advance-offers', ['--limit' => '1.5']))->toBe(2);
    expect(fn () => app(AdvanceExpiredAuditOffers::class)->handle(0))->toThrow(CommandRejection::class, 'AUDIT_BATCH_LIMIT_INVALID');
});

it('prefers lower actual engagement load and enforces the three-engagement ceiling at acceptance', function (): void {
    $fixture = Fixture::make(1);
    $party = $fixture['partners'][0]['party']->id;
    $record = Fixture::request($fixture);
    for ($index = 0; $index < 3; $index++) {
        Fixture::engagement($party);
    }
    expect(Fixture::respond($fixture['partners'][0]['user'], $record)['code'])->toBe('AUDITOR_CAPACITY_REACHED');
    expect(app(GetAuditAssignment::class)->handle($fixture['partners'][0]['user']->id, 1, $record->id)['allowed_actions'])->not->toContain('assignment.accept');
});

it('rotates after three consecutive completed engagements and restarts the count after another partner', function (bool $interrupted): void {
    $fixture = Fixture::make(2);
    $first = $fixture['partners'][0]['party']->id;
    $second = $fixture['partners'][1]['party']->id;
    for ($index = 0; $index < 3; $index++) {
        Fixture::engagement($first, 'completed', $fixture['business']);
        $this->travel(1)->seconds();
    }
    if ($interrupted) {
        Fixture::engagement($second, 'completed', $fixture['business']);
        $this->travel(1)->seconds();
    }
    $record = Fixture::request($fixture);
    if ($interrupted) {
        $ids = [$first, $second];
        sort($ids);
        expect($record->party_id)->toBe($ids[0]);
    } else {
        expect($record->party_id)->toBe($second);
    }
})->with([false, true]);

it('retains mandate relationship history after removing a person and obtaining a new review', function (): void {
    $fixture = Fixture::make(1, 'organization');
    $partner = $fixture['partners'][0];
    $authority = $fixture['authority'];
    $authority['terms']['people'][] = ['party_id' => $partner['party']->id, 'name' => 'Related person', 'roles' => ['director'], 'permissions' => ['business.view']];
    BusinessAuthorityFixture::configure($authority, 1);
    $this->travel(1)->seconds();
    BusinessAuthorityFixture::configure($fixture['authority'], 2);
    Fixture::independence($fixture['staff'], $fixture['business'], $partner['party']->id, 1);
    expect(Fixture::request($fixture)->status)->toBe('operations');
});

it('withdraws private access once the partner is blocked at the Business or their declaration shows a conflict', function (string $change): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    Fixture::respond($partner['user'], $record);
    if ($change === 'block') {
        AuditorIndependenceRuling::factory()->create(['business_id' => $fixture['business'], 'party_id' => $partner['party']->id]);
    } else {
        AuditorIndependenceFixture::declare($fixture['business'], $partner['party']->id, ['financial_interest' => true]);
    }
    expect(fn () => app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $record->id))->toThrow(CommandRejection::class, 'AUDITOR_INDEPENDENCE_REVIEW_REQUIRED');
})->with(['block', 'declaration']);

it('enforces the one-open-engagement and completion invariants in PostgreSQL', function (): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    expect(fn () => DB::transaction(fn () => AuditAssignment::factory()->create(['business_id' => $fixture['business']])))->toThrow(QueryException::class)
        ->and(fn () => DB::transaction(fn () => $record->forceFill(['status' => 'completed'])->save()))->toThrow(QueryException::class)
        ->and(fn () => DB::transaction(fn () => $record->forceFill(['revision' => 0])->save()))->toThrow(QueryException::class);
});

it('refuses an invalid Business or newly unverified authority before creating or accepting an offer', function (): void {
    $fixture = Fixture::make(1);
    expect(fn () => app(RequestAuditAssignment::class)->handle($fixture['staff']->id, 'missing', 'flash', 'Request.', (string) Str::uuid()))->toThrow(CommandRejection::class, 'BUSINESS_NOT_FOUND');
    $record = Fixture::request($fixture);
    $fixture['authority']['people'][0]->forceFill(['verified_at' => null])->save();
    expect(fn () => Fixture::respond($fixture['partners'][0]['user'], $record))->toThrow(IdentityViolation::class, 'PARTY_AUTHORITY_REQUIRED');
    $fixture['authority']['people'][0]->forceFill(['verified_at' => now()])->save();
    $authority = $fixture['authority'];
    $authority['terms']['status'] = 'revoked';
    BusinessAuthorityFixture::configure($authority, 1);
    expect(fn () => Fixture::respond($fixture['partners'][0]['user'], $record))->toThrow(CommandRejection::class, 'MANDATE_REQUIRED');
});

it('does not grant an anonymous worker a participant context', function (): void {
    $fixture = Fixture::make(0);
    expect(fn () => app(IdentityAccessStore::class)->withAuditAccess(null, 1, 'person', $fixture['authority']['entity'],
        [$fixture['authority']['entity']], [], false, fn (): bool => true))->toThrow(IdentityViolation::class, 'ACTIVE_ROLE_REQUIRED');
});

it('does not redispatch a partner who already declined this engagement', function (): void {
    $states = app(AuditEngagementState::class);
    $time = now()->toDateTimeImmutable();
    $state = $states->offer($states->start('flash', $time), 'partner-a', $time);
    expect(fn () => $states->offer($state, 'partner-a', $time))->toThrow(CommandRejection::class, 'AUDIT_PARTNER_ALREADY_OFFERED');
});

it('does not return a receipt belonging to another target type', function (): void {
    $fixture = Fixture::make(1);
    $partner = $fixture['partners'][0];
    $request = (string) Str::uuid();
    app(OperationJournal::class)->execute('party:'.$partner['party']->id, $partner['user']->id,
        'assignment.accept', $request, 'other.target', 'fixture', [], function (): void {}, fn (): OperationResult => new OperationResult('SYNTHETIC', [], 1));
    expect(fn () => app(FindAuditAssignmentOperation::class)->handle($partner['user']->id, 1, 'assignment.accept', $request))->toThrow(CommandRejection::class, 'OPERATION_NOT_FOUND');
});

it('rejects a receipt when identity relinking wins before the locked authorization check', function (): void {
    $fixture = Fixture::make(1);
    $record = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    $other = AuditorFixture::make();
    $request = (string) Str::uuid();
    Fixture::respond($partner['user'], $record, requestId: $request);
    Event::listen('eloquent.retrieved: '.CommandOperation::class, function () use ($partner, $other): void {
        $partner['user']->forceFill(['party_id' => $other['party']->id, 'context_revision' => 2,
            'active_membership_id' => $other['user']->refresh()->active_membership_id, 'active_membership_revision' => 1])->save();
    });
    try {
        expect(fn () => app(FindAuditAssignmentOperation::class)->handle($partner['user']->id, 2, 'assignment.accept', $request))->toThrow(CommandRejection::class, 'OPERATION_NOT_FOUND');
    } finally {
        Event::forget('eloquent.retrieved: '.CommandOperation::class);
    }
});

it('skips an expired scan result already advanced by another worker before its row lock', function (): void {
    $fixture = Fixture::make();
    $record = Fixture::request($fixture);
    $this->travel(1)->hours();
    $advanced = false;
    Event::listen('eloquent.retrieved: '.AuditAssignment::class, function () use (&$advanced): void {
        if (! $advanced) {
            $advanced = true;
            app(AdvanceExpiredAuditOffers::class)->handle(100);
        }
    });
    try {
        expect(app(AdvanceExpiredAuditOffers::class)->handle(100))->toBe(0);
    } finally {
        Event::forget('eloquent.retrieved: '.AuditAssignment::class);
    }
    expect($record->refresh()->state['attempt'])->toBe(2)->and(AuditAssignmentVersion::query()->count())->toBe(2);
});
