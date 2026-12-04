import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip } from '@mui/material'
import type { SupplementalDocumentGroupSection, SupplementalDocument, File } from '@/types'
import { SupplementalDocumentDownloadLink } from './supplemental-document-download-link'
import { SupplementalDocumentExternalLink } from './supplemental-document-external-link'
import type { ThemeDefinition } from '@/themes'
import { SectionContainer } from '@/components/sections/section-container/section-container'
import { renderStrapiBlocks } from '@/lib/strapi-blocks'

interface SupplementalDocumentGroupSectionComponentProps {
	section: SupplementalDocumentGroupSection
	strapiBaseUrl: string
	theme: ThemeDefinition
}

function endOfCalendarDayUtc(isoOrDate: Date): Date {
	const end = new Date(isoOrDate)
	const isUtcMidnight =
		end.getUTCHours() === 0
		&& end.getUTCMinutes() === 0
		&& end.getUTCSeconds() === 0
		&& end.getUTCMilliseconds() === 0
	if (isUtcMidnight) {
		end.setUTCHours(23, 59, 59, 999)
	}
	return end
}

function isDocumentVisible(document: SupplementalDocument | null | undefined): boolean {
	if (!document) {
		return false
	}

	const now = new Date()
	const visibilityStart = document.VisibilityStart ? new Date(document.VisibilityStart) : null
	const visibilityEndRaw = document.VisibilityEnd ? new Date(document.VisibilityEnd) : null
	const visibilityEnd = visibilityEndRaw ? endOfCalendarDayUtc(visibilityEndRaw) : null

	if (visibilityStart && now < visibilityStart) {
		return false
	}

	if (visibilityEnd && now > visibilityEnd) {
		return false
	}

	return true
}

function resolveDownloadFileName(file: File): string {
	const name = file.name?.trim()
	if (name) {
		return name
	}

	const path = file.url.split('?')[0] ?? ''
	const base = path.split('/').pop() ?? ''
	if (!base) {
		return ''
	}

	try {
		return decodeURIComponent(base)
	} catch {
		return base
	}
}

