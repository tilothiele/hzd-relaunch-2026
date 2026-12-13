import type { Core } from '@strapi/strapi'

import { escapeHtml, readReportEmail } from '../utils/mail-common'

const FILE_NAME = 'tik-report.html'

type EmailStatus = 'sent' | 'missing' | 'failed'

export interface TikReportResult {
	html: string
	text: string
	fileName: string
	emailStatus: EmailStatus
	recipient: string | null
}

interface UserFinding {
	userLabel: string
	kennelNames: string[]
}

interface BreederFinding {
	kennelName: string
}

interface FormFinding {
	documentId: string
	formName: string
	loeschempfehlung: string | null
	instanceCount: number
}

function calendarToday(now = new Date()): string {
	const month = String(now.getMonth() + 1).padStart(2, '0')
	const day = String(now.getDate()).padStart(2, '0')
	return `${now.getFullYear()}-${month}-${day}`
}

function readCalendarDate(value: unknown): string | null {
	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		return calendarToday(value)
	}
	if (typeof value !== 'string') {
		return null
	}
	const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim())
	return match ? match[1] : null
}

function formatStamp(now = new Date()): string {
	return new Intl.DateTimeFormat('de-DE', {
		dateStyle: 'short',
		timeStyle: 'medium',
		timeZone: 'Europe/Berlin',
	}).format(now)
}

function userLabel(user: Record<string, unknown>): string {
	const name = [user.firstName, user.lastName]
		.filter((part) => typeof part === 'string' && part.trim() !== '')
		.join(' ')
		.trim()
	if (name) {
		return name
	}
	if (typeof user.email === 'string' && user.email.trim() !== '') {
		return user.email.trim()
	}
	if (typeof user.documentId === 'string' && user.documentId !== '') {
		return user.documentId
	}
	return `User ${String(user.id ?? '')}`
}

async function loadUserFindings(
	strapi: Core.Strapi,
): Promise<UserFinding[]> {
	const breeders = await strapi.db
		.query('plugin::hzd-plugin.breeder')
		.findMany({
			populate: {
				owner_members: {
					select: [
						'id',
						'documentId',
						'firstName',
						'lastName',
						'email',
						'publishMyData',
					],
				},
			},
			select: ['id', 'documentId', 'kennelName'],
			orderBy: { kennelName: 'asc' },
		}) as Array<Record<string, unknown>>

	const byUser = new Map<string, UserFinding>()
	for (const breeder of breeders) {
		const kennelName = typeof breeder.kennelName === 'string'
			&& breeder.kennelName.trim() !== ''
			? breeder.kennelName
			: String(breeder.documentId ?? breeder.id ?? '')
		const members = Array.isArray(breeder.owner_members)
			? breeder.owner_members as Array<Record<string, unknown>>
			: []
		for (const user of members) {
			if (user.publishMyData === true) {
				continue
			}
			const key = String(user.id ?? user.documentId)
			const existing = byUser.get(key)
			if (existing) {
				existing.kennelNames.push(kennelName)
				continue
			}
			byUser.set(key, {
				userLabel: userLabel(user),
				kennelNames: [kennelName],
			})
		}
	}

	return [...byUser.values()].sort((left, right) => (
		left.userLabel.localeCompare(right.userLabel, 'de')
	))
}

async function loadBreederFindings(
	strapi: Core.Strapi,
): Promise<BreederFinding[]> {
	const breeders = await strapi.db
		.query('plugin::hzd-plugin.breeder')
		.findMany({
			where: { IsActive: true },
			populate: {
				owner_members: { select: ['id'] },
			},
			select: ['id', 'documentId', 'kennelName', 'Disable'],
			orderBy: { kennelName: 'asc' },
		}) as Array<Record<string, unknown>>

	const findings: BreederFinding[] = []
	for (const breeder of breeders) {
		if (breeder.Disable) {
			continue
		}
		const members = Array.isArray(breeder.owner_members)
			? breeder.owner_members
			: []
		if (members.length > 0) {
			continue
		}
		const kennelName = typeof breeder.kennelName === 'string'
			&& breeder.kennelName.trim() !== ''
			? breeder.kennelName
			: String(breeder.documentId ?? breeder.id ?? '')
		findings.push({ kennelName })
	}
	return findings
}

