import type { MetadataRoute } from 'next'
import { getPublicSiteUrl } from '@/lib/server/site-url'

export const revalidate = 0

export default function robots (): MetadataRoute.Robots {
	const siteUrl = getPublicSiteUrl()

	return {
		rules: [
			{
				userAgent: 'OAI-SearchBot',
				allow: '/',
			},
			{
				userAgent: 'GPTBot',
				disallow: '/',
			},
			{
				userAgent: '*',
				allow: '/',
			},
		],
		sitemap: `${siteUrl}/sitemap.xml`,
	}
}
