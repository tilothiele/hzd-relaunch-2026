'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { useCookieConsent } from '@/hooks/use-cookie-consent'

interface PhotoBoxPrivacyGateProps {
	privacyPolicyHref?: string | null
	children: ReactNode
}

export function PhotoBoxPrivacyGate({
	privacyPolicyHref,
	children,
}: PhotoBoxPrivacyGateProps) {
	const { isAccepted, accept } = useCookieConsent()
	const href = privacyPolicyHref?.trim() || null

	if (isAccepted) {
		return children
	}

	return (
		<div className='mx-auto flex max-w-2xl flex-col items-start gap-4 py-8'>
			<label className='flex items-start gap-3 text-base text-gray-900'>
				<input
					type='checkbox'
					checked={false}
					onChange={(event) => {
						if (event.target.checked) accept()
					}}
					className='mt-1 h-4 w-4 shrink-0 accent-[#4560AA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4560AA]'
				/>
				<span>Ich akzeptiere die Datenschutzbestimmungen</span>
			</label>
			{href ? (
				<Link
					href={href}
					className='text-[#4560AA] underline underline-offset-4 hover:text-[#344a8a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4560AA]'
				>
					Datenschutzbestimmungen
				</Link>
			) : null}
		</div>
	)
}
