<?php

declare(strict_types=1);

namespace App\Domain\Identity;

use App\Domain\Operations\CommandRejection;
use DateTimeImmutable;
use DateTimeZone;

/**
 * An individual Investor's own identity submission (MVP-INVESTOR-SCR-03). It holds the answers and
 * the hash-pinned document ids only; it never verifies anyone. Approval belongs to Compliance and
 * goes through the existing verified-person writer, which alone sets Party verification.
 *
 * @phpstan-type State array{
 *     step: 'personal'|'document'|'liveness',
 *     date_of_birth: string,
 *     id_type: 'national_id'|'passport'|'drivers_license',
 *     id_number: string,
 *     uploads: array{front: string|null, back: string|null, selfie: string|null, certificate?: string|null},
 *     licence_number?: string,
 *     licence_expires_on?: string,
 *     decision: array{outcome: 'approved'|'rejected', reason: string, decided_at: string, items?: list<array{key: string, label: string, note: string}>}|null,
 *     revision?: array{reason: string, items: list<array{key: string, label: string, note: string}>, requested_at: string}
 * }
 */
final class InvestorVerificationCase
{
    public const STEPS = ['personal', 'document', 'liveness'];

    public const SLOTS = ['id_front' => 'front', 'id_back' => 'back', 'selfie' => 'selfie', 'icpar_certificate' => 'certificate'];

    public const MINIMUM_AGE = 18;

    /** @param  int  $minimumAge  the youngest an Investor may verify at: the Policies page's value in force, MINIMUM_AGE by default */
    public function __construct(private int $minimumAge = self::MINIMUM_AGE) {}

    /** @return State */
    public function empty(): array
    {
        return ['step' => 'personal', 'date_of_birth' => '', 'id_type' => 'national_id', 'id_number' => '',
            'uploads' => ['front' => null, 'back' => null, 'selfie' => null], 'decision' => null];
    }

    /**
     * Records one step's answers and moves to the next step. A rejected submission reopens as a draft.
     * A check made for Auditor access also takes the ICPAR licence and its certificate with the ID
     * document, so Compliance verifies both in one review.
     *
     * @param  State  $state
     * @param  array<string, mixed>  $input
     * @return State
     */
    public function save(array $state, string $status, string $step, array $input, DateTimeImmutable $now, string $purpose = 'investor'): array
    {
        $this->editable($status);
        $this->reachable($state, $step);

        if ($step === 'personal') {
            $state['date_of_birth'] = $this->dateOfBirth((string) ($input['date_of_birth'] ?? ''), $now);
        } elseif ($step === 'document') {
            // QA #747: the number and the photos are checked together, so every missing item shows at once.
            $refused = null;
            $errors = [];
            try {
                [$state['id_type'], $state['id_number']] = $this->document((string) ($input['id_type'] ?? ''), (string) ($input['id_number'] ?? ''));
            } catch (CommandRejection $rejection) {
                [$refused, $errors] = [$rejection, $rejection->fieldErrors];
            }
            try {
                $this->documentsUploaded($state, (string) ($input['id_type'] ?? ''));
            } catch (CommandRejection $rejection) {
                [$refused, $errors] = [$refused ?? $rejection, [...$errors, ...$rejection->fieldErrors]];
            }
            if ($refused !== null) {
                throw new CommandRejection($refused->reason, $refused->status, fieldErrors: $errors);
            }
            if ($purpose === 'auditor') {
                [$state['licence_number'], $state['licence_expires_on']] = $this->licence((string) ($input['licence_number'] ?? ''), (string) ($input['licence_expires_on'] ?? ''), $now);
                $this->certificateUploaded($state);
            }
        } else {
            throw new CommandRejection('VERIFICATION_STEP_INVALID', 422, fieldErrors: ['step' => ['Submit the final step instead of saving it.']]);
        }

        $state['step'] = self::STEPS[array_search($step, self::STEPS, true) + 1];
        $state['decision'] = null;

        return $state;
    }

