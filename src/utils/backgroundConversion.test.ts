import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildConversionNotificationCopy,
  computeConversionTelemetry,
  createAbortError,
  dispatchWebSystemNotification,
  isAbortError,
  parseJobSnapshot,
  requestWebNotificationPermissionSafe,
  serializeJobSnapshot,
  shouldEmitProgressUpdate,
  shouldShowWebProgressNotification,
  type JobSnapshot,
  type WebNotificationLikeConstructor,
} from './backgroundConversion';

test('buildConversionNotificationCopy formats completion, cancellation, and error alerts clearly', () => {
  const ok = buildConversionNotificationCopy({
    kind: 'completed',
    filename: 'concert.flac',
    outputFilename: 'concert_5.1.ac3',
    formatLabel: '448 kbps AC3',
    sizeLabel: '18.4 MB',
  });
  assert.equal(ok.title, 'Surround X — Conversion Complete');
  assert.match(ok.body, /concert_5\.1\.ac3/);
  assert.match(ok.body, /18\.4 MB · 448 kbps AC3/);
  assert.match(ok.body, /ready to access and play/i);

  const cancelled = buildConversionNotificationCopy({
    kind: 'cancelled',
    filename: 'concert.flac',
  });
  assert.equal(cancelled.title, 'Surround X — Conversion Cancelled');
  assert.match(cancelled.body, /concert\.flac/);

  const err = buildConversionNotificationCopy({
    kind: 'error',
    filename: 'broken.mp3',
    errorMessage: 'Corrupt stream header',
  });
  assert.equal(err.title, 'Surround X — Conversion Failed');
  assert.equal(err.body, 'Corrupt stream header');
});

test('shouldEmitProgressUpdate and shouldShowWebProgressNotification throttle redundant ticks cleanly', () => {
  assert.equal(
    shouldEmitProgressUpdate({
      prevProgress: 10,
      nextProgress: 10,
      prevTimestampMs: 1000,
      nextTimestampMs: 1200,
    }),
    false,
  );
  assert.equal(
    shouldEmitProgressUpdate({
      prevProgress: 10,
      nextProgress: 11,
      prevTimestampMs: 1000,
      nextTimestampMs: 1150,
    }),
    false,
  );
  assert.equal(
    shouldEmitProgressUpdate({
      prevProgress: 10,
      nextProgress: 12,
      prevTimestampMs: 1000,
      nextTimestampMs: 1150,
    }),
    true,
  );
  assert.equal(
    shouldEmitProgressUpdate({
      prevProgress: 10,
      nextProgress: 11,
      prevTimestampMs: 1000,
      nextTimestampMs: 1600,
    }),
    true,
  );
  assert.equal(
    shouldEmitProgressUpdate({
      prevProgress: 99,
      nextProgress: 100,
      prevTimestampMs: 1000,
      nextTimestampMs: 1010,
    }),
    true,
  );

  // Web status bar progress updates are sparser (minStepPct 10, minIntervalMs 2500)
  assert.equal(
    shouldShowWebProgressNotification({
      prevProgress: 10,
      nextProgress: 15,
      prevTimestampMs: 1000,
      nextTimestampMs: 2000,
    }),
    false,
  );
  assert.equal(
    shouldShowWebProgressNotification({
      prevProgress: 10,
      nextProgress: 20,
      prevTimestampMs: 1000,
      nextTimestampMs: 2000,
    }),
    true,
  );
});

test('serializeJobSnapshot and parseJobSnapshot round-trip safely and reject malformed payloads', () => {
  const snap: JobSnapshot = {
    jobId: 'job-42',
    status: 'completed',
    filename: 'symphony.wav',
    outputFilename: 'symphony_5.1.ac3',
    formatLabel: '640 kbps AC3',
    sizeLabel: '24.2 MB',
    progressPct: 100,
    message: 'Done',
    updatedAt: 1700000000000,
  };

  const parsed = parseJobSnapshot(serializeJobSnapshot(snap));
  assert.deepEqual(parsed, snap);
  assert.equal(parseJobSnapshot(null), null);
  assert.equal(parseJobSnapshot('{not valid json'), null);
  assert.equal(parseJobSnapshot(JSON.stringify({ status: 'completed' })), null);
});

