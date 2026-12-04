<?php

declare(strict_types=1);

namespace App\Application\Environment;

use Illuminate\Contracts\Config\Repository;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Arr;
use LogicException;

class EnvironmentIsolation
{
    /** The only SMTP settings staging's Resend relay, and its Cloudflare fallback, may carry. */
    private const array STAGING_MAILER_KEYS = ['transport', 'scheme', 'url', 'host', 'port', 'username', 'password', 'timeout', 'local_domain', 'verify_peer'];

    /** The Cloudflare R2 disks staging may keep, each with the switch that selects it. */
    private const array STAGING_FILE_DISKS = ['r2' => 'filesystems.files_disk', 'r2-media' => 'filesystems.media_disk'];

    public function __construct(
        private readonly Application $app,
        private readonly Repository $config,
    ) {}

    public function profile(): string
    {
        return match ($this->app->environment()) {
            'local' => 'local',
            'testing' => 'testing',
            'demo' => 'demo',
            'staging', 'uat' => 'uat',
            'production' => 'production',
            default => throw new LogicException('ISOLATION_UNKNOWN_ENVIRONMENT'),
        };
    }

    public function isIsolated(): bool
    {
        return in_array($this->profile(), ['demo', 'uat'], true);
    }

    /**
     * Staging may opt into real mail, and only through its own Resend SMTP
     * key as a visibly staging sender. Every other non-live profile and every
     * staging configuration without the opt-in keeps mail in memory. Once set
     * up, staging's default is the failover mailer, which still sends real mail.
     */
    public function sendsStagingMail(): bool
    {
        return $this->profile() === 'uat' && in_array($this->config->get('mail.default'), ['smtp', 'failover'], true);
    }

    /**
     * Whether staging falls back to Cloudflare Email Service when Resend refuses a message (for
     * example once its daily quota is spent): only where staging sends real mail and the server
     * holds a Cloudflare sending token. The fallback carries the same checked message as Resend.
     */
    public function hasStagingMailFallback(): bool
    {
        $token = $this->config->get('mail.mailers.cloudflare.password');

        return $this->sendsStagingMail() && is_string($token) && $token !== '';
    }

    /**
     * The R2 disks staging keeps for uploaded files: on uat only, each one its files or media
     * switch names. Every other profile, and staging without a switch, keeps files local.
     *
     * @return list<string>
     */
    public function stagingFileDisks(): array
    {
        if ($this->profile() !== 'uat') {
            return [];
        }

        return array_keys(array_filter(self::STAGING_FILE_DISKS,
            fn (string $switch, string $disk): bool => $this->config->get($switch) === $disk, ARRAY_FILTER_USE_BOTH));
    }

    /**
     * The tester domains and addresses set on the server, as staging's start-up check accepted them.
     *
     * @return list<string>
     */
    public function stagingMailServerRecipients(): array
    {
        return array_values(array_filter($this->config->array('isolation.staging_mail.recipients'), is_string(...)));
    }

    /**
     * Whether the server's list approves this address, by its exact address or its exact @domain
     * (never a lookalike or a subdomain), in any case.
     */
    public function stagingMailServerApproves(string $address): bool
    {
        $address = strtolower(trim($address));

        foreach ($this->stagingMailServerRecipients() as $approved) {
            $approved = strtolower($approved);

            if (str_starts_with($approved, '@') ? str_ends_with($address, $approved) : $address === $approved) {
                return true;
            }
        }

        return false;
    }

