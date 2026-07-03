// --------------------------------------------------
//	Components: Controls: Media
// --------------------------------------------------


const tbkktMediaControlHasText = ( value ) => String( value || '' ).trim() !== ''

const tbkktMediaControlIsVideoSlot = ( allowedTypes ) =>
	Array.isArray( allowedTypes ) && allowedTypes.includes( 'video' )

const tbkktMediaControlI18n = ( s ) => {
	const i18n = window.wp && window.wp.i18n
	return i18n && typeof i18n.__ === 'function'
		? i18n.__( s )
		: s
}


export const tbkktMediaControlRenderSlot = ( {
	el,
	Button,
	MediaUpload,
	MediaUploadCheck,
	onSelect,
	allowedTypes,
	mediaId,
	mediaUrl,
	displayName,
	onRemove,
	selectLabel,
	resetLabel = 'Reset',
	videoGlyph: _videoGlyph,
	replaceLabel,
	removeLabel,
	removeAriaLabel,
	className = '',
} ) => {
	const strReplace = replaceLabel || tbkktMediaControlI18n( 'Replace' )
	const strRemove = removeLabel || tbkktMediaControlI18n( 'Remove' )
	const isVideo = tbkktMediaControlIsVideoSlot( allowedTypes )

	if ( ! tbkktMediaControlHasText( mediaUrl ) ) {
		const rootClassName = [
			'tbkkt-control-media',
			'tbkkt-control-media-slot',
			'tbkkt-control-media-slot-empty-ratio',
			className,
		].filter( Boolean ).join( ' ' )
		return el(
			'div',
			{
				className: rootClassName,
			},
			el(
				'div',
				{ className: 'tbkkt-control-media-empty-ratio' },
				el( MediaUploadCheck, null, el( MediaUpload, {
					onSelect,
					allowedTypes,
					value: mediaId || undefined,
					render: ( { open } ) => el(
						'div',
						{ className: 'tbkkt-control-media-card tbkkt-control-media-card-empty' },
						el( Button, {
							variant: 'secondary',
							className: 'tbkkt-control-media-empty-trigger',
							__next40pxDefaultSize: true,
							onClick: open,
						}, selectLabel )
					),
				} ) )
			)
		)
	}

	const filledVisual = isVideo
		? el( 'video', {
			className: 'tbkkt-control-media-visual-media',
			src: mediaUrl,
			muted: true,
			playsInline: true,
			preload: 'metadata',
			'aria-label': displayName || selectLabel,
		} )
		: el( 'img', {
			className: 'tbkkt-control-media-visual-media',
			src: mediaUrl,
			alt: '',
			decoding: 'async',
		} )

	return el(
		'div',
		{
			className: [
				'tbkkt-control-media',
				'tbkkt-control-media-slot',
				'tbkkt-control-media-slot-filled',
				className,
			].filter( Boolean ).join( ' ' ),
		},
		el( MediaUploadCheck, null, el( MediaUpload, {
			onSelect,
			allowedTypes,
			value: mediaId || undefined,
			render: ( { open } ) => el(
				'div',
				{
					className: 'tbkkt-control-media-card',
					role: 'group',
					'aria-label': displayName || selectLabel,
				},
				el(
					Button,
					{
						variant: 'tertiary',
						className: 'tbkkt-control-media-preview-btn',
						__next40pxDefaultSize: false,
						onClick: open,
						'aria-label': displayName || strReplace || selectLabel,
					},
					el(
						'div',
						{ className: 'tbkkt-control-media-visual' },
						filledVisual
					)
				),
				el(
					'div',
					{ className: 'tbkkt-control-media-overlay' },
					el(
						'div',
						{ className: 'tbkkt-control-media-actions' },
						el(
							'button',
							{
								type: 'button',
								className: 'tbkkt-control-media-action',
								onClick: ( ev ) => {
									ev.stopPropagation()
									open()
								},
							},
							strReplace
						),
						el(
							'button',
							{
								type: 'button',
								className: 'tbkkt-control-media-action',
								onClick: ( ev ) => {
									ev.stopPropagation()
									onRemove()
								},
								'aria-label': removeAriaLabel || resetLabel || undefined,
							},
							strRemove
						)
					)
				)
			),
		} ) )
	)
}