import type { AuthUser } from '@/types/auth-user'

/**
 * Ein erfolgreicher Online-Login, der client-seitig (IndexedDB) aufgezeichnet
 * wird – damit der Login auch im Offline-Modus gegen die lokale Datenbank
 * verifiziert werden kann.
 *
 * Aufgezeichnet werden (laut Vorgabe):
 *  - Benutzername / E-Mail-Adresse
 *  - Passwort (bcrypt-gehasht, nie im Klartext)
 *  - Rollen und Gruppen
 */
export interface LocalAuthUser {
  /** Stabiler Schlüssel pro Benutzer (documentId / id / Benutzername). */
  id: string
  username: string
  email: string | null
  /** Rollen und Gruppen – 1:1 aus dem authentifizierten Strapi-User. */
  user_groups: AuthUser['user_groups']
  /** Vollständiger User-Snapshot, damit die Zugriffssteuerung identisch funktioniert. */
  user: AuthUser
  /** bcrypt-Hash des Passworts. */
  passwordHash: string
  updatedAt: string
}

/**
 * Die aktuell aktive Offline-Sitzung (höchstens eine Zeile, id = "active").
 * Ermöglicht, dass eine Offline-Anmeldung auch nach neuem Laden der App
 * erhalten bleibt – analog zur Online-Sitzung.
 */
export interface LocalAuthSession {
  id: string
  /** Synthetischer, nicht mit einem Strapi-JWT verwechselbarer Token. */
  token: string
  user: AuthUser
  authenticatedAt: string
}