    public function assertSafeConfiguration(?string $expectedProfile = null): void
    {
        $profile = $this->profile();

        if ($expectedProfile !== null && $profile !== $expectedProfile) {
            throw new LogicException('ISOLATION_DEPLOYMENT_TARGET_MISMATCH');
        }

        $demoEnabled = $this->config->get('isolation.demo_enabled');
        $resetEnabled = $this->config->get('isolation.demo_reset_enabled');

        if (! is_bool($demoEnabled) || ! is_bool($resetEnabled)) {
            throw new LogicException('ISOLATION_FLAGS_MUST_BE_BOOLEAN');
        }

        if (($profile !== 'demo' && ($demoEnabled || $resetEnabled)) || ($resetEnabled && ! $demoEnabled)) {
            throw new LogicException('ISOLATION_DEMO_FLAGS_DENIED');
        }

        $uatSeedEnabled = $this->config->get('isolation.uat_seed_enabled');

        if (! is_bool($uatSeedEnabled)) {
            throw new LogicException('ISOLATION_FLAGS_MUST_BE_BOOLEAN');
        }

        if ($uatSeedEnabled && $profile !== 'uat') {
            throw new LogicException('ISOLATION_UAT_SEED_DENIED');
        }

        if ($this->config->get('isolation.live_money_enabled') !== false) {
            throw new LogicException('ISOLATION_LIVE_MONEY_NOT_ACTIVATED');
        }

        if ($demoEnabled && now('UTC')->toDateString() >= $this->config->string('isolation.demo_flags.expires_at')) {
            throw new LogicException('ISOLATION_DEMO_FLAGS_EXPIRED');
        }

        if ($profile === 'production') {
            $this->assertProductionDatabaseNamespace();
        }

        if (! $this->isIsolated()) {
            return;
        }

        $this->assertDatabaseBoundary();
        $this->assertStagingMailBoundary();
        $this->assertStagingFileBoundary();
        $this->assertNoProviderCredentials();
        $this->assertStorageBoundary();

        if ($this->config->get('app.debug') !== false) {
            throw new LogicException('ISOLATION_DEBUG_MUST_BE_DISABLED');
        }

        $url = $this->config->string('app.url');
        $host = parse_url($url, PHP_URL_HOST);
        $scheme = parse_url($url, PHP_URL_SCHEME);

        if (! is_string($host) || in_array(strtolower($host), ['rozine.rw', 'www.rozine.rw'], true)
            || ! in_array($scheme, ['http', 'https'], true)
            || ($profile === 'uat' && $scheme !== 'https')) {
            throw new LogicException('ISOLATION_NON_LIVE_URL_REQUIRED');
        }
    }

    /**
     * Install a deliberately narrow, local-only non-live runtime before any
     * provider boots. No secondary database, cloud disk, Redis, SQS or fallback
     * driver remains selectable by an explicit connection name, and SMTP only
     * as staging's checked Resend relay.
     */
    public function configure(): void
    {
        $this->assertSafeConfiguration();

        if (! $this->isIsolated()) {
            return;
        }

        $connection = $this->config->string('database.default');
        $database = $this->config->array('database.connections.'.$connection);
        $namespace = 'rozine_'.$this->profile();
        $root = $this->storageRoot();
        $fileDisks = array_intersect_key($this->config->array('filesystems.disks'), array_flip($this->stagingFileDisks()));

        $this->config->set([
            'database.connections' => [$connection => $database],
            'database.redis' => [],
            'cache.default' => 'file',
            'cache.stores' => ['file' => [
                'driver' => 'file',
                'path' => $root.'/cache',
                'lock_path' => $root.'/cache',
            ]],
            'cache.prefix' => $namespace.'-cache-',
            'session.driver' => 'file',
            'session.files' => $root.'/sessions',
            'session.cookie' => $namespace.'-session',
            'session.domain' => null,
            'session.path' => '/',
            'session.encrypt' => true,
            'session.secure' => str_starts_with($this->config->string('app.url'), 'https://'),
            'view.compiled' => $root.'/views',
            'queue.default' => 'database',
            'queue.connections' => [
                'database' => [
                    'driver' => 'database',
                    'connection' => $connection,
                    'table' => 'jobs',
                    'queue' => $namespace,
                    'retry_after' => 90,
                    'after_commit' => true,
                ],
                'sync' => ['driver' => 'sync'],
            ],
            'queue.batching' => ['database' => $connection, 'table' => 'job_batches'],
            'queue.failed' => ['driver' => 'database-uuids', 'database' => $connection, 'table' => 'failed_jobs'],
            'filesystems.default' => 'local',
            'filesystems.disks' => [
                'local' => ['driver' => 'local', 'root' => $root.'/private', 'throw' => true],
                'public' => [
                    'driver' => 'local',
                    'root' => $root.'/public',
                    'url' => rtrim($this->config->string('app.url'), '/').'/storage',
                    'visibility' => 'public',
                    'throw' => true,
                ],
                ...$fileDisks,
            ],
            'filesystems.links' => [$this->app->publicPath('storage') => $root.'/public'],
            'mail.default' => $this->sendsStagingMail() ? ($this->hasStagingMailFallback() ? 'failover' : 'smtp') : 'array',
            'mail.mailers' => $this->isolatedMailers(),
            'services' => [],
            'logging.default' => 'isolated',
            'logging.channels' => ['isolated' => [
                'driver' => 'daily',
                'path' => $root.'/logs/laravel.log',
                'level' => 'info',
                'days' => 14,
                'replace_placeholders' => true,
            ]],
            'app.maintenance' => ['driver' => 'file'],
        ]);
    }

