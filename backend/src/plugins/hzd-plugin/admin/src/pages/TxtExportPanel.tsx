import { Box, Button, Flex, Typography } from '@strapi/design-system';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';
import { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import styled, { keyframes } from 'styled-components';

import { getTranslation } from '../utils/getTranslation';

type ExportPhase = 'idle' | 'users' | 'dogs' | 'breeders' | 'done' | 'error';

interface ExportCounts {
  processed: number;
  total: number;
}

interface TxtExportStatus {
  phase: ExportPhase;
  users: ExportCounts;
  dogs: ExportCounts;
  breeders: ExportCounts;
  fileName: string | null;
  error: string | null;
  durationMs: number | null;
}

const STEP_ORDER: Array<'users' | 'dogs' | 'breeders'> = [
  'users',
  'dogs',
  'breeders',
];

const RUNNING_PHASES: ExportPhase[] = ['users', 'dogs', 'breeders'];

function emptyCounts(): ExportCounts {
  return { processed: 0, total: 0 };
}

const IDLE_STATUS: TxtExportStatus = {
  phase: 'idle',
  users: emptyCounts(),
  dogs: emptyCounts(),
  breeders: emptyCounts(),
  fileName: null,
  error: null,
  durationMs: null,
};

const shimmer = keyframes`
  0% { background-position: -40% 0; }
  100% { background-position: 140% 0; }
`;

const BarTrack = styled.div`
  width: 100%;
  height: 8px;
  overflow: hidden;
  border-radius: 4px;
  background: #dcdce4;
`;

const BarFill = styled.div<{ $percent: number; $active: boolean; $indeterminate: boolean }>`
  height: 100%;
  width: ${({ $percent, $indeterminate }) => ($indeterminate ? 40 : $percent)}%;
  border-radius: 4px;
  background-color: #4945ff;
  background-image: ${({ $active, $indeterminate }) =>
    $active && !$indeterminate
      ? 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 100%)'
      : 'none'};
  background-repeat: no-repeat;
  background-size: 40% 100%;
  transition: ${({ $indeterminate }) => ($indeterminate ? 'none' : 'width 240ms ease')};
  animation: ${({ $active }) => ($active ? shimmer : 'none')} 1.1s linear infinite;
`;

function asCounts(value: unknown): ExportCounts {
  if (!value || typeof value !== 'object') {
    return emptyCounts();
  }
  const counts = value as Partial<ExportCounts>;
  return {
    processed: typeof counts.processed === 'number' ? counts.processed : 0,
    total: typeof counts.total === 'number' ? counts.total : 0,
  };
}

function normalizeStatus(value: unknown): TxtExportStatus | null {
  const source = (value && typeof value === 'object'
    ? (value as { status?: unknown }).status ?? value
    : null) as Partial<TxtExportStatus> | null
  if (!source || typeof source.phase !== 'string') {
    return null;
  }
  return {
    phase: source.phase as ExportPhase,
    users: asCounts(source.users),
    dogs: asCounts(source.dogs),
    breeders: asCounts(source.breeders),
    fileName: typeof source.fileName === 'string' ? source.fileName : null,
    error: typeof source.error === 'string' ? source.error : null,
    durationMs: typeof source.durationMs === 'number' ? source.durationMs : null,
  };
}

function isRunningPhase(phase: ExportPhase) {
  return RUNNING_PHASES.includes(phase);
}

function readErrorMessage(error: unknown): string {
  const data = (error as {
    response?: { data?: { error?: { message?: string }; message?: string } };
    message?: string;
  });
  return data?.response?.data?.error?.message
    ?? data?.response?.data?.message
    ?? data?.message
    ?? '';
}

function percentFor(counts: ExportCounts, finished: boolean) {
  if (counts.total <= 0) {
    return finished ? 100 : 0;
  }
  return Math.min(100, Math.round((counts.processed / counts.total) * 100));
}

function ExportProgressBar({
  label,
  counts,
  active,
  finished,
}: {
  label: string;
  counts: ExportCounts;
  active: boolean;
  finished: boolean;
}) {
  const indeterminate = active && counts.total === 0;
  const percent = percentFor(counts, finished);
  const label2 = indeterminate
    ? '…'
    : `${counts.processed} / ${counts.total} (${percent}%)`;

  return (
    <Box width="100%">
      <Flex justifyContent="space-between">
        <Typography fontWeight="bold">{label}</Typography>
        <Typography textColor="neutral600">{label2}</Typography>
      </Flex>
      <Box paddingTop={2}>
        <BarTrack>
          <BarFill
            $percent={percent}
            $active={active}
            $indeterminate={indeterminate}
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={Math.max(counts.total, 0)}
            aria-valuenow={counts.processed}
          />
        </BarTrack>
      </Box>
    </Box>
  );
}

const TxtExportPanel = () => {
  const { formatMessage } = useIntl();
  const { get, post } = useFetchClient();
  const { toggleNotification } = useNotification();
  const [status, setStatus] = useState<TxtExportStatus>(IDLE_STATUS);
  const [starting, setStarting] = useState(false);
  const [aborting, setAborting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const previousPhaseRef = useRef<ExportPhase>('idle');

  const isRunning = isRunningPhase(status.phase);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await get('/hzd-plugin/txt-export/status');
        const nextStatus = normalizeStatus(response.data);
        if (!cancelled && nextStatus) {
          setStatus(nextStatus);
          previousPhaseRef.current = nextStatus.phase;
        }
      } catch {
        // Status ist optional, solange noch kein Lauf existiert.
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [get]);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }
    const timer = window.setInterval(async () => {
      try {
        const response = await get('/hzd-plugin/txt-export/status');
        const nextStatus = normalizeStatus(response.data);
        if (nextStatus) {
          setStatus(nextStatus);
        }
      } catch {
        // Der nächste Poll versucht es erneut.
      }
    }, 300);
    return () => window.clearInterval(timer);
  }, [get, isRunning]);

  useEffect(() => {
    const previous = previousPhaseRef.current;
    previousPhaseRef.current = status.phase;
    if (!isRunningPhase(previous)) {
      return;
    }
    if (status.phase === 'done') {
      toggleNotification({
        type: 'success',
        message: formatMessage({
          id: getTranslation('txtExport.success'),
          defaultMessage:
            'Der TXT-Export wurde erstellt: {users} Benutzer, {dogs} Hunde, {breeders} Züchter.',
        }, {
          users: status.users.processed,
          dogs: status.dogs.processed,
          breeders: status.breeders.processed,
        }),
      });
    }
    if (status.phase === 'error') {
      toggleNotification({
        type: 'danger',
        message: status.error
          || formatMessage({
            id: getTranslation('txtExport.error'),
            defaultMessage: 'Der TXT-Export konnte nicht erstellt werden.',
          }),
      });
    }
  }, [formatMessage, status, toggleNotification]);

  const handleStart = async () => {
    try {
      setStarting(true);
      setStatus({ ...IDLE_STATUS, phase: 'users' });
      const response = await post('/hzd-plugin/txt-export', {});
      const nextStatus = normalizeStatus(response.data);
      if (nextStatus) {
        setStatus(nextStatus);
      }
    } catch (error) {
      const data = (error as { response?: { data?: unknown } }).response?.data;
      const nextStatus = normalizeStatus(data) ?? normalizeStatus((error as { data?: unknown }).data);
      if (nextStatus) {
        setStatus(nextStatus);
        return;
      }
      setStatus(IDLE_STATUS);
      toggleNotification({
        type: 'danger',
        message: readErrorMessage(error)
          || formatMessage({
            id: getTranslation('txtExport.error'),
            defaultMessage: 'Der TXT-Export konnte nicht gestartet werden.',
          }),
      });
    } finally {
      setStarting(false);
    }
  };

  const handleAbort = async () => {
    try {
      setAborting(true);
      await post('/hzd-plugin/txt-export/abort', {});
    } catch (error) {
      toggleNotification({
        type: 'danger',
        message: readErrorMessage(error)
          || formatMessage({
            id: getTranslation('txtExport.abortError'),
            defaultMessage: 'Der Export konnte nicht abgebrochen werden.',
          }),
      });
    } finally {
      setAborting(false);
    }
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const response = await get('/hzd-plugin/txt-export/download', {
        responseType: 'blob',
      } as { responseType: 'blob' });
      const payload = response.data;
      const blob = payload instanceof Blob
        ? payload
        : new Blob([payload], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = status.fileName || 'HZD-TXT-Export.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      toggleNotification({
        type: 'danger',
        message: readErrorMessage(error)
          || formatMessage({
            id: getTranslation('txtExport.downloadError'),
            defaultMessage: 'Die ZIP-Datei konnte nicht heruntergeladen werden.',
          }),
      });
    } finally {
      setDownloading(false);
    }
  };

  const stepLabels: Record<'users' | 'dogs' | 'breeders', string> = {
    users: formatMessage({
      id: getTranslation('txtExport.stepUsers'),
      defaultMessage: 'Benutzer',
    }),
    dogs: formatMessage({
      id: getTranslation('txtExport.stepDogs'),
      defaultMessage: 'Hunde',
    }),
    breeders: formatMessage({
      id: getTranslation('txtExport.stepBreeders'),
      defaultMessage: 'Züchter',
    }),
  };

  const stepFinished = (step: 'users' | 'dogs' | 'breeders') => {
    if (status.phase === 'done' || status.phase === 'error') {
      return true;
    }
    if (status.phase === 'idle') {
      return false;
    }
    return STEP_ORDER.indexOf(status.phase) > STEP_ORDER.indexOf(step);
  };

  const canDownload = (status.phase === 'done' || status.phase === 'error');

  return (
    <Box
      background="neutral0"
      borderColor="neutral150"
      hasRadius
      padding={6}
      shadow="tableShadow"
      width="100%"
    >
      <Flex direction="column" alignItems="flex-start" gap={4}>
        <Box>
          <Typography tag="h2" variant="beta">
            {formatMessage({
              id: getTranslation('txtExport.title'),
              defaultMessage: 'TXT-Export',
            })}
          </Typography>
          <Box paddingTop={2}>
            <Typography textColor="neutral600">
              {formatMessage({
                id: getTranslation('txtExport.description'),
                defaultMessage:
                  'Erstellt eine ZIP-Datei mit den CSV-Dateien Benutzer, Hunde und Züchter. Zeilen werden nach documentId sortiert; Relationen zeigen den Anzeigenamen des referenzierten Objekts.',
              })}
            </Typography>
          </Box>
        </Box>

        <Flex direction="column" alignItems="stretch" gap={4} width="100%">
          {STEP_ORDER.map((step) => (
            <ExportProgressBar
              key={step}
              label={stepLabels[step]}
              counts={status[step]}
              active={status.phase === step}
              finished={stepFinished(step)}
            />
          ))}
        </Flex>

        <Flex gap={2}>
          <Button
            type="button"
            loading={starting}
            disabled={isRunning || starting}
            onClick={handleStart}
          >
            {formatMessage({
              id: getTranslation('txtExport.button'),
              defaultMessage: 'TXT-Export starten',
            })}
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={aborting}
            disabled={!isRunning || aborting}
            onClick={handleAbort}
          >
            {formatMessage({
              id: getTranslation('txtExport.abort'),
              defaultMessage: 'Abbruch',
            })}
          </Button>
          {canDownload && (
            <Button
              type="button"
              variant="secondary"
              loading={downloading}
              onClick={handleDownload}
            >
              {formatMessage({
                id: getTranslation('txtExport.download'),
                defaultMessage: 'ZIP herunterladen',
              })}
            </Button>
          )}
        </Flex>

        {status.phase === 'done' && status.durationMs !== null && (
          <Typography textColor="neutral600">
            {formatMessage(
              {
                id: getTranslation('txtExport.finished'),
                defaultMessage: 'Fertig in {duration} ms ({file})',
              },
              { duration: status.durationMs, file: status.fileName || '…' },
            )}
          </Typography>
        )}
      </Flex>
    </Box>
  );
};

export { TxtExportPanel };
