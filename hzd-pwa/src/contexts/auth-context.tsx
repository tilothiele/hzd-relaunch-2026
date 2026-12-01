'use client'

import {
	createContext,
	useCallback,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import {
	fetchAuthSession,
	loginWithPassword,
	logoutFromBackend,
} from '@/lib/auth-api'
import { getLoginPageHref } from '@/lib/auth-login'
import {
	clearLocalSession,
	isNetworkError,
	loadLocalSession,
	recordLocalLogin,
	saveLocalSession,
	verifyLocalLogin,
} from '@/services/offline-auth'
import type { AuthUser } from '@/types/auth-user'

interface AuthState {
	token: string | null
	user: AuthUser | null
}

interface AuthContextValue {
	authState: AuthState
	isAuthenticated: boolean
	user: AuthUser | null
	authError: string | null
	isAuthenticating: boolean
	handleLogin: () => Promise<void>
	handleLogout: () => Promise<void>
	login: (identifier: string, password: string) => Promise<void>
	isInitialized: boolean
}

export const AuthContext = createContext<AuthContextValue | undefined>(
	undefined,
)

interface AuthProviderProps {
	children: ReactNode
}

const SESSION_EXPIRED_MESSAGE =
	'Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.'

export function AuthProvider({ children }: AuthProviderProps) {
	const router = useRouter()
	const [authState, setAuthState] = useState<AuthState>({
		token: null,
		user: null,
	})
	const [authError, setAuthError] = useState<string | null>(null)
	const [isAuthenticating, setIsAuthenticating] = useState(true)
	const [isInitialized, setIsInitialized] = useState(false)

	const clearAuthSession = useCallback(() => {
		setAuthState({ token: null, user: null })
	}, [])

	useEffect(() => {
		let isActive = true

		function restoreLocalSession(session: { token: string, user: AuthUser | null }) {
			if (!isActive) {
				return
			}
			setAuthState({
				token: session.token,
				user: session.user ?? null,
			})
			setAuthError(null)
		}

		async function loadSession() {
			setIsAuthenticating(true)

			try {
				// Offline: Der Server ist nicht erreichbar – die (eventuell) aktive
				// Offline-Sitzung wiederherstellen, damit der Login erhalten bleibt.
				if (typeof navigator !== 'undefined' && navigator.onLine === false) {
					const localSession = await loadLocalSession()
					if (localSession) {
						restoreLocalSession(localSession)
					} else {
						clearAuthSession()
						setAuthError(null)
					}
					return
				}

				const session = await fetchAuthSession()

				if (!isActive) {
					return
				}

				if (session.expired) {
					clearAuthSession()
					setAuthError(SESSION_EXPIRED_MESSAGE)
					router.replace('/login?error=SessionExpired')
					return
				}

				if (!session.jwt) {
					clearAuthSession()
					setAuthError(null)
					return
				}

				setAuthState({
					token: session.jwt,
					user: session.user ?? null,
				})
				setAuthError(null)
			} catch (error) {
				if (!isActive) {
					return
				}

				// Online, aber das Netzwerk ist abgebrochen – dann die lokale
				// Sitzung verwenden, statt den Nutzer unnötig auszuloggen.
				if (isNetworkError(error)) {
					const localSession = await loadLocalSession()
					if (localSession) {
						restoreLocalSession(localSession)
						return
					}
				}

				console.error('[Auth] Session konnte nicht geladen werden:', error)
				clearAuthSession()
			} finally {
				if (isActive) {
					setIsAuthenticating(false)
					setIsInitialized(true)
				}
			}
		}

		void loadSession()

		return () => {
			isActive = false
		}
	}, [clearAuthSession, router])

	const login = useCallback(async (
		identifier: string,
		password: string,
	) => {
		setIsAuthenticating(true)
		setAuthError(null)

		try {
			const isOffline =
				typeof navigator !== 'undefined' && navigator.onLine === false

			// 1) Online-Modus: Login gegen das Backend. Ein erfolgreicher Login
			//    wird zusätzlich in der lokalen Datenbank aufgezeichnet, damit
			//    er offline nachvollzogen/verifiziert werden kann.
			if (!isOffline) {
				try {
					const result = await loginWithPassword(identifier, password)

					if (result.user) {
						recordLocalLogin(result.user, password).catch((recordError) => {
							console.error('[Auth] Login konnte nicht aufgezeichnet werden:', recordError)
						})
					}

					setAuthState({
						token: result.jwt,
						user: result.user,
					})
					return
				} catch (onlineError) {
					// Nur ein Netzwerk-/Offline-Fehler rechtfertigt den Fallback
					// auf die lokale DB. Ein "falsches Passwort" (HTTP 4xx) wird
					// so unverändert an den Nutzer zurückgegeben.
					if (!isNetworkError(onlineError)) {
						const message = onlineError instanceof Error
							? onlineError.message
							: 'Anmeldung fehlgeschlagen.'
						setAuthError(message)
						throw onlineError instanceof Error ? onlineError : new Error(message)
					}
					// else: Netzwerk/Offline → weiter mit dem Offline-Pfad (2).
				}
			}

			// 2) Offline-Modus: Login ausschließlich gegen die lokale Datenbank.
			const user = await verifyLocalLogin(identifier, password)
			if (!user) {
				const message =
					'Anmeldung fehlgeschlagen. Der Benutzer ist offline nicht verfügbar oder das Passwort ist falsch.'
				setAuthError(message)
				throw new Error(message)
			}

			const localSession = await saveLocalSession(user)
			setAuthState({
				token: localSession.token,
				user: localSession.user,
			})
		} catch (error) {
			const message = error instanceof Error
				? error.message
				: 'Anmeldung fehlgeschlagen.'
			setAuthError(message)
			throw error instanceof Error ? error : new Error(message)
		} finally {
			setIsAuthenticating(false)
		}
	}, [])

	const handleLogin = useCallback(async () => {
		router.push(getLoginPageHref())
	}, [router])

	const handleLogout = useCallback(async () => {
		setIsAuthenticating(true)
		setAuthError(null)
		clearAuthSession()

		// Aktive Offline-Sitzung entfernen, damit sie beim nächsten Start
		// (ggf. weiterhin offline) nicht automatisch wiederhergestellt wird.
		clearLocalSession().catch((error) => {
			console.error('[Auth] Lokale Offline-Sitzung konnte nicht gelöscht werden:', error)
		})

		try {
			await logoutFromBackend()
		} catch (error) {
			console.error('[Auth] Logout fehlgeschlagen:', error)
		} finally {
			setIsAuthenticating(false)
			router.push('/login')
			router.refresh()
		}
	}, [clearAuthSession, router])

	const isAuthenticated = Boolean(authState.token)

	const value = useMemo<AuthContextValue>(() => ({
		authState,
		isAuthenticated,
		user: authState.user,
		authError,
		isAuthenticating: isAuthenticating || !isInitialized,
		handleLogin,
		handleLogout,
		login,
		isInitialized,
	}), [
		authState,
		authError,
		handleLogin,
		handleLogout,
		isAuthenticated,
		isAuthenticating,
		isInitialized,
		login,
	])

	return (
		<AuthContext.Provider value={value}>{children}</AuthContext.Provider>
	)
}