    /**
     * The mailers an isolated environment keeps: always the in-memory array mailer, plus the SMTP
     * relay (without any URL form of it) only where staging sends real mail, and with a Cloudflare
     * token the Cloudflare relay behind it, tried only when Resend refuses.
     *
     * @return array<string, array<mixed>>
     */
    private function isolatedMailers(): array
    {
        $mailers = ['array' => ['transport' => 'array']];
        if ($this->sendsStagingMail()) {
            $mailers['smtp'] = Arr::except($this->config->array('mail.mailers.smtp'), ['url']);
        }
        if ($this->hasStagingMailFallback()) {
            $mailers['cloudflare'] = Arr::except($this->config->array('mail.mailers.cloudflare'), ['url']);
            $mailers['failover'] = ['transport' => 'failover', 'mailers' => ['smtp', 'cloudflare'], 'retry_after' => 60];
        }

        return $mailers;
    }

    public function canSeed(): bool
    {
        $this->assertSafeConfiguration();

        return in_array($this->profile(), ['local', 'testing'], true)
            || ($this->profile() === 'demo' && $this->config->get('isolation.demo_enabled') === true)
            || ($this->profile() === 'uat' && $this->config->get('isolation.uat_seed_enabled') === true);
    }

    /**
     * Staging seeding is additive only: its switch never allows a wipe, refresh or rollback.
     */
    public function canReset(): bool
    {
        return $this->canSeed() && match ($this->profile()) {
            'demo' => $this->config->get('isolation.demo_reset_enabled') === true,
            'uat' => false,
            default => true,
        };
    }

    public function assertSeedingAllowed(): void
    {
        if (! $this->canSeed()) {
            throw new LogicException('ISOLATION_SEED_DENIED');
        }
    }

    public function guardCommand(string $command): void
    {
        if ($command === 'db:seed') {
            $this->assertSeedingAllowed();
        }

        if (in_array($command, ['db:wipe', 'migrate:fresh', 'migrate:refresh', 'migrate:reset', 'migrate:rollback'], true)
            && ! $this->canReset()) {
            throw new LogicException('ISOLATION_RESET_DENIED');
        }

        // The synthetic wallet seed and event hook exist for local and testing only. The staging tester
        // setup and the deposit worker (outbox sends and synthetic settlement recovery) also run on UAT.
        // Every one of them stops once live money is on.
        $synthetic = ['local:wallet' => ['local', 'testing'], 'staging:wallet' => ['local', 'testing', 'uat'], 'wallet:dispatch-deposits' => ['local', 'testing', 'uat']];
        if (isset($synthetic[$command])
            && (! in_array($this->profile(), $synthetic[$command], true) || $this->config->get('isolation.live_money_enabled') !== false)) {
            throw new LogicException('ISOLATION_SYNTHETIC_WALLET_DENIED');
        }
    }

    public function assertDemoResetAllowed(): void
    {
        $this->assertSafeConfiguration('demo');

        if (! $this->canReset()) {
            throw new LogicException('ISOLATION_DEMO_RESET_DENIED');
        }
    }

    public function storageRoot(): string
    {
        return $this->app->storagePath('isolated/'.$this->profile());
    }

