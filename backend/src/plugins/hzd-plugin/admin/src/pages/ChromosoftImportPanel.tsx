import { Box, Button, Checkbox, Flex, Tooltip, Typography } from '@strapi/design-system';
import { Information } from '@strapi/icons';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';
import { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import styled, { keyframes } from 'styled-components';

import {
  CsImporterConfigModal,
  type ConfigSection,
} from '../components/CsImporterConfigModal';
import { getTranslation } from '../utils/getTranslation';
import {
  defaultCsImporterConfig,
  normalizeCsImporterConfig,
  type CsImporterConfig,
} from '../../../server/src/cs-importer-config';

type ImportPhase =
  | 'idle'
  | 'members'
  | 'dogs'
  | 'studDogs'
  | 'breeders'
  | 'fixedUsers'
  | 'done'
  | 'error';

type ImportStepKey = 'members' | 'dogs' | 'studDogs' | 'breeders' | 'fixedUsers';

interface ImportCounts {
  processed: number;
  total: number;
  skipped?: number;
}

interface ImportSteps {
  members: boolean;
  dogs: boolean;
  studDogs: boolean;
  breeders: boolean;
  fixedUsers: boolean;
}

interface ImportTimestamps {
  importDogs: string | null;
  importMembers: string | null;
  processedDogs: string | null;
  processedMembers: string | null;
}

interface ImportStatus {
  phase: ImportPhase;
  steps: ImportSteps;
  members: ImportCounts;
  dogs: ImportCounts;
  studDogs: ImportCounts;
  breeders: ImportCounts;
  fixedUsers: ImportCounts;
  logFileName: string | null;
  error: string | null;
  timestamps: ImportTimestamps;
}

const STEP_ORDER: ImportStepKey[] = [
  'members',
  'dogs',
  'studDogs',
  'breeders',
  'fixedUsers',
];

const DRY_RUN_LOCKED_STEPS: ImportStepKey[] = [
  'studDogs',
  'breeders',
  'fixedUsers',
];

const DEFAULT_STEPS: ImportSteps = {
  members: true,
  dogs: true,
  studDogs: true,
  breeders: true,
  fixedUsers: true,
};

const RUNNING_PHASES: ImportPhase[] = [
  'members',
  'dogs',
  'studDogs',
  'breeders',
  'fixedUsers',
];

function emptyCounts(): ImportCounts {
  return { processed: 0, total: 0, skipped: 0 };
}

function emptyTimestamps(): ImportTimestamps {
  return {
    importDogs: null,
    importMembers: null,
    processedDogs: null,
    processedMembers: null,
  };
}

const IDLE_STATUS: ImportStatus = {
  phase: 'idle',
  steps: DEFAULT_STEPS,
  members: emptyCounts(),
  dogs: emptyCounts(),
  studDogs: emptyCounts(),
  breeders: emptyCounts(),
  fixedUsers: emptyCounts(),
  logFileName: null,
  error: null,
  timestamps: emptyTimestamps(),
};

const shimmer = keyframes`
  0% { background-position: -40% 0; }
  100% { background-position: 140% 0; }
`;

const InfoButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #666687;
  cursor: help;
  line-height: 0;

  &:hover,
  &:focus-visible {
    color: #4945ff;
  }
`;

const BarTrack = styled.div`
  width: 100%;
  height: 8px;
  overflow: hidden;
  border-radius: 4px;
  background: #dcdce4;
`;

const slide = keyframes`
  0% { transform: translateX(-120%); }
  100% { transform: translateX(280%); }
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
  animation: ${({ $active, $indeterminate }) => {
    if ($indeterminate) {
      return slide;
    }
    return $active ? shimmer : 'none';
  }} 1.1s linear infinite;
`;

function asCounts(value: unknown): ImportCounts {
  if (!value || typeof value !== 'object') {
    return emptyCounts();
  }
  const counts = value as Partial<ImportCounts>;
  return {
    processed: typeof counts.processed === 'number' ? counts.processed : 0,
    total: typeof counts.total === 'number' ? counts.total : 0,
    skipped: typeof counts.skipped === 'number' ? counts.skipped : 0,
  };
}

function asTimestamp(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function asTimestamps(value: unknown): ImportTimestamps {
  if (!value || typeof value !== 'object') {
    return emptyTimestamps();
  }
  const source = value as Partial<ImportTimestamps>;
  return {
    importDogs: asTimestamp(source.importDogs),
    importMembers: asTimestamp(source.importMembers),
    processedDogs: asTimestamp(source.processedDogs),
    processedMembers: asTimestamp(source.processedMembers),
  };
}

function formatAdminTimestamp(value: string | null): string {
  if (!value) {
    return '–';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '–';
  }
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()} ${hours}:${minutes}:${seconds}`;
}

