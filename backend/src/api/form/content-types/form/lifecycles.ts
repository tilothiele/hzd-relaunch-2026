function isBlankDate(value: unknown): boolean {
	if (value === null || value === undefined) {
		return true
	}
	return typeof value === 'string' && value.trim() === ''
}

function todayPlusOneYear(now = new Date()): string {
	const shifted = new Date(
		now.getFullYear() + 1,
		now.getMonth(),
		now.getDate(),
	)
	const month = String(shifted.getMonth() + 1).padStart(2, '0')
	const day = String(shifted.getDate()).padStart(2, '0')
	return `${shifted.getFullYear()}-${month}-${day}`
}

function fillLoeschempfehlung(
	data: Record<string, unknown> | undefined,
	whenMissing: boolean,
) {
	if (!data) {
		return
	}
	const hasField = Object.prototype.hasOwnProperty.call(
		data,
		'loeschempfehlung',
	)
	if (!hasField && !whenMissing) {
		return
	}
	if (!hasField || isBlankDate(data.loeschempfehlung)) {
		data.loeschempfehlung = todayPlusOneYear()
	}
}

export default {
	beforeCreate(event: { params: { data?: Record<string, unknown> } }) {
		fillLoeschempfehlung(event.params.data, true)
	},
	beforeUpdate(event: { params: { data?: Record<string, unknown> } }) {
		fillLoeschempfehlung(event.params.data, false)
	},
}
