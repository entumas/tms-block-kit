// --------------------------------------------------
//	Components: Controls: Axes link toggle
// --------------------------------------------------


import { tbkktInlineIconsBuildElement } from '../../tools/inline-icons.js'


export const tbkktAxesLinkToggleControlRender = ( {
	el,
	Button,
	Tooltip,
	isPerAxis,
	ariaLabel,
	tooltipText,
	onClick,
} ) => {
	const icon = tbkktInlineIconsBuildElement( isPerAxis ? 'linkOff' : 'link' )
	const className = [
		'components-button',
		'is-compact',
		'tbkkt-control-axes-link-toggle',
		isPerAxis ? 'tbkkt-control-axes-link-toggle-is-per-axis' : '',
	].filter( Boolean ).join( ' ' )

	const button = el( Button, {
		className,
		variant: 'tertiary',
		size: 'small',
		icon: icon || undefined,
		'aria-label': ariaLabel,
		onClick,
	} )

	if ( ! Tooltip ) return button

	return el( Tooltip, { text: tooltipText }, button )
}