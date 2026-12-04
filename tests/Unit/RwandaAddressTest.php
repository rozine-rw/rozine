<?php

declare(strict_types=1);

use App\Domain\Identity\RwandaAddress;

$provinces = ['Kigali City' => ['Gasabo', 'Kicukiro'], 'Western' => ['Rubavu']];

it('names each missing or unreadable part of an address under its own prefix', function () use ($provinces): void {
    [$address, $errors] = RwandaAddress::fromInput(['province' => 'Atlantis', 'district' => 'Gasabo', 'sector' => ' ', 'cell' => "Rug\u{202e}ando", 'street' => "KG\u{0007} 5 Ave"], $provinces, 'address.');

    expect($address['province'])->toBe('Atlantis')
        ->and($errors)->toBe([
            'address.province' => ['Choose the province.'],
            'address.district' => ['Choose a district in the selected province.'],
            'address.sector' => ['Enter the sector name.'],
            'address.cell' => ['Enter the cell name.'],
            'address.street' => ['Enter the street as written, for example KG 5 Ave.'],
        ]);
});

it('accepts a complete address and trims each part', function () use ($provinces): void {
    [$address, $errors] = RwandaAddress::fromInput(['province' => 'Western', 'district' => 'Rubavu', 'sector' => ' Gisenyi ', 'cell' => 'Bugoyi', 'street' => 'RN4'], $provinces, '');

    expect($errors)->toBe([])
        ->and($address)->toBe(['province' => 'Western', 'district' => 'Rubavu', 'sector' => 'Gisenyi', 'cell' => 'Bugoyi', 'street' => 'RN4']);
});

it('finds the province of a district, and none for a place outside Rwanda', function () use ($provinces): void {
    expect(RwandaAddress::provinceOf('Rubavu', $provinces))->toBe('Western')
        ->and(RwandaAddress::provinceOf('Kicukiro', $provinces))->toBe('Kigali City')
        ->and(RwandaAddress::provinceOf('Nairobi', $provinces))->toBe('');
});

it('writes an address on one line, skipping blank or missing parts', function (): void {
    expect(RwandaAddress::line(['street' => ' KG 5 Ave ', 'cell' => '', 'sector' => 'Kimihurura', 'district' => 'Gasabo']))->toBe('KG 5 Ave, Kimihurura, Gasabo')
        ->and(RwandaAddress::line(['street' => 42, 'district' => 'Gasabo']))->toBe('Gasabo')
        ->and(RwandaAddress::line([]))->toBe('');
});
