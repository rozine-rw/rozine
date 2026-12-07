import { useEffect, useRef, useState } from 'react';
import { PRIMARY } from '@/components/auditor/ui';
import { useModalDialog } from '@/hooks/use-modal-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { FlashVisitPhotoLabel } from '@/types/auditor';

type CameraProps = {
    label: FlashVisitPhotoLabel;
    busy: boolean;
    /** While the live location is still being read, the shutter says so rather than "Saving…". */
    locating?: boolean;
    /** Why the last photo was refused, shown beside the shutter so it is never hidden behind the sheet. */
    error?: string | null;
    /** Sends the captured frame; resolves true once the server keeps it. */
    onCapture: (photo: Blob, capturedAt: string) => Promise<boolean>;
    onClose: () => void;
};

const cameraSupported = (): boolean =>
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function';

/**
 * The in-app camera (BRS v4.1 AUD-R03: photos only from the in-app camera, gallery uploads blocked).
 * It shows the live back camera and takes a still from it; there is no file picker, so a stored
 * picture cannot be chosen. The caller adds the live location when it sends the photo.
 */
export function VisitCamera({
    label,
    busy,
    locating = false,
    error = null,
    onCapture,
    onClose,
}: CameraProps) {
    const { t } = useTranslation();
    const dialog = useModalDialog<HTMLDivElement>(onClose);
    const video = useRef<HTMLVideoElement>(null);
    const [state, setState] = useState<
        'starting' | 'live' | 'denied' | 'unsupported'
    >(() => (cameraSupported() ? 'starting' : 'unsupported'));

    useEffect(() => {
        let stream: MediaStream | null = null;
        let cancelled = false;

        if (!cameraSupported()) {
            return;
        }

        navigator.mediaDevices
            .getUserMedia({
                video: {
                    facingMode: { ideal: 'environment' },
                    width: { ideal: 1600 },
                },
                audio: false,
            })
            .then((media) => {
                if (cancelled) {
                    media.getTracks().forEach((track) => track.stop());

                    return;
                }

                stream = media;

                /* The video element is always rendered, hidden until live, so it is mounted here. */
                const element = video.current as HTMLVideoElement;

                element.srcObject = media;
                void element.play().catch(() => undefined);

                setState('live');
            })
            .catch(() => setState('denied'));

        return () => {
            cancelled = true;
            stream?.getTracks().forEach((track) => track.stop());
        };
    }, []);

    const capture = () => {
        const source = video.current;

        if (!source || source.videoWidth === 0) {
            return;
        }

        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 1600 / source.videoWidth);

        canvas.width = Math.round(source.videoWidth * scale);
        canvas.height = Math.round(source.videoHeight * scale);
        canvas
            .getContext('2d')
            ?.drawImage(source, 0, 0, canvas.width, canvas.height);
        const capturedAt = new Date().toISOString();

        canvas.toBlob(
            (blob) => {
                if (blob) {
                    void onCapture(blob, capturedAt).then((kept) => {
                        if (kept) {
                            onClose();
                        }
                    });
                }
            },
            'image/jpeg',
            0.85,
        );
    };

    return (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[rgba(8,14,28,.6)] sm:items-center">
            <div
                ref={dialog}
                role="dialog"
                aria-modal="true"
                aria-label={t('auditor.visit.camera.title', {
                    label: t(`auditor.visit.photo.${label}`),
                })}
                tabIndex={-1}
                className="w-full max-w-[520px] rounded-t-2xl bg-rz-surface p-4 sm:rounded-2xl"
            >
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[15px] font-bold text-rz-ink">
                        {t('auditor.visit.camera.title', {
                            label: t(`auditor.visit.photo.${label}`),
                        })}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-[10px] px-2.5 py-1.5 text-[12px] font-bold text-rz-secondary hover:text-rz-ink"
                    >
                        {t('auditor.visit.camera.close')}
                    </button>
                </div>
                <div className="relative mt-3 aspect-[4/3] overflow-hidden rounded-xl bg-black">
                    <video
                        ref={video}
                        playsInline
                        muted
                        className={cn(
                            'size-full object-cover',
                            state !== 'live' && 'hidden',
                        )}
                    />
                    {state !== 'live' && (
                        <p
                            role="status"
                            className="absolute inset-0 flex items-center justify-center p-6 text-center text-[13px] leading-[1.5] text-white"
                        >
                            {t(`auditor.visit.camera.${state}`)}
                        </p>
                    )}
                </div>
                <p className="mt-2 text-[11.5px] leading-[1.5] text-rz-secondary">
                    {t('auditor.visit.camera.rule')}
                </p>
                {error !== null && (
                    <p
                        role="alert"
                        className="mt-2 rounded-xl border border-[rgba(192,57,43,.35)] px-3 py-2 text-[12px] leading-[1.5] text-rz-danger-text"
                    >
                        {error}
                    </p>
                )}
                <button
                    type="button"
                    onClick={capture}
                    disabled={state !== 'live' || busy}
                    aria-busy={busy || undefined}
                    className={cn(
                        PRIMARY,
                        'mt-3 flex h-[50px] w-full items-center justify-center rounded-2xl text-[15px]',
                    )}
                >
                    {busy
                        ? t(
                              locating
                                  ? 'auditor.visit.locating'
                                  : 'auditor.visit.camera.saving',
                          )
                        : t('auditor.visit.camera.take')}
                </button>
            </div>
        </div>
    );
}
