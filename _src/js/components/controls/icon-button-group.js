// --------------------------------------------------
//	Components: Controls: Icon button group
// --------------------------------------------------


const tbkktIconButtonGroupHasSelectedValue = ( value, options ) => {
	const valueText = String( value || '' ).trim()
	if ( valueText === '' ) return false
	return Array.isArray( options ) && options.some( ( opt ) => String( opt && opt.value ? opt.value : '' ) === valueText )
}

export const tbkktIconButtonGroupRender = ( {
	el,
	Tooltip,
	Icon,
	ToggleGroupControl,
	ToggleGroupControlOption,
	Button,
	value,
	onChange,
	options,
	iconByValue,
	groupClassName,
	iconClassByValue,
	allowDeselect,
} ) => {
	const hasIcons = !! ( iconByValue && Object.keys( iconByValue ).some( ( key ) => !! iconByValue[ key ] ) )
	const hasSelection = tbkktIconButtonGroupHasSelectedValue( value, options )
	if ( ! ToggleGroupControl || ! ToggleGroupControlOption ) {
		return el(
			'div',
			{ className: [ 'tbkkt-button-group', hasIcons ? 'tbkkt-button-group-icons' : '', ! hasSelection ? 'tbkkt-button-group-no-selection' : '', groupClassName || '' ].filter( Boolean ).join( ' ' ) },
			options.map( ( opt ) => {
				const icon = iconByValue && iconByValue[ opt.value ]
				const iconClass = iconClassByValue && iconClassByValue[ opt.value ]
				const useIcon = !! ( icon && Icon )
				const buttonLabel = useIcon
					? el( 'span', { className: [ 'tbkkt-button-group-choice-icon', iconClass || '' ].filter( Boolean ).join( ' ' ), 'aria-hidden': 'true' }, el( Icon, { icon, size: 20 } ) )
					: opt.label
				const nextValue = allowDeselect && value === opt.value
					? ''
					: opt.value
				const buttonEl = el(
					Button,
					{
						key: opt.value,
						className: [ 'tbkkt-button-group-fallback-item', value === opt.value ? 'is-pressed' : '' ].filter( Boolean ).join( ' ' ),
						pressed: value === opt.value,
						onClick: () => onChange( nextValue ),
						'aria-label': useIcon ? opt.label : undefined,
					},
					buttonLabel
				)
				return useIcon && Tooltip
					? el( Tooltip, { key: 'tip-' + opt.value, text: opt.label }, buttonEl )
					: buttonEl
			} )
		)
	}
	return el(
		ToggleGroupControl,
		{
			className: [ 'tbkkt-button-group', hasIcons ? 'tbkkt-button-group-icons' : '', ! hasSelection ? 'tbkkt-button-group-no-selection' : '', groupClassName || '' ].filter( Boolean ).join( ' ' ),
			value,
			isBlock: true,
			__next40pxDefaultSize: true,
			__nextHasNoMarginBottom: true,
			isDeselectable: !! allowDeselect,
			onChange: ( nextValue ) => onChange( nextValue || '' ),
		},
		options.map( ( opt ) => {
			const icon = iconByValue && iconByValue[ opt.value ]
			const iconClass = iconClassByValue && iconClassByValue[ opt.value ]
			const useIcon = !! ( icon && Icon )
			const optionLabel = useIcon
				? el( 'span', { className: [ 'tbkkt-button-group-choice-icon', iconClass || '' ].filter( Boolean ).join( ' ' ), 'aria-hidden': 'true' }, el( Icon, { icon, size: 20 } ) )
				: opt.label
			const optionEl = el(
				ToggleGroupControlOption,
				{
					key: opt.value,
					value: opt.value,
					label: optionLabel,
					'aria-label': useIcon ? opt.label : undefined,
				},
				null
			)
			return useIcon
				? ( Tooltip
					? el( Tooltip, { key: 'tip-' + opt.value, text: opt.label }, optionEl )
					: optionEl )
				: optionEl
		} )
	)
}