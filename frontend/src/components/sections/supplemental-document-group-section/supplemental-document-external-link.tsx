'use client'

import { Button } from '@mui/material'
import LaunchIcon from '@mui/icons-material/Launch'
import { trackUmamiEvent } from '@/components/analytics/track-umami-event'

interface SupplementalDocumentExternalLinkProps {
	href: string
	/** Anzeigename des Links – Default „zum Formular“ */
	label?: string
	buttonColor?: string
	buttonTextColor?: string
	buttonHoverColor?: string
}

const EVENT_NAME = 'supplemental-document-external-link'

export function SupplementalDocumentExternalLink ({
	href,
	label,
	buttonColor,
	buttonTextColor,
	buttonHoverColor,
}: SupplementalDocumentExternalLinkProps) {
	const linkLabel = label?.trim() || 'zum Formular'

	const handleClick = () => {
		trackUmamiEvent(EVENT_NAME, {
			Bezeichnung: linkLabel,
		})
	}

	return (
		<Button
			component='a'
			href={href}
			target='_blank'
			rel='noopener noreferrer'
			onClick={handleClick}
			variant='contained'
			size='small'
			startIcon={<LaunchIcon />}
			sx={{
				backgroundColor: buttonColor ?? 'var(--color-main-base)',
				color: buttonTextColor ?? 'var(--color-main-contrast-text)',
				fontWeight: 600,
				'&:hover': {
					backgroundColor: buttonHoverColor ?? 'var(--color-main-hover)',
				},
			}}
		>
			{linkLabel}
		</Button>
	)
}
