// --------------------------------------------------
//	Components: Controls: Visual option dropdown
// --------------------------------------------------


const tbkktVisualOptionDropdownInvokeIfPresent = ( fn ) => {
	if ( fn ) fn()
}


export const tbkktVisualOptionDropdownRender = ( {
	el,
	Dropdown,
	Button,
	RawHTML,
	className = '',
	popoverProps = {},
	menuAriaLabel,
	toggle,
	items,
	trailingItems = [],
} ) => {
	const {
		ariaLabel: toggleAriaLabel,
		stateClassName = '',
		useMediaToggle = true,
		renderBody,
	} = toggle

	const rootClass = [ 'tbkkt-control-visual-option-dropdown', className ].filter( Boolean ).join( ' ' )

	const renderMenuItem = ( item, onClose ) => {
		const pick = () => {
			item.onSelect()
			tbkktVisualOptionDropdownInvokeIfPresent( onClose )
		}
		const tip = item.tooltip || ''
		const commonBtn = {
			key: item.key,
			variant: 'tertiary',
			role: 'menuitemradio',
			'aria-checked': item.isActive,
			'aria-label': tip,
			title: tip,
			onClick: pick,
		}
		if ( item.mode === 'text' ) {
			return el(
				Button,
				Object.assign( {}, commonBtn, {
					className:
						'tbkkt-control-visual-option-dropdown-option tbkkt-control-visual-option-dropdown-option-text' +
						( item.isActive ? ' is-active' : '' ),
				} ),
				el( 'span', { className: 'tbkkt-control-visual-option-dropdown-option-label' }, item.text )
			)
		}
		return el(
			Button,
			Object.assign( {}, commonBtn, {
				className:
					'tbkkt-control-visual-option-dropdown-option tbkkt-control-visual-option-dropdown-option-preview' +
					( item.isActive ? ' is-active' : '' ),
			} ),
			el(
				'span',
				{ className: 'tbkkt-control-visual-option-dropdown-option-preview-markup', 'aria-hidden': 'true' },
				el( RawHTML, null, item.previewHtml || '' )
			)
		)
	}

	return el( Dropdown, {
		className: rootClass,
		popoverProps,
		renderToggle: ( { isOpen, onToggle } ) =>
			el(
				Button,
				{
					variant: 'secondary',
					className: [
						'tbkkt-control-visual-option-dropdown-toggle',
						useMediaToggle ? 'tbkkt-control-visual-option-dropdown-toggle-media' : '',
						stateClassName,
						isOpen ? ' is-open' : '',
					]
						.filter( Boolean )
						.join( ' ' ),
					onClick: onToggle,
					'aria-expanded': isOpen,
					'aria-label': toggleAriaLabel,
				},
				renderBody()
			),
		renderContent: ( { onClose } ) => {
			const menuChildren = items
				.map( ( item ) => renderMenuItem( item, onClose ) )
				.concat( trailingItems.map( ( item ) => renderMenuItem( item, onClose ) ) )
			return el(
				'div',
				{ className: 'tbkkt-control-visual-option-dropdown-menu', role: 'menu', 'aria-label': menuAriaLabel },
				...menuChildren
			)
		},
	} )
}