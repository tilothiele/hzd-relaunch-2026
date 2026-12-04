/**
 * Minimal ZIP file builder (no external dependency).
 *
 * Produces a standard PKZIP archive (deflated) from an in-memory list of
 * entries. Verified compatible with Python's `zipfile` and `unzip`.
 * Intended for small, one-off archives such as the TXT/CSV export.
 */
import zlib from 'zlib'

interface ZipEntry {
	name: string
	data: Buffer | string
	date?: Date
}

const CRC_TABLE = (() => {
	const table = new Int32Array(256)
	for (let i = 0; i < 256; i += 1) {
		let value = i
		for (let bit = 0; bit < 8; bit += 1) {
			value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
		}
		table[i] = value
	}
	return table
})()

function crc32(data: Buffer): number {
	let value = 0xffffffff
	for (let i = 0; i < data.length; i += 1) {
		value = CRC_TABLE[(value ^ data[i]) & 0xff] ^ (value >>> 8)
	}
	return (value ^ 0xffffffff) >>> 0
}

function dosDateTime(date: Date): { time: number; date: number } {
	const year = Math.max(1980, date.getFullYear())
	const time = (date.getHours() << 11)
		| (date.getMinutes() << 5)
		| (date.getSeconds() >> 1)
	const dateValue = (((year - 1980) & 0x7f) << 9)
		| ((date.getMonth() + 1) << 5)
		| date.getDate()
	return { time: time & 0xffff, date: dateValue & 0xffff }
}

function buildZip(entries: ZipEntry[], now: Date): Buffer {
	const timestamp = now instanceof Date && !Number.isNaN(now.getTime())
		? now
		: new Date()
	const localParts: Buffer[] = []
	const centralParts: Buffer[] = []
	let offset = 0

	for (const entry of entries) {
		const nameBuffer = Buffer.from(entry.name, 'utf8')
		const payload = Buffer.isBuffer(entry.data)
			? entry.data
			: Buffer.from(entry.data, 'utf8')
		const checksum = crc32(payload)
		const compressed = zlib.deflateRawSync(payload, { level: 6 })
		const { time, date } = dosDateTime(entry.date ?? timestamp)

		const localHeader = Buffer.alloc(30)
		localHeader.writeUInt32LE(0x04034b50, 0)
		localHeader.writeUInt16LE(20, 4)
		localHeader.writeUInt16LE(0, 6)
		localHeader.writeUInt16LE(8, 8)
		localHeader.writeUInt16LE(time, 10)
		localHeader.writeUInt16LE(date, 12)
		localHeader.writeUInt32LE(checksum, 14)
		localHeader.writeUInt32LE(compressed.length, 18)
		localHeader.writeUInt32LE(payload.length, 22)
		localHeader.writeUInt16LE(nameBuffer.length, 26)
		localHeader.writeUInt16LE(0, 28)
		localParts.push(localHeader, nameBuffer, compressed)

		const centralHeader = Buffer.alloc(46)
		centralHeader.writeUInt32LE(0x02014b50, 0)
		centralHeader.writeUInt16LE(20, 4)
		centralHeader.writeUInt16LE(20, 6)
		centralHeader.writeUInt16LE(0, 8)
		centralHeader.writeUInt16LE(8, 10)
		centralHeader.writeUInt16LE(time, 12)
		centralHeader.writeUInt16LE(date, 14)
		centralHeader.writeUInt32LE(checksum, 16)
		centralHeader.writeUInt32LE(compressed.length, 20)
		centralHeader.writeUInt32LE(payload.length, 24)
		centralHeader.writeUInt16LE(nameBuffer.length, 28)
		centralHeader.writeUInt16LE(0, 30)
		centralHeader.writeUInt16LE(0, 32)
		centralHeader.writeUInt16LE(0, 34)
		centralHeader.writeUInt16LE(0, 36)
		centralHeader.writeUInt32LE(0, 38)
		centralHeader.writeUInt32LE(offset, 42)
		centralParts.push(centralHeader, nameBuffer)

		offset += localHeader.length + nameBuffer.length + compressed.length
	}

	const centralDir = Buffer.concat(centralParts)
	const endRecord = Buffer.alloc(22)
	endRecord.writeUInt32LE(0x06054b50, 0)
	endRecord.writeUInt16LE(0, 4)
	endRecord.writeUInt16LE(0, 6)
	endRecord.writeUInt16LE(entries.length, 8)
	endRecord.writeUInt16LE(entries.length, 10)
	endRecord.writeUInt32LE(centralDir.length, 12)
	endRecord.writeUInt32LE(offset, 16)
	endRecord.writeUInt16LE(0, 20)

	return Buffer.concat([...localParts, centralDir, endRecord])
}

export { buildZip, type ZipEntry }
