import { describe, expect, it } from 'vitest'
import { calculateLayout } from './calculateLayout'

describe('ConstrainedGrid', () => {
	it('fits two 4:3 videos vertically in a square instead of wasting a column', () => {
		expect(calculateLayout({ count: 2, height: 300, width: 300 })).toEqual({
			rows: 2,
			cols: 1,
		})
	})

	it('keeps the flex width finite before measurement or while the room is empty', () => {
		for (const config of [
			{ count: 0, height: 300, width: 300 },
			{ count: 2, height: 0, width: 300 },
			{ count: 2, height: 300, width: 0 },
			{ count: 2, height: 300, width: NaN },
		]) {
			expect(calculateLayout(config)).toEqual({ rows: 1, cols: 1 })
		}
	})

	it('maximizes the fitted tile size over all possible row counts', () => {
		for (const width of [320, 768, 1440]) {
			for (const height of [320, 600, 900]) {
				for (let count = 1; count <= 20; count++) {
					const bestHeight = Math.max(
						...Array.from({ length: count }, (_, i) =>
							Math.min(
								height / (i + 1),
								(width * 0.75) / Math.ceil(count / (i + 1))
							)
						)
					)
					const { rows, cols } = calculateLayout({ count, height, width })
					expect(rows * cols).toBeGreaterThanOrEqual(count)
					expect(Math.min(height / rows, (width * 0.75) / cols)).toBeCloseTo(
						bestHeight
					)
				}
			}
		}
	})

	it('should return 1 row 1 col if count is 1', () => {
		const result = calculateLayout({
			count: 1,
			height: 100,
			width: 100,
		})
		expect(result.cols).toEqual(1)
		expect(result.rows).toEqual(1)
	})

	it('should return 2 row 1 col if count is 2 and height is 2x width', () => {
		const result = calculateLayout({
			count: 2,
			height: 200,
			width: 100,
		})
		expect(result.cols).toEqual(1)
		expect(result.rows).toEqual(2)
	})

	it('should return 2 row 2 col if count is 4 and height and width are equal', () => {
		const result = calculateLayout({
			count: 4,
			height: 200,
			width: 200,
		})
		expect(result.cols).toEqual(2)
		expect(result.rows).toEqual(2)
	})

	it('should return 2 row 2 col if count is 4 and height and width are equal', () => {
		const result = calculateLayout({
			count: 3,
			height: 200,
			width: 200,
		})
		expect(result.cols).toEqual(2)
		expect(result.rows).toEqual(2)
	})

	it('should return 4 row 1 col if count is 4 and height is 4x width', () => {
		const result = calculateLayout({
			count: 4,
			height: 400,
			width: 100,
		})
		expect(result.cols).toEqual(1)
		expect(result.rows).toEqual(4)
	})

	it('should return 2 row 2 col if count is 4 and height is 1.333x width', () => {
		const result = calculateLayout({
			count: 4,
			height: 400,
			width: 399,
		})
		expect(result.cols).toEqual(2)
		expect(result.rows).toEqual(2)
	})
})
