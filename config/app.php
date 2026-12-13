<?php

declare(strict_types=1);

return [

    /*
    |--------------------------------------------------------------------------
    | Application Name
    |--------------------------------------------------------------------------
    |
    | This value is the name of your application, which will be used when the
    | framework needs to place the application's name in a notification or
    | other UI elements where an application name needs to be displayed.
    |
    */

    'name' => env('APP_NAME', 'Rozine'),

    /*
    |--------------------------------------------------------------------------
    | Application Environment
    |--------------------------------------------------------------------------
    |
    | This value determines the "environment" your application is currently
    | running in. This may determine how you prefer to configure various
    | services the application utilizes. Set this in your ".env" file.
    |
    */

    'env' => env('APP_ENV', 'production'),

    /*
    |--------------------------------------------------------------------------
    | Secondary Trading
    |--------------------------------------------------------------------------
    |
    | Off by default in every environment. While off, every secondary market
    | command is refused before anything is read or written. Switching it on
    | is Erastus's decision (BRS v3.0 §12).
    |
    */

    'secondary_trading' => (bool) env('SECONDARY_TRADING', false),

    /*
    |--------------------------------------------------------------------------
    | UAT Money Simulation
    |--------------------------------------------------------------------------
    |
    | Staging only (the `uat` profile with live money off; ignored everywhere
    | else). Simulates money after funding so testers can run disbursement,
    | repayments, Investor payouts and resale end to end with synthetic
    | accounts. Resale is open while it is on. Opt-in: set
    | UAT_MONEY_SIMULATION=true on staging to turn it on. Erastus, 14 Nov 2026.
    |
    */

    'uat_money_simulation' => (bool) env('UAT_MONEY_SIMULATION', false),

    /*
    |--------------------------------------------------------------------------
    | Automatic Investing In Production
    |--------------------------------------------------------------------------
    |
    | The automatic-investing engine and its budget reminders (BRS v4.1
    | INV-R04) run in every environment except production, where they stay
    | off until the CMA has been notified (OD-27) and this is set to true.
    | Erastus, 29 Nov 2026.
    |
    */

    'automatic_investing_in_production' => (bool) env('AUTOMATIC_INVESTING_IN_PRODUCTION', false),

    /*
    |--------------------------------------------------------------------------
    | CMA Sandbox Feature Switches
    |--------------------------------------------------------------------------
    |
    | The CMA held the platform fee, resale, automatic investing, more than one
    | open raise at a time and a raise in a note's final month back from the
    | first sandbox test (13 Dec 2026). Staff turn each one on or off on App
    | Control. One nobody has switched yet is off, unless this is true; the test
    | suite sets it so every older test keeps the full model.
    |
    */

    'cma_held_features_on' => (bool) env('CMA_HELD_FEATURES_ON', false),

    /*
    | The synthetic test Businesses the simulation may act on, as a comma-separated list of Business
    | IDs. Only their funded raises disburse, only they can repay, and only their notes can be listed
    | for resale. Empty means none.
    */

    'uat_money_simulation_businesses' => array_values(array_filter(array_map('trim', explode(',', (string) env('UAT_MONEY_SIMULATION_BUSINESSES', ''))))),

    /*
    |--------------------------------------------------------------------------
    | Payment Provider
    |--------------------------------------------------------------------------
    |
    | Every deposit, withdrawal and disbursement goes through one internal
    | payment-provider interface, and this picks the provider behind it (BRS
    | v4.2 OD-34): `synthetic` (the offline provider; it only runs on local,
    | testing and UAT with live money off), `test` (the synthetic provider
    | with deliberate failures for the CMA demo) or `unavailable`. A live
    | provider is added as another driver. Anything else is refused.
    |
    | Under `test`, a movement of one of PAYMENT_TEST_FAIL_MOVEMENTS whose
    | whole-RWF amount ends in one of PAYMENT_TEST_FAIL_AMOUNTS_ENDING_IN
    | fails (`*` fails every amount), e.g. a deposit of RWF 10,013.
    |
    */

    'payment_provider' => (string) env('PAYMENT_PROVIDER', 'synthetic'),

    'payment_test_failures' => [
        'movements' => array_values(array_filter(array_map('trim', explode(',', (string) env('PAYMENT_TEST_FAIL_MOVEMENTS', 'deposit,withdrawal,disbursement'))))),
        'amounts_ending_in' => array_values(array_filter(array_map('trim', explode(',', (string) env('PAYMENT_TEST_FAIL_AMOUNTS_ENDING_IN', '13'))))),
    ],

    /*
    |--------------------------------------------------------------------------
    | Application Debug Mode
    |--------------------------------------------------------------------------
    |
    | When your application is in debug mode, detailed error messages with
    | stack traces will be shown on every error that occurs within your
    | application. If disabled, a simple generic error page is shown.
    |
    */

    'debug' => (bool) env('APP_DEBUG', false),

    /*
    |--------------------------------------------------------------------------
    | Application URL
    |--------------------------------------------------------------------------
    |
    | This URL is used by the console to properly generate URLs when using
    | the Artisan command line tool. You should set this to the root of
    | the application so that it's available within Artisan commands.
    |
    */

    'url' => env('APP_URL', 'http://localhost'),

    /*
    |--------------------------------------------------------------------------
    | Application Timezone
    |--------------------------------------------------------------------------
    |
    | Here you may specify the default timezone for your application, which
    | will be used by the PHP date and date-time functions. The timezone
    | is set to "UTC" by default as it is suitable for most use cases.
    |
    */

    'timezone' => 'UTC',

    /*
    |--------------------------------------------------------------------------
    | Application Locale Configuration
    |--------------------------------------------------------------------------
    |
    | The application locale determines the default locale that will be used
    | by Laravel's translation / localization methods. This option can be
    | set to any locale for which you plan to have translation strings.
    |
    */

    'locale' => env('APP_LOCALE', 'en'),

    'fallback_locale' => env('APP_FALLBACK_LOCALE', 'en'),

    'faker_locale' => env('APP_FAKER_LOCALE', 'en_US'),

    /*
    |--------------------------------------------------------------------------
    | Encryption Key
    |--------------------------------------------------------------------------
    |
    | This key is utilized by Laravel's encryption services and should be set
    | to a random, 32 character string to ensure that all encrypted values
    | are secure. You should do this prior to deploying the application.
    |
    */

    'cipher' => 'AES-256-CBC',

    'key' => env('APP_KEY'),

    'previous_keys' => [
        ...array_filter(
            explode(',', (string) env('APP_PREVIOUS_KEYS', '')),
        ),
    ],

    /*
    |--------------------------------------------------------------------------
    | Maintenance Mode Driver
    |--------------------------------------------------------------------------
    |
    | These configuration options determine the driver used to determine and
    | manage Laravel's "maintenance mode" status. The "cache" driver will
    | allow maintenance mode to be controlled across multiple machines.
    |
    | Supported drivers: "file", "cache", "array"
    |
    */

    'maintenance' => [
        'driver' => env('APP_MAINTENANCE_DRIVER', 'file'),
        'store' => env('APP_MAINTENANCE_STORE', 'database'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Investor cart (retired)
    |--------------------------------------------------------------------------
    |
    | BRS v4.2 removed the cart: Investors invest in one note at a time. The
    | cart's add, units, quote, reserve and confirm commands answer
    | CART_RETIRED. Only the retiring cart code's own tests switch this on.
    |
    */

    'investor_cart_open' => false,

];
