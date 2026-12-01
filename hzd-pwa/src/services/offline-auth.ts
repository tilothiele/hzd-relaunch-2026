'use client'

/**
 * Offline-Authentifizierung für die PWA.
 *
 * Ein erfolgreicher Login im Online-Modus wird client-seitig (IndexedDB)
 * aufgezeichnet. Im Offline-Modus wird der Login anschließend gegen diese
 * lokale Datenbank verifiziert. Der dabei verwendete Passwort-Haushalt:
 * das Passwort wird mit bcrypt gehasht und nie im Klartext gespeichert.
 *
 * Die Zugriffssteuerung (isTik / isSonderleiter / belongsToGroup ...) liest
 * ausschließlich aus dem gespeicherten User-Snapshot – sie bleibt damit
 * transparent, egal ob der User sich online oder offline authentifiziert hat.
 */

import bcrypt from 'bcryptjs'
import { db } from './db'
import type { AuthUser } from '@/types/auth-user'
import type {
  LocalAuthSession,
  LocalAuthUser,
} from '@/types/local-auth'

/** Kostenfaktor für den bcrypt-Hash (10 = üblicher Standard). */
const BCRYPT_COST = 10

/** Synthetischer Token für Offline-Sitzungen – kein Strapi-JWT. */
const OFFLINE_TOKEN_PREFIX = 'hzd-offline::'

/** Fester Primärschlüssel der (einzelnen) aktiven Offline-Sitzung. */
const ACTIVE_SESSION_ID = 'active'

function hasLocalDb(): boolean {
  return (
    typeof globalThis !== 'undefined'
    && typeof (globalThis as { indexedDB?: unknown }).indexedDB !== 'undefined'
  )
}

/**
 * `navigator.onLine` kann liegen bleiben; zusätzlich erkennen wir Netzwerkfehler,
 * bei denen `fetch` einen `TypeError` warft (kein HTTP-Antwort, z. B. offline).
 */
export function isNetworkError(error: unknown): boolean {
  return (
    (typeof navigator !== 'undefined' && navigator.onLine === false)
    || error instanceof TypeError
  )
}

function stableUserKey(user: AuthUser): string {
  return (
    user.documentId
    || user.id
    || user.username
    || user.email
    || 'unknown'
  )
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function sameIdentifier(stored: unknown, input: string): boolean {
  const a = asString(stored).trim().toLowerCase()
  if (!a) {
    return false
  }
  return a === input
}

/**
 * Erzeugt einen stabilen, nicht-JWT-ähnlichen Token für eine Offline-Sitzung.
 */
export function createOfflineToken(user: AuthUser): string {
  return `${OFFLINE_TOKEN_PREFIX}${stableUserKey(user)}`
}

/**
 * Zeichnet einen erfolgreichen Online-Login in der lokalen Datenbank auf.
 * Best-effort: Wirft nie – ein Fehler darf den laufenden Login nicht stören.
 */
export async function recordLocalLogin(
  user: AuthUser | null | undefined,
  password: string,
): Promise<void> {
  if (!hasLocalDb() || !user || !password) {
    return
  }

  try {
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST)
    const record: LocalAuthUser = {
      id: stableUserKey(user),
      username: user.username,
      email: user.email ?? null,
      user_groups: user.user_groups,
      user,
      passwordHash,
      updatedAt: new Date().toISOString(),
    }
    await db.localAuthUsers.put(record)
  } catch (error) {
    console.error('[OfflineAuth] Login konnte nicht aufgezeichnet werden:', error)
  }
}

/**
 * Verifiziert einen Login ausschließlich gegen die lokale Datenbank.
 * Liefert den zugehörigen User-Snapshot, wenn Benutzer + Passwort passen.
 */
export async function verifyLocalLogin(
  identifier: string,
  password: string,
): Promise<AuthUser | null> {
  if (!hasLocalDb()) {
    return null
  }

  const id = asString(identifier).trim()
  const secret = asString(password)
  if (!id || !secret) {
    return null
  }

  try {
    const records = await db.localAuthUsers.toArray()
    const candidate = records.find((record) =>
      sameIdentifier(record.username, id)
      || sameIdentifier(record.email, id),
    )

    if (!candidate || !candidate.passwordHash) {
      return null
    }

    const matches = await bcrypt
      .compare(secret, candidate.passwordHash)
      .catch(() => false)

    return matches ? candidate.user : null
  } catch (error) {
    console.error('[OfflineAuth] Offline-Verifizierung fehlgeschlagen:', error)
    return null
  }
}

/**
 * Legt die aktive Offline-Sitzung fest (max. eine) und gibt sie zurück.
 */
export async function saveLocalSession(user: AuthUser): Promise<LocalAuthSession> {
  const session: LocalAuthSession = {
    id: ACTIVE_SESSION_ID,
    token: createOfflineToken(user),
    user,
    authenticatedAt: new Date().toISOString(),
  }

  if (hasLocalDb()) {
    await db.localAuthSession.put(session).catch((error) => {
      console.error('[OfflineAuth] Lokale Sitzung konnte nicht gespeichert werden:', error)
    })
  }

  return session
}

/** Lädt die aktive Offline-Sitzung (falls vorhanden). */
export async function loadLocalSession(): Promise<LocalAuthSession | null> {
  if (!hasLocalDb()) {
    return null
  }

  try {
    return (await db.localAuthSession.get(ACTIVE_SESSION_ID)) ?? null
  } catch (error) {
    console.error('[OfflineAuth] Lokale Sitzung konnte nicht geladen werden:', error)
    return null
  }
}

/** Entfernt die aktive Offline-Sitzung – bei Logout. */
export async function clearLocalSession(): Promise<void> {
  if (!hasLocalDb()) {
    return
  }

  try {
    await db.localAuthSession.delete(ACTIVE_SESSION_ID)
  } catch (error) {
    console.error('[OfflineAuth] Lokale Sitzung konnte nicht gelöscht werden:', error)
  }
}

export { OFFLINE_TOKEN_PREFIX }
