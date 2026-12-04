import { isStagingEnabled } from '@/lib/staging';

/**
 * Rotes diagonales "TEST"-Ribbon oben rechts (Testbetrieb).
 *
 * Wird von AppShell eingebunden und ist `position: fixed`, d. h. das Ribbon
 * bleibt beim Scrollen stets in der oberen rechten Ecke. Es ist rein
 * dekorativ: `pointer-events: none`, damit darunterliegende Bedienelemente
 * bedienbar bleiben, und nur dann gerendert, wenn `NEXT_PUBLIC_STAGING=true`.
 */
export function StagingRibbon() {
	if (!isStagingEnabled()) {
		return null;
	}

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none fixed right-0 top-0 z-[100] h-[150px] w-[150px] select-none overflow-hidden"
		>
			<div
				className="absolute bg-red-600 px-8 text-center text-sm font-bold tracking-[0.2em] text-white"
				style={{
					top: '35px',
					right: '-30px',
					width: '210px',
					padding: '8px 0',
					transform: 'rotate(45deg)',
					whiteSpace: 'nowrap',
				}}
			>
				TEST
			</div>
		</div>
	);
}
