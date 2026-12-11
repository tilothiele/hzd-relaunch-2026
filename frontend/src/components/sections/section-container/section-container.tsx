import type { CSSProperties, ReactNode } from 'react'

export type SectionSpacingRole = 'flow' | 'stage'

interface SectionContainerProps {
	variant?: 'max-width' | 'full-width'
	id?: string
	backgroundColor?: string
	paddingTop?: string
	paddingBottom?: string
	marginTop?: string
	marginBottom?: string
	/**
	 * `flow`: Inhalts-Section, deren Naht zu einer gleichflächigen
	 * Nachbar-Section halbiert wird. `stage`: Hero, CTA, Adventskalender.
	 */
	spacingRole?: SectionSpacingRole
	children: ReactNode
}

function sectionSurfaceKey(backgroundColor?: string) {
	if (!backgroundColor) {
		return 'plain'
	}

	const value = backgroundColor.replace(/\s/g, '').toLowerCase()

	if (
		value === '#fff'
		|| value === '#ffffff'
		|| value === 'white'
		|| value === 'rgb(255,255,255)'
		|| value.includes('--color-white')
	) {
		return 'white'
	}

	if (value.includes('odd-section') || value.includes('sahara')) {
		return 'odd'
	}

	return 'other'
}

export function SectionContainer({
	variant = 'max-width',
	id,
	backgroundColor,
	paddingTop,
	paddingBottom,
	marginTop,
	marginBottom,
	spacingRole = 'flow',
	children,
}: SectionContainerProps) {

	const innerContainerClasses =
		variant === 'max-width' ? 'w-full max-w-5xl' : 'w-full'

	const paddingX = variant === 'max-width' ? '.5rem' : '0'
	const surface = sectionSurfaceKey(backgroundColor)

	return (
		<section
			id={id}
			className="flex w-full justify-center"
			data-spacing={spacingRole}
			data-surface={surface}
			style={{
				'--section-pad-top': paddingTop ?? '0px',
				'--section-pad-bottom': paddingBottom ?? '0px',
				paddingLeft: paddingX,
				paddingRight: paddingX,
				marginBottom,
				marginTop,
				backgroundColor,
			} as CSSProperties}
		>
			<div className={innerContainerClasses}>{children}</div>
		</section>
	)
}








