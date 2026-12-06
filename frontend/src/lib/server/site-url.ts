import { readRuntimeEnv } from './runtime-env'

const FALLBACK_SITE_URL = 'https://hzd-hovawart.de'

/**
 * Öffentliche Frontend-Adresse für Sitemap und robots.txt.
 * Über readRuntimeEnv, damit NEXT_PUBLIC_SITE_URL nicht beim Build ersetzt wird.
 */
export function getPublicSiteUrl (): string {
	const configured = readRuntimeEnv('NEXT_PUBLIC_SITE_URL') ?? FALLBACK_SITE_URL
	return configured.replace(/\/+$/, '')
}