    private function assertDatabaseBoundary(): void
    {
        $connection = $this->config->string('database.default');
        $database = $this->config->array('database.connections.'.$connection);
        $namespace = 'rozine_'.$this->profile();

        if (! empty($database['url']) || isset($database['read']) || isset($database['write'])) {
            throw new LogicException('ISOLATION_DATABASE_OVERRIDE_DENIED');
        }

        if (($database['driver'] ?? null) === 'pgsql'
            && ($database['database'] ?? null) === $namespace
            && ($database['username'] ?? null) === $namespace
            && ($database['search_path'] ?? null) === 'public') {
            return;
        }

        if ($this->profile() === 'demo' && ($database['driver'] ?? null) === 'sqlite'
            && ($database['database'] ?? null) === $this->app->databasePath('isolated/rozine_demo.sqlite')
            && ! is_link($this->app->databasePath('isolated'))
            && ! is_link($this->app->databasePath('isolated/rozine_demo.sqlite'))) {
            return;
        }

        throw new LogicException('ISOLATION_DEDICATED_DATABASE_REQUIRED');
    }

    private function assertProductionDatabaseNamespace(): void
    {
        $connection = $this->config->string('database.default');
        $database = $this->config->array('database.connections.'.$connection);
        $url = $database['url'] ?? '';
        $urlDatabase = is_string($url) ? parse_url($url, PHP_URL_PATH) : null;
        $urlUser = is_string($url) ? parse_url($url, PHP_URL_USER) : null;

        foreach ([$database['database'] ?? '', $database['username'] ?? '', $urlDatabase, $urlUser] as $value) {
            if (is_string($value) && preg_match('~(?:^|[/\\\\])rozine_(demo|uat)(?:$|[_.])~', rawurldecode($value)) === 1) {
                throw new LogicException('ISOLATION_PRODUCTION_USES_NON_LIVE_DATABASE');
            }
        }
    }

    private function assertStagingMailBoundary(): void
    {
        if (! $this->sendsStagingMail()) {
            return;
        }

        $this->assertStagingRelay($this->config->array('mail.mailers.smtp'), 'smtp.resend.com', 'resend');
        if ($this->hasStagingMailFallback()) {
            $this->assertStagingRelay($this->config->array('mail.mailers.cloudflare'), 'smtp.mx.cloudflare.net', 'api_token');
        }

        $recipients = $this->config->get('isolation.staging_mail.recipients');

        if (! is_array($recipients) || $recipients === []
            || array_filter($recipients, fn (mixed $entry): bool => ! is_string($entry)
                || (preg_match('/^@[a-z0-9-]+(\.[a-z0-9-]+)+$/i', $entry) !== 1
                    && filter_var($entry, FILTER_VALIDATE_EMAIL) === false)) !== []) {
            throw new LogicException('ISOLATION_MAIL_RECIPIENTS_REQUIRED');
        }

        $hourlyLimit = $this->config->get('isolation.staging_mail.hourly_limit');

        if (! is_int($hourlyLimit) || $hourlyLimit < 1) {
            throw new LogicException('ISOLATION_MAIL_LIMIT_REQUIRED');
        }

        $address = $this->config->get('mail.from.address');
        $name = $this->config->get('mail.from.name');

        if (! is_string($address) || preg_match('/^staging[^@\s]*@[^@\s]+$/i', $address) !== 1
            || ! is_string($name) || stripos($name, 'staging') === false) {
            throw new LogicException('ISOLATION_MAIL_SENDER_NOT_STAGING');
        }
    }

