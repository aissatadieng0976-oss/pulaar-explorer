// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  SwitchCamera,
  Trash2,
  X,
} from 'lucide-react';
import { VariantSelector } from './VariantSelector';
import { SpeakButton } from './VoiceControls';
import { UnverifiedInfoNotice } from './UnverifiedInfoNotice';
import { UI_STRINGS } from '../data/i18n';
import { sessionHeader, announceAccessChange } from '../lib/sessionHeader';
import { PULAAR_VARIANTS } from '../data/variants';
import { getOwnerAdminHeaders } from '../lib/ownerAdminSession';
import { useAccessControl } from '../context/AccessControlContext';
import { PremiumLockedCard } from './AccessGateUI';
import type {
  ImageRecognitionResult,
  PulaarVariantId,
  UILanguage,
} from '../types/pulaar';

interface ImageRecognitionWorkspaceProps {
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  onChangeVariant: (id: PulaarVariantId) => void;
  onOpenCorrectionModal: (sourceText: string, pulaarText: string) => void;
  billingToken?: string | null;
}

const MAX_IMAGE_DIMENSION = 1280;
const JPEG_QUALITY = 0.84;

function compressImageElementToJpeg(
  source: HTMLImageElement | HTMLVideoElement,
  naturalWidth: number,
  naturalHeight: number
): { dataUrl: string; base64: string; mimeType: 'image/jpeg' } {
  const safeW = Math.max(1, naturalWidth);
  const safeH = Math.max(1, naturalHeight);
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(safeW, safeH));
  const targetW = Math.max(1, Math.round(safeW * scale));
  const targetH = Math.max(1, Math.round(safeH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D indisponible.');
  }
  ctx.drawImage(source, 0, 0, targetW, targetH);

  const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  return { dataUrl, base64, mimeType: 'image/jpeg' };
}

function readAndCompressFile(
  file: File
): Promise<{ dataUrl: string; base64: string; mimeType: 'image/jpeg' }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const compressed = compressImageElementToJpeg(
          img,
          img.naturalWidth || img.width,
          img.naturalHeight || img.height
        );
        URL.revokeObjectURL(objectUrl);
        resolve(compressed);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Impossible de charger cette image.'));
    };
    img.src = objectUrl;
  });
}

