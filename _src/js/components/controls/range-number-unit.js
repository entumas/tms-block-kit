// --------------------------------------------------
//	Components: Controls: Range number unit
// --------------------------------------------------


const DEFAULT_ALLOWED_UNITS = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ]

const parseNumeric = ( raw ) => {
	if ( raw === '' || raw == null ) return undefined
	const n = Number( raw )
	return Number.isFinite( n )
		? n
		: undefined
}

const clampRounded = ( raw, min, max ) => {
	const n = parseNumeric( raw )
	if ( typeof n !== 'number' ) return undefined
	return Math.max( min, Math.min( max, Math.round( n ) ) )
}

const sanitizeUnit = ( unit, allowedUnits ) => allowedUnits.includes( unit )
	? unit
	: allowedUnits[ 0 ]


export const tbkktRangeNumberUnitControlRender = ( {
	el,
	RangeControl,
	label,
	ariaLabel,
	hideLabel = false,
	value,
	min,
	max,
	step = 1,
	onValueChange,
	unit,
	onUnitChange,
	units,
	className = '',
} ) => {
	const numericValue = typeof value === 'number'
		? value
		: undefined
	const sliderValue = typeof numericValue === 'number'
		? numericValue
		: 0
	const inputValue = typeof numericValue === 'number'
		? numericValue
		: ''
	const hasUnitSelector = typeof onUnitChange === 'function'
	const normalizedUnits = hasUnitSelector
		? ( Array.isArray( units ) && units.length > 0 ? units : DEFAULT_ALLOWED_UNITS )
		: []
	const selectedUnit = hasUnitSelector
		? sanitizeUnit( unit || normalizedUnits[ 0 ], normalizedUnits )
		: ''
	const rootClass = [
		'tbkkt-control-range-number-unit',
		className,
		hasUnitSelector ? '' : 'tbkkt-control-range-number-unit-no-unit',
	].filter( Boolean ).join( ' ' )

	const showLegendLabel = label && ! hideLabel
	const ariaForControls = ariaLabel || ( hideLabel ? label : '' )

	return el(
		'div',
		{ className: rootClass },
		showLegendLabel
			? el( 'label', { className: 'components-base-control__label tbkkt-control-range-number-unit-label tbkkt-inspector-item-label' }, label )
			: null,
		el(
			'div',
			{ className: 'tbkkt-control-range-number-unit-row' },
			el(
				'div',
				{ className: 'tbkkt-control-range-number-unit-value' },
				el(
					'input',
					Object.assign(
						{
							type: 'number',
							className: 'tbkkt-control-range-number-unit-number',
							min,
							max,
							step,
							value: inputValue,
							onChange: ( event ) =>
								onValueChange(
									clampRounded(
										event && event.target ? event.target.value : inputValue,
										min,
										max
									)
								),
						},
						ariaForControls ? { 'aria-label': ariaForControls } : {}
					)
				),
				hasUnitSelector
					? el(
							'select',
							{
								className: 'tbkkt-control-range-number-unit-unit',
								value: selectedUnit,
								onChange: ( event ) =>
									onUnitChange(
										sanitizeUnit(
											event && event.target ? event.target.value : normalizedUnits[ 0 ],
											normalizedUnits
										)
									),
							},
							normalizedUnits.map( ( option ) => el( 'option', { key: option, value: option }, option ) )
					  )
					: null
			),
			el(
				'div',
				{ className: 'tbkkt-control-range-number-unit-slider' },
				el( RangeControl, Object.assign(
					{
						label: '',
						value: sliderValue,
						min,
						max,
						step,
						__next40pxDefaultSize: true,
						__nextHasNoMarginBottom: true,
						withInputField: false,
						onChange: ( nextValue ) => onValueChange( clampRounded( nextValue, min, max ) ),
					},
					ariaForControls ? { 'aria-label': ariaForControls } : {}
				) )
			)
		)
	)
}