    /**
     * Implicit TLS only, with the peer certificate verified: no plaintext, no STARTTLS downgrade
     * and no option the boundary has not reviewed, to exactly this relay and account, with a key.
     *
     * @param  array<mixed>  $mailer
     */
    private function assertStagingRelay(array $mailer, string $relay, string $account): void
    {
        $host = $mailer['host'] ?? null;
        $password = $mailer['password'] ?? null;
        $verifyPeer = $mailer['verify_peer'] ?? true;

        if (array_diff(array_keys($mailer), self::STAGING_MAILER_KEYS) !== []
            || ($mailer['transport'] ?? null) !== 'smtp' || ($mailer['scheme'] ?? null) !== 'smtps'
            || ! empty($mailer['url']) || filter_var($verifyPeer, FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE) !== true
            || ! is_string($host) || strtolower($host) !== $relay
            || ($mailer['username'] ?? null) !== $account
            || ! is_string($password) || $password === '') {
            throw new LogicException('ISOLATION_MAIL_PROVIDER_DENIED');
        }
    }

    /**
     * A files or media switch may only name its own R2 disk, and only on staging, where that disk
     * must point at a Cloudflare R2 account endpoint with its key, secret and bucket set.
     */
    private function assertStagingFileBoundary(): void
    {
        $kept = $this->stagingFileDisks();

        foreach (self::STAGING_FILE_DISKS as $disk => $switch) {
            $selected = $this->config->get($switch);
            if ($selected !== null && ! in_array($disk, $kept, true)) {
                throw new LogicException('ISOLATION_FILE_DISK_DENIED');
            }
        }

        foreach ($kept as $disk) {
            $settings = $this->config->array('filesystems.disks.'.$disk);
            $endpoint = $settings['endpoint'] ?? null;
            if (($settings['driver'] ?? null) !== 's3' || ! is_string($endpoint)
                || preg_match('#^https://[0-9a-f]{32}\.r2\.cloudflarestorage\.com$#', $endpoint) !== 1
                || array_filter(['key', 'secret', 'bucket'], fn (string $setting): bool => ! is_string($settings[$setting] ?? null) || $settings[$setting] === '') !== []) {
                throw new LogicException('ISOLATION_FILE_DISK_DENIED');
            }
        }
    }

    private function assertNoProviderCredentials(): void
    {
        $stagingMailCredentials = [...($this->sendsStagingMail() ? ['mailers.smtp.username', 'mailers.smtp.password'] : []),
            ...($this->hasStagingMailFallback() ? ['mailers.cloudflare.username', 'mailers.cloudflare.password'] : [])];
        $stagingFileCredentials = array_merge(...array_map(fn (string $disk): array => array_map(
            fn (string $setting): string => "disks.{$disk}.{$setting}", ['key', 'secret', 'bucket', 'endpoint', 'url']), $this->stagingFileDisks()));

        $values = Arr::dot([
            'services' => $this->config->array('services'),
            'mailers' => $this->config->array('mail.mailers'),
            'disks' => $this->config->array('filesystems.disks'),
            'queues' => $this->config->array('queue.connections'),
            'logs' => $this->config->array('logging.channels'),
            'redis' => $this->config->array('database.redis'),
        ]);

        foreach ($values as $key => $value) {
            if (preg_match('/(?:key|secret|token|password|username|bucket|url|endpoint)$/', $key) === 1
                && $value !== null && $value !== '' && $value !== false
                && ! in_array($key, ['disks.public.url', 'logs.slack.username', ...$stagingMailCredentials, ...$stagingFileCredentials], true)) {
                throw new LogicException('ISOLATION_PROVIDER_CREDENTIALS_DENIED');
            }
        }
    }

    private function assertStorageBoundary(): void
    {
        foreach (['isolated', 'isolated/'.$this->profile()] as $path) {
            if (is_link($this->app->storagePath($path))) {
                throw new LogicException('ISOLATION_STORAGE_SYMLINK_DENIED');
            }
        }

        foreach (['cache', 'sessions', 'private', 'public', 'logs', 'views'] as $directory) {
            if (is_link($this->storageRoot().'/'.$directory)) {
                throw new LogicException('ISOLATION_STORAGE_SYMLINK_DENIED');
            }
        }

        $publicLink = $this->app->publicPath('storage');

        if ((file_exists($publicLink) || is_link($publicLink))
            && (! is_link($publicLink) || readlink($publicLink) !== $this->storageRoot().'/public')) {
            throw new LogicException('ISOLATION_PUBLIC_STORAGE_TARGET_MISMATCH');
        }
    }
}
