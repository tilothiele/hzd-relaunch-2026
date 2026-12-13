import { Box, Button, Flex, Main, Typography } from '@strapi/design-system';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';
import { useState } from 'react';
import { useIntl } from 'react-intl';

import { getTranslation } from '../utils/getTranslation';
import { ChromosoftImportPanel } from './ChromosoftImportPanel';
import { LitterReminderPanel } from './LitterReminderPanel';
import { SearchIndexPanel } from './SearchIndexPanel';
import { TxtExportPanel } from './TxtExportPanel';

function readHeader(
  headers: unknown,
  name: string,
): string {
  if (!headers || typeof headers !== 'object') {
    return '';
  }
  const record = headers as {
    get?: (key: string) => string | null;
  } & Record<string, string>;
  if (typeof record.get === 'function') {
    return record.get(name) ?? record.get(name.toLowerCase()) ?? '';
  }
  return record[name] ?? record[name.toLowerCase()] ?? '';
}

const HomePage = () => {
  const { formatMessage } = useIntl();
  const { get } = useFetchClient();
  const { toggleNotification } = useNotification();
  const [generatingReport, setGeneratingReport] = useState(false);

  const handleDownloadTikReport = async () => {
    try {
      setGeneratingReport(true);
      const response = await get('/hzd-plugin/reports/tik', {
        responseType: 'blob',
      } as { responseType: 'blob' });
      const payload = response.data;
      const blob = payload instanceof Blob
        ? payload
        : new Blob([payload], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'tik-report.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);

      const emailStatus = readHeader(response.headers, 'x-tik-report-email');
      const recipient = readHeader(
        response.headers,
        'x-tik-report-recipient',
      );
      if (emailStatus === 'sent') {
        toggleNotification({
          type: 'success',
          message: formatMessage(
            {
              id: getTranslation('reports.tik.emailSent'),
              defaultMessage: 'TIK-Report an {email} gesendet.',
            },
            { email: recipient || 'ReportEmail' },
          ),
        });
        return;
      }
      if (emailStatus === 'missing') {
        toggleNotification({
          type: 'warning',
          message: formatMessage({
            id: getTranslation('reports.tik.emailMissing'),
            defaultMessage:
              'TIK-Report heruntergeladen. In den HZD Settings ist keine ReportEmail hinterlegt.',
          }),
        });
        return;
      }
      if (emailStatus === 'failed') {
        toggleNotification({
          type: 'warning',
          message: formatMessage({
            id: getTranslation('reports.tik.emailFailed'),
            defaultMessage:
              'TIK-Report heruntergeladen. Die E-Mail konnte nicht gesendet werden.',
          }),
        });
      }
    } catch {
      toggleNotification({
        type: 'danger',
        message: formatMessage({
          id: getTranslation('reports.tik.error'),
          defaultMessage: 'Der TIK-Report konnte nicht erstellt werden.',
        }),
      });
    } finally {
      setGeneratingReport(false);
    }
  };

  return (
    <Main>
      <Box padding={10}>
        <Flex direction="column" alignItems="stretch" gap={6}>
          <Box>
            <Typography tag="h1" variant="alpha">
              {formatMessage({
                id: getTranslation('homepage.title'),
                defaultMessage: 'HZD-Verwaltung',
              })}
            </Typography>
            <Box paddingTop={2}>
              <Typography textColor="neutral600">
                {formatMessage({
                  id: getTranslation('homepage.description'),
                  defaultMessage:
                    'Werkzeuge und Reports fuer die HZD-Verwaltungsprozesse.',
                })}
              </Typography>
            </Box>
          </Box>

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
                    id: getTranslation('reports.tik.title'),
                    defaultMessage: 'TIK-Report',
                  })}
                </Typography>
                <Box paddingTop={2}>
                  <Typography textColor="neutral600">
                    {formatMessage({
                      id: getTranslation('reports.tik.description'),
                      defaultMessage:
                        'Prüft Owner-Members auf fehlendes publishMyData, aktive Breeder auf fehlende Owner-Members und Formulare mit Eingängen auf fehlende oder abgelaufene Löschempfehlung. Die HTML-Datei wird heruntergeladen und an HZD Settings.ReportEmail gesendet.',
                    })}
                  </Typography>
                </Box>
              </Box>

              <Button
                type="button"
                loading={generatingReport}
                onClick={handleDownloadTikReport}
              >
                {formatMessage({
                  id: getTranslation('reports.tik.button'),
                  defaultMessage: 'TIK-Report herunterladen',
                })}
              </Button>
            </Flex>
          </Box>

          <ChromosoftImportPanel />

          <LitterReminderPanel />

          <SearchIndexPanel />

          <TxtExportPanel />
        </Flex>
      </Box>
    </Main>
  );
};

export { HomePage };
