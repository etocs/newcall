import invariant from 'tiny-invariant'

interface Layout {
	rows: number
	cols: number
}

function possibleLayouts(count: number) {
	const max = Math.ceil(Math.sqrt(count))

	let layouts: Layout[] = [{ rows: max, cols: max }]

	for (let rows = 1; rows < max; rows++) {
		layouts.push({
			rows,
			cols: Math.ceil(count / rows),
		})
	}

	for (let cols = 1; cols < max; cols++) {
		layouts.push({
			cols,
			rows: Math.ceil(count / cols),
		})
	}

	return layouts
}

/**
 * Finds the layout that would provide the largest 4:3
 * tiles given the container dimensions, and number of
 * tiles to fit.
 */
export function calculateLayout(config: {
	count: number
	height: number
	width: number
}): Layout {
	const { count, height, width } = config
	// Before the first measurement, return a usable CSS percentage divisor.
	if (
		!Number.isSafeInteger(count) ||
		count < 1 ||
		!(height > 0 && width > 0) ||
		!Number.isFinite(height) ||
		!Number.isFinite(width)
	) {
		return {
			cols: 1,
			rows: 1,
		}
	}

	let idealLayout: null | Layout = null
	let largestArea = 0

	const targetTileAspectRatio = 4 / 3

	for (const layout of possibleLayouts(count)) {
		const tileHeight = height / layout.rows
		const tileWidth = width / layout.cols

		// Compare fitted heights, not raw width and height. A tile may be
		// wider than it is tall yet still too narrow for 4:3 video.
		const fittedHeight = Math.min(tileHeight, tileWidth / targetTileAspectRatio)
		const area = fittedHeight * fittedHeight * targetTileAspectRatio

		if (area > largestArea) {
			largestArea = area
			idealLayout = layout
		}
	}
	invariant(idealLayout)
	return idealLayout
}
