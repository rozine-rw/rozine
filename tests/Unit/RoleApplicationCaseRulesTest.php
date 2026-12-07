<?php

declare(strict_types=1);

use App\Domain\Identity\RoleApplicationCase;
use App\Domain\Operations\CommandRejection;

/**
 * The field errors one save refuses with, for an application of the role that has reached the step.
 *
 * @param  array<string, mixed>  $input
 * @return array<string, list<string>>
 */
function refusedFields(string $role, string $reached, string $step, array $input): array
{
    $case = new RoleApplicationCase;
    try {
        $case->save([...$case->empty($role), 'step' => $reached], 'draft', $step, $input, '2026-12-04', ['Agriculture'], ['Kigali City' => ['Gasabo', 'Kicukiro']]);
    } catch (CommandRejection $rejection) {
        return $rejection->fieldErrors;
    }

    throw new RuntimeException('The save was not refused.');
}

it('refuses an unknown role, an unknown step and a save on the review step', function (): void {
    $case = new RoleApplicationCase;
    $state = $case->empty('business');

    expect(fn () => $case->empty('pilot'))->toThrow(CommandRejection::class, 'APPLICATION_ROLE_INVALID')
        ->and(fn () => $case->save($state, 'draft', 'licence', [], '2026-12-04', [], []))->toThrow(CommandRejection::class, 'APPLICATION_STEP_INVALID')
        ->and(fn () => $case->save([...$state, 'step' => 'review'], 'draft', 'review', [], '2026-12-04', [], []))->toThrow(CommandRejection::class, 'APPLICATION_STEP_INVALID');
});

it('names every missing company detail', function (): void {
    $errors = refusedFields('business', 'company', 'company', []);

    expect($errors)->toHaveKeys(['company.legal_name', 'company.rdb_code', 'company.tin', 'company.company_type', 'company.incorporation_date', 'company.industry', 'company.phone'])
        ->and($errors['company.tin'])->toBe(['The TIN is the 9-digit tax number from RRA.']);
});

it('names a missing representative, too many directors and each director’s missing details', function (): void {
    $directors = array_fill(0, 13, ['full_name' => ' ', 'id_type' => 'passport', 'id_number' => '12', 'nationality' => '']);
    $errors = refusedFields('business', 'people', 'people', ['representative' => ['title' => '', 'phone' => '0788', 'authorised' => false], 'directors' => $directors, 'owners' => []]);

    expect($errors['representative.title'])->toBe(['Enter your role at the company, for example Managing Director.'])
        ->and($errors['representative.authorised'])->toBe(['Confirm that you are a director or hold a board resolution to act for the company.'])
        ->and($errors['directors'])->toBe(['List at most 12 people here.'])
        ->and($errors['directors.11.full_name'])->toBe(['Enter the full name, as on their ID.'])
        ->and($errors['directors.0.id_number'])->toBe(['A passport number is 6 to 12 letters and digits.'])
        ->and($errors['directors.0.nationality'])->toBe(['Enter their nationality.'])
        ->and($errors)->not->toHaveKey('directors.12.full_name');
});

it('names a missing or lapsed licence', function (): void {
    expect(refusedFields('auditor', 'licence', 'licence', ['membership_number' => "M\u{202e}1", 'licence_number' => '', 'expires_on' => '2026-12-03']))
        ->toMatchArray([
            'licence.membership_number' => ['Enter your ICPAR membership number.'],
            'licence.licence_number' => ['Enter the number on your practising certificate.'],
            'licence.expires_on' => ['Enter the expiry date on a current practising certificate.'],
        ]);
});

it('names missing coverage and each independence answer not given', function (): void {
    expect(refusedFields('auditor', 'coverage', 'coverage', ['districts' => ['Gasabo', 'Nairobi']]))
        ->toMatchArray([
            'coverage.districts' => ['Choose the districts you accept audits in.'],
            'coverage.no_conflicts' => ['Confirm you have no conflict with a business raising on Rozine.'],
            'coverage.will_declare' => ['Confirm you will declare any new conflict before an audit.'],
            'coverage.ethics' => ['Agree to the Auditor terms and the ICPAR code of ethics.'],
        ]);
});
