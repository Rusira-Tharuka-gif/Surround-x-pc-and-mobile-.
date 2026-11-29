import { Capacitor, registerPlugin } from '@capacitor/core';

export type BackgroundJobStatus = 'idle' | 'converting' | 'completed' | 'error' | 'cancelled';

export interface SurroundDesktopBridge {
  platform: string;
  isElectron: boolean;
  notifyConversionState?: (state: {
    status: BackgroundJobStatus;
    filename?: string;
    progressPct?: number;
    outputFilename?: string;
    formatLabel?: string;
    sizeLabel?: string;
    message?: string;
  }) => void;
  showWindow?: () => Promise<void>;
}

export interface BackgroundConversionNativePlugin {
  ensureNotificationPermission(): Promise<{ granted: boolean }>;
  startConversion(options: {
    jobId: string;
    filename: string;
    phaseLabel: string;
    progress: number;
  }): Promise<void>;
  updateProgress(options: {
    jobId: string;
    filename: string;
    phaseLabel: string;
    progress: number;
  }): Promise<void>;
  completeConversion(options: {
    jobId: string;
    title: string;
    body: string;
  }): Promise<void>;
  failConversion(options: {
    jobId: string;
    title: string;
    body: string;
    cancelled: boolean;
  }): Promise<void>;
  beginSaveOutput(options: {
    filename: string;
    mimeType: string;
    totalBytes: number;
  }): Promise<{ transferId: string }>;
  appendSaveChunk(options: {
    transferId: string;
    base64Chunk: string;
  }): Promise<{ bytesWritten: number }>;
  finishSaveOutput(options: {
    transferId: string;
    filename: string;
    mimeType: string;
  }): Promise<{
    savedPath: string;
    contentUri: string;
    shareUri?: string;
    locationLabel: string;
    sizeBytes: number;
  }>;
  abortSaveOutput(options: { transferId: string }): Promise<void>;
  shareOutputFile(options: {
    contentUri: string;
    filename: string;
    mimeType: string;
  }): Promise<void>;
  openOutputFile(options: {
    contentUri: string;
    filename: string;
    mimeType: string;
  }): Promise<void>;
}

export const BackgroundConversionPlugin = registerPlugin<BackgroundConversionNativePlugin>(
  'BackgroundConversion',
);

export interface ConversionAlertState {
  id: string;
  kind: 'completed' | 'error' | 'cancelled';
  title: string;
  body: string;
  outputFilename?: string;
  timestamp: number;
}

export interface JobSnapshot {
  jobId: string;
  status: BackgroundJobStatus;
  filename: string;
  outputFilename?: string;
  formatLabel?: string;
  sizeLabel?: string;
  progressPct: number;
  message?: string;
  updatedAt: number;
}

const SNAPSHOT_STORAGE_KEY = 'surroundx.background.job.v1';

export function createAbortError(message = 'Audio conversion was cancelled.'): Error {
  const err = new Error(message);
  err.name = 'AbortError';
  return err;
}

export function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { name?: string; message?: string };
  return (
    record.name === 'AbortError' ||
    (typeof record.message === 'string' && /conversion was cancelled/i.test(record.message))
  );
}

export function buildConversionNotificationCopy(params: {
  kind: 'completed' | 'error' | 'cancelled';
  filename: string;
  outputFilename?: string;
  formatLabel?: string;
  sizeLabel?: string;
  errorMessage?: string;
}): { title: string; body: string } {
  const { kind, filename, outputFilename, formatLabel, sizeLabel, errorMessage } = params;

  if (kind === 'completed') {
    const targetName = outputFilename || filename || 'Audio file';
    const details = [sizeLabel, formatLabel].filter(Boolean).join(' · ');
    return {
      title: 'Surround X — Conversion Complete',
      body: details
        ? `${targetName} (${details}) is ready to access and play.`
        : `${targetName} is ready to access and play.`,
    };
  }

  if (kind === 'cancelled') {
    return {
      title: 'Surround X — Conversion Cancelled',
      body: filename ? `Stopped processing ${filename}.` : 'Audio conversion was cancelled.',
    };
  }

  return {
    title: 'Surround X — Conversion Failed',
    body: errorMessage || `Unable to finish converting ${filename || 'audio file'}.`,
  };
}