    /**
     * @param  State  $state
     * @return State
     */
    public function upload(array $state, string $status, string $slot, string $documentId): array
    {
        $this->editable($status);
        if (! array_key_exists($slot, self::SLOTS)) {
            throw new CommandRejection('VERIFICATION_SLOT_INVALID', 422, fieldErrors: ['slot' => ['Choose the ID front, ID back, selfie or licence certificate.']]);
        }
        $state['uploads'][self::SLOTS[$slot]] = $documentId;
        $state['decision'] = null;

        return $state;
    }

    /**
     * Every answer and document is rechecked here, so a stale step can never submit an incomplete case.
     *
     * @param  State  $state
     * @return State
     */
    public function submit(array $state, string $status, DateTimeImmutable $now, string $purpose = 'investor'): array
    {
        $this->editable($status);
        $this->complete($state, $now, $purpose);
        $state['decision'] = null;

        return $state;
    }

    /**
     * Every answer and upload a submission needs, checked again by Compliance's approval under its locks.
     *
     * @param  State  $state
     */
    public function complete(array $state, DateTimeImmutable $now, string $purpose = 'investor'): void
    {
        $this->reachable($state, 'liveness');
        $this->dateOfBirth($state['date_of_birth'], $now);
        $this->document($state['id_type'], $state['id_number']);
        $this->documentsUploaded($state);
        if ($state['uploads']['selfie'] === null) {
            throw new CommandRejection('VERIFICATION_SELFIE_REQUIRED', 422, fieldErrors: ['selfie' => ['Take a selfie to finish.']]);
        }
        if ($purpose === 'auditor') {
            $this->licence($state['licence_number'] ?? '', $state['licence_expires_on'] ?? '', $now);
            $this->certificateUploaded($state);
        }
    }

    /**
     * The ICPAR licence an Auditor check carries (AUD-R01): its number as on the certificate, and an
     * expiry that has not passed in Kigali.
     *
     * @return array{string, string}
     */
    private function licence(string $number, string $expiresOn, DateTimeImmutable $now): array
    {
        $number = trim($number);
        if ($number === '' || mb_strlen($number) > 32 || ! mb_check_encoding($number, 'UTF-8') || preg_match('/[\p{Cc}\p{Cf}]/u', $number) === 1) {
            throw new CommandRejection('VERIFICATION_LICENCE_INVALID', 422, fieldErrors: ['licence_number' => ['Enter your ICPAR licence number, at most 32 characters.']]);
        }
        $expiry = DateTimeImmutable::createFromFormat('!Y-m-d', $expiresOn);
        if ($expiry === false || $expiry->format('Y-m-d') !== $expiresOn
            || $expiresOn < $now->setTimezone(new DateTimeZone('Africa/Kigali'))->format('Y-m-d')) {
            throw new CommandRejection('VERIFICATION_LICENCE_EXPIRY_INVALID', 422, fieldErrors: ['licence_expires_on' => ['Enter the expiry date on a current licence certificate.']]);
        }

        return [$number, $expiresOn];
    }

    /** @param State $state */
    private function certificateUploaded(array $state): void
    {
        if (($state['uploads']['certificate'] ?? null) === null) {
            throw new CommandRejection('VERIFICATION_CERTIFICATE_REQUIRED', 422, fieldErrors: ['icpar_certificate' => ['Upload your ICPAR licence certificate.']]);
        }
    }

    /**
     * Every answer and document Compliance may ask the person to change when it sends the check back,
     * keyed as the form names them, with the label the person and the email show (24 Nov 2026).
     *
     * @param  State  $state
     * @return array<string, string>
     */
    public function revisable(array $state, string $purpose = 'investor'): array
    {
        $passport = $state['id_type'] === 'passport';
        $items = ['date_of_birth' => 'Date of birth', 'id_type' => 'ID type', 'id_number' => $passport ? 'Passport number' : 'National ID number',
            'id_front' => $passport ? 'Passport photo page' : 'ID front photo', ...($passport ? [] : ['id_back' => 'ID back photo']), 'selfie' => 'Selfie'];
        if ($purpose === 'auditor') {
            $items += ['licence_number' => 'ICPAR licence number', 'licence_expires_on' => 'Licence expiry date', 'icpar_certificate' => 'ICPAR licence certificate'];
        }

        return $items;
    }