export const ImageRecognitionWorkspace: React.FC<ImageRecognitionWorkspaceProps> = ({
  uiLanguage,
  variantId,
  onChangeVariant,
  onOpenCorrectionModal,
  billingToken,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const {
    isPremium,
    isStandard,
    visionUsedToday,
    visionRemainingToday,
    visionLimitReached,
    recordVisionAnalysis,
  } = useAccessControl();
  const currentVariant =
    PULAAR_VARIANTS.find((v) => v.id === variantId) || PULAAR_VARIANTS[0];

  // Hidden file inputs:
  // 1) galleryInputRef: NO capture attribute -> opens phone gallery/photo library directly
  // 2) nativeCameraFallbackRef: capture="environment" -> fallback if live getUserMedia is unavailable
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraFallbackRef = useRef<HTMLInputElement | null>(null);

  // Live camera refs (ONLY initialized when user explicitly taps "Ouvrir la caméra")
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<{
    message: string;
    allowNativeFallback: boolean;
  } | null>(null);

  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [imagePayload, setImagePayload] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [result, setResult] = useState<ImageRecognitionResult | null>(null);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop error
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
    setCameraStarting(false);
  }, []);

  // Ensure camera & pending analysis requests are always cleaned up on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, []);

  // Attach MediaStream to <video> whenever camera becomes open
  useEffect(() => {
    if (!cameraOpen || !videoRef.current || !streamRef.current) return;
    const video = videoRef.current;
    video.srcObject = streamRef.current;
    video.play().catch(() => {
      // Autoplay handled by muted + playsInline
    });
  }, [cameraOpen]);

  const analyzeImage = useCallback(
    async (
      base64: string,
      mimeType: string,
      targetVariantId: PulaarVariantId
    ) => {
      if (visionLimitReached) {
        setAnalysisError(
          'Activez l’Accès Intégral Illimité (29,90 € / mois) pour profiter des analyses Caméra / Photo IA sans limite.'
        );
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setAnalyzing(true);
      setAnalysisError('');
      setResult(null);

      try {
        const resp = await fetch('/api/vision', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(await sessionHeader()),
            ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
            ...getOwnerAdminHeaders(),
          },
          body: JSON.stringify({
            imageBase64: base64,
            mimeType,
            variantId: targetVariantId,
          }),
          signal: controller.signal,
        });

        const data = await resp.json();
        if (!resp.ok) {
          if (data.banned === true || resp.status === 403) announceAccessChange();
          throw new Error(
            data.error || 'Impossible d’analyser cette image pour le moment.'
          );
        }

        recordVisionAnalysis();
        setResult(data as ImageRecognitionResult);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setAnalysisError(
          err instanceof Error
            ? err.message
            : 'Erreur lors de l’analyse automatique de l’image.'
        );
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setAnalyzing(false);
        }
      }
    },
    [billingToken, visionLimitReached, recordVisionAnalysis]
  );

  // Button 1: "Prendre une photo" -> opens phone gallery without touching camera permission
  const handlePickFromGalleryClick = () => {
    stopCameraStream();
    setCameraError(null);
    if (galleryInputRef.current) {
      galleryInputRef.current.value = '';
      galleryInputRef.current.click();
    }
  };

  const handleFileInputChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAnalysisError(t.visionInvalidFileError);
      return;
    }

    stopCameraStream();
    setCameraError(null);
    setAnalysisError('');

    try {
      const prepared = await readAndCompressFile(file);
      setPreviewDataUrl(prepared.dataUrl);
      setImagePayload({ base64: prepared.base64, mimeType: prepared.mimeType });
      void analyzeImage(prepared.base64, prepared.mimeType, variantId);
    } catch (err) {
      setAnalysisError(
        err instanceof Error ? err.message : t.visionInvalidFileError
      );
    }
  };

  // Button 2: "Ouvrir la caméra" -> requests camera permission ONLY when user clicks this button
  const startCamera = useCallback(
    async (requestedFacing: 'environment' | 'user') => {
      stopCameraStream();
      setCameraError(null);
      setAnalysisError('');

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        setCameraError({
          message: t.visionCameraUnsupportedError,
          allowNativeFallback: true,
        });
        return;
      }

      setCameraStarting(true);

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: requestedFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (constraintErr) {
          if (
            constraintErr instanceof DOMException &&
            (constraintErr.name === 'OverconstrainedError' ||
              constraintErr.name === 'NotFoundError')
          ) {
            // Retry with generic video stream on single-camera devices
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          } else {
            throw constraintErr;
          }
        }

        streamRef.current = stream;
        setFacingMode(requestedFacing);
        setCameraOpen(true);
      } catch (err) {
        const errName = err instanceof DOMException ? err.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setCameraError({
            message: t.visionCameraDeniedError,
            allowNativeFallback: true,
          });
        } else {
          setCameraError({
            message: t.visionCameraUnsupportedError,
            allowNativeFallback: true,
          });
        }
      } finally {
        setCameraStarting(false);
      }
    },
    [
      stopCameraStream,
      t.visionCameraDeniedError,
      t.visionCameraUnsupportedError,
    ]
  );

  const handleOpenCameraClick = () => {
    void startCamera(facingMode);
  };

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    void startCamera(nextFacing);
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;

    try {
      const captured = compressImageElementToJpeg(
        video,
        video.videoWidth || 1280,
        video.videoHeight || 720
      );
      stopCameraStream();
      setPreviewDataUrl(captured.dataUrl);
      setImagePayload({ base64: captured.base64, mimeType: captured.mimeType });
      // Automatic analysis right after photo capture
      void analyzeImage(captured.base64, captured.mimeType, variantId);
    } catch (err) {
      setAnalysisError(
        err instanceof Error
          ? err.message
          : 'Impossible de capturer l’image depuis la caméra.'
      );
    }
  };

  const handleReset = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    stopCameraStream();
    setPreviewDataUrl('');
    setImagePayload(null);
    setResult(null);
    setAnalysisError('');
    setCameraError(null);
    setAnalyzing(false);
  };

  const isVariantOutdated =
    Boolean(result) && result?.variantId !== variantId && Boolean(imagePayload);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header + Pulaar variant selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#064E3B] dark:text-[#6EE7B7] tracking-tight">
            {t.visionTitle}
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#9AB2A7] max-w-2xl leading-relaxed">
            {t.visionSubtitle}
          </p>
        </div>

        <div className="w-full md:w-72 shrink-0">
          <VariantSelector
            value={variantId}
            onChange={onChangeVariant}
            uiLanguage={uiLanguage}
            compact
          />
        </div>
      </div>

      {/* Hidden file inputs */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />
      <input
        ref={nativeCameraFallbackRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Daily Quota Banner for Découverte Gratuite / Unlimited indicator for Accès Intégral */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#D4B059]/45 px-4 py-3 text-xs">
        <span className="font-semibold text-[#0D3B2E] dark:text-[#EED285]">
          {isPremium || isStandard
            ? 'Accès Intégral Illimité actif : analyses Caméra / Photo IA 100 % illimitées'
            : 'Découverte Gratuite : inclus dans vos 20 minutes quotidiennes'}
        </span>
      </div>

      {/* Primary action card with the two distinct buttons */}
      {visionLimitReached ? (
        <PremiumLockedCard
          title="Analyses Caméra / Photo IA illimitées avec l’Accès Intégral"
          description="Activez l’abonnement unique Accès Intégral Illimité (29,90 € / mois, sans engagement) pour reconnaître et traduire vos photos en illimité."
        />
      ) : (
        <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. Prendre une photo (sélectionner depuis la galerie du téléphone) */}
            <button
              type="button"
              onClick={handlePickFromGalleryClick}
              disabled={analyzing}
              className="group flex items-center gap-4 px-5 py-4 rounded-2xl bg-[#EEF4F1] dark:bg-[#152923] hover:bg-[#E2EFE8] dark:hover:bg-[#1F382F] border border-[#064E3B]/20 dark:border-[#2C4D41] text-left transition-colors min-h-[68px] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399]"
            >
              <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#10201B] border border-[#064E3B]/15 dark:border-[#2C4D41] text-[#064E3B] dark:text-[#6EE7B7] flex items-center justify-center shrink-0 group-hover:scale-[1.03] transition-transform">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-base font-bold text-[#064E3B] dark:text-[#ECFDF5]">
                  {t.visionPickGalleryBtn}
                </div>
                <div className="text-xs text-[#475569] dark:text-[#9AB2A7] mt-0.5 leading-snug">
                  {t.visionPickGalleryDesc}
                </div>
              </div>
            </button>

            {/* 2. Ouvrir la caméra (prendre directement une photo avec la caméra) */}
            <button
              type="button"
              onClick={handleOpenCameraClick}
              disabled={analyzing || cameraStarting}
              className="group flex items-center gap-4 px-5 py-4 rounded-2xl bg-[#064E3B] dark:bg-[#059669] hover:bg-[#053E2F] dark:hover:bg-[#10B981] text-white text-left transition-colors min-h-[68px] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <div className="w-12 h-12 rounded-xl bg-[#D4AF37] text-[#052E22] flex items-center justify-center shrink-0 group-hover:scale-[1.03] transition-transform">
                {cameraStarting ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Camera className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-base font-bold text-white">
                  {cameraStarting ? t.visionCameraRequesting : t.visionOpenCameraBtn}
                </div>
                <div className="text-xs text-white/85 mt-0.5 leading-snug">
                  {t.visionOpenCameraDesc}
                </div>
              </div>
            </button>
          </div>

          {/* Privacy notice confirming lazy camera permission */}
          <div className="flex items-start gap-2.5 text-xs text-[#475569] dark:text-[#9AB2A7] bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] rounded-xl px-3.5 py-2.5">
            <ShieldCheck className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" />
            <span>{t.visionPrivacyHint}</span>
          </div>

        {/* Camera permission / unsupported fallback error */}
        {cameraError && (
          <div
            role="alert"
            className="rounded-xl bg-[#FEF3C7]/70 dark:bg-[#D4AF37]/15 border border-[#D4AF37]/50 p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5 text-sm text-[#78350F] dark:text-[#FDE68A]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309] dark:text-[#FDE047]" />
              <span>{cameraError.message}</span>
            </div>
            {cameraError.allowNativeFallback && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (nativeCameraFallbackRef.current) {
                      nativeCameraFallbackRef.current.value = '';
                      nativeCameraFallbackRef.current.click();
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white text-xs font-semibold hover:bg-[#053E2F] dark:hover:bg-[#10B981] transition-colors min-h-[40px]"
                >
                  <Camera className="w-4 h-4" />
                  <span>{t.visionCameraFallbackBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePickFromGalleryClick}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#10201B] border border-[#064E3B]/25 dark:border-[#2C4D41] text-[#064E3B] dark:text-[#ECFDF5] text-xs font-semibold hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] transition-colors min-h-[40px]"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{t.visionPickGalleryBtn}</span>
                </button>
              </div>
            )}
          </div>
        )}
        </section>
      )}

      {/* Live Camera Viewfinder (ONLY mounted when user opened the camera) */}
      {cameraOpen && (
        <section className="bg-[#052E22] rounded-2xl overflow-hidden border border-[#064E3B] shadow-md">
          <div className="flex items-center justify-between px-4 py-3 bg-[#064E3B] text-white">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37] animate-pulse" />
              <span>{t.visionCameraActiveTitle}</span>
            </div>
            <button
              type="button"
              onClick={stopCameraStream}
              aria-label={t.visionCameraCloseBtn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white min-h-[36px]"
            >
              <X className="w-4 h-4" />
              <span>{t.visionCameraCloseBtn}</span>
            </button>
          </div>

          <div className="relative bg-black flex items-center justify-center max-h-[60vh] overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full max-h-[60vh] object-contain"
            />
          </div>

          <div className="p-4 flex flex-wrap items-center justify-center gap-3 bg-[#052E22]">
            <button
              type="button"
              onClick={handleSwitchCamera}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors min-h-[46px]"
            >
              <SwitchCamera className="w-4 h-4" />
              <span>{t.visionCameraSwitchBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleCapturePhoto}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#EAB308] text-[#052E22] text-sm font-bold transition-colors min-h-[48px] shadow-sm"
            >
              <Camera className="w-5 h-5" />
              <span>{t.visionCameraCaptureBtn}</span>
            </button>
          </div>
        </section>
      )}

      {/* Preview + Automatic Analysis Results */}
      {previewDataUrl ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Photo preview & quick actions */}
          <div className="lg:col-span-5 bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl overflow-hidden shadow-xs">
            <div className="relative bg-[#0F1F1A] aspect-[4/3] flex items-center justify-center overflow-hidden">
              <img
                src={previewDataUrl}
                alt={result?.titleFr || 'Aperçu de la photo sélectionnée'}
                className="w-full h-full object-contain"
              />
              {analyzing && (
                <div className="absolute inset-0 bg-[#052E22]/75 backdrop-blur-[2px] flex flex-col items-center justify-center text-white p-6 text-center gap-3">
                  <Loader2 className="w-9 h-9 text-[#FDE047] animate-spin" />
                  <div className="font-semibold text-sm">{t.visionAnalyzingTitle}</div>
                  <div className="text-xs text-white/80 max-w-xs">
                    {t.visionAnalyzingSubtitle}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2EBE6] dark:border-[#223B32]">
              <span className="text-xs font-medium text-[#475569] dark:text-[#9AB2A7]">
                {uiLanguage === 'ff' ? currentVariant.nameFf : currentVariant.nameFr}
              </span>

              <div className="flex items-center gap-2">
                {isVariantOutdated && imagePayload && (
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() =>
                      void analyzeImage(
                        imagePayload.base64,
                        imagePayload.mimeType,
                        variantId
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF3C7] dark:bg-[#D4AF37]/20 text-[#78350F] dark:text-[#FDE047] hover:bg-[#FDE68A] dark:hover:bg-[#D4AF37]/30 text-xs font-semibold transition-colors min-h-[36px]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.visionReanalyzeVariantBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F1F5F9] dark:bg-[#172B24] hover:bg-[#E2E8F0] dark:hover:bg-[#1F382F] text-[#334155] dark:text-[#E6F2EC] text-xs font-semibold transition-colors min-h-[36px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.visionClearBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right column: Bilingual Pulaar + French analysis */}
          <div className="lg:col-span-7 space-y-4">
            {analyzing && (
              <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-3 text-[#064E3B] dark:text-[#6EE7B7] font-semibold">
                  <Loader2 className="w-5 h-5 animate-spin text-[#B45309] dark:text-[#FDE047]" />
                  <span>{t.visionAnalyzingTitle}</span>
                </div>
                <p className="text-sm text-[#475569] dark:text-[#9AB2A7]">
                  {t.visionAnalyzingSubtitle}
                </p>
                <div className="space-y-2 pt-2">
                  <div className="h-4 bg-[#EEF4F1] dark:bg-[#172B24] rounded-lg w-2/3 animate-pulse" />
                  <div className="h-4 bg-[#EEF4F1] dark:bg-[#172B24] rounded-lg w-full animate-pulse" />
                  <div className="h-4 bg-[#EEF4F1] dark:bg-[#172B24] rounded-lg w-5/6 animate-pulse" />
                </div>
              </div>
            )}

            {analysisError && !analyzing && (
              <div
                role="alert"
                className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-start gap-2.5 text-sm text-red-800 dark:text-red-200">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                  <span>{analysisError}</span>
                </div>
                {imagePayload && (
                  <button
                    type="button"
                    onClick={() =>
                      void analyzeImage(
                        imagePayload.base64,
                        imagePayload.mimeType,
                        variantId
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white text-xs font-semibold hover:bg-[#053E2F] dark:hover:bg-[#10B981] min-h-[40px]"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{t.visionRetryBtn}</span>
                  </button>
                )}
              </div>
            )}

            {result && !analyzing && (
              <>
                {/* Pulaar result card */}
                <article className="bg-white dark:bg-[#10201B] border-2 border-[#064E3B]/20 dark:border-[#34D399]/35 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#064E3B] dark:text-[#6EE7B7]">
                      {t.visionResultPulaarLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      <SpeakButton
                        text={`${result.titlePulaar}. ${result.descriptionPulaar}`}
                        uiLanguage={uiLanguage}
                        variantId={result.variantId}
                        textLanguage="ff"
                        compact
                        billingToken={billingToken}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onOpenCorrectionModal(
                            `${result.titleFr} — ${result.descriptionFr}`,
                            `${result.titlePulaar} — ${result.descriptionPulaar}`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] text-[#064E3B] dark:text-[#6EE7B7] text-xs font-semibold transition-colors min-h-[36px]"
                      >
                        <BookMarked className="w-3.5 h-3.5" />
                        <span>{t.correctOrValidate}</span>
                      </button>
                    </div>
                  </div>

                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F1F1A] dark:text-[#ECFDF5]">
                    {result.titlePulaar}
                  </h2>

                  <p className="text-sm sm:text-base text-[#1E293B] dark:text-[#D1E3DA] leading-relaxed">
                    {result.descriptionPulaar}
                  </p>
                </article>

                {/* French result card */}
                <article className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#9AB2A7]">
                      {t.visionResultFrenchLabel}
                    </span>
                    <SpeakButton
                      text={`${result.titleFr}. ${result.descriptionFr}`}
                      uiLanguage={uiLanguage}
                      variantId={result.variantId}
                      textLanguage="fr"
                      compact
                      billingToken={billingToken}
                    />
                  </div>

                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F1F1A] dark:text-[#ECFDF5]">
                    {result.titleFr}
                  </h3>

                  <p className="text-sm sm:text-base text-[#334155] dark:text-[#B4C8BF] leading-relaxed">
                    {result.descriptionFr}
                  </p>
                </article>

                {/* Key Vocabulary (Pulaar · Français) */}
                {result.vocabulary.length > 0 && (
                  <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 shadow-xs space-y-3">
                    <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                      {t.visionVocabularyTitle}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {result.vocabulary.map((item, idx) => (
                        <div
                          key={`${item.pulaar}-${idx}`}
                          className="flex items-start justify-between gap-2 p-3 rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32]"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7] break-words">
                              {item.pulaar}
                            </div>
                            <div className="text-xs text-[#334155] dark:text-[#E6F2EC] mt-0.5 break-words">
                              {item.french}
                            </div>
                            {item.note && (
                              <div className="text-[11px] text-[#64748B] dark:text-[#9AB2A7] mt-1">
                                {item.note}
                              </div>
                            )}
                          </div>
                          <SpeakButton
                            text={item.pulaar}
                            uiLanguage={uiLanguage}
                            variantId={result.variantId}
                            textLanguage="ff"
                            compact
                            showReplay={false}
                            billingToken={billingToken}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Linguistic honesty / transparency note */}
                {result.confidenceLevel === 'uncertain' ? (
                  <UnverifiedInfoNotice
                    uiLanguage={uiLanguage}
                    customMessage={
                      uiLanguage === 'ff'
                        ? result.confidenceNoteFf
                        : result.confidenceNoteFr
                    }
                    onProposeVerification={() =>
                      onOpenCorrectionModal(
                        `${result.titleFr} — ${result.descriptionFr}`,
                        `${result.titlePulaar} — ${result.descriptionPulaar}`
                      )
                    }
                  />
                ) : (
                  <div className="flex items-start gap-2.5 rounded-xl bg-[#EEF4F1] dark:bg-[#152923] border border-[#064E3B]/15 dark:border-[#223B32] px-4 py-3 text-xs text-[#334155] dark:text-[#B4C8BF]">
                    {result.confidenceLevel === 'high' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#064E3B] dark:text-[#34D399] shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-4 h-4 text-[#B45309] dark:text-[#FDE047] shrink-0 mt-0.5" />
                    )}
                    <span>
                      {uiLanguage === 'ff'
                        ? result.confidenceNoteFf
                        : result.confidenceNoteFr}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        !cameraOpen && (
          <div className="bg-white dark:bg-[#10201B] border border-dashed border-[#CBD8D1] dark:border-[#2C4D41] rounded-2xl p-8 sm:p-10 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] flex items-center justify-center mx-auto mb-3">
              <Camera className="w-6 h-6" />
            </div>
            <h2 className="font-display text-base font-bold text-[#0F1F1A] dark:text-[#ECFDF5]">
              {t.visionEmptyStateTitle}
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#9AB2A7] max-w-lg mx-auto leading-relaxed">
              {t.visionEmptyStateBody}
            </p>
          </div>
        )
      )}
    </div>
  );
};
