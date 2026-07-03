// --------------------------------------------------
//	Components: Controls: Reset control link
// --------------------------------------------------


export const tbkktResetControlLinkRender = ( { el, Button, onClick, label, ariaLabel, className = '' } ) => {
	const btnProps = {
		variant: 'link',
		className: 'tbkkt-control-reset-control-link-button',
		onClick,
	}
	if ( ariaLabel && String( ariaLabel ).trim() !== '' ) {
		btnProps[ 'aria-label' ] = ariaLabel
	}
	return el(
		'div',
		{
			className: [ 'tbkkt-control-reset-control-link', className ].filter( Boolean ).join( ' ' ),
		},
		el( Button, btnProps, label )
	)
}