// --------------------------------------------------
//	Components: Controls: Color
// --------------------------------------------------


import { tbkktResetControlMinusRender } from './reset-control-minus.js'


export const tbkktColorControlRenderRow = ( {
	el,
	Button,
	Dropdown,
	ColorPalette,
	className,
	colors,
	valueHex,
	onChange,
	onReset,
	buttonLabel = 'Color',
	hideLabel = false,
	toggleAriaLabel,
	resetLabel = 'Reset',
} ) => {
	const hasColor = !! String( valueHex || '' ).trim()
	const ColorIndicator = window.wp && window.wp.components && window.wp.components.ColorIndicator

	return el(
		'div',
		{
			className: [
				'tbkkt-control-color',
				'tbkkt-control-color-row',
				hasColor ? 'tbkkt-control-color-row-has-value' : 'tbkkt-control-color-row-empty',
				className || '',
			].filter( Boolean ).join( ' ' ),
		},
		el(
			'div',
			{ className: 'tbkkt-control-color-inner' },
			el( Dropdown, {
				className: 'tbkkt-control-color-dropdown',
				popoverProps: { placement: 'bottom-start' },
				renderToggle: ( { isOpen, onToggle } ) =>
					el(
						Button,
						{
							__next40pxDefaultSize: true,
							variant: 'secondary',
							className: [
								'tbkkt-control-color-toggle',
								isOpen ? 'is-open' : '',
							].filter( Boolean ).join( ' ' ),
							onClick: onToggle,
							'aria-expanded': isOpen,
							'aria-label': toggleAriaLabel || buttonLabel,
						},
						ColorIndicator
							? el( ColorIndicator, {
								className: 'tbkkt-control-color-indicator',
								colorValue: hasColor ? valueHex : undefined,
							} )
							: el( 'span', {
								className: 'tbkkt-control-color-indicator component-color-indicator',
								style: hasColor ? { '--tbkkt--color-background': valueHex } : undefined,
								'aria-hidden': 'true',
							} ),
						! hideLabel
							? el( 'span', { className: 'tbkkt-control-color-label' }, buttonLabel )
							: null
					),
				renderContent: ( { onClose } ) => el(
					'div',
					{ className: 'tbkkt-control-color-popover' },
					el( ColorPalette, {
						colors,
						value: valueHex,
						onChange: ( nextColor ) => {
							onChange( nextColor )
							if ( typeof onClose === 'function' ) onClose()
						},
						disableCustomColors: true,
						clearable: false,
					} )
				),
			} ),
			hasColor
				? tbkktResetControlMinusRender( {
					el,
					Button,
					className: 'tbkkt-control-color-reset',
					onClick: ( event ) => {
						if ( event && typeof event.stopPropagation === 'function' ) event.stopPropagation()
						onReset()
					},
					ariaLabel: resetLabel,
				} )
				: null
		)
	)
}