/**
 * CSV helpers for the TXT export.
 *
 * Values follow RFC 4180 style quoting. Relation lists are always wrapped in
 * double quotes and joined with "; " so they stay readable inside a cell.
 */

function toPlainText(value: unknown): string {
	if (value === null || value === undefined) {
		return ''
	}
	if (typeof value === 'string') {
		return value
	}
	if (typeof value === 'number' || typeof value === 'boolean') {
		return String(value)
	}
	if (value instanceof Date) {
		return value.toISOString()
	}
	return JSON.stringify(value)
}

/** Format a date/ISO value as YYYY-MM-DD when possible. */
function toDateString(value: unknown): string {
	if (value === null || value === undefined) {
		return ''
	}
	if (value instanceof Date) {
		if (Number.isNaN(value.getTime())) {
			return ''
		}
		return value.toISOString().slice(0, 10)
	}
	const text = String(value).trim()
	const match = /^(\d{4}-\d{2}-\d{2})/.exec(text)
	if (match) {
		return match[1]
	}
	return text
}

function toBooleanText(value: unknown): string {
	if (value === null || value === undefined) {
		return ''
	}
	return value === true ? 'true' : 'false'
}

/** Quote a single CSV cell following RFC 4180. */
function quoteCell(value: string): string {
	if (/[",\n\r]/.test(value)) {
		return `"${value.replace(/"/g, '""')}"`
	}
	return value
}

/**
 * Join a list of relation display names into a single quoted CSV cell, e.g.
 * "A; B; C". An empty list yields an empty cell.
 */
function quoteRelationList(names: string[]): string {
	const items = names
		.map((name) => name.trim())
		.filter((name) => name !== '')
	if (items.length === 0) {
		return ''
	}
	return `"${items.join('; ').replace(/"/g, '""')}"`
}

export {
	toPlainText,
	toDateString,
	toBooleanText,
	quoteCell,
	quoteRelationList,
}
