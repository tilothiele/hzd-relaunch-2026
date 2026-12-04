'use client'

import type { ChangeEvent, FormEvent } from 'react'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  validateHdBeurteilungFormData,
  type HdBeurteilungErrors,
  type HdBeurteilungErrorKey,
} from '@/lib/hd-beurteilung-validation'
import { useAuth } from '@/hooks/use-auth'
import { isTik } from '@/lib/user-groups'
import {
  HD_BEURTEILUNG_FELLFARBEN,
  HD_BEURTEILUNG_GESCHLECHTER,
  type HdBeurteilungFormData,
} from '@/types/hd-beurteilung-form'

const initialFormData: HdBeurteilungFormData = {
  hundName: '',
  geschlecht: '',
  fellfarbe: '',
  zuchtbuchnummer: '',
  chipnummer: '',
  eigentuemerName: '',
  eigentuemerStrasse: '',
  eigentuemerPlz: '',
  eigentuemerOrt: '',
}

const inputClass = (hasError: boolean, mono = false) =>
  `w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 ${
    hasError ? 'border-red-500' : 'border-gray-300'
  } ${mono ? 'font-mono' : ''}`

// Lesbare Feldbezeichnungen für die Meldung unter dem Absenden-Button
const FELD_LABELS: Record<string, string> = {
  hundName: 'Name des Hundes',
  geschlecht: 'Geschlecht auswählen',
  fellfarbe: 'Fellfarbe auswählen',
  zuchtbuchnummer: 'Zuchtbuchnummer',
  chipnummer: 'Chipnummer',
  eigentuemerPlz: 'Eigentümer – PLZ (exakt 5 Ziffern)',
}

/**
 * Platzhalter der DOCX-Vorlage (für den Hilfetext unter dem Button).
 * Die Namen entsprechen exakt den Schlüsseln in
 * src/services/hd-beurteilung-pdf.ts (buildHdBeurteilungModel).
 */
const VORLAGE_PLATZHALTER: Array<{
  pl: string
  wert: string
  hinweis?: string
}> = [
  { pl: 'hund_name', wert: 'Name des Hundes' },
  {
    pl: 'hund_geschlecht',
    wert: 'Geschlecht des Hundes',
    hinweis: 'Der gewählte Dropdown-Wert: Rüde oder Hündin.',
  },
  {
    pl: 'hund_fellfarbe',
    wert: 'Fellfarbe des Hundes',
    hinweis: 'Der gewählte Dropdown-Wert: SM, S oder B.',
  },
  { pl: 'zuchtbuchnummer', wert: 'Zuchtbuchnummer' },
  { pl: 'chipnummer', wert: 'Chipnummer' },
  {
    pl: 'eigentuemer_name',
    wert: 'Eigentümer – Name',
    hinweis: 'Optional. Bleibt leer, wenn kein Name eingegeben wurde.',
  },
  {
    pl: 'eigentuemer_strasse',
    wert: 'Eigentümer – Straße',
    hinweis: 'Optional. Bleibt leer, wenn keine Straße eingegeben wurde.',
  },
  {
    pl: 'eigentuemer_plz',
    wert: 'Eigentümer – PLZ',
    hinweis: 'Optional. Bleibt leer, wenn keine PLZ eingegeben wurde.',
  },
  {
    pl: 'eigentuemer_ort',
    wert: 'Eigentümer – Ort',
    hinweis: 'Optional. Bleibt leer, wenn kein Ort eingegeben wurde.',
  },
]

/** Platzhalter (ohne Klammern) → Zwischenablage (mit Clipboard-Fallback). */
async function kopiereTextInZwischenablage(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // → Fallback unten
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    return true
  } catch {
    return false
  }
}

