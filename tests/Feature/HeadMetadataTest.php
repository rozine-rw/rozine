<?php

declare(strict_types=1);

use App\Providers\AppServiceProvider;

test('the home page renders SEO and social head metadata', function () {
    $response = $this->get(route('home'));

    $response->assertOk()
        ->assertSee('name="description"', false)
        ->assertSee('Earn 11 to 14% in 3 to 6 months lending to Rwandan businesses. Start with RWF 5,000. An accountant visits every business before it can borrow, and again every month until you are repaid.', false)
        ->assertSee('name="author"', false)
        ->assertSee('rel="canonical"', false)
        ->assertSee('og:type', false)
        ->assertSee('og:site_name', false)
        ->assertSee('og:title', false)
        ->assertSee('og:image', false)
        ->assertSee('og-image-v3.png', false)
        ->assertSee('og:image:width', false)
        ->assertSee('og:locale', false)
        ->assertSee('twitter:card', false)
        ->assertSee('summary_large_image', false)
        ->assertSee('/favicon.svg', false)
        ->assertSee('/apple-touch-icon.png', false)
        ->assertSee('rel="manifest"', false)
        ->assertSee('/site.webmanifest', false)
        ->assertSee('name="theme-color"', false);
});

test('the site is not indexable outside production', function () {
    $this->get(route('home'))->assertSee('content="noindex, nofollow"', false);
});

test('the site is indexable in production', function () {
    // Head defaults are evaluated when the provider boots, so re-boot under the
    // production environment to exercise the indexable robots branch.
    app()->detectEnvironment(fn () => 'production');
    (new AppServiceProvider(app()))->boot();

    $this->get(route('home'))->assertSee('content="index, follow"', false);
});
