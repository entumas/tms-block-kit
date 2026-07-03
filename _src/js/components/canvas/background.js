// --------------------------------------------------
//	Components: Canvas: Background
// --------------------------------------------------


import { tbkktBackgroundGetOverlayOpacityPercent } from '../shared/background.js'


const tbkktBackgroundGetObjectFitClass = ( value ) => {
	const allowed = [ 'cover', 'contain', 'fill', 'none', 'scale-down' ]
	const sanitized = String( value || '' ).trim().toLowerCase().replace( /[^a-z0-9-]/g, '' )
	return allowed.includes( sanitized ) ? 'object-fit-' + sanitized : ''
}

const tbkktBackgroundGetObjectPositionClass = ( value ) => {
	const allowed = [ 'top', 'bottom', 'left', 'right', 'center', 'top-left', 'top-right', 'bottom-left', 'bottom-right' ]
	const sanitized = String( value || '' ).trim().toLowerCase().replace( /[^a-z0-9-]/g, '' )
	return allowed.includes( sanitized ) ? 'object-position-' + sanitized : ''
}

const tbkktBackgroundGetBackgroundRepeatClass = ( value ) => {
	const allowed = [ 'no-repeat', 'repeat', 'repeat-x', 'repeat-y', 'space', 'round' ]
	const sanitized = String( value || '' ).trim().toLowerCase().replace( /[^a-z0-9-]/g, '' )
	return allowed.includes( sanitized ) ? 'background-repeat-' + sanitized : ''
}

const tbkktBackgroundGetBackgroundPositionClass = ( value ) => {
	const allowed = [ 'top', 'bottom', 'left', 'right', 'center', 'top-left', 'top-right', 'bottom-left', 'bottom-right' ]
	const sanitized = String( value || '' ).trim().toLowerCase().replace( /[^a-z0-9-]/g, '' )
	return allowed.includes( sanitized ) ? 'background-position-' + sanitized : ''
}

const tbkktBackgroundGetBackgroundSizeClass = ( value ) => {
	const allowed = [ 'auto', 'cover', 'contain' ]
	const sanitized = String( value || '' ).trim().toLowerCase().replace( /[^a-z0-9-]/g, '' )
	return allowed.includes( sanitized ) ? 'background-size-' + sanitized : ''
}

const tbkktBackgroundGetOverlayOpacityClass = ( opacityPercent ) => {
	if ( typeof opacityPercent !== 'number' || Number.isNaN( opacityPercent ) || opacityPercent <= 0 ) return ''
	const suffix = opacityPercent < 10
		? '0' + String( opacityPercent )
		: String( opacityPercent )
	return 'tbkkt-opacity-' + suffix
}

