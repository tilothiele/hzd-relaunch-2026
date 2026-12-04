import Image from 'next/image'
import Link from 'next/link'
import { AccountMenu } from '@/components/AccountMenu'
import Footer from '@/components/Footer'
import Navigation from '@/components/Navigation'
import { OnlineIndicator } from '@/components/OnlineIndicator'
import { StagingRibbon } from '@/components/StagingRibbon'
import { WurfabnahmeAutosaveGuard } from '@/components/wurfabnahme/WurfabnahmeAutosaveGuard'

export function AppShell({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<div className="flex min-h-screen flex-col font-[family-name:var(--font-geist-sans)] text-[var(--color-kapitaensblau)]">
			<WurfabnahmeAutosaveGuard />
			<StagingRibbon />
			<header className="app-shell-header flex w-full items-center justify-between gap-3 p-4 shadow-sm z-10 relative bg-[var(--color-goldbeige)] text-[var(--color-kapitaensblau)]">
				<div className="flex items-center gap-3">
					<Link href="/" className="flex items-center gap-4 hover:opacity-80 transition-opacity">
						<Image
							src="/hzd-logo.webp"
							alt="HZD Logo"
							width={48}
							height={48}
							className="h-12 w-12 rounded-lg"
							priority
						/>
						<span className="text-xl font-bold hidden sm:block">HZD-App</span>
					</Link>
					<OnlineIndicator />
				</div>

				<Navigation />

				<AccountMenu />
			</header>

			<main className="app-shell-main flex flex-1 flex-col p-4 sm:p-8">
				{children}
			</main>

			<Footer />
		</div>
	)
}