function formatFileSize(bytes: number | null | undefined): string {
	if (!bytes) {
		return ''
	}

	if (bytes < 1024) {
		return `${bytes} B`
	}

	if (bytes < 1024 * 1024) {
		return `${(bytes / 1024).toFixed(1)} KB`
	}

	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getDocumentsFromGroup(
	documentGroup: SupplementalDocumentGroupSection['supplemental_document_group'],
): SupplementalDocument[] {
	if (!documentGroup) {
		return []
	}

	const fromFlat = documentGroup.supplemental_documents
	const fromConnection = documentGroup.supplemental_documents_connection?.nodes
	if (fromFlat?.length) {
		return fromFlat
	}

	if (fromConnection?.length) {
		return fromConnection
	}

	return fromFlat ?? []
}

function getVisibleDocuments(documentGroup: SupplementalDocumentGroupSection['supplemental_document_group']): SupplementalDocument[] {
	const documents = getDocumentsFromGroup(documentGroup)
	return documents
		.filter(isDocumentVisible)
		.sort((a, b) => {
			// Sortiere primär nach SortOrd, dann nach Name
			const aSortOrd = a.SortOrd ?? Number.MAX_SAFE_INTEGER
			const bSortOrd = b.SortOrd ?? Number.MAX_SAFE_INTEGER

			if (aSortOrd !== bSortOrd) {
				return aSortOrd - bSortOrd
			}

			// Falls SortOrd gleich oder nicht vorhanden, sortiere nach Name
			if (!a.Name || !b.Name) {
				return 0
			}
			return a.Name.localeCompare(b.Name, 'de')
		})
}

export function SupplementalDocumentGroupSectionComponent({
	section,
	strapiBaseUrl,
	theme,
}: SupplementalDocumentGroupSectionComponentProps) {
	const documentGroup = section.supplemental_document_group
	const visibleDocuments = getVisibleDocuments(documentGroup)

	if (!documentGroup) {
		return null
	}

	const groupName = documentGroup.Name || section.GroupHeadline || 'Dokumente'
	const backgroundColor = section.SupplementalsOddEven === 'Odd' ? theme.oddBgColor : theme.evenBgColor

	return (
		<SectionContainer
			variant='max-width'
			id={section.GroupAnchor || undefined}
			backgroundColor={backgroundColor}
			paddingTop='2em'
			paddingBottom='2em'
		>
			<div className="w-full max-w-[1200px] pb-5">
				{section.GroupHeadline ? (
					<h2>
						{section.GroupHeadline}
					</h2>
				) : null}
				{groupName && !section.GroupHeadline ? (
					<Typography
						variant='h3'
						component='h3'
						sx={{
							mb: 3,
							fontWeight: 700,
							color: 'text.primary',
						}}
					>
						{groupName}
					</Typography>
				) : null}

				{visibleDocuments.length === 0 ? (
					<Typography variant='body1' color='text.secondary' sx={{ mb: 2 }}>
						Aktuell sind keine Dokumente sichtbar (Sichtbarkeitszeitraum oder keine
						Einträge).
					</Typography>
				) : null}

				{visibleDocuments.length > 0 ? (
				<TableContainer component={Paper} sx={{ boxShadow: 2 }}>
					<Table>
						<TableHead>
							<TableRow>
								<TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
								<TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
								<TableCell sx={{ fontWeight: 600 }} align='right'>Aktionen</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{visibleDocuments.flatMap((document) => {
								const documents = document.DownloadDocument || []
								const documentId = document.documentId || document.Name || 'unknown'
								const externalLink = (document.ExternalLink ?? '').trim()

								// Parse Description (kann String oder JSON-Objekt sein)
								let descriptionHtml = ''
								let hasDescription = false

								if (document.Description) {
									if (typeof document.Description === 'string') {
										// Versuche, es als JSON zu parsen (falls es ein JSON-String ist)
										try {
											const parsed = JSON.parse(document.Description)
											descriptionHtml = renderStrapiBlocks(parsed)
										} catch {
											// Wenn Parsing fehlschlägt, ist es bereits HTML
											descriptionHtml = document.Description
										}
									} else if (typeof document.Description === 'object') {
										// Es ist bereits ein JSON-Objekt
										descriptionHtml = renderStrapiBlocks(document.Description)
									}

									// Prüfe, ob nach Rendering noch Inhalt vorhanden ist
									hasDescription = descriptionHtml.replace(/<[^>]*>/g, '').trim().length > 0
								}

								const rows = [
									<TableRow
										key={documentId}
										sx={{
											'&:hover': {
												backgroundColor: 'action.hover',
											},
											...(hasDescription && {
												'& td': {
													borderBottom: 'none',
												},
											}),
										}}
									>
										<TableCell>
											{document.ShortId ? (
												<Chip
													label={document.ShortId}
													size='small'
													sx={{
														fontSize: '0.75rem',
													}}
												/>
											) : (
												<Typography variant='body2' color='text.secondary'>
													-
												</Typography>
											)}
										</TableCell>
										<TableCell>
											{document.Name ? (
												<Typography variant='body1' sx={{ fontWeight: 600 }}>
													{document.Name}
												</Typography>
											) : (
												<Typography variant='body2' color='text.secondary'>
													-
												</Typography>
											)}
										</TableCell>
										<TableCell align='right'>
											<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-end' }}>
												{documents.length > 0 ? (
													documents.map((file, fileIndex) => {
														const fileUrl = file.url.startsWith('http')
															? file.url
															: `${strapiBaseUrl}${file.url}`
														const fileName = resolveDownloadFileName(file)

														return (
															<SupplementalDocumentDownloadLink
																key={fileIndex}
																href={fileUrl}
																fileName={fileName}
																fileSizeLabel={file.size ? formatFileSize(file.size) : undefined}
																buttonColor={theme.buttonColor}
																buttonTextColor={theme.buttonTextColor}
																buttonHoverColor={theme.buttonHoverColor}
															/>
														)
													})
												) : null}
												{externalLink ? (
													<SupplementalDocumentExternalLink
														href={externalLink}
														label={document.ExternalLinkName ?? undefined}
														buttonColor={theme.buttonColor}
														buttonTextColor={theme.buttonTextColor}
														buttonHoverColor={theme.buttonHoverColor}
													/>
												) : null}
												{documents.length === 0 && !externalLink ? (
													<Typography variant='body2' color='text.secondary'>
														-
													</Typography>
												) : null}
											</Box>
										</TableCell>
									</TableRow>,
								]

								if (hasDescription) {
									rows.push(
										<TableRow
											key={`${documentId}-description`}
											sx={{
												'&:hover': {
													backgroundColor: 'action.hover',
												},
												'& td': {
													borderTop: 'none',
												},
											}}
										>
											<TableCell colSpan={3}>
												<Box
													sx={{
														'& p': {
															margin: 0,
															mb: 1,
														},
														'& p:last-child': {
															mb: 0,
														},
														'& a': {
															color: 'primary.main',
															textDecoration: 'none',
															'&:hover': {
																textDecoration: 'underline',
															},
														},
													}}
													dangerouslySetInnerHTML={{ __html: descriptionHtml }}
												/>
											</TableCell>
										</TableRow>,
									)
								}

								return rows
							})}
						</TableBody>
					</Table>
				</TableContainer>
				) : null}
			</div>
		</SectionContainer>
	)
}

