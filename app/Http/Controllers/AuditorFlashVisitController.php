<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Auditor\ReadFlashAuditPhoto;
use App\Application\Auditor\RecordFlashAuditVisitStep;
use App\Application\Auditor\TakeFlashAuditPhoto;
use App\Application\Identity\AuthorizeActiveRole;
use App\Http\Requests\Auditor\FlashVisitPhotoRequest;
use App\Http\Requests\Auditor\FlashVisitStepRequest;
use App\Http\Resources\FlashAuditVisitResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Http\UploadedFile;
use Symfony\Component\HttpFoundation\HeaderUtils;

/**
 * A Flash audit's on-site visit (BRS v4.1 AUD-R07), for the Audit Partner who accepted it: each
 * step answers the visit as it now stands, and its photos open only to that partner and to the
 * staff who manage audits.
 */
class AuditorFlashVisitController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity) {}

    public function step(FlashVisitStepRequest $request, RecordFlashAuditVisitStep $steps): JsonResponse
    {
        [$userId, $revision] = $this->reader($request);
        $visit = $steps->handle($userId, $revision, (string) $request->route('assignment'), (int) $request->validated('expected_revision'),
            (string) $request->validated('action'), $request->stepInput());

        return response()->json(['visit' => FlashAuditVisitResource::present($visit, (string) $request->route('assignment'))]);
    }

    public function photo(FlashVisitPhotoRequest $request, TakeFlashAuditPhoto $photos): JsonResponse
    {
        [$userId, $revision] = $this->reader($request);
        /** @var UploadedFile $file */
        $file = $request->file('photo');
        $visit = $photos->handle($userId, $revision, (string) $request->route('assignment'), (string) $request->validated('label'),
            (string) $file->get(), (string) $file->getMimeType(), $request->validated('latitude'), $request->validated('longitude'),
            $request->validated('accuracy'), (string) $request->validated('captured_at'));

        return response()->json(['visit' => FlashAuditVisitResource::present($visit, (string) $request->route('assignment'))]);
    }

    public function showPhoto(Request $request, ReadFlashAuditPhoto $photos): HttpResponse
    {
        [$userId, $revision] = $this->reader($request);

        return $this->image($photos->handle($userId, $revision, (string) $request->route('assignment'), (string) $request->route('photo')));
    }

    public function staffPhoto(Request $request, ReadFlashAuditPhoto $photos): HttpResponse
    {
        return $this->image($photos->forStaff((int) $request->user()?->getAuthIdentifier(), (string) $request->route('assignment'), (string) $request->route('photo')));
    }

    /** @param array{content: string, media_type: string, sha256: string, filename: string} $photo */
    private function image(array $photo): HttpResponse
    {
        $response = new HttpResponse($photo['content'], 200, ['Content-Type' => $photo['media_type'], 'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff', 'Content-Security-Policy' => "default-src 'none'"]);
        $response->headers->set('Content-Disposition', HeaderUtils::makeDisposition('inline', $photo['filename']));

        return $response;
    }

    /** @return array{0: int, 1: int} */
    private function reader(Request $request): array
    {
        $userId = (int) $request->user()?->getAuthIdentifier();

        return [$userId, (int) $this->identity->context($userId, 'auditor')['context_revision']];
    }
}
