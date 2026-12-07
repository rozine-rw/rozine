<?php

declare(strict_types=1);

use App\Domain\Identity\StaffPermission;
use Illuminate\Support\Facades\DB;

/*
 * Staff & Roles names every capability in words (QA, 4 Dec 2026: the CMA supervisor's column
 * showed the raw key `admin.permission.activity.view`). Every staff permission on record, and
 * every capability the matrix lists as withheld, has a label and a line saying what it allows in
 * each language the console speaks.
 */

it('labels every staff permission in English, French and Kinyarwanda', function (string $locale): void {
    $catalog = (string) file_get_contents(resource_path("js/lib/i18n/catalogs/{$locale}.ts"));
    /** @var list<string> $keys */
    $keys = [...DB::table('permissions')->where('guard_name', 'staff')->pluck('name')->map(strval(...))->all(),
        ...array_column(StaffPermission::withheld(), 'key')];

    expect($keys)->toContain('activity.view', 'messaging.broadcast')
        ->and(array_values(array_filter($keys, fn (string $key): bool => ! str_contains($catalog, "'admin.permission.{$key}'")
            || ! str_contains($catalog, "'admin.permission_detail.{$key}'"))))->toBe([]);
})->with(['en', 'fr', 'rw']);