    /**
     * The identity reference the verified-person writer pins: document kind and normalized number.
     *
     * @param  State  $state
     */
    public function identityReference(array $state): string
    {
        return match ($state['id_type']) {
            'national_id' => 'rw-nid',
            'passport' => 'passport',
            'drivers_license' => 'rw-dl',
        }.':'.$state['id_number'];
    }

    private function editable(string $status): void
    {
        if (! in_array($status, ['draft', 'rejected'], true)) {
            throw new CommandRejection('VERIFICATION_NOT_EDITABLE', 409);
        }
    }

    /** @param State $state */
    private function reachable(array $state, string $step): void
    {
        $position = array_search($step, self::STEPS, true);
        if ($position === false) {
            throw new CommandRejection('VERIFICATION_STEP_INVALID', 422, fieldErrors: ['step' => ['Choose a verification step.']]);
        }
        if ($position > array_search($state['step'], self::STEPS, true)) {
            throw new CommandRejection('VERIFICATION_STEP_OUT_OF_ORDER', 409);
        }
    }

    /** Read as the page writes it, day first (DD / MM / YYYY), and kept in that one form. */
    private function dateOfBirth(string $value, DateTimeImmutable $now): string
    {
        $parts = [];
        if (preg_match('/^\s*([0-9]{1,2})\s*[\/.-]\s*([0-9]{1,2})\s*[\/.-]\s*([0-9]{4})\s*$/D', $value, $parts) !== 1
            || ! checkdate((int) $parts[2], (int) $parts[1], (int) $parts[3]) || (int) $parts[3] < 1900) {
            // QA #747: the page uses a date picker, so the message names no typed format.
            throw new CommandRejection('VERIFICATION_DATE_OF_BIRTH_INVALID', 422, fieldErrors: ['date_of_birth' => [trim($value) === ''
                ? 'Enter your date of birth.' : 'Enter a real date of birth.']]);
        }
        $date = new DateTimeImmutable(sprintf('%04d-%02d-%02d', $parts[3], $parts[2], $parts[1]));
        if ($date->modify('+'.$this->minimumAge.' years') > $now) {
            throw new CommandRejection('VERIFICATION_AGE_BELOW_MINIMUM', 422, fieldErrors: ['date_of_birth' => ['You must be at least '.$this->minimumAge.' to invest.']]);
        }

        return $date->format('d / m / Y');
    }

    /**
     * BRS KYC-R02 verifies an individual by national ID or passport only. A driving licence saved
     * before that rule is refused here too, so it can be neither submitted nor approved.
     *
     * @return array{'national_id'|'passport', string}
     */
    private function document(string $type, string $number): array
    {
        $number = strtoupper((string) preg_replace('/\s+/', '', $number));
        $valid = match ($type) {
            'national_id' => preg_match('/^[0-9]{16}$/D', $number) === 1,
            'passport' => preg_match('/^[A-Z0-9]{6,12}$/D', $number) === 1,
            default => throw new CommandRejection('VERIFICATION_ID_TYPE_INVALID', 422, fieldErrors: ['id_type' => ['Choose a national ID or passport.']]),
        };
        if (! $valid) {
            throw new CommandRejection('VERIFICATION_ID_NUMBER_INVALID', 422, fieldErrors: ['id_number' => [$type === 'passport'
                ? 'Enter the passport number, 6 to 12 letters or digits.'
                : 'Enter the 16-digit number on the card.']]);
        }

        return [$type, $number];
    }

    /**
     * @param  State  $state
     * @param  string|null  $type  the document type asked for, when it is not yet the saved one
     */
    private function documentsUploaded(array $state, ?string $type = null): void
    {
        if ($state['uploads']['front'] === null || (($type ?? $state['id_type']) !== 'passport' && $state['uploads']['back'] === null)) {
            throw new CommandRejection('VERIFICATION_DOCUMENT_REQUIRED', 422, fieldErrors: ['id_front' => ['Upload both sides of your ID, or the passport photo page.']]);
        }
    }
}
