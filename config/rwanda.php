<?php

declare(strict_types=1);

return [

    /*
    |--------------------------------------------------------------------------
    | Provinces & Districts
    |--------------------------------------------------------------------------
    |
    | The administrative divisions of Rwanda, keyed by province. These power the
    | location selects on the Pulse waitlist and the validation rules that back
    | them, so a district is only ever accepted alongside its own province.
    |
    */

    'districts' => [
        'Kigali City' => ['Gasabo', 'Kicukiro', 'Nyarugenge'],
        'Northern' => ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo'],
        'Southern' => ['Gisagara', 'Huye', 'Kamonyi', 'Muhanga', 'Nyamagabe', 'Nyanza', 'Nyaruguru', 'Ruhango'],
        'Eastern' => ['Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana'],
        'Western' => ['Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro'],
    ],

    /*
    |--------------------------------------------------------------------------
    | District centres
    |--------------------------------------------------------------------------
    |
    | An approximate centre for each district (latitude, longitude), where the
    | Portfolio map draws the soft circle of a business shown "District only"
    | (BRS v4.1 MAP-R02). Never a business's own location.
    |
    */

    'district_centres' => [
        'Gasabo' => [-1.88, 30.13], 'Kicukiro' => [-1.99, 30.10], 'Nyarugenge' => [-1.96, 30.04],
        'Burera' => [-1.47, 29.83], 'Gakenke' => [-1.69, 29.78], 'Gicumbi' => [-1.58, 30.07], 'Musanze' => [-1.50, 29.63], 'Rulindo' => [-1.73, 29.99],
        'Gisagara' => [-2.62, 29.84], 'Huye' => [-2.60, 29.74], 'Kamonyi' => [-2.01, 29.90], 'Muhanga' => [-2.08, 29.76],
        'Nyamagabe' => [-2.48, 29.48], 'Nyanza' => [-2.35, 29.75], 'Nyaruguru' => [-2.70, 29.55], 'Ruhango' => [-2.22, 29.78],
        'Bugesera' => [-2.21, 30.13], 'Gatsibo' => [-1.59, 30.43], 'Kayonza' => [-1.90, 30.55], 'Kirehe' => [-2.27, 30.65],
        'Ngoma' => [-2.16, 30.48], 'Nyagatare' => [-1.30, 30.32], 'Rwamagana' => [-1.95, 30.43],
        'Karongi' => [-2.08, 29.39], 'Ngororero' => [-1.87, 29.62], 'Nyabihu' => [-1.65, 29.51], 'Nyamasheke' => [-2.33, 29.15],
        'Rubavu' => [-1.68, 29.33], 'Rusizi' => [-2.48, 28.95], 'Rutsiro' => [-1.94, 29.35],
    ],

];
