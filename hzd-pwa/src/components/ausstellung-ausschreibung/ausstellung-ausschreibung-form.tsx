'use client'

import type { ChangeEvent, FormEvent } from 'react'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
	FELD_LABELS,
	PF_PFLICHTFELDER,
	validateAusstellungAusschreibung,
	type AusstellungAusschreibungErrorKey,
	type AusstellungAusschreibungErrors,
} from '@/lib/ausstellung-ausschreibung-validation'
import { useAuth } from '@/hooks/use-auth'
import { isTik } from '@/lib/user-groups'
import type { AusstellungAusschreibungFormData } from '@/types/ausstellung-ausschreibung-form'

const initialFormData: AusstellungAusschreibungFormData = {
	datum: '',
	beginn: '',
	einlass: '',
	ort1: '',
	ort2: '',
	ort3: '',
	naviKoordinaten: '',
	sonderleitung1: '',
	sonderleitung2: '',
	sonderleitung3: '',
	sonderleitung4: '',
	sonderleitung5: '',
	ringpersonal: '',
	meldeschluss: '',
	bankverbindung1: '',
	bankverbindung2: '',
	bankverbindung3: '',
	wegbeschreibung: '',
	unterkunft: '',
}

const inputClass = (hasError: boolean) =>
	`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 ${
		hasError ? 'border-red-500' : 'border-gray-300'
	}`

const VORLAGE_PLATZHALTER: Array<{ pl: string; wert: string }> = [
	{ pl: 'Datum', wert: 'Datum der Ausstellung, TT.MM.JJJJ' },
	{ pl: 'Uhrzeit_Beginn', wert: 'Beginn, HH:mm Uhr' },
	{ pl: 'Uhrzeit_Einlass', wert: 'Einlass, HH:mm Uhr' },
	{ pl: 'Ort_1', wert: 'Ort 1' },
	{ pl: 'Ort_2', wert: 'Ort 2' },
	{ pl: 'Ort_3', wert: 'Ort 3' },
	{ pl: 'Navi_Koordinaten', wert: 'Navi-Koordinaten' },
	{ pl: 'Sonderleitung_1', wert: 'Sonderleitung 1' },
	{ pl: 'Sonderleitung_2', wert: 'Sonderleitung 2' },
	{ pl: 'Sonderleitung_3', wert: 'Sonderleitung 3' },
	{ pl: 'Sonderleitung_4', wert: 'Sonderleitung 4' },
	{ pl: 'Sonderleitung_5', wert: 'Sonderleitung 5' },
	{ pl: 'Ringpersonal', wert: 'Ringpersonal' },
	{ pl: 'Meldeschluss_Datum', wert: 'Meldeschluss, TT.MM.JJJJ' },
	{ pl: 'Bankverbindung_1', wert: 'Bankverbindung 1' },
	{ pl: 'Bankverbindung_2', wert: 'Bankverbindung 2' },
	{ pl: 'Bankverbindung_3', wert: 'Bankverbindung 3' },
	{
		pl: 'Wegbeschreibung',
		wert: 'Wegbeschreibung (Zeilenumbrüche bleiben erhalten)',
	},
	{
		pl: 'Unterkunft',
		wert: 'Unterkunft (Zeilenumbrüche bleiben erhalten)',
	},
]

interface GenerierteDoku {
	name: string
	url: string
}

interface GenerierteDokumente {
	docx: GenerierteDoku
	pdf: GenerierteDoku
	generiert: string
}

function base64ZuBlobUrl(base64: string, mimeType: string): string {
	const bytes = Uint8Array.from(atob(base64), (zeichen) =>
		zeichen.charCodeAt(0),
	)
	return URL.createObjectURL(new Blob([bytes], { type: mimeType }))
}

