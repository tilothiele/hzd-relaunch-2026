import type { Core } from '@strapi/strapi'

interface TxtExportStatus {
	phase: string
	users: { processed: number; total: number }
	dogs: { processed: number; total: number }
	breeders: { processed: number; total: number }
	fileName: string | null
	error: string | null
	durationMs: number | null
}

interface TxtExportService {
	startExport: () => {
		started: boolean
		reason?: 'running' | null
		status: TxtExportStatus
	}
	abortExport: () => { aborted: boolean; status: TxtExportStatus }
	getStatus: () => TxtExportStatus
	getZip: () => { fileName: string; buffer: Buffer } | null
}

function getService(strapi: Core.Strapi): TxtExportService {
	return strapi.plugin('hzd-plugin').service('txt-export')
}

export default ({ strapi }: { strapi: Core.Strapi }) => ({
	start(ctx: { status: number; body: unknown }) {
		const result = getService(strapi).startExport()
		if (result.started) {
			ctx.status = 202
		} else {
			ctx.status = 409
		}
		ctx.body = result.status
	},

	abort(ctx: { status: number; body: unknown }) {
		const result = getService(strapi).abortExport()
		ctx.status = 200
		ctx.body = {
			aborted: result.aborted,
			status: result.status,
		}
	},

	status(ctx: { body: unknown }) {
		ctx.body = getService(strapi).getStatus()
	},

	download(ctx: {
		status: number
		body: unknown
		set: (field: string, value: string) => void
	}) {
		const zip = getService(strapi).getZip()
		if (!zip) {
			ctx.status = 404
			ctx.body = { error: { message: 'Keine Export-ZIP vorhanden.' } }
			return
		}
		ctx.set('Content-Type', 'application/zip')
		ctx.set(
			'Content-Disposition',
			`attachment; filename="${zip.fileName}"`,
		)
		ctx.body = zip.buffer
	},
})