function asSteps(value: unknown): ImportSteps {
  const source = value && typeof value === 'object'
    ? value as Partial<ImportSteps>
    : {};
  return {
    members: source.members !== false,
    dogs: source.dogs !== false,
    studDogs: source.studDogs !== false,
    breeders: source.breeders !== false,
    fixedUsers: source.fixedUsers !== false,
  };
}

function normalizeStatus(value: unknown): ImportStatus | null {
  if (!value || typeof value !== 'object') {
    return null;
  }
  const status = value as Partial<ImportStatus>;
  if (typeof status.phase !== 'string') {
    return null;
  }
  return {
    phase: status.phase as ImportPhase,
    steps: asSteps(status.steps),
    members: asCounts(status.members),
    dogs: asCounts(status.dogs),
    studDogs: asCounts(status.studDogs),
    breeders: asCounts(status.breeders),
    fixedUsers: asCounts(status.fixedUsers),
    logFileName: typeof status.logFileName === 'string' ? status.logFileName : null,
    error: typeof status.error === 'string' ? status.error : null,
    timestamps: asTimestamps(
      (status as { timestamps?: unknown }).timestamps,
    ),
  };
}

function isRunningPhase(phase: ImportPhase) {
  return RUNNING_PHASES.includes(phase);
}

function readErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object' || !('response' in error)) {
    return '';
  }
  const data = (error as {
    response?: { data?: { error?: { message?: string } } };
  }).response?.data;
  return data?.error?.message ?? '';
}

function visitedCount(counts: ImportCounts) {
  return counts.processed + (counts.skipped ?? 0);
}

function percentFor(counts: ImportCounts, finished: boolean) {
  if (counts.total <= 0) {
    return finished ? 100 : 0;
  }
  return Math.min(100, Math.round((visitedCount(counts) / counts.total) * 100));
}

function progressLabel(
  counts: ImportCounts,
  percent: number,
  skippedText: string,
) {
  const base = `${counts.processed} / ${counts.total}`;
  const detail = (counts.skipped ?? 0) > 0 ? `${base}, ${skippedText}` : base;
  return `${detail} (${percent}%)`;
}

function StepInfo({ hint }: { hint: string }) {
  return (
    <Tooltip label={hint}>
      <InfoButton type="button" aria-label={hint}>
        <Information width="14" height="14" aria-hidden />
      </InfoButton>
    </Tooltip>
  );
}

function ImportProgressBar({
  label,
  hint,
  counts,
  active,
  finished,
  skippedText,
}: {
  label: string;
  hint: string;
  counts: ImportCounts;
  active: boolean;
  finished: boolean;
  skippedText: string;
}) {
  const indeterminate = active && counts.total === 0;
  const percent = percentFor(counts, finished);

  return (
    <Box width="100%">
      <Flex justifyContent="space-between">
        <Flex gap={1} alignItems="center">
          <Typography fontWeight="bold">{label}</Typography>
          <StepInfo hint={hint} />
        </Flex>
        <Typography textColor="neutral600">
          {indeterminate
            ? '…'
            : progressLabel(counts, percent, skippedText)}
        </Typography>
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
            aria-valuenow={visitedCount(counts)}
          />
        </BarTrack>
      </Box>
    </Box>
  );
}