async function loadFormFindings(
	strapi: Core.Strapi,
): Promise<FormFinding[]> {
	const today = calendarToday()
	const forms = await strapi.db.query('api::form.form').findMany({
		select: ['id', 'documentId', 'Name', 'loeschempfehlung'],
	}) as Array<Record<string, unknown>>
	const instances = await strapi.db
		.query('api::form-instance.form-instance')
		.findMany({
			select: ['id'],
			populate: {
				form: { select: ['id'] },
			},
		}) as Array<Record<string, unknown>>

	const counts = new Map<string, number>()
	for (const instance of instances) {
		const linked = instance.form as Record<string, unknown> | null
		if (!linked || linked.id === undefined || linked.id === null) {
			continue
		}
		const formId = String(linked.id)
		counts.set(formId, (counts.get(formId) ?? 0) + 1)
	}

	const findings: FormFinding[] = []
	for (const form of forms) {
		const instanceCount = counts.get(String(form.id)) ?? 0
		if (instanceCount < 1) {
			continue
		}
		const date = readCalendarDate(form.loeschempfehlung)
		if (date && date >= today) {
			continue
		}
		const formName = typeof form.Name === 'string'
			&& form.Name.trim() !== ''
			? form.Name
			: '–'
		findings.push({
			documentId: String(form.documentId ?? form.id ?? ''),
			formName,
			loeschempfehlung: date,
			instanceCount,
		})
	}

	findings.sort((left, right) => {
		if (left.loeschempfehlung === null && right.loeschempfehlung !== null) {
			return -1
		}
		if (left.loeschempfehlung !== null && right.loeschempfehlung === null) {
			return 1
		}
		const byDate = (left.loeschempfehlung ?? '').localeCompare(
			right.loeschempfehlung ?? '',
		)
		if (byDate !== 0) {
			return byDate
		}
		return left.formName.localeCompare(right.formName, 'de')
	})
	return findings
}

function userLines(findings: UserFinding[]): string[] {
	if (findings.length === 0) {
		return ['Keine Auffälligkeiten gefunden.']
	}
	return findings.map((finding, index) => {
		const kennels = finding.kennelNames.filter(Boolean).join(', ')
		return [
			`Warnung ${index + 1}:`,
			`Benutzer „${finding.userLabel}“`,
			`ist Owner-Member von „${kennels}“,`,
			'hat aber publishMyData nicht aktiviert.',
		].join(' ')
	})
}

function breederLines(findings: BreederFinding[]): string[] {
	if (findings.length === 0) {
		return ['Keine Auffälligkeiten gefunden.']
	}
	return findings.map((finding, index) => (
		`Warnung ${index + 1}: Aktiver Breeder „${finding.kennelName}“ hat keine Owner-Members.`
	))
}

function formLines(findings: FormFinding[]): string[] {
	if (findings.length === 0) {
		return ['Keine Auffälligkeiten gefunden.']
	}
	return findings.map((finding, index) => {
		const dateLabel = finding.loeschempfehlung ?? 'fehlt'
		return [
			`Warnung ${index + 1}:`,
			`Formular „${finding.formName}“`,
			`(${finding.documentId}),`,
			`Löschempfehlung ${dateLabel},`,
			`${finding.instanceCount} FormInstances.`,
		].join(' ')
	})
}

function buildText(
	stamp: string,
	users: UserFinding[],
	breeders: BreederFinding[],
	forms: FormFinding[],
): string {
	const sections = [
		'TIK-Report',
		`Generiert am: ${stamp}`,
		'',
		'Benutzer',
		'Prüfung: Jeder Benutzer, der als Breeder.owner_members referenziert ist, muss publishMyData=true haben.',
		...userLines(users),
		users.length === 0 ? '' : `Summe: ${users.length}`,
		'',
		'Breeder',
		'Prüfung: Aktive, nicht deaktivierte Breeder müssen mindestens ein Owner-Member haben.',
		...breederLines(breeders),
		breeders.length === 0 ? '' : `Summe: ${breeders.length}`,
		'',
		'Formulare',
		'Prüfung: Form ohne Löschempfehlung oder mit Löschempfehlung in der Vergangenheit, das mindestens eine FormInstance hat.',
		...formLines(forms),
		forms.length === 0 ? '' : `Summe: ${forms.length}`,
		'',
	]
	return `${sections.join('\n')}\n`
}

