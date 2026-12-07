<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * MVP-INVESTOR-SCR-03 for an individual: the person's own answers and upload states. `status` and
 * `decision_reason` are additive; nothing here says the person is verified until Compliance approves.
 * Only a rejection's reason reaches the person; an approval note stays with Compliance.
 *
 * @phpstan-type Submission array{
 *     revision: int,
 *     status: string,
 *     purpose: 'investor'|'business'|'auditor',
 *     verified: bool,
 *     identity_context_revision: int,
 *     state: array{
 *         step: string, date_of_birth: string, id_type: string, id_number: string,
 *         uploads: array{front: string|null, back: string|null, selfie: string|null, certificate?: string|null},
 *         licence_number?: string, licence_expires_on?: string,
 *         decision: array{reason: string}|null,
 *         revision?: array{reason: string, items: list<array{key: string, label: string, note: string}>, requested_at: string}
 *     },
 *     documents?: array<string, array{filename: string, media_type: string}>
 * }
 */
class InvestorVerificationResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Submission $data */
        $data = $this->resource;
        $state = $data['state'];
        $api = $request->routeIs('api.*');
        $action = fn (string $name): array => ['url' => route(($api ? 'api.v1.' : '').$name, [], false), 'method' => 'post'];
        $upload = function (string $side) use ($data, $state, $api): array {
            if (($state['uploads'][$side] ?? null) === null) {
                return ['status' => 'missing'];
            }
            $document = $data['documents'][$side] ?? null;

            return ['status' => $data['status'] === 'approved' ? 'verified' : 'uploaded',
                ...($document === null ? [] : ['filename' => $document['filename'], 'media_type' => $document['media_type'],
                    'link' => ['url' => route(($api ? 'api.v1.' : '').'investor.verification.document', ['side' => $side, 'v' => $state['uploads'][$side]], false), 'method' => 'get']])];
        };

        return ['investor_type' => 'individual', 'verified' => $data['verified'], 'identity_context_revision' => $data['identity_context_revision'], 'revision' => $data['revision'],
            'status' => $data['status'], 'purpose' => $data['purpose'], 'decision_reason' => $data['status'] === 'rejected' ? $state['decision']['reason'] ?? null : null,
            // What Compliance asked to change when it sent the check back, kept while the person edits it (24 Nov 2026).
            'requested_changes' => in_array($data['status'], ['draft', 'rejected'], true) ? $this->requestedChanges($state['revision'] ?? null) : null,
            'step' => $state['step'], 'country' => 'Rwanda', 'date_of_birth' => $state['date_of_birth'],
            'id_type' => $state['id_type'], 'id_number' => $state['id_number'],
            'uploads' => ['front' => $upload('front'), 'back' => $upload('back'), 'selfie' => $upload('selfie'), 'certificate' => $upload('certificate')],
            'licence_number' => $state['licence_number'] ?? '', 'licence_expires_on' => $state['licence_expires_on'] ?? '',
            'links' => ['back' => $api ? null : ['url' => route('dashboard', [], false), 'method' => 'get']],
            'actions' => ['save' => $action('investor.verification.save'), 'upload' => $action('investor.verification.upload'),
                'submit' => $action('investor.verification.submit')]];
    }

    /**
     * @param  array{reason: string, items: list<array{key: string, label: string, note: string}>, requested_at: string}|null  $revision
     * @return array{reason: string, requested_at: string, items: list<array{key: string, label: string, note: string}>}|null
     */
    private function requestedChanges(?array $revision): ?array
    {
        if ($revision === null) {
            return null;
        }

        return ['reason' => $revision['reason'], 'requested_at' => $revision['requested_at'],
            'items' => array_map(fn (array $item): array => ['key' => $item['key'], 'label' => $item['label'], 'note' => $item['note']], $revision['items'])];
    }
}