const ChromosoftImportPanel = () => {
  const { formatMessage } = useIntl();
  const { get, post, put } = useFetchClient();
  const { toggleNotification } = useNotification();
  const [status, setStatus] = useState<ImportStatus>(IDLE_STATUS);
  const [starting, setStarting] = useState(false);
  const [aborting, setAborting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [importerConfig, setImporterConfig] = useState<CsImporterConfig>(
    defaultCsImporterConfig(),
  );
  const [configReady, setConfigReady] = useState(false);
  const [configSection, setConfigSection] = useState<ConfigSection | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);
  const [fixGroups, setFixGroups] = useState(false);
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [dryRun, setDryRun] = useState(false);
  const [steps, setSteps] = useState<ImportSteps>(DEFAULT_STEPS);
  const phaseRef = useRef<ImportPhase>('idle');
  const stepsBeforeDryRun = useRef<ImportSteps | null>(null);

  const isRunning = isRunningPhase(status.phase);
  const hasSelectedStep = STEP_ORDER.some((step) => (
    steps[step]
    && !(dryRun && DRY_RUN_LOCKED_STEPS.includes(step))
  ));

  useEffect(() => {
    if (!isRunning) {
      setAborting(false);
    }
  }, [isRunning]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const configResponse = await get('/hzd-plugin/chromosoft/importer-config');
        const loadedConfig = normalizeCsImporterConfig(
          (configResponse.data as { config?: unknown } | undefined)?.config,
        );
        if (!cancelled) {
          setImporterConfig(loadedConfig);
        }
      } catch {
        // Ohne gespeicherte Konfiguration bleiben die Standardwerte.
      } finally {
        if (!cancelled) {
          setConfigReady(true);
        }
      }
      try {
        const statusResponse = await get(
          '/hzd-plugin/chromosoft/import-strapi-daten/status',
        );
        const nextStatus = normalizeStatus(statusResponse.data);
        if (!cancelled && nextStatus) {
          setStatus(nextStatus);
          phaseRef.current = nextStatus.phase;
          if (isRunningPhase(nextStatus.phase)) {
            setSteps(nextStatus.steps);
          }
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
        const response = await get('/hzd-plugin/chromosoft/import-strapi-daten/status');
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
    const previous = phaseRef.current;
    phaseRef.current = status.phase;
    const wasRunning = isRunningPhase(previous);
    if (!wasRunning) {
      return;
    }
    if (status.phase === 'done') {
      const memberSkipped = status.members.skipped ?? 0;
      const dogSkipped = status.dogs.skipped ?? 0;
      const message = memberSkipped > 0 || dogSkipped > 0
        ? formatMessage(
          {
            id: getTranslation('chromosoft.import.successSkipped'),
            defaultMessage:
              'Chromosoft-Daten verarbeitet: {members} Mitglieder ({memberSkipped} unverändert), {dogs} Hunde ({dogSkipped} unverändert), {studDogs} Deckrüden, {breeders} Züchter, {fixedUsers} Benutzer geprüft.',
          },
          {
            members: status.members.processed,
            dogs: status.dogs.processed,
            memberSkipped,
            dogSkipped,
            studDogs: status.studDogs.processed,
            breeders: status.breeders.processed,
            fixedUsers: status.fixedUsers.processed,
          },
        )
        : formatMessage(
          {
            id: getTranslation('chromosoft.import.success'),
            defaultMessage:
              'Chromosoft-Daten verarbeitet: {members} Mitglieder, {dogs} Hunde, {studDogs} Deckrüden, {breeders} Züchter, {fixedUsers} Benutzer geprüft.',
          },
          {
            members: status.members.processed,
            dogs: status.dogs.processed,
            studDogs: status.studDogs.processed,
            breeders: status.breeders.processed,
            fixedUsers: status.fixedUsers.processed,
          },
        );
      toggleNotification({
        type: status.error ? 'warning' : 'success',
        message: status.error ? `${message} ${status.error}` : message,
      });
    }
    if (status.phase === 'error') {
      toggleNotification({
        type: 'danger',
        message:
          status.error ||
          formatMessage({
            id: getTranslation('chromosoft.import.error'),
            defaultMessage: 'Die Chromosoft-Daten konnten nicht importiert werden.',
          }),
      });
    }
  }, [formatMessage, status, toggleNotification]);

  const handleDryRunChange = (value: boolean | 'indeterminate') => {
    const next = value === true;
    setDryRun(next);
    if (next) {
      setSteps((current) => {
        stepsBeforeDryRun.current = current;
        return {
          ...current,
          studDogs: false,
          breeders: false,
          fixedUsers: false,
        };
      });
      return;
    }
    const previous = stepsBeforeDryRun.current;
    if (!previous) {
      return;
    }
    setSteps((current) => ({
      ...current,
      studDogs: previous.studDogs,
      breeders: previous.breeders,
      fixedUsers: previous.fixedUsers,
    }));
  };

  const handleImport = async () => {
    const effectiveSteps: ImportSteps = dryRun
      ? {
        ...steps,
        studDogs: false,
        breeders: false,
        fixedUsers: false,
      }
      : steps;
    try {
      setStarting(true);
      const firstStep = STEP_ORDER.find((step) => effectiveSteps[step])
        ?? 'members';
      setStatus((current) => ({
        ...IDLE_STATUS,
        phase: firstStep,
        steps: effectiveSteps,
        timestamps: current.timestamps,
      }));
      const response = await post('/hzd-plugin/chromosoft/import-strapi-daten', {
        onlyChanged,
        fixGroups,
        dryRun,
        steps: effectiveSteps,
      });
      const nextStatus = normalizeStatus(response.data);
      if (nextStatus) {
        setStatus(nextStatus);
      }
    } catch (error) {
      const responseData = (error as { response?: { data?: unknown } }).response?.data;
      const nextStatus = normalizeStatus(responseData);
      if (nextStatus) {
        setStatus(nextStatus);
        return;
      }
      setStatus((current) => ({
        ...IDLE_STATUS,
        timestamps: current.timestamps,
      }));
      toggleNotification({
        type: 'danger',
        message:
          readErrorMessage(error) ||
          formatMessage({
            id: getTranslation('chromosoft.import.error'),
            defaultMessage: 'Die Chromosoft-Daten konnten nicht importiert werden.',
          }),
      });
    } finally {
      setStarting(false);
    }
  };

  const handleAbort = async () => {
    try {
      setAborting(true);
      await post('/hzd-plugin/chromosoft/import-strapi-daten/abort', {});
    } catch (error) {
      setAborting(false);
      toggleNotification({
        type: 'danger',
        message:
          readErrorMessage(error) ||
          formatMessage({
            id: getTranslation('chromosoft.import.abortError'),
            defaultMessage: 'Der Import konnte nicht abgebrochen werden.',
          }),
      });
    }
  };

  const handleSaveConfig = async (next: CsImporterConfig) => {
    try {
      setSavingConfig(true);
      const response = await put('/hzd-plugin/chromosoft/importer-config', next);
      const saved = normalizeCsImporterConfig(
        (response.data as { config?: unknown } | undefined)?.config,
      );
      setImporterConfig(saved);
      setConfigSection(null);
      toggleNotification({
        type: 'success',
        message: formatMessage({
          id: getTranslation('chromosoft.import.config.saved'),
          defaultMessage: 'Die Feldkonfiguration wurde gespeichert.',
        }),
      });
    } catch (error) {
      toggleNotification({
        type: 'danger',
        message:
          readErrorMessage(error) ||
          formatMessage({
            id: getTranslation('chromosoft.import.config.saveError'),
            defaultMessage: 'Die Feldkonfiguration konnte nicht gespeichert werden.',
          }),
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleDownloadLog = async () => {
    try {
      setDownloading(true);
      const response = await get('/hzd-plugin/chromosoft/import-strapi-daten/log', {
        responseType: 'blob',
      } as { responseType: 'blob' });
      const payload = response.data;
      const blob =
        payload instanceof Blob
          ? payload
          : new Blob([payload], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = status.logFileName || 'import-strapi-daten.log';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      toggleNotification({
        type: 'danger',
        message:
          readErrorMessage(error) ||
          formatMessage({
            id: getTranslation('chromosoft.import.logError'),
            defaultMessage: 'Die Logdatei konnte nicht heruntergeladen werden.',
          }),
      });
    } finally {
      setDownloading(false);
    }
  };

  const stepLabels: Record<ImportStepKey, string> = {
    members: formatMessage({
      id: getTranslation('chromosoft.import.members'),
      defaultMessage: 'Verarbeite CS_Member',
    }),
    dogs: formatMessage({
      id: getTranslation('chromosoft.import.dogs'),
      defaultMessage: 'Verarbeite CS_Dog',
    }),
    studDogs: formatMessage({
      id: getTranslation('chromosoft.import.studDogs'),
      defaultMessage: 'Aktualisiere Deckrüden',
    }),
    breeders: formatMessage({
      id: getTranslation('chromosoft.import.breeders'),
      defaultMessage: 'Aktualisiere Züchter',
    }),
    fixedUsers: formatMessage({
      id: getTranslation('chromosoft.import.fixedUsers'),
      defaultMessage: 'Fixe Benutzerdaten',
    }),
  };

  const stepHints: Record<ImportStepKey, string> = {
    members: formatMessage({
      id: getTranslation('chromosoft.import.membersHint'),
      defaultMessage:
        'Schreibt die aktuelle CS_Member-Generation in Benutzer. Züchter werden nicht als Benutzer angelegt. Fehlt ein Breeder mit derselben cId, wird er angelegt.',
    }),
    dogs: formatMessage({
      id: getTranslation('chromosoft.import.dogsHint'),
      defaultMessage:
        'Schreibt die aktuelle CS_Dog-Generation in Hunde.',
    }),
    studDogs: formatMessage({
      id: getTranslation('chromosoft.import.studDogsHint'),
      defaultMessage:
        'Aktualisiert Deckrüden-Profile fruchtbarer Rüden. Besitzer ist die Relation dog.owner, sonst Dog.cOwnerId. Ein Breeder mit Rolle S wird auch angelegt, wenn für dieselbe cId schon ein Züchter (Rolle B) existiert. Bei „Fixe Gruppen“ kommt der Besitzer in die Gruppe dr-besitzer.',
    }),
    breeders: formatMessage({
      id: getTranslation('chromosoft.import.breedersHint'),
      defaultMessage:
        'Bei „Fixe Gruppen“ kommen Owner-Members von Züchtern (Rolle B) in die Gruppe zuechter und Owner-Members von Deckrüden (Rolle S) in die Gruppe dr-besitzer.',
    }),
    fixedUsers: formatMessage({
      id: getTranslation('chromosoft.import.fixedUsersHint'),
      defaultMessage:
        'Setzt publishMyData für alle Owner-Members. Nimmt sie bei „Fixe Gruppen“ in die Gruppe Züchter auf, außer CS_Member.PersonIsABreeder ist true.',
    }),
  };

  const runSteps = status.phase === 'idle' ? steps : status.steps;

  const stepFinished = (step: ImportStepKey) => {
    if (!runSteps[step] || status.phase === 'error' || status.phase === 'idle') {
      return false;
    }
    if (status.phase === 'done') {
      return true;
    }
    return STEP_ORDER.indexOf(status.phase) > STEP_ORDER.indexOf(step);
  };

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
              id: getTranslation('chromosoft.import.title'),
              defaultMessage: 'Chromosoft',
            })}
          </Typography>
          <Box paddingTop={2}>
            <Typography textColor="neutral600">
              {formatMessage({
                id: getTranslation('chromosoft.import.description'),
                defaultMessage:
                  'Verarbeitet CS_Member und CS_Dog, aktualisiert danach Deckrüden und ordnet Züchtergruppen zu.',
              })}
            </Typography>
          </Box>
        </Box>

        <Flex gap={2} wrap="wrap">
          <Button
            type="button"
            variant="secondary"
            disabled={!configReady}
            onClick={() => setConfigSection('user')}
          >
            {formatMessage({
              id: getTranslation('chromosoft.import.config.user'),
              defaultMessage: 'Felder User',
            })}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={!configReady}
            onClick={() => setConfigSection('dog')}
          >
            {formatMessage({
              id: getTranslation('chromosoft.import.config.dog'),
              defaultMessage: 'Felder Dog',
            })}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={!configReady}
            onClick={() => setConfigSection('breeder')}
          >
            {formatMessage({
              id: getTranslation('chromosoft.import.config.breeder'),
              defaultMessage: 'Felder Breeder',
            })}
          </Button>
        </Flex>

        <Flex direction="column" alignItems="flex-start" gap={2}>
          <Flex gap={2} alignItems="center">
            <Checkbox
              id="chromosoft-dry-run"
              checked={dryRun}
              disabled={isRunning}
              onCheckedChange={handleDryRunChange}
            />
            <Typography
              tag="label"
              htmlFor="chromosoft-dry-run"
            >
              {formatMessage({
                id: getTranslation('chromosoft.import.dryRun'),
                defaultMessage: 'Dry run',
              })}
            </Typography>
          </Flex>
          <Flex gap={2} alignItems="center">
            <Checkbox
              id="chromosoft-fix-groups"
              checked={fixGroups}
              disabled={isRunning}
              onCheckedChange={(value: boolean | 'indeterminate') => {
                setFixGroups(value === true);
              }}
            />
            <Typography
              tag="label"
              htmlFor="chromosoft-fix-groups"
            >
              {formatMessage({
                id: getTranslation('chromosoft.import.fixGroups'),
                defaultMessage: 'Fixe Gruppen',
              })}
            </Typography>
          </Flex>
          <Flex gap={2} alignItems="center">
            <Checkbox
              id="chromosoft-only-changed"
              checked={onlyChanged}
              disabled={isRunning}
              onCheckedChange={(value: boolean | 'indeterminate') => {
                setOnlyChanged(value === true);
              }}
            />
            <Typography
              tag="label"
              htmlFor="chromosoft-only-changed"
            >
              {formatMessage({
                id: getTranslation('chromosoft.import.onlyChanged'),
                defaultMessage: 'Nur geänderte Datensätze importieren',
              })}
            </Typography>
          </Flex>
        </Flex>

        <Flex direction="column" alignItems="stretch" gap={4} width="100%">
          {STEP_ORDER.map((step) => {
            const lockedByDryRun = dryRun
              && DRY_RUN_LOCKED_STEPS.includes(step);
            return (
            <Flex key={step} gap={3} alignItems="flex-start" width="100%">
              <Box paddingTop={1}>
                <Checkbox
                  id={`chromosoft-step-${step}`}
                  checked={lockedByDryRun ? false : steps[step]}
                  disabled={isRunning || lockedByDryRun}
                  onCheckedChange={(value: boolean | 'indeterminate') => {
                    setSteps((current) => ({
                      ...current,
                      [step]: value === true,
                    }));
                  }}
                />
              </Box>
              <Box style={{ flex: 1, opacity: runSteps[step] ? 1 : 0.45 }}>
                <ImportProgressBar
                  label={stepLabels[step]}
                  hint={stepHints[step]}
                  counts={status[step]}
                  active={status.phase === step}
                  finished={stepFinished(step)}
                  skippedText={formatMessage(
                    {
                      id: getTranslation('chromosoft.import.skipped'),
                      defaultMessage: '{count} übersprungen',
                    },
                    { count: status[step].skipped ?? 0 },
                  )}
                />
                {step === 'members' || step === 'dogs' ? (
                  <Box paddingTop={2}>
                    <Flex direction="column" alignItems="flex-start" gap={1}>
                      <Typography textColor="neutral600">
                        {formatMessage(
                          {
                            id: getTranslation(
                              step === 'members'
                                ? 'chromosoft.import.membersUploaded'
                                : 'chromosoft.import.dogsUploaded',
                            ),
                            defaultMessage: step === 'members'
                              ? 'members.csv hochgeladen: {time}'
                              : 'dogs.csv hochgeladen: {time}',
                          },
                          {
                            time: formatAdminTimestamp(
                              step === 'members'
                                ? status.timestamps.importMembers
                                : status.timestamps.importDogs,
                            ),
                          },
                        )}
                      </Typography>
                      <Typography textColor="neutral600">
                        {formatMessage(
                          {
                            id: getTranslation(
                              step === 'members'
                                ? 'chromosoft.import.membersProcessed'
                                : 'chromosoft.import.dogsProcessed',
                            ),
                            defaultMessage: 'Verarbeitet: {time}',
                          },
                          {
                            time: formatAdminTimestamp(
                              step === 'members'
                                ? status.timestamps.processedMembers
                                : status.timestamps.processedDogs,
                            ),
                          },
                        )}
                      </Typography>
                    </Flex>
                  </Box>
                ) : null}
              </Box>
            </Flex>
            );
          })}
        </Flex>

        <Flex gap={2}>
          <Button
            type="button"
            loading={starting || (isRunning && !aborting)}
            disabled={isRunning || !hasSelectedStep}
            onClick={handleImport}
          >
            {formatMessage({
              id: getTranslation('chromosoft.import.button'),
              defaultMessage: 'Chromosoft-Daten importieren',
            })}
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={aborting}
            disabled={!isRunning}
            onClick={handleAbort}
          >
            {formatMessage({
              id: getTranslation('chromosoft.import.abort'),
              defaultMessage: 'Abbruch',
            })}
          </Button>
        </Flex>

        <CsImporterConfigModal
          open={configSection !== null}
          section={configSection ?? 'user'}
          config={importerConfig}
          saving={savingConfig}
          onClose={() => setConfigSection(null)}
          onSave={handleSaveConfig}
        />

        {status.logFileName && (
          <Button
            type="button"
            variant="secondary"
            loading={downloading}
            onClick={handleDownloadLog}
          >
            {formatMessage({
              id: getTranslation('chromosoft.import.download'),
              defaultMessage: 'Logdatei herunterladen',
            })}
          </Button>
        )}
      </Flex>
    </Box>
  );
};

export { ChromosoftImportPanel };
