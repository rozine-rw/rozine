<?php

declare(strict_types=1);

namespace App\Http\Resources;

use DateTimeImmutable;
use DateTimeZone;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Compliance's Investor identity queue in the Admin console frame. Only the Investors section is
 * served here; every other sidebar entry is null. A case's documents are linked, never inlined: each
 * carries a download link and a view link that serves the same private file for display in place.
 *
 * Each queued case lists the automated checks it passed: no case reaches the queue without them, and
 * approval reruns them under its locks. Sanctions hits count the open sanctions or PEP matches (#817);
 * AML alerts stay null until transaction monitoring is connected, so the console says so.
 *
 * @phpstan-type Entry array{id: string, revision: int, status: string, submitted_at: string, decided_at: string|null, name: string, email: string, id_type: string, purpose: string, blocked: string|null}
 * @phpstan-type Review array{
 *     id: string, revision: int, status: string, purpose: string, licence: array{number: string, expires_on: string}|null, submitted_at: string|null, account: array{name: string, email: string},
 *     state: array{date_of_birth: string, id_type: string, id_number: string, decision: array{outcome: string, reason: string, decided_at: string}|null},
 *     documents: list<array{id: string, slot: string, filename: string, media_type: string, size_bytes: int, sha256: string, uploaded_at: string, current: bool}>,
 *     history: list<array{revision: int, status: string, command: string, reason: string|null, at: string}>,
 *     revisable: array<string, string>, screening?: list<array{reference: string, list: string, entry: string, status: string}>, blocked: string|null, allowed_actions: list<string>
 * }
 * @phpstan-type Page array{
 *     tab: string, search: string, limit: int, before: string|null, entries: list<Entry>, next_cursor: string|null,
 *     counts: array{submitted: int, decided: int},
 *     stats: array{completion_pct: string|null, verified: int, total: int, turnaround_hours: string|null, approved_30d: int, rejected_30d: int, sanctions_hits: int}, review: Review|null, roles: list<string>, permissions: list<string>,
 *     policy: list<array{key: string, value: string}>
 * }
 */
class StaffInvestorVerificationsResource extends JsonResource
{
    /** The checks `InvestorVerificationCase::complete()` runs before a case can be submitted. */
    private const CHECKS = ['age', 'id_number', 'documents', 'selfie'];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $link = fn (array $query): array => ['url' => route($prefix.'staff.investor-verifications.index', $query, false), 'method' => 'get'];
        $filters = array_filter(['tab' => $page['tab'], 'search' => $page['search']], fn (string $value): bool => $value !== '');
        $position = array_filter([...$filters, 'before' => $page['before']], fn (?string $value): bool => $value !== null);
        $name = (string) $request->user()?->name;
        // Only compliance and superadmin hold investors.verify, so the queue is never shown to another role.
        $role = in_array('superadmin', $page['roles'], true) ? 'superadmin' : 'compliance';

        return ['contract_version' => 'staff-investor-verifications-v1', 'server_time' => now()->toIso8601String(),
            'viewer' => ['id' => (string) $request->user()?->getAuthIdentifier(), 'name' => $name, 'email' => (string) $request->user()?->email,
                'initials' => StaffViewerResource::initials($name), 'role' => $role],
            'nav' => (new StaffNavigationResource($page['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => $page['search'],
            'active_tab' => $page['tab'], 'policy' => $page['policy'],
            'tabs' => array_map(fn (string $tab): array => ['key' => $tab, 'count' => $page['counts'][$tab], 'link' => $link([...$filters, 'tab' => $tab])], ['submitted', 'decided']),
            'entries' => array_map(fn (array $entry): array => [...$entry, 'checks' => self::CHECKS, 'selected' => $entry['id'] === ($page['review']['id'] ?? null),
                'link' => $link([...$position, 'verification' => $entry['id']])], $page['entries']),
            'stats' => [...$page['stats'], 'aml_alerts' => null],
            'pagination' => ['next' => $page['next_cursor'] === null ? null : $link([...$filters, 'before' => $page['next_cursor']])],
            'review' => $page['review'] === null ? null : self::queueReview(self::review($page['review'], $link($position), $prefix), $page['review'], $prefix)];
    }

    /**
     * KYC is decided in the Users drawer only (Erastus, 23 Nov 2026; QA #743): on the web this older queue
     * shows the case read-only with a link to decide it there. The API keeps its actions.
     *
     * @param  array<string, mixed>  $shown
     * @param  Review  $review
     * @return array<string, mixed>
     */
    private static function queueReview(array $shown, array $review, string $prefix): array
    {
        return $prefix !== '' ? $shown : [...$shown, 'actions' => (object) [],
            'decide' => ['url' => route('staff.users.index', ['q' => $review['account']['email']], false), 'method' => 'get']];
    }

    /** The person's age today in Kigali from the stored "DD / MM / YYYY" date of birth, or null before one is given. */
    private static function age(?string $dateOfBirth): ?int
    {
        $birth = self::birthDate($dateOfBirth);

        return $birth === null ? null : $birth->diff(new DateTimeImmutable('now', new DateTimeZone('Africa/Kigali')))->y;
    }

    private static function birthDate(?string $dateOfBirth): ?DateTimeImmutable
    {
        $birth = DateTimeImmutable::createFromFormat('!d / m / Y', (string) $dateOfBirth, new DateTimeZone('Africa/Kigali'));

        return $birth === false ? null : $birth;
    }

    /**
     * What the automated checks actually establish, each passed or flagged for Compliance (#744). A
     * Rwandan national ID carries the holder's birth year in digits two to five, so a national ID whose
     * year differs from the date of birth is flagged; a passport number is only checked for its shape.
     *
     * @param  array<string, mixed>  $state
     * @return list<array{key: string, outcome: 'passed'|'flagged'}>
     */
    private static function reviewChecks(array $state): array
    {
        $birth = self::birthDate(is_string($state['date_of_birth'] ?? null) ? $state['date_of_birth'] : null);
        $number = is_string($state['id_number'] ?? null) ? $state['id_number'] : '';
        $checks = [['key' => 'age', 'outcome' => $birth !== null && self::age($birth->format('d / m / Y')) >= 18 ? 'passed' : 'flagged']];
        $checks[] = ($state['id_type'] ?? null) === 'passport'
            ? ['key' => 'passport_format', 'outcome' => preg_match('/^[A-Z0-9]{6,12}$/D', $number) === 1 ? 'passed' : 'flagged']
            : ['key' => 'id_birth_year', 'outcome' => $birth !== null && preg_match('/^[0-9]{16}$/D', $number) === 1
                && substr($number, 1, 4) === $birth->format('Y') ? 'passed' : 'flagged'];

        return $checks;
    }

    /**
     * @param  Review  $review
     * @param  array{url: string, method: string}  $close
     * @return array<string, mixed>
     */
    public static function review(array $review, array $close, string $prefix): array
    {
        $action = fn (string $name): array => ['url' => route($prefix.'staff.investor-verifications.'.$name, ['verification' => $review['id']], false), 'method' => 'post'];

        return ['id' => $review['id'], 'revision' => $review['revision'], 'status' => $review['status'], 'purpose' => $review['purpose'],
            'licence' => $review['licence'], 'submitted_at' => $review['submitted_at'],
            'account' => $review['account'], 'date_of_birth' => $review['state']['date_of_birth'], 'id_type' => $review['state']['id_type'],
            'id_number' => $review['state']['id_number'], 'decision' => $review['state']['decision'],
            'age' => self::age($review['state']['date_of_birth']), 'checks' => self::reviewChecks($review['state']),
            'documents' => array_map(function (array $document) use ($review, $prefix): array {
                $route = ['verification' => $review['id'], 'document' => $document['id']];

                return [...$document, 'link' => ['url' => route($prefix.'staff.investor-verifications.document', $route, false), 'method' => 'get'],
                    'view' => ['url' => route($prefix.'staff.investor-verifications.document', [...$route, 'disposition' => 'inline'], false), 'method' => 'get']];
            }, $review['documents']),
            'history' => $review['history'], 'links' => ['close' => $close],
            // The answers and documents Compliance may ask to change when it sends the check back (24 Nov 2026).
            'revisable' => (object) $review['revisable'],
            // Open or confirmed sanctions and PEP matches on the person (#817 QA).
            'screening' => $review['screening'] ?? [],
            // Set when approval would be refused (QA #765), so the drawer offers only Send back.
            'blocked' => $review['blocked'],
            'actions' => (object) array_combine($review['allowed_actions'], array_map($action, $review['allowed_actions']))];
    }
}