const tbkktBackgroundBuildMediaLayerChildren = ( {
	backgroundType = 'none',
	backgroundImageUrl = '',
	backgroundVideoUrl = '',
	backgroundVideoPosterUrl = '',
	backgroundOverlayOpacity,
	backgroundOverlayColorSlug = '',
	backgroundImageObjectFit = '',
	backgroundImageObjectPosition = '',
	backgroundImageLayer = false,
	backgroundImageLayerRepeat = '',
	backgroundImageLayerPosition = '',
	backgroundImageLayerSize = '',
	backgroundImageLayerSizeCustom = '',
} ) => {
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	const el = typeof elementApi.createElement === 'function'
		? elementApi.createElement
		: null
	if ( ! el ) return []
	const children = []
	if ( backgroundType === 'image' && backgroundImageUrl ) {
		if ( backgroundImageLayer ) {
			const repeatClass = tbkktBackgroundGetBackgroundRepeatClass( backgroundImageLayerRepeat )
			const positionClass = tbkktBackgroundGetBackgroundPositionClass( backgroundImageLayerPosition )
			const sizeKey = typeof backgroundImageLayerSize === 'string' ? backgroundImageLayerSize.trim().toLowerCase() : ''
			const sizeCustom = String( backgroundImageLayerSizeCustom || '' ).trim()
			const isSizeCustom = sizeKey === 'custom'
			const sizeClass = ! isSizeCustom ? tbkktBackgroundGetBackgroundSizeClass( sizeKey ) : ''
			const layerClasses = [ 'tbkkt-background-layer', repeatClass, positionClass, sizeClass, isSizeCustom ? 'background-size-custom' : '' ].filter( Boolean ).join( ' ' )
			const layerStyle = {}
			if ( backgroundImageUrl ) {
				layerStyle[ '--tbkkt--background--image' ] = 'url(' + backgroundImageUrl + ')'
			}
			if ( sizeCustom !== '' ) {
				layerStyle[ '--tbkkt--background--size-custom' ] = sizeCustom
			}
			const hasStyles = Object.keys( layerStyle ).length > 0
			children.push(
				el( 'div', { key: 'bg-layer', className: layerClasses, ...( hasStyles ? { style: layerStyle } : {} ) } )
			)
		} else {
			const objectFitClass = tbkktBackgroundGetObjectFitClass( backgroundImageObjectFit )
			const objectPositionClass = tbkktBackgroundGetObjectPositionClass( backgroundImageObjectPosition )
			const imageClasses = [ 'tbkkt-background-image', objectFitClass, objectPositionClass ].filter( Boolean ).join( ' ' )
			children.push(
				el( 'img', { key: 'bg-image', className: imageClasses, src: backgroundImageUrl, alt: '' } )
			)
		}
	}
	if ( backgroundType === 'video' && backgroundVideoUrl ) {
		children.push(
			el( 'video', {
				key: 'bg-video',
				className: 'tbkkt-background-video',
				autoPlay: true,
				muted: true,
				loop: true,
				playsInline: true,
				src: backgroundVideoUrl,
				poster: backgroundVideoPosterUrl || undefined,
			} )
		)
	}

	const overlaySlug = String( backgroundOverlayColorSlug || '' ).trim()
	const overlayOpacityPercent = tbkktBackgroundGetOverlayOpacityPercent( backgroundOverlayOpacity )
	const overlayOpacityClass = tbkktBackgroundGetOverlayOpacityClass( overlayOpacityPercent )
	const overlayColorClass = overlaySlug !== ''
		? 'has-' + overlaySlug + '-background-color has-background'
		: ''

	const hasOverlayOpacityValue =
		typeof backgroundOverlayOpacity === 'number'
		&& ! Number.isNaN( backgroundOverlayOpacity )
		&& backgroundOverlayOpacity > 0

	const hasOverlayColor = overlaySlug !== ''

	const shouldPaintOverlay = (
		hasOverlayColor
		|| ( hasOverlayOpacityValue && overlayOpacityClass !== '' )
	)

	if ( shouldPaintOverlay ) {
		children.push(
			el( 'div', {
				key: 'bg-overlay',
				className: [ 'tbkkt-background-overlay', overlayColorClass, overlayOpacityClass ].filter( Boolean ).join( ' ' ),
				'aria-hidden': 'true',
			} )
		)
	}

	return children
}

export const tbkktBackgroundCanvasRender = ( attributes, options ) => {
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	const el = typeof elementApi.createElement === 'function'
		? elementApi.createElement
		: null
	if ( ! el ) return null
	const backgroundAlwaysRender = options && options.backgroundAlwaysRender === true
	const backgroundWrapperClassName =
		options && typeof options.backgroundWrapperClassName === 'string'
			? options.backgroundWrapperClassName.trim()
			: ''
	const backgroundWrapperExtraProps =
		options && options.backgroundWrapperExtraProps && typeof options.backgroundWrapperExtraProps === 'object'
			? options.backgroundWrapperExtraProps
			: {}
	const wrapperClassNames = [ 'tbkkt-background', backgroundWrapperClassName ].filter( Boolean ).join( ' ' )
	const mediaLayerChildren = tbkktBackgroundBuildMediaLayerChildren( {
		backgroundType: attributes.backgroundType,
		backgroundImageUrl: attributes.backgroundImageUrl,
		backgroundVideoUrl: attributes.backgroundVideoUrl,
		backgroundVideoPosterUrl: attributes.backgroundVideoPosterUrl,
		backgroundOverlayOpacity: attributes.backgroundOverlayOpacity,
		backgroundOverlayColorSlug: attributes.backgroundOverlayColorSlug,
		backgroundImageObjectFit: attributes.backgroundImageObjectFit,
		backgroundImageObjectPosition: attributes.backgroundImageObjectPosition,
		backgroundImageLayer: attributes.backgroundImageLayer,
		backgroundImageLayerRepeat: attributes.backgroundImageLayerRepeat,
		backgroundImageLayerPosition: attributes.backgroundImageLayerPosition,
		backgroundImageLayerSize: attributes.backgroundImageLayerSize,
		backgroundImageLayerSizeCustom: attributes.backgroundImageLayerSizeCustom,
	} )
	if ( ! mediaLayerChildren.length && ! backgroundAlwaysRender ) return null

	return el(
		'div',
		{
			className: wrapperClassNames,
			'aria-hidden': 'true',
			...backgroundWrapperExtraProps,
		},
		...mediaLayerChildren
	)
}