function listHtml(lines: string[]): string {
	const items = lines
		.map((line) => `<li>${escapeHtml(line)}</li>`)
		.join('')
	return `<ul>${items}</ul>`
}

function formTable(findings: FormFinding[]): string {
	if (findings.length === 0) {
		return '<p>Keine Auffälligkeiten gefunden.</p>'
	}
	const rows = findings.map((finding) => {
		const dateLabel = finding.loeschempfehlung ?? 'fehlt'
		return `<tr>
<td>${escapeHtml(finding.formName)}</td>
<td>${escapeHtml(finding.documentId)}</td>
<td>${escapeHtml(dateLabel)}</td>
<td>${finding.instanceCount}</td>
</tr>`
	}).join('')
	return `<table>
<thead><tr>
<th>Formular</th>
<th>Document-ID</th>
<th>Löschempfehlung</th>
<th>FormInstances</th>
</tr></thead>
<tbody>${rows}</tbody>
</table>
<p>Summe: ${findings.length}</p>`
}

function buildHtml(
	stamp: string,
	users: UserFinding[],
	breeders: BreederFinding[],
	forms: FormFinding[],
): string {
	const userBlock = users.length === 0
		? listHtml(userLines(users))
		: `${listHtml(userLines(users))}<p>Summe: ${users.length}</p>`
	const breederBlock = breeders.length === 0
		? listHtml(breederLines(breeders))
		: `${listHtml(breederLines(breeders))}<p>Summe: ${breeders.length}</p>`

	return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8" />
<title>TIK-Report</title>
<style>
  body { margin: 24px; color: #212134; font: 15px/1.5 sans-serif; }
  h1 { font-size: 22px; margin: 0 0 8px; }
  h2 { font-size: 18px; margin: 28px 0 8px; }
  p, li { margin: 0 0 8px; }
  .meta { color: #666687; }
  table { border-collapse: collapse; width: 100%; margin-top: 8px; }
  th, td { border: 1px solid #dcdce4; padding: 8px; text-align: left; vertical-align: top; }
  th { background: #f6f6f9; }
</style>
</head>
<body>
<h1>TIK-Report</h1>
<p class="meta">Generiert am: ${escapeHtml(stamp)}</p>
<h2>Benutzer</h2>
<p>Jeder Benutzer, der als Breeder.owner_members referenziert ist, muss publishMyData=true haben.</p>
${userBlock}
<h2>Breeder</h2>
<p>Aktive, nicht deaktivierte Breeder müssen mindestens ein Owner-Member haben.</p>
${breederBlock}
<h2>Formulare</h2>
<p>Formulare ohne Löschempfehlung oder mit Löschempfehlung in der Vergangenheit, die mindestens eine FormInstance haben.</p>
${formTable(forms)}
</body>
</html>`
}

async function createReport(strapi: Core.Strapi): Promise<TikReportResult> {
	const [users, breeders, forms] = await Promise.all([
		loadUserFindings(strapi),
		loadBreederFindings(strapi),
		loadFormFindings(strapi),
	])
	const stamp = formatStamp()
	const html = buildHtml(stamp, users, breeders, forms)
	const text = buildText(stamp, users, breeders, forms)
	const recipient = await readReportEmail(strapi)
	if (!recipient) {
		strapi.log.info(
			'TIK-Report: keine ReportEmail in den HZD Settings, E-Mail wird nicht gesendet.',
		)
		return {
			html,
			text,
			fileName: FILE_NAME,
			emailStatus: 'missing',
			recipient: null,
		}
	}

	try {
		await strapi.plugin('email').service('email').send({
			to: recipient,
			subject: 'TIK-Report',
			text,
			html,
		})
		strapi.log.info(`TIK-Report an ${recipient} gesendet.`)
		return {
			html,
			text,
			fileName: FILE_NAME,
			emailStatus: 'sent',
			recipient,
		}
	} catch (error) {
		strapi.log.error('TIK-Report E-Mail fehlgeschlagen', error)
		return {
			html,
			text,
			fileName: FILE_NAME,
			emailStatus: 'failed',
			recipient,
		}
	}
}

export default ({ strapi }: { strapi: Core.Strapi }) => ({
	createAndSend: () => createReport(strapi),
})