export function shouldEmitProgressUpdate(params: {
  prevProgress: number;
  nextProgress: number;
  prevTimestampMs: number;
  nextTimestampMs: number;
  minStepPct?: number;
  minIntervalMs?: number;
}): boolean {
  const {
    prevProgress,
    nextProgress,
    prevTimestampMs,
    nextTimestampMs,
    minStepPct = 2,
    minIntervalMs = 450,
  } = params;

  const clampedNext = Math.max(0, Math.min(100, Math.round(nextProgress)));
  const clampedPrev = Math.max(0, Math.min(100, Math.round(prevProgress)));

  if (clampedNext <= clampedPrev) return false;
  if (clampedNext === 100 && clampedPrev < 100) return true;
  if (clampedNext - clampedPrev >= minStepPct) return true;
  if (nextTimestampMs - prevTimestampMs >= minIntervalMs) return true;
  return false;
}

export function formatElapsedCompact(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface ConversionTelemetry {
  elapsedLabel: string;
  etaLabel: string;
}

export function computeConversionTelemetry(
  progressPct: number,
  elapsedMs: number,
  estimatedRemainingMs?: number | null,
): ConversionTelemetry {
  const safeElapsed = Math.max(0, elapsedMs);
  const elapsedLabel = formatElapsedCompact(safeElapsed);

  if (progressPct >= 100) {
    return {
      elapsedLabel,
      etaLabel: `${(safeElapsed / 1000).toFixed(1)}s total`,
    };
  }

  if (
    typeof estimatedRemainingMs === 'number' &&
    Number.isFinite(estimatedRemainingMs) &&
    estimatedRemainingMs > 0
  ) {
    const remSec = Math.max(1, Math.ceil(estimatedRemainingMs / 1000));
    return {
      elapsedLabel,
      etaLabel: `~${formatElapsedCompact(remSec * 1000)} left`,
    };
  }

  if (progressPct < 12 || safeElapsed < 600) {
    return {
      elapsedLabel,
      etaLabel: 'Estimating...',
    };
  }

  const remainingMs = Math.max(0, (safeElapsed * (100 - progressPct)) / progressPct);
  const remSec = Math.max(1, Math.ceil(remainingMs / 1000));
  return {
    elapsedLabel,
    etaLabel: `~${formatElapsedCompact(remSec * 1000)} left`,
  };
}

export function serializeJobSnapshot(snapshot: JobSnapshot): string {
  return JSON.stringify(snapshot);
}

export function parseJobSnapshot(raw: string | null | undefined): JobSnapshot | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<JobSnapshot>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.jobId !== 'string') {
      return null;
    }
    return {
      jobId: parsed.jobId,
      status:
        parsed.status === 'converting' ||
        parsed.status === 'completed' ||
        parsed.status === 'error' ||
        parsed.status === 'cancelled'
          ? parsed.status
          : 'idle',
      filename: typeof parsed.filename === 'string' ? parsed.filename : '',
      outputFilename: typeof parsed.outputFilename === 'string' ? parsed.outputFilename : undefined,
      formatLabel: typeof parsed.formatLabel === 'string' ? parsed.formatLabel : undefined,
      sizeLabel: typeof parsed.sizeLabel === 'string' ? parsed.sizeLabel : undefined,
      progressPct: Number.isFinite(parsed.progressPct) ? Number(parsed.progressPct) : 0,
      message: typeof parsed.message === 'string' ? parsed.message : undefined,
      updatedAt: Number.isFinite(parsed.updatedAt) ? Number(parsed.updatedAt) : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveJobSnapshot(snapshot: JobSnapshot): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(SNAPSHOT_STORAGE_KEY, serializeJobSnapshot(snapshot));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadJobSnapshot(): JobSnapshot | null {
  try {
    if (typeof sessionStorage !== 'undefined') {
      return parseJobSnapshot(sessionStorage.getItem(SNAPSHOT_STORAGE_KEY));
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function clearJobSnapshot(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(SNAPSHOT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function getDesktopBridge(): SurroundDesktopBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as { surroundDesktop?: SurroundDesktopBridge };
  return win.surroundDesktop?.isElectron ? win.surroundDesktop : null;
}

function isAndroidNative(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export function getRuntimeEnvironmentLabel(): 'windows-desktop' | 'android-native' | 'web' {
  if (getDesktopBridge()) return 'windows-desktop';
  if (isAndroidNative()) return 'android-native';
  return 'web';
}

export function shouldShowWebProgressNotification(params: {
  prevProgress: number;
  nextProgress: number;
  prevTimestampMs: number;
  nextTimestampMs: number;
}): boolean {
  return shouldEmitProgressUpdate({
    ...params,
    minStepPct: 10,
    minIntervalMs: 2500,
  });
}

export interface WebNotificationHandle {
  close: () => void;
}

export interface WebNotificationLikeConstructor {
  permission: NotificationPermission;
  requestPermission?: (
    deprecatedCallback?: (permission: NotificationPermission) => void,
  ) => Promise<NotificationPermission> | void;
  new (title: string, options?: NotificationOptions): {
    close?: () => void;
    onclick?: ((ev?: unknown) => void) | null;
  };
}

export interface ServiceWorkerRegistrationLike {
  showNotification: (title: string, options?: NotificationOptions) => Promise<void>;
  getNotifications?: (filter?: { tag?: string }) => Promise<Array<{ close?: () => void }>>;
}

export interface WebNotificationEnvironment {
  NotificationCtor?: WebNotificationLikeConstructor;
  getServiceWorkerRegistration?: () => Promise<ServiceWorkerRegistrationLike | undefined>;
  focusWindow?: () => void;
}

export async function requestWebNotificationPermissionSafe(
  notifCtor?: WebNotificationLikeConstructor,
): Promise<NotificationPermission | 'unsupported'> {
  const ctor =
    notifCtor ??
    (typeof Notification !== 'undefined'
      ? (Notification as unknown as WebNotificationLikeConstructor)
      : undefined);

  if (!ctor) return 'unsupported';
  if (ctor.permission === 'granted' || ctor.permission === 'denied') {
    return ctor.permission;
  }
  if (typeof ctor.requestPermission !== 'function') {
    return ctor.permission;
  }

  try {
    return await new Promise<NotificationPermission>((resolve) => {
      let settled = false;
      const done = (perm: NotificationPermission) => {
        if (!settled) {
          settled = true;
          resolve(perm);
        }
      };

      const maybePromise = ctor.requestPermission?.((perm) => done(perm));
      if (maybePromise && typeof (maybePromise as Promise<NotificationPermission>).then === 'function') {
        (maybePromise as Promise<NotificationPermission>)
          .then((perm) => done(perm))
          .catch(() => done(ctor.permission));
      } else if (ctor.requestPermission && ctor.requestPermission.length === 0) {
        done(ctor.permission);
      }
    });
  } catch {
    return ctor.permission;
  }
}

export async function dispatchWebSystemNotification(
  params: {
    title: string;
    body: string;
    tag: string;
    silent: boolean;
    icon?: string;
  },
  env?: WebNotificationEnvironment,
): Promise<WebNotificationHandle | null> {
  const ctor =
    env?.NotificationCtor ??
    (typeof Notification !== 'undefined'
      ? (Notification as unknown as WebNotificationLikeConstructor)
      : undefined);

  if (!ctor || ctor.permission !== 'granted') {
    return null;
  }

  const options: NotificationOptions = {
    body: params.body,
    icon: params.icon ?? '/assets/aistudio/surround_x_emblem.png',
    tag: params.tag,
    silent: params.silent,
  };

  try {
    const notif = new ctor(params.title, options);
    notif.onclick = () => {
      try {
        env?.focusWindow?.();
        if (!env?.focusWindow && typeof window !== 'undefined') {
          window.focus();
        }
      } catch {
        // Ignore window focus restrictions
      }
      try {
        notif.close?.();
      } catch {
        // Ignore close errors
      }
    };
    return {
      close: () => {
        try {
          notif.close?.();
        } catch {
          // Ignore close errors
        }
      },
    };
  } catch {
    // Chrome on Android and Android WebView throw TypeError: Illegal constructor on `new Notification(...)`
    // and require `ServiceWorkerRegistration.showNotification(...)`.
    try {
      const reg = env?.getServiceWorkerRegistration
        ? await env.getServiceWorkerRegistration()
        : typeof navigator !== 'undefined' && navigator.serviceWorker?.getRegistration
          ? await navigator.serviceWorker.getRegistration()
          : undefined;

      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(params.title, options);
        return {
          close: () => {
            try {
              void reg.getNotifications?.({ tag: params.tag }).then((list) => {
                for (const item of list) {
                  item.close?.();
                }
              });
            } catch {
              // Ignore ServiceWorker notification cleanup errors
            }
          },
        };
      }
    } catch {
      // Ignore ServiceWorker notification errors
    }
    return null;
  }
}

class BackgroundConversionManager {
  private activeJobId: string | null = null;
  private lastEmitPct = -1;
  private lastEmitTime = 0;
  private lastWebProgressEmitPct = -1;
  private lastWebProgressEmitTime = 0;
  private activeWebProgressHandle: WebNotificationHandle | null = null;
  private alertedJobIds = new Set<string>();

  startJob(params: {
    jobId: string;
    filename: string;
    formatLabel: string;
    phaseLabel: string;
  }): void {
    const { jobId, filename, formatLabel, phaseLabel } = params;
    this.activeJobId = jobId;
    this.lastEmitPct = 0;
    this.lastEmitTime = Date.now();
    this.lastWebProgressEmitPct = 0;
    this.lastWebProgressEmitTime = this.lastEmitTime;
    this.dismissWebProgressNotification();

    saveJobSnapshot({
      jobId,
      status: 'converting',
      filename,
      formatLabel,
      progressPct: 0,
      updatedAt: Date.now(),
    });

    const desktop = getDesktopBridge();
    if (desktop?.notifyConversionState) {
      desktop.notifyConversionState({
        status: 'converting',
        filename,
        progressPct: 0,
        formatLabel,
      });
    }

    if (isAndroidNative()) {
      void BackgroundConversionPlugin.ensureNotificationPermission()
        .then((res) => {
          if (res?.granted && this.activeJobId === jobId) {
            return BackgroundConversionPlugin.updateProgress({
              jobId,
              filename,
              phaseLabel,
              progress: Math.max(0, this.lastEmitPct),
            });
          }
          return undefined;
        })
        .catch(() => undefined);

      void BackgroundConversionPlugin.startConversion({
        jobId,
        filename,
        phaseLabel,
        progress: 0,
      }).catch(() => undefined);
    } else if (!desktop) {
      void this.ensureWebPermissionAndStartProgress(jobId, filename, phaseLabel);
    }
  }

  private async ensureWebPermissionAndStartProgress(
    jobId: string,
    filename: string,
    phaseLabel: string,
  ): Promise<void> {
    const permission = await requestWebNotificationPermissionSafe();
    if (permission !== 'granted' || this.activeJobId !== jobId) return;

    const handle = await dispatchWebSystemNotification({
      title: `Surround X — Converting ${filename}`,
      body: `${phaseLabel} (0%)`,
      tag: 'surroundx-conversion-progress',
      silent: true,
    });

    if (this.activeJobId === jobId) {
      this.activeWebProgressHandle = handle;
    } else {
      handle?.close();
    }
  }

  updateProgress(params: {
    jobId: string;
    filename: string;
    formatLabel: string;
    phaseLabel: string;
    progressPct: number;
  }): void {
    const { jobId, filename, formatLabel, phaseLabel, progressPct } = params;
    if (this.activeJobId !== jobId) return;

    const now = Date.now();
    if (
      !shouldEmitProgressUpdate({
        prevProgress: this.lastEmitPct,
        nextProgress: progressPct,
        prevTimestampMs: this.lastEmitTime,
        nextTimestampMs: now,
        minStepPct: 3,
        minIntervalMs: 750,
      })
    ) {
      return;
    }

    const rounded = Math.max(0, Math.min(100, Math.round(progressPct)));
    this.lastEmitPct = rounded;
    this.lastEmitTime = now;

    saveJobSnapshot({
      jobId,
      status: 'converting',
      filename,
      formatLabel,
      progressPct: rounded,
      updatedAt: now,
    });

    const desktop = getDesktopBridge();
    if (desktop?.notifyConversionState) {
      desktop.notifyConversionState({
        status: 'converting',
        filename,
        progressPct: rounded,
        formatLabel,
      });
    } else if (isAndroidNative()) {
      void BackgroundConversionPlugin.updateProgress({
        jobId,
        filename,
        phaseLabel,
        progress: rounded,
      }).catch(() => undefined);
    } else if (
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted' &&
      shouldShowWebProgressNotification({
        prevProgress: this.lastWebProgressEmitPct,
        nextProgress: rounded,
        prevTimestampMs: this.lastWebProgressEmitTime,
        nextTimestampMs: now,
      })
    ) {
      this.lastWebProgressEmitPct = rounded;
      this.lastWebProgressEmitTime = now;
      void dispatchWebSystemNotification({
        title: `Surround X — Converting ${filename}`,
        body: `${phaseLabel} (${rounded}%)`,
        tag: 'surroundx-conversion-progress',
        silent: true,
      }).then((handle) => {
        if (this.activeJobId === jobId) {
          this.activeWebProgressHandle = handle;
        } else {
          handle?.close();
        }
      });
    }
  }

  completeJob(params: {
    jobId: string;
    filename: string;
    outputFilename: string;
    formatLabel: string;
    sizeLabel: string;
  }): ConversionAlertState {
    const { jobId, filename, outputFilename, formatLabel, sizeLabel } = params;
    const copy = buildConversionNotificationCopy({
      kind: 'completed',
      filename,
      outputFilename,
      formatLabel,
      sizeLabel,
    });

    if (this.activeJobId === jobId) {
      this.activeJobId = null;
    }
    this.dismissWebProgressNotification();

    saveJobSnapshot({
      jobId,
      status: 'completed',
      filename,
      outputFilename,
      formatLabel,
      sizeLabel,
      progressPct: 100,
      message: copy.body,
      updatedAt: Date.now(),
    });

    if (!this.alertedJobIds.has(jobId)) {
      this.alertedJobIds.add(jobId);

      const desktop = getDesktopBridge();
      if (desktop?.notifyConversionState) {
        desktop.notifyConversionState({
          status: 'completed',
          filename,
          outputFilename,
          formatLabel,
          sizeLabel,
          progressPct: 100,
        });
      } else if (isAndroidNative()) {
        void BackgroundConversionPlugin.completeConversion({
          jobId,
          title: copy.title,
          body: copy.body,
        }).catch(() => undefined);
      } else {
        void this.showWebSystemAlertNotification(jobId, copy.title, copy.body);
      }
    }

    return {
      id: jobId,
      kind: 'completed',
      title: copy.title,
      body: copy.body,
      outputFilename,
      timestamp: Date.now(),
    };
  }

  failJob(params: {
    jobId: string;
    filename: string;
    errorMessage: string;
    cancelled: boolean;
  }): ConversionAlertState {
    const { jobId, filename, errorMessage, cancelled } = params;
    const copy = buildConversionNotificationCopy({
      kind: cancelled ? 'cancelled' : 'error',
      filename,
      errorMessage,
    });

    if (this.activeJobId === jobId) {
      this.activeJobId = null;
    }
    this.dismissWebProgressNotification();

    saveJobSnapshot({
      jobId,
      status: cancelled ? 'cancelled' : 'error',
      filename,
      progressPct: 0,
      message: copy.body,
      updatedAt: Date.now(),
    });

    if (!this.alertedJobIds.has(jobId)) {
      this.alertedJobIds.add(jobId);

      const desktop = getDesktopBridge();
      if (desktop?.notifyConversionState) {
        desktop.notifyConversionState({
          status: cancelled ? 'cancelled' : 'error',
          filename,
          progressPct: 0,
          message: copy.body,
        });
      } else if (isAndroidNative()) {
        void BackgroundConversionPlugin.failConversion({
          jobId,
          title: copy.title,
          body: copy.body,
          cancelled,
        }).catch(() => undefined);
      } else if (!cancelled) {
        void this.showWebSystemAlertNotification(jobId, copy.title, copy.body);
      }
    }

    return {
      id: jobId,
      kind: cancelled ? 'cancelled' : 'error',
      title: copy.title,
      body: copy.body,
      timestamp: Date.now(),
    };
  }

  private dismissWebProgressNotification(): void {
    try {
      this.activeWebProgressHandle?.close();
    } catch {
      // Ignore close errors
    }
    this.activeWebProgressHandle = null;

    try {
      if (typeof navigator !== 'undefined' && navigator.serviceWorker?.getRegistration) {
        void navigator.serviceWorker
          .getRegistration()
          .then((reg) => reg?.getNotifications?.({ tag: 'surroundx-conversion-progress' }))
          .then((list) => {
            if (!list) return;
            for (const item of list) {
              item.close();
            }
          })
          .catch(() => undefined);
      }
    } catch {
      // Ignore ServiceWorker cleanup errors
    }
  }

  private async showWebSystemAlertNotification(
    jobId: string,
    title: string,
    body: string,
  ): Promise<void> {
    await dispatchWebSystemNotification({
      title,
      body,
      tag: `surroundx-conversion-alert-${jobId}`,
      silent: false,
    });
  }
}

export const backgroundConversionManager = new BackgroundConversionManager();