test('createAbortError and isAbortError identify cancelled conversions accurately', () => {
  const abortErr = createAbortError();
  assert.equal(isAbortError(abortErr), true);
  assert.equal(isAbortError(new Error('FFmpeg crash')), false);
  assert.equal(isAbortError(null), false);
});

test('computeConversionTelemetry formats elapsed and remaining ETA cleanly', () => {
  const early = computeConversionTelemetry(6, 300);
  assert.equal(early.elapsedLabel, '0:00');
  assert.equal(early.etaLabel, 'Estimating...');

  const mid = computeConversionTelemetry(50, 4000);
  assert.equal(mid.elapsedLabel, '0:04');
  assert.equal(mid.etaLabel, '~0:04 left');

  const throughputEta = computeConversionTelemetry(28, 12000, 18500);
  assert.equal(throughputEta.elapsedLabel, '0:12');
  assert.equal(throughputEta.etaLabel, '~0:19 left');

  const hourEta = computeConversionTelemetry(20, 3665_000, 3725_000);
  assert.equal(hourEta.elapsedLabel, '1:01:05');
  assert.equal(hourEta.etaLabel, '~1:02:05 left');

  const done = computeConversionTelemetry(100, 2450);
  assert.equal(done.elapsedLabel, '0:02');
  assert.equal(done.etaLabel, '2.5s total');
});

test('dispatchWebSystemNotification sends silent progress and single alert notifications and safely falls back on Android Chrome', async () => {
  const calls: Array<{ title: string; options: NotificationOptions | undefined }> = [];
  let closed = false;

  class MockNotification {
    static permission: NotificationPermission = 'granted';
    onclick: ((ev?: unknown) => void) | null = null;
    constructor(title: string, options?: NotificationOptions) {
      calls.push({ title, options });
    }
    close() {
      closed = true;
    }
  }

  const progressHandle = await dispatchWebSystemNotification(
    {
      title: 'Surround X — Converting track.wav',
      body: 'Encoding 5.1 AC3 (40%)',
      tag: 'surroundx-conversion-progress',
      silent: true,
    },
    { NotificationCtor: MockNotification as unknown as WebNotificationLikeConstructor },
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].options?.silent, true);
  assert.equal(calls[0].options?.tag, 'surroundx-conversion-progress');
  progressHandle?.close();
  assert.equal(closed, true);

  // Chrome on Android throws TypeError on `new Notification(...)` and expects ServiceWorkerRegistration.showNotification
  const swCalls: Array<{ title: string; options: NotificationOptions | undefined }> = [];
  class ThrowingNotification {
    static permission: NotificationPermission = 'granted';
    constructor() {
      throw new TypeError('Illegal constructor');
    }
  }

  const swHandle = await dispatchWebSystemNotification(
    {
      title: 'Surround X — Conversion Complete',
      body: 'track_5.1.ac3 is ready.',
      tag: 'surroundx-conversion-alert-job1',
      silent: false,
    },
    {
      NotificationCtor: ThrowingNotification as unknown as WebNotificationLikeConstructor,
      getServiceWorkerRegistration: async () => ({
        showNotification: async (title, options) => {
          swCalls.push({ title, options });
        },
        getNotifications: async () => [],
      }),
    },
  );

  assert.ok(swHandle);
  assert.equal(swCalls.length, 1);
  assert.equal(swCalls[0].options?.silent, false);
  assert.equal(swCalls[0].options?.tag, 'surroundx-conversion-alert-job1');
});

test('requestWebNotificationPermissionSafe handles Promise, callback, and unsupported APIs safely', async () => {
  const unsupported = await requestWebNotificationPermissionSafe(undefined);
  assert.equal(unsupported, 'unsupported');

  const promiseCtor = {
    permission: 'default' as NotificationPermission,
    requestPermission: async () => 'granted' as NotificationPermission,
  } as unknown as WebNotificationLikeConstructor;
  assert.equal(await requestWebNotificationPermissionSafe(promiseCtor), 'granted');

  const callbackCtor = {
    permission: 'default' as NotificationPermission,
    requestPermission: (cb?: (perm: NotificationPermission) => void) => {
      cb?.('denied');
    },
  } as unknown as WebNotificationLikeConstructor;
  assert.equal(await requestWebNotificationPermissionSafe(callbackCtor), 'denied');
});
