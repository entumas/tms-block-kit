// --------------------------------------------------
//	Components: Controls: Reset control minus
// --------------------------------------------------


export const tbkktResetControlMinusRender = ( { el, Button, onClick, ariaLabel, className } ) => el(
	Button,
	{
		variant: 'tertiary',
		className: [ 'tbkkt-control-reset-control-minus', className || '' ].filter( Boolean ).join( ' ' ),
		onClick,
		'aria-label': ariaLabel,
	},
	el( 'span', { className: 'dashicons dashicons-minus', 'aria-hidden': 'true' } )
)