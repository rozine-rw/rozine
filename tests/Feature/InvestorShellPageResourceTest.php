<?php

declare(strict_types=1);

use App\Http\Resources\InvestorShellPageResource;
use Illuminate\Http\Request;

it('opens the wallet link only once the identity is verified', function (): void {
    $unverified = (new InvestorShellPageResource(['identity_context_revision' => 3, 'verification' => null]))->toArray(Request::create('/'));
    $pending = (new InvestorShellPageResource(['identity_context_revision' => 4, 'verification' => 'submitted']))->toArray(Request::create('/'));

    expect($unverified['identity_context_revision'])->toBe(3)
        ->and($unverified['links']['wallet'])->toBe(['url' => route('investor.wallet', [], false), 'method' => 'get'])
        ->and($unverified['links']['deals'])->toBe(InvestorShellPageResource::links()['deals'])
        ->and($pending['links']['wallet'])->toBeNull();
});