async function kopiereTextInZwischenablage(text: string): Promise<boolean> {
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(text)
			return true
		}
	} catch {
		// Fallback unten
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

export default function AusstellungAusschreibungForm() {
	const { user, isAuthenticated, isInitialized } = useAuth()
	const zeigeVorlagenhilfe = isInitialized && isAuthenticated && isTik(user)
	const [formData, setFormData] =
		useState<AusstellungAusschreibungFormData>(initialFormData)
	const [serverErrors, setServerErrors] =
		useState<AusstellungAusschreibungErrors>({})
	const [isGenerating, setIsGenerating] = useState(false)
	const [generierungsFehler, setGenerierungsFehler] = useState<string | null>(
		null,
	)
	const [toast, setToast] = useState<{
		message: string
		type: 'error' | 'success'
	} | null>(null)
	const [dokumente, setDokumente] = useState<GenerierteDokumente | null>(null)
	const [kopierterPlatzhalter, setKopierterPlatzhalter] = useState<
		string | null
	>(null)

	const kopierePlatzhalter = async (pl: string) => {
		const ok = await kopiereTextInZwischenablage(`{{${pl}}}`)
		if (ok) {
			setKopierterPlatzhalter(pl)
			window.setTimeout(() => {
				setKopierterPlatzhalter((v) => (v === pl ? null : v))
			}, 2000)
		}
	}

	const liveValidierung = validateAusstellungAusschreibung(formData)
	const errors: AusstellungAusschreibungErrors = {
		...liveValidierung.errors,
		...serverErrors,
	}
	const isFormValid = Object.keys(errors).length === 0
	const offeneFelder = PF_PFLICHTFELDER.filter(
		(feld) => errors[feld],
	).map((feld) => FELD_LABELS[feld])

	useEffect(() => {
		if (!toast) {
			return
		}
		const timer = setTimeout(() => setToast(null), 6000)
		return () => clearTimeout(timer)
	}, [toast])

	const onInput = (
		e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
	) => {
		const { name, value } = e.target
		const feld = name as AusstellungAusschreibungErrorKey

		setFormData((prev) => ({ ...prev, [feld]: value }))
		setServerErrors((prev) => {
			if (prev[feld] === undefined) {
				return prev
			}
			const next = { ...prev }
			delete next[feld]
			return next
		})
		setGenerierungsFehler(null)
	}

	const handleGenerieren = async (e: FormEvent) => {
		e.preventDefault()

		const validation = validateAusstellungAusschreibung(formData)
		if (!validation.isValid) {
			setServerErrors(validation.errors)
			return
		}

		setIsGenerating(true)
		setGenerierungsFehler(null)
		setToast(null)

		try {
			const response = await fetch('/api/ausstellung-ausschreibung', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ formData }),
			})

			const result = (await response.json().catch(() => null)) as {
				success?: boolean
				message?: string
				errors?: AusstellungAusschreibungErrors
				dokumente?: {
					docx: { filename: string; mimeType: string; base64: string }
					pdf: { filename: string; mimeType: string; base64: string }
				}
			} | null

			if (!response.ok || !result?.dokumente) {
				if (result?.errors) {
					setServerErrors(result.errors)
				}
				setGenerierungsFehler(
					result?.message || 'Fehler bei der Dokumentgenerierung',
				)
				return
			}

			const neueDokumente: GenerierteDokumente = {
				docx: {
					name: result.dokumente.docx.filename,
					url: base64ZuBlobUrl(
						result.dokumente.docx.base64,
						result.dokumente.docx.mimeType,
					),
				},
				pdf: {
					name: result.dokumente.pdf.filename,
					url: base64ZuBlobUrl(
						result.dokumente.pdf.base64,
						result.dokumente.pdf.mimeType,
					),
				},
				generiert: new Date().toLocaleTimeString('de-DE', {
					hour: '2-digit',
					minute: '2-digit',
					second: '2-digit',
				}),
			}

			setDokumente((vorher) => {
				if (vorher) {
					URL.revokeObjectURL(vorher.docx.url)
					URL.revokeObjectURL(vorher.pdf.url)
				}
				return neueDokumente
			})

			setToast({
				message:
					'Dokumente wurden generiert. Die Download-Links zeigen die aktuellen Inhalte.',
				type: 'success',
			})
		} catch (error) {
			console.error('Fehler bei der Dokumentgenerierung:', error)
			setGenerierungsFehler(
				'Fehler bei der Dokumentgenerierung. Bitte versuchen Sie es erneut.',
			)
		} finally {
			setIsGenerating(false)
		}
	}

	const feld = (
		name: AusstellungAusschreibungErrorKey,
		label: string,
		opts: {
			type?: 'text' | 'date' | 'time'
			hint?: string
			placeholder?: string
			span?: boolean
		} = {},
	) => {
		const error = errors[name]
		return (
			<div className={`space-y-3 ${opts.span ? 'md:col-span-2' : ''}`}>
				<label className="block text-sm font-medium text-gray-700">
					{label}
					{opts.hint ? (
						<span className="font-normal text-gray-500"> {opts.hint}</span>
					) : null}
				</label>
				<input
					type={opts.type ?? 'text'}
					name={name}
					value={formData[name] ?? ''}
					placeholder={opts.placeholder}
					onChange={onInput}
					className={inputClass(!!error)}
					data-error={!!error}
				/>
				{error && <p className="text-sm text-red-600 mt-1">{error}</p>}
			</div>
		)
	}

	const textfeld = (
		name: AusstellungAusschreibungErrorKey,
		label: string,
		placeholder: string,
	) => {
		const error = errors[name]
		return (
			<div className="space-y-3 md:col-span-2">
				<label className="block text-sm font-medium text-gray-700">
					{label}
				</label>
				<textarea
					name={name}
					value={formData[name] ?? ''}
					placeholder={placeholder}
					onChange={onInput}
					rows={5}
					className={inputClass(!!error)}
					data-error={!!error}
				/>
				{error && <p className="text-sm text-red-600 mt-1">{error}</p>}
			</div>
		)
	}

	return (
		<div className="min-h-screen py-8 px-4" style={{ backgroundColor: '#f8f8f8' }}>
			<div className="max-w-4xl mx-auto">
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
							Ausschreibung HZD-Ausstellung
						</h1>
						<p className="text-xl text-blue-600 font-semibold">
							Hovawart Zuchtgemeinschaft Deutschland e. V.
						</p>
						<div className="w-24 h-1 bg-blue-600 mx-auto mt-4 rounded-full"></div>
					</div>
				</div>

				<div className="bg-white rounded-2xl shadow-xl overflow-hidden">
					<form onSubmit={handleGenerieren} className="p-8 space-y-12">
						<div className="flex flex-col space-y-12">
							<div className="border-b border-gray-200 pb-8">
								<div className="flex items-center mb-4">
									<div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
										1
									</div>
									<h2 className="text-2xl font-bold text-gray-900">
										Termin
									</h2>
								</div>
								<div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
									<p className="text-sm text-blue-800">
										Datum der Ausstellung, Einlass, Beginn und Meldeschluss.
									</p>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
									{feld('datum', 'Datum *', { type: 'date' })}
									{feld('meldeschluss', 'Meldeschluss *', { type: 'date' })}
									{feld('einlass', 'Uhrzeit Einlass *', { type: 'time' })}
									{feld('beginn', 'Uhrzeit Beginn *', { type: 'time' })}
								</div>
							</div>

							<div className="border-b border-gray-200 pb-8">
								<div className="flex items-center mb-4">
									<div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
										2
									</div>
									<h2 className="text-2xl font-bold text-gray-900">Ort</h2>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
									{feld('ort1', 'Ort 1 *', {
										placeholder: 'z. B. Bezeichnung des Platzes',
										span: true,
									})}
									{feld('ort2', 'Ort 2', {
										placeholder: 'z. B. Straße und Hausnummer',
										span: true,
									})}
									{feld('ort3', 'Ort 3', {
										placeholder: 'z. B. PLZ und Ort',
										span: true,
									})}
									{feld('naviKoordinaten', 'Navi-Koordinaten', {
										placeholder: 'z. B. 51.1657, 10.4515',
										span: true,
									})}
								</div>
							</div>

							<div className="border-b border-gray-200 pb-8">
								<div className="flex items-center mb-4">
									<div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
										3
									</div>
									<h2 className="text-2xl font-bold text-gray-900">
										Leitung und Ring
									</h2>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
									{feld('sonderleitung1', 'Sonderleitung 1 *', {
										placeholder: 'z. B. Name',
										span: true,
									})}
									{feld('sonderleitung2', 'Sonderleitung 2', {
										placeholder: 'z. B. Straße und Hausnummer',
										span: true,
									})}
									{feld('sonderleitung3', 'Sonderleitung 3', {
										placeholder: 'z. B. PLZ und Ort',
										span: true,
									})}
									{feld('sonderleitung4', 'Sonderleitung 4', {
										placeholder: 'z. B. Telefon',
										span: true,
									})}
									{feld('sonderleitung5', 'Sonderleitung 5', {
										placeholder: 'z. B. E-Mail',
										span: true,
									})}
									{feld('ringpersonal', 'Ringpersonal *', {
										placeholder: 'Namen des Ringpersonals',
										span: true,
									})}
								</div>
							</div>

							<div className="border-b border-gray-200 pb-8">
								<div className="flex items-center mb-4">
									<div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
										4
									</div>
									<h2 className="text-2xl font-bold text-gray-900">
										Bankverbindung
									</h2>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
									{feld('bankverbindung1', 'Bankverbindung 1 *', {
										placeholder: 'z. B. IBAN',
										span: true,
									})}
									{feld('bankverbindung2', 'Bankverbindung 2', {
										placeholder: 'z. B. BIC',
										span: true,
									})}
									{feld('bankverbindung3', 'Bankverbindung 3', {
										placeholder: 'z. B. Bank oder Kontoinhaber',
										span: true,
									})}
								</div>
							</div>

							<div className="pb-8">
								<div className="flex items-center mb-4">
									<div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
										5
									</div>
									<h2 className="text-2xl font-bold text-gray-900">
										Anreise und Unterkunft
									</h2>
								</div>
								<div className="grid grid-cols-1 gap-6">
									{textfeld(
										'wegbeschreibung',
										'Wegbeschreibung',
										'Anfahrt, Parken, Hinweise zum Gelände',
									)}
									{textfeld(
										'unterkunft',
										'Unterkunft',
										'Hotels, Pensionen, Übernachtungsmöglichkeiten',
									)}
								</div>
							</div>
						</div>

						<div className="space-y-4">
							<div className="mx-auto max-w-2xl p-4 bg-blue-50 border border-blue-200 rounded-lg">
								<p className="text-sm text-blue-800">
									Alle Felder können jederzeit geändert werden. Jeder Klick
									auf „Generiere Dokument(e)“ erzeugt DOCX und PDF mit den
									aktuellen Feldinhalten.
								</p>
							</div>

							<div className="flex justify-center">
								<button
									type="submit"
									disabled={!isFormValid || isGenerating}
									className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg ${
										!isFormValid || isGenerating
											? 'bg-gray-400 cursor-not-allowed opacity-50'
											: 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 hover:shadow-xl'
									}`}
								>
									{isGenerating ? (
										<div className="flex items-center justify-center space-x-2">
											<div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
											<span>Wird generiert…</span>
										</div>
									) : (
										'Generiere Dokument(e)'
									)}
								</button>
							</div>

							{generierungsFehler && (
								<div className="mx-auto max-w-2xl p-4 bg-red-50 border border-red-200 rounded-lg">
									<p className="text-sm font-medium text-red-800">
										{generierungsFehler}
									</p>
								</div>
							)}

							{!isFormValid && (
								<div className="mx-auto max-w-2xl p-4 bg-amber-50 border border-amber-200 rounded-lg">
									<p className="text-sm font-medium text-amber-800 mb-2">
										Damit die Dokumente generiert werden können, bitte
										ausfüllen oder berichtigen:
									</p>
									<ul className="list-disc list-inside text-sm text-amber-800 space-y-1">
										{offeneFelder.map((name) => (
											<li key={name}>{name}</li>
										))}
									</ul>
								</div>
							)}

							{dokumente && (
								<div className="mx-auto max-w-2xl p-5 bg-green-50 border border-green-200 rounded-lg space-y-3">
									<p className="text-sm font-semibold text-green-800">
										Dokumente sind bereit (generiert um {dokumente.generiert}
										Uhr). Bei geänderten Feldern einfach erneut generieren.
									</p>
									<div className="flex flex-col sm:flex-row gap-3">
										<a
											href={dokumente.docx.url}
											download={dokumente.docx.name}
											className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
										>
											{dokumente.docx.name} (DOCX) herunterladen
										</a>
										<a
											href={dokumente.pdf.url}
											download={dokumente.pdf.name}
											className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-orange-600 text-white font-medium hover:bg-orange-700 transition-colors"
										>
											{dokumente.pdf.name} (PDF) herunterladen
										</a>
									</div>
								</div>
							)}

							{zeigeVorlagenhilfe && (
								<div className="mx-auto max-w-3xl p-5 bg-blue-50 border border-blue-200 rounded-lg">
									<h3 className="text-base font-semibold text-blue-900 mb-3">
										So wird die Vorlagendatei gestaltet
									</h3>
									<p className="text-sm text-blue-800 mb-4">
										Die Vorlage ist eine Word-Datei (DOCX), hinterlegt im
										Strapi-Backend unter <strong>PWA Settings</strong> →{' '}
										<strong>VorlageAusschreibungAusstellung</strong>. An den
										Stellen, an denen die eingegebenen Werte stehen sollen,
										stehen die Platzhalter in doppelten geschweiften Klammern,
										zum Beispiel{' '}
										<span className="font-mono text-xs px-1.5 py-0.5 rounded bg-white border border-blue-200 text-blue-900">
											{'{{Ort_1}}'}
										</span>
										.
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
											{VORLAGE_PLATZHALTER.map(({ pl, wert }) => (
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
																	? 'kopiert'
																	: 'kopieren'}
															</button>
														</div>
													</td>
													<td className="py-2 text-blue-800">{wert}</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							)}
						</div>
					</form>
				</div>
			</div>

			{toast && (
				<div className="fixed top-4 right-4 z-50">
					<div
						className={`px-6 py-4 rounded-lg shadow-lg max-w-md ${
							toast.type === 'error'
								? 'bg-red-500 text-white'
								: 'bg-green-500 text-white'
						}`}
					>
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