export default function HdBeurteilungForm() {
  const { user, isAuthenticated, isInitialized } = useAuth()
  // Ausfüllhinweise für die Vorlagengestaltung: nur für Benutzer der Gruppe 'tik'
  const zeigeVorlagenhilfe = isInitialized && isAuthenticated && isTik(user)
  const [formData, setFormData] = useState<HdBeurteilungFormData>(initialFormData)
  const [errors, setErrors] = useState<HdBeurteilungErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null)
  const [kopierterPlatzhalter, setKopierterPlatzhalter] = useState<string | null>(null)

  /** {{Platzhalter}} in die Zwischenablage kopieren + kurz bestätigen. */
  const kopierePlatzhalter = async (pl: string) => {
    const ok = await kopiereTextInZwischenablage(`{{${pl}}}`)
    if (ok) {
      setKopierterPlatzhalter(pl)
      window.setTimeout(() => {
        setKopierterPlatzhalter((v) => (v === pl ? null : v))
      }, 2000)
    }
  }

  const { isValid: isFormValid, errors: validierungsfehler } = validateHdBeurteilungFormData(formData)

  // Fehlende bzw. ungültige Pflichtfelder – für den Hinweis unter dem Absenden-Button
  const fehlendeFelder = Object.keys(validierungsfehler).map(
    (feld) => FELD_LABELS[feld] ?? feld,
  )

  // Auto-hide Toast nach 6 Sekunden
  useEffect(() => {
    if (!toast) {
      return
    }
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [toast])

  const removeError = (name: keyof HdBeurteilungFormData) => {
    const ek = name as HdBeurteilungErrorKey
    setErrors((prev) => {
      if (!(prev[ek as HdBeurteilungErrorKey])) return prev
      const next = { ...prev }
      delete next[ek as HdBeurteilungErrorKey]
      return next
    })
  }

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    removeError(name as keyof HdBeurteilungFormData)
  }

  const onSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    removeError(name as keyof HdBeurteilungFormData)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const validation = validateHdBeurteilungFormData(formData)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setIsSubmitting(true)
    setToast(null)

    try {
      const response = await fetch('/api/hd-beurteilung-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData }),
      })

      if (!response.ok) {
        const result = await response.json().catch(() => null)
        if (result?.errors && typeof result.errors === 'object') {
          setErrors(result.errors as HdBeurteilungErrors)
        } else {
          setToast({ message: result?.message || 'Fehler beim Erstellen des PDFs', type: 'error' })
        }
        setIsSubmitting(false)
        return
      }

      // PDF als Datei herunterladen
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'HD-Beurteilung.pdf'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      setToast({ message: 'HD-Beurteilung wurde als PDF erstellt und heruntergeladen.', type: 'success' })
    } catch (error) {
      console.error('Fehler beim Erstellen des PDFs:', error)
      setToast({ message: 'Fehler beim Erstellen des PDFs. Bitte versuchen Sie es erneut.', type: 'error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  /* ---------- wiederverwendbares Eingabefeld ---------- */
  const feld = (
    name: keyof HdBeurteilungFormData,
    label: string,
    value: string,
    opts: { hint?: string; mono?: boolean; placeholder?: string; span?: boolean; plz?: boolean } = {},
  ) => {
    const error = errors[name as HdBeurteilungErrorKey]
    return (
      <div className={`space-y-3 ${opts.span ? 'md:col-span-2' : ''}`}>
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {opts.hint ? <span className="font-normal text-gray-500"> {opts.hint}</span> : null}
        </label>
        <input
          name={name}
          value={value}
          placeholder={opts.placeholder}
          maxLength={opts.plz ? 5 : undefined}
          inputMode={opts.plz ? 'numeric' : undefined}
          onChange={onInput}
          className={inputClass(!!error, opts.mono)}
          data-error={!!error}
        />
        {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
      </div>
    )
  }

  const dropdown = (
    name: 'geschlecht' | 'fellfarbe',
    label: string,
    value: string,
    options: ReadonlyArray<string>,
  ) => {
    const error = errors[name]
    return (
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <select
          name={name}
          value={value}
          onChange={onSelect}
          className={inputClass(!!error)}
          data-error={!!error}
        >
          <option value="">Bitte wählen</option>
          {options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4" style={{ backgroundColor: '#f8f8f8' }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="flex justify-center mb-6">
              <Image
                src="/hzd-logo.webp"
                alt="HZD Logo"
                width={96}
                height={96}
                className="object-contain"
                priority
              />
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              HD-Beurteilung
            </h1>
            <p className="text-xl text-blue-600 font-semibold">
              Hovawart Zuchtgemeinschaft Deutschland e. V.
            </p>
            <div className="w-24 h-1 bg-blue-600 mx-auto mt-4 rounded-full"></div>
          </div>
        </div>

        {/* Main Form */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 space-y-12">

            {/* ---- Hund ---- */}
            <div className="border-b border-gray-200 pb-8">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
                  1
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Hund</h2>
              </div>

              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  Angaben zum Hund. Diese Zeilen erscheinen im PDF.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {feld('hundName', 'Name des Hundes *', formData.hundName, { placeholder: 'Name des Hundes' })}
                {dropdown('geschlecht', 'Geschlecht *', formData.geschlecht, HD_BEURTEILUNG_GESCHLECHTER)}
                {dropdown('fellfarbe', 'Fellfarbe *', formData.fellfarbe, HD_BEURTEILUNG_FELLFARBEN)}
                {feld('zuchtbuchnummer', 'Zuchtbuchnummer *', formData.zuchtbuchnummer, { placeholder: 'Zuchtbuchnummer' })}
                {feld('chipnummer', 'Chipnummer *', formData.chipnummer, { placeholder: 'Chipnummer', mono: true })}
              </div>
            </div>

            {/* ---- Eigentümer ---- */}
            <div className="pb-8">
              <div className="flex items-center mb-8">
                <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
                  2
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Eigentümer</h2>
              </div>

              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  Name und Anschrift des Besitzers – optional, bleiben im PDF leer,
                  wenn nichts eingegeben wird.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {feld('eigentuemerName', 'Eigentümer Name', formData.eigentuemerName, { placeholder: 'Name des Besitzers', span: true })}
                {feld('eigentuemerStrasse', 'Eigentümer Anschrift (Straße)', formData.eigentuemerStrasse, { placeholder: 'Musterstraße 123', span: true })}
                {feld('eigentuemerPlz', 'PLZ', formData.eigentuemerPlz, { placeholder: '20095', plz: true })}
                {feld('eigentuemerOrt', 'Ort', formData.eigentuemerOrt, { placeholder: 'Hamburg' })}
              </div>
            </div>

            {/* Submit */}
            <div className="space-y-4">
              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={!isFormValid || isSubmitting}
                  className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg ${
                    !isFormValid || isSubmitting
                      ? 'bg-gray-400 cursor-not-allowed opacity-50'
                      : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 hover:shadow-xl'
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Wird erstellt...</span>
                    </div>
                  ) : (
                    'Als PDF herunterladen'
                  )}
                </button>
              </div>

              {/* Hinweis: was noch ausgefüllt werden muss, bis abgeschickt werden kann */}
              {!isFormValid && (
                <div className="mx-auto max-w-2xl p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm font-medium text-amber-800 mb-2">
                    Damit das Formular abgeschickt werden kann, noch ausfüllen:
                  </p>
                  <ul className="list-disc list-inside text-sm text-amber-800 space-y-1">
                    {fehlendeFelder.map((feld) => (
                      <li key={feld}>{feld}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Hilfetext: Gestaltung der Vorlagendatei + Platzhalterliste (nur Gruppe 'tik') */}
              {zeigeVorlagenhilfe && (
              <div className="mx-auto max-w-3xl p-5 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="text-base font-semibold text-blue-900 mb-3">
                  So wird die Vorlagendatei gestaltet
                </h3>
                <p className="text-sm text-blue-800 mb-4">
                  Die Vorlage ist eine Word-Datei (DOCX), hinterlegt im
                  Strapi-Backend unter <strong>PWA Settings</strong> →{' '}
                  <strong>VorlageHdBeurteilung</strong>. An den Stellen
                  in der Vorlage, an denen die eingegebenen Werte stehen sollen,
                  schreiben Sie die Platzhalter in doppelte geschwungene
                  Klammern – z. B.{' '}
                  <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-white border border-blue-200 text-blue-900">
                    {'{{hund_name}}'}
                  </span>
                  , mit exakter Groß-/Kleinschreibung wie in der Liste unten.
                  Beim Generieren werden diese Stellen durch die
                  Formularwerte ersetzt; Layout, Formatierungen und alle
                  sonstigen Texte der Vorlage bleiben unverändert.
                </p>

                <table className="w-full text-sm mb-4">
                  <thead>
                    <tr className="text-blue-900 border-b border-blue-200">
                      <th className="text-left py-2 pr-3 font-semibold">
                        Platzhalter in der Vorlage
                      </th>
                      <th className="text-left py-2 font-semibold">
                        Wird ersetzt durch
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {VORLAGE_PLATZHALTER.map(({ pl, wert, hinweis }) => (
                      <tr
                        key={pl}
                        className="border-b border-blue-100 align-top"
                      >
                        <td className="py-2 pr-3 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-white border border-blue-200 text-blue-900">
                              {'{{'}
                              {pl}
                              {'}}'}
                            </span>
                            <button
                              type="button"
                              onClick={() => kopierePlatzhalter(pl)}
                              title={`{{${pl}}} in die Zwischenablage kopieren`}
                              className={`text-xs px-1.5 py-0.5 rounded border transition-colors ${
                                kopierterPlatzhalter === pl
                                  ? 'text-green-700 border-green-300 bg-green-50'
                                  : 'text-blue-700 border-blue-200 bg-white hover:bg-blue-100'
                              }`}
                            >
                              {kopierterPlatzhalter === pl
                                ? '✓ kopiert'
                                : '📋 kopieren'}
                            </button>
                          </div>
                        </td>
                        <td className="py-2 text-blue-800">
                          {wert}
                          {hinweis && (
                            <div className="text-xs text-blue-600 mt-0.5">
                              {hinweis}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
                  <li>
                    Die Formularwerte werden erst eingesetzt, wenn alle
                    Pflichtfelder ausgefüllt sind.
                  </li>
                  <li>
                    Platzhalter können an beliebiger Stelle in der Vorlage
                    stehen (Kopfzeile, Tabelle, Fußzeile).
                  </li>
                  <li>
                    Die optionalen Eigentümer-Felder (eigentuemer_name,
                    eigentuemer_strasse, eigentuemer_plz, eigentuemer_ort)
                    bleiben bei leerer Eingabe leer.
                  </li>
                </ul>
              </div>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Toast Component */}
      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <div className={`px-6 py-4 rounded-lg shadow-lg max-w-md ${
            toast.type === 'error'
              ? 'bg-red-500 text-white'
              : 'bg-green-500 text-white'
          }`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{toast.message}</p>
              <button
                onClick={() => setToast(null)}
                className="ml-4 text-white hover:text-gray-200"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
