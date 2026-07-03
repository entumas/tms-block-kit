// --------------------------------------------------
//	Features: Animation
// --------------------------------------------------


import { tbkktRangeNumberUnitControlRender } from '../components/controls/range-number-unit.js'
import { tbkktResetControlLinkRender } from '../components/controls/reset-control-link.js'


;( () => {
	'use strict'

	const el = wp.element.createElement
	const { useState } = wp.element
	const Fragment = wp.element.Fragment
	const { addFilter } = wp.hooks
	const { InspectorControls } = wp.blockEditor
	const { PanelBody, SelectControl, RangeControl, ToggleControl, Button } = wp.components

	const i18n = window.tbkktI18n || {}

	const ANIMATION_OPTIONS = [
		{ label: i18n.none, value: '' },
		{ label: i18n.panelAnimationOptionFade, value: 'fade' },
		{ label: i18n.panelAnimationOptionFlipV, value: 'flip-x' },
		{ label: i18n.panelAnimationOptionFlipH, value: 'flip-y' },
		{ label: i18n.panelAnimationOptionSlide, value: 'slide' },
		{ label: i18n.panelAnimationOptionZoomIn, value: 'zoom-in' },
		{ label: i18n.panelAnimationOptionZoomOut, value: 'zoom-out' },
	]
	const DIRECTION_OPTIONS_ALL = [
		{ label: i18n.normal, value: 'normal' },
		{ label: i18n.top, value: 'top' },
		{ label: i18n.bottom, value: 'bottom' },
		{ label: i18n.left, value: 'left' },
		{ label: i18n.right, value: 'right' },
	]
	const DIRECTION_OPTIONS_WITHOUT_NORMAL = DIRECTION_OPTIONS_ALL.filter( ( option ) => option.value !== 'normal' )
	const EASING_OPTIONS = [
		{ label: i18n.panelAnimationEasingLinear, value: 'linear' },
		{ label: i18n.panelAnimationEasingEase, value: 'ease' },
		{ label: i18n.panelAnimationEasingEaseIn, value: 'ease-in' },
		{ label: i18n.panelAnimationEasingEaseOut, value: 'ease-out' },
		{ label: i18n.panelAnimationEasingEaseInOut, value: 'ease-in-out' },
	]
	const DISTANCE_UNIT_OPTIONS = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ]
	const animationGetSafeSlug = ( s ) => String( s || '' ).toLowerCase().replace( /[^a-z0-9\-]/g, '' )
	const ANIMATION_ALLOWED_TYPES = [ 'fade', 'flip-x', 'flip-y', 'slide', 'zoom-in', 'zoom-out' ]
	const ANIMATION_ALLOWED_DIRECTIONS = [ 'normal', 'top', 'bottom', 'left', 'right' ]
	const animationTypeHasNormalDirection = ( type ) => type !== 'slide'
	const animationTypeIsFlip = ( type ) => type === 'flip-x' || type === 'flip-y'
	const animationGetSafeDistanceUnit = ( unit ) => ( DISTANCE_UNIT_OPTIONS.includes( unit ) ? unit : 'px' )
	const animationGetSafeDistance = ( value ) => {
		if ( ! Number.isFinite( Number( value ) ) ) return 200
		return Math.max( 0, Math.min( 3000, Math.round( Number( value ) ) ) )
	}

	const animationDistanceNeedsReset = ( attrs, prefix ) => {
		const a = attrs || {}
		return animationGetSafeDistance( a[ prefix + 'Distance' ] ) !== 200
			|| animationGetSafeDistanceUnit( a[ prefix + 'DistanceUnit' ] ) !== 'px'
	}
	const animationDurationNeedsReset = ( attrs, prefix ) => {
		const a = attrs || {}
		if ( ! Number.isFinite( Number( a[ prefix + 'Duration' ] ) ) ) return false
		return Math.round( Number( a[ prefix + 'Duration' ] ) ) !== 400
	}
	const animationDelayNeedsReset = ( attrs, prefix ) => {
		const a = attrs || {}
		if ( ! Number.isFinite( Number( a[ prefix + 'Delay' ] ) ) ) return false
		return Math.round( Number( a[ prefix + 'Delay' ] ) ) !== 0
	}

	const animationNormalizeDirectionForType = ( type, direction ) => {
		const safeDirection = ANIMATION_ALLOWED_DIRECTIONS.includes( direction )
			? direction
			: 'normal'
		if ( animationTypeHasNormalDirection( type ) ) return safeDirection
		return safeDirection === 'normal'
			? 'top'
			: safeDirection
	}

	const animationIsInUse = ( attrs ) => {
		const type = animationGetSafeSlug( attrs && attrs.tbkktAnimationScrollType ? attrs.tbkktAnimationScrollType : '' )
		const direction = animationNormalizeDirectionForType(
			type,
			animationGetSafeSlug( attrs && attrs.tbkktAnimationScrollDirection ? attrs.tbkktAnimationScrollDirection : 'normal' )
		)
		const duration = Number( attrs && attrs.tbkktAnimationScrollDuration )
		const delay = Number( attrs && attrs.tbkktAnimationScrollDelay )
		const easing = animationGetSafeSlug( attrs && attrs.tbkktAnimationScrollEasing? attrs.tbkktAnimationScrollEasing : 'ease' )
		return ANIMATION_ALLOWED_TYPES.includes( type ) ||
			ANIMATION_ALLOWED_DIRECTIONS.includes( direction ) && direction !== 'normal' ||
			( Number.isFinite( duration ) && Math.round( duration ) !== 400 ) ||
			( Number.isFinite( delay ) && Math.round( delay ) !== 0 ) ||
			[ 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out' ].includes( easing ) && easing !== 'ease' ||
			!!( attrs && attrs.tbkktAnimationScrollRepeatOnScroll )
	}

	const animationOverlayIsInUse = ( attrs ) => {
		const openType = animationGetSafeSlug( attrs && attrs.tbkktAnimationOverlayOpenType ? attrs.tbkktAnimationOverlayOpenType : '' )
		const closeType = animationGetSafeSlug( attrs && attrs.tbkktAnimationOverlayCloseType ? attrs.tbkktAnimationOverlayCloseType : '' )
		return ANIMATION_ALLOWED_TYPES.includes( openType ) || ANIMATION_ALLOWED_TYPES.includes( closeType )
	}

	const tbkktAnimationCreateEngine = ( config ) => {
		const supportedBlocks = ( config && config.supportedBlocks ) || []
		const animationPanelMode = config && config.animationPanelMode ? String( config.animationPanelMode ) : ''
		const isOverlayMode = animationPanelMode === 'overlay'
		const panelTitle = config && config.panelTitle
			? String( config.panelTitle )
			: isOverlayMode
				? ( i18n.panelAnimationTitleOverlay || i18n.animation )
				: ( i18n.panelAnimationTitleScroll || i18n.animation )
		const panelGroup = config && config.panelGroup ? String( config.panelGroup ) : 'settings'

		const isSupportedBlock = ( name ) => supportedBlocks.indexOf( name ) !== -1

		const animationBuildRenderProps = ( attrs ) => {
			const type = animationGetSafeSlug( attrs && attrs.tbkktAnimationScrollType ? attrs.tbkktAnimationScrollType : '' )
			const dir = animationNormalizeDirectionForType(
				type,
				animationGetSafeSlug( attrs && attrs.tbkktAnimationScrollDirection ? attrs.tbkktAnimationScrollDirection : 'normal' )
			)
			if ( ! ANIMATION_ALLOWED_TYPES.includes( type ) ) return null
			const suffixMap = { normal: '', top: 'down', bottom: 'up', left: 'left', right: 'right' }
			const suffix = suffixMap[ dir ] || ''
			const variant = suffix ? type + '-' + suffix : type
			return {
				classes: [ 'tbkkt-animation' ],
				dataAttrs: {
					'data-tbkkt-animation-scroll-variant': variant,
					'data-tbkkt-animation-scroll-repeat': attrs && attrs.tbkktAnimationScrollRepeatOnScroll ? '1' : '0',
					'data-tbkkt-animation-scroll-duration': String( Number.isFinite( Number( attrs && attrs.tbkktAnimationScrollDuration ) ) ? Math.max( 0, Math.round( Number( attrs.tbkktAnimationScrollDuration ) ) ) : 400 ),
					'data-tbkkt-animation-scroll-delay': String( Number.isFinite( Number( attrs && attrs.tbkktAnimationScrollDelay ) ) ? Math.max( 0, Math.round( Number( attrs.tbkktAnimationScrollDelay ) ) ) : 0 ),
					'data-tbkkt-animation-scroll-easing': [ 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out' ].includes( attrs && attrs.tbkktAnimationScrollEasing ) ? attrs.tbkktAnimationScrollEasing : 'ease',
					'data-tbkkt-animation-scroll-distance': String( animationGetSafeDistance( attrs && attrs.tbkktAnimationScrollDistance ) ),
					'data-tbkkt-animation-scroll-distance-unit': animationGetSafeDistanceUnit( attrs && attrs.tbkktAnimationScrollDistanceUnit ),
					'data-tbkkt-animation-scroll-flip-reverse': attrs && attrs.tbkktAnimationScrollFlipReverse ? '1' : '0',
				},
			}
		}

		const animationRegisterHooks = () => {
			addFilter( 'blocks.registerBlockType', 'tbkkt/animation-register-attributes', ( settings, name ) => {
				if ( ! isSupportedBlock( name ) ) return settings
				const existing = settings.attributes || {}

				if ( isOverlayMode ) {
					if ( existing.tbkktAnimationOverlayOpenType ) return settings
					return Object.assign( {}, settings, {
						attributes: Object.assign( {}, existing, {
							tbkktAnimationOverlayOpenType: { type: 'string', default: '' },
							tbkktAnimationOverlayOpenDirection: { type: 'string', default: 'normal' },
							tbkktAnimationOverlayOpenDuration: { type: 'number', default: 400 },
							tbkktAnimationOverlayOpenDelay: { type: 'number', default: 0 },
							tbkktAnimationOverlayOpenEasing: { type: 'string', default: 'ease' },
							tbkktAnimationOverlayOpenDistance: { type: 'number', default: 200 },
							tbkktAnimationOverlayOpenDistanceUnit: { type: 'string', default: 'px' },
							tbkktAnimationOverlayOpenFlipReverse: { type: 'boolean', default: false },
							tbkktAnimationOverlayCloseType: { type: 'string', default: '' },
							tbkktAnimationOverlayCloseDirection: { type: 'string', default: 'normal' },
							tbkktAnimationOverlayCloseDuration: { type: 'number', default: 400 },
							tbkktAnimationOverlayCloseDelay: { type: 'number', default: 0 },
							tbkktAnimationOverlayCloseEasing: { type: 'string', default: 'ease' },
							tbkktAnimationOverlayCloseDistance: { type: 'number', default: 200 },
							tbkktAnimationOverlayCloseDistanceUnit: { type: 'string', default: 'px' },
							tbkktAnimationOverlayCloseFlipReverse: { type: 'boolean', default: false },
						} )
					} )
				} else {
					if ( existing.tbkktAnimationScrollType ) return settings
					return Object.assign( {}, settings, {
						attributes: Object.assign( {}, existing, {
							tbkktAnimationScrollType: { type: 'string', default: '' },
							tbkktAnimationScrollDirection: { type: 'string', default: 'normal' },
							tbkktAnimationScrollDuration: { type: 'number', default: 400 },
							tbkktAnimationScrollDelay: { type: 'number', default: 0 },
							tbkktAnimationScrollEasing: { type: 'string', default: 'ease' },
							tbkktAnimationScrollDistance: { type: 'number', default: 200 },
							tbkktAnimationScrollDistanceUnit: { type: 'string', default: 'px' },
							tbkktAnimationScrollFlipReverse: { type: 'boolean', default: false },
							tbkktAnimationScrollRepeatOnScroll: { type: 'boolean', default: false }
						} )
					} )
				}
			} )

			addFilter( 'editor.BlockEdit', 'tbkkt/animation-controls', ( BlockEditComponent ) => ( props ) => {
				if ( ! isSupportedBlock( props.name ) ) return el( BlockEditComponent, props )

				const [ previewVisible, setPreviewVisible ] = useState( true )

				if ( isOverlayMode ) {
					return el(
						Fragment,
						{},
						el( BlockEditComponent, props ),
						el(
							InspectorControls,
							{ group: panelGroup },
							el(
								PanelBody,
								{
									title: panelTitle,
									initialOpen: animationOverlayIsInUse( props.attributes || {} ),
									className: 'tbkkt-panel-animation tbkkt-panel',
								},
								AnimationOverlayControls( props, previewVisible, setPreviewVisible )
							)
						)
					)
				} else {
					return el(
						Fragment,
						{},
						el( BlockEditComponent, props ),
						el(
							InspectorControls,
							{ group: panelGroup },
							el(
								PanelBody,
								{
									title: panelTitle,
									initialOpen: animationIsInUse( props.attributes || {} ),
									className: 'tbkkt-panel-animation tbkkt-panel',
								},
								AnimationScrollControls( props )
							)
						)
					)
				}
			} )

			addFilter( 'editor.BlockListBlock', 'tbkkt/animation-editor-props', ( BlockListBlock ) => ( props ) => {
				if ( ! isSupportedBlock( props.name ) ) return el( BlockListBlock, props )
				const wrapperProps = Object.assign( {}, props.wrapperProps || {}, {
					'data-tbkkt-animation-client-id': props.clientId || '',
				} )
				if ( isOverlayMode ) {
					return el( BlockListBlock, Object.assign( {}, props, { wrapperProps } ) )
				}
				const p = animationBuildRenderProps( props.attributes || {} )
				if ( ! p ) {
					return el( BlockListBlock, Object.assign( {}, props, { wrapperProps } ) )
				}
				const existing = props.className
					? props.className + ' '
					: ''
				return el(
					BlockListBlock,
					Object.assign( {}, props, {
						className: existing + p.classes.join( ' ' ),
						wrapperProps: Object.assign( {}, wrapperProps, p.dataAttrs ),
					} )
				)
			} )

			addFilter( 'blocks.getSaveContent.extraProps', 'tbkkt/animation-extra-props', ( props, block, attrs ) => {
				if ( ! block || ! isSupportedBlock( block.name ) ) return props
				if ( isOverlayMode ) return props
				const p = animationBuildRenderProps( attrs || {} )
				if ( ! p ) return props
				const existing = props.className
					? props.className + ' '
					: ''
				return Object.assign( {}, props, p.dataAttrs, { className: existing + p.classes.join( ' ' ) } )
			} )
		}

		function AnimationScrollControls( props ) {
			const attrs = props.attributes || {}
			const type = animationGetSafeSlug( attrs.tbkktAnimationScrollType || '' )
			const directionOptions = animationTypeHasNormalDirection( type )
				? DIRECTION_OPTIONS_ALL
				: DIRECTION_OPTIONS_WITHOUT_NORMAL
			const directionValue = animationNormalizeDirectionForType( type, attrs.tbkktAnimationScrollDirection || 'normal' )

			return el(
				Fragment,
				null,
				el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.type ),
				el( SelectControl, {
					label: '',
					'aria-label': i18n.type,
					__next40pxDefaultSize: true,
					__nextHasNoMarginBottom: true,
					value: type,
					options: ANIMATION_OPTIONS,
					onChange: ( v ) => {
						if ( ! v ) {
							props.setAttributes( {
								tbkktAnimationScrollType: '',
								tbkktAnimationScrollDirection: 'normal',
								tbkktAnimationScrollDuration: 400,
								tbkktAnimationScrollDelay: 0,
								tbkktAnimationScrollEasing: 'ease',
								tbkktAnimationScrollDistance: 200,
								tbkktAnimationScrollDistanceUnit: 'px',
								tbkktAnimationScrollFlipReverse: false,
								tbkktAnimationScrollRepeatOnScroll: false,
							} )
							return
						}

						const nextType = animationGetSafeSlug( v )
						props.setAttributes( {
							tbkktAnimationScrollType: nextType,
							tbkktAnimationScrollDirection: animationTypeHasNormalDirection( nextType ) ? 'normal' : 'top',
							tbkktAnimationScrollFlipReverse: animationTypeIsFlip( nextType ) ? !!attrs.tbkktAnimationScrollFlipReverse : false,
						} )
					},
				} ),
				type && animationTypeIsFlip( type )
					? el( ToggleControl, {
							label: i18n.panelAnimationFlipReverse,
							__next40pxDefaultSize: true,
							__nextHasNoMarginBottom: true,
							checked: !!attrs.tbkktAnimationScrollFlipReverse,
							onChange: ( v ) => props.setAttributes( { tbkktAnimationScrollFlipReverse: !!v } ),
					  } )
					: null,
				type
					? el(
							Fragment,
							{},
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.panelAnimationDirectionFrom ),
								el( SelectControl, {
									label: '',
									'aria-label': i18n.panelAnimationDirectionFrom,
									__next40pxDefaultSize: true,
									__nextHasNoMarginBottom: true,
									value: directionValue,
									options: directionOptions,
									onChange: ( v ) => props.setAttributes( { tbkktAnimationScrollDirection: v || 'normal' } ),
								} )
							),
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.distance ),
								tbkktRangeNumberUnitControlRender( {
									el,
									RangeControl,
									label: i18n.distance,
									hideLabel: true,
									value: typeof attrs.tbkktAnimationScrollDistance === 'number'
										? animationGetSafeDistance( attrs.tbkktAnimationScrollDistance )
										: 200,
									min: 0,
									max: 3000,
									step: 10,
									onValueChange: ( v ) => props.setAttributes( { tbkktAnimationScrollDistance: animationGetSafeDistance( v ) } ),
									unit: animationGetSafeDistanceUnit( attrs.tbkktAnimationScrollDistanceUnit || 'px' ),
									onUnitChange: ( v ) => props.setAttributes( { tbkktAnimationScrollDistanceUnit: animationGetSafeDistanceUnit( v ) } ),
									units: DISTANCE_UNIT_OPTIONS,
									className: 'tbkkt-panel-animation-timing',
								} ),
								animationDistanceNeedsReset( attrs, 'tbkktAnimationScroll' )
									? tbkktResetControlLinkRender( {
										el,
										Button,
										className: 'tbkkt-panel-animation-distance-reset',
										label: i18n.reset,
										ariaLabel: i18n.panelAnimationResetDistance,
										onClick: () => props.setAttributes( {
											tbkktAnimationScrollDistance: 200,
											tbkktAnimationScrollDistanceUnit: 'px',
										} ),
									} )
									: null
							),
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.duration ),
								tbkktRangeNumberUnitControlRender( {
									el,
									RangeControl,
									label: i18n.duration,
									hideLabel: true,
									value: typeof attrs.tbkktAnimationScrollDuration === 'number' ? attrs.tbkktAnimationScrollDuration : 400,
									min: 0,
									max: 4000,
									step: 50,
									onValueChange: ( v ) =>
										props.setAttributes( {
											tbkktAnimationScrollDuration: Number.isFinite( Number( v ) )
												? Math.max( 0, Math.round( Number( v ) ) )
												: 400,
										} ),
									className: 'tbkkt-panel-animation-timing',
								} ),
								animationDurationNeedsReset( attrs, 'tbkktAnimationScroll' )
									? tbkktResetControlLinkRender( {
										el,
										Button,
										className: 'tbkkt-panel-animation-duration-reset',
										label: i18n.reset,
										ariaLabel: i18n.panelAnimationResetDuration,
										onClick: () => props.setAttributes( { tbkktAnimationScrollDuration: 400 } ),
									} )
									: null
							),
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.delay ),
								tbkktRangeNumberUnitControlRender( {
									el,
									RangeControl,
									label: i18n.delay,
									hideLabel: true,
									value: typeof attrs.tbkktAnimationScrollDelay === 'number' ? attrs.tbkktAnimationScrollDelay : 0,
									min: 0,
									max: 4000,
									step: 50,
									onValueChange: ( v ) =>
										props.setAttributes( {
											tbkktAnimationScrollDelay: Number.isFinite( Number( v ) )
												? Math.max( 0, Math.round( Number( v ) ) )
												: 0,
										} ),
									className: 'tbkkt-panel-animation-timing',
								} ),
								animationDelayNeedsReset( attrs, 'tbkktAnimationScroll' )
									? tbkktResetControlLinkRender( {
										el,
										Button,
										className: 'tbkkt-panel-animation-delay-reset',
										label: i18n.reset,
										ariaLabel: i18n.panelAnimationResetDelay,
										onClick: () => props.setAttributes( { tbkktAnimationScrollDelay: 0 } ),
									} )
									: null
							),
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.panelAnimationEasing ),
								el( SelectControl, {
									label: '',
									'aria-label': i18n.panelAnimationEasing,
									__next40pxDefaultSize: true,
									__nextHasNoMarginBottom: true,
									value: attrs.tbkktAnimationScrollEasing || 'ease',
									options: EASING_OPTIONS,
									onChange: ( v ) => props.setAttributes( { tbkktAnimationScrollEasing: v || 'ease' } ),
								} )
							),
							el( ToggleControl, {
								label: i18n.panelAnimationRepeat,
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
								checked: !!attrs.tbkktAnimationScrollRepeatOnScroll,
								onChange: ( v ) => props.setAttributes( { tbkktAnimationScrollRepeatOnScroll: !!v } ),
							} ),
							el(
								Button,
								{
									variant: 'secondary',
									onClick: () =>
										window.dispatchEvent(
											new window.CustomEvent( 'tbkkt:animation-preview', { detail: { clientId: props.clientId } } )
										),
								},
								i18n.panelAnimationPreview
							)
					  )
					: null
			)
		}

		function AnimationOverlayControls( props, previewVisible, setPreviewVisible ) {
			const attrs = props.attributes || {}

			return el(
				Fragment,
				null,
				AnimationOverlayPhaseControls( props, 'Open', 'tbkktAnimationOverlayOpen' ),
				el( 'hr', { style: { margin: '16px 0', border: 'none', borderTop: '1px solid #ddd' } } ),
				AnimationOverlayPhaseControls( props, 'Close', 'tbkktAnimationOverlayClose' ),
				el( 'hr', { style: { margin: '16px 0', border: 'none', borderTop: '1px solid #ddd' } } ),
				el(
					Button,
					{
						variant: 'secondary',
						onClick: () => {
							window.dispatchEvent(
								new window.CustomEvent( 'tbkkt:animation-overlay-preview', {
									detail: { clientId: props.clientId },
								} )
							)
						},
					},
					i18n.panelAnimationPreview || i18n.preview
				)
			)
		}

		function AnimationOverlayPhaseControls( props, phaseLabel, attrPrefix ) {
			const attrs = props.attributes || {}
			const type = animationGetSafeSlug( attrs[ attrPrefix + 'Type' ] || '' )
			const directionOptions = animationTypeHasNormalDirection( type )
				? DIRECTION_OPTIONS_ALL
				: DIRECTION_OPTIONS_WITHOUT_NORMAL
			const directionValue = animationNormalizeDirectionForType( type, attrs[ attrPrefix + 'Direction' ] || 'normal' )
			const directionLabel = phaseLabel === 'Open' ? i18n.panelAnimationDirectionFrom : i18n.panelAnimationDirectionTo

			return el(
				Fragment,
				null,
				el( 'h3', { style: { marginTop: 0, marginBottom: '12px', fontSize: '13px', fontWeight: 600 } }, i18n[ phaseLabel.toLowerCase() ] || phaseLabel ),
				el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.type ),
				el( SelectControl, {
					label: '',
					'aria-label': i18n.type,
					__next40pxDefaultSize: true,
					__nextHasNoMarginBottom: true,
					value: type,
					options: ANIMATION_OPTIONS,
					onChange: ( v ) => {
						if ( ! v ) {
							const updates = {}
							updates[ attrPrefix + 'Type' ] = ''
							updates[ attrPrefix + 'Direction' ] = 'normal'
							updates[ attrPrefix + 'Duration' ] = 400
							updates[ attrPrefix + 'Delay' ] = 0
							updates[ attrPrefix + 'Easing' ] = 'ease'
							updates[ attrPrefix + 'Distance' ] = 200
							updates[ attrPrefix + 'DistanceUnit' ] = 'px'
							updates[ attrPrefix + 'FlipReverse' ] = false
							props.setAttributes( updates )
							return
						}

						const nextType = animationGetSafeSlug( v )
						const updates = {}
						updates[ attrPrefix + 'Type' ] = nextType
						updates[ attrPrefix + 'Direction' ] = animationTypeHasNormalDirection( nextType ) ? 'normal' : 'top'
						updates[ attrPrefix + 'FlipReverse' ] = animationTypeIsFlip( nextType ) ? !!attrs[ attrPrefix + 'FlipReverse' ] : false
						props.setAttributes( updates )
					},
				} ),
				type && animationTypeIsFlip( type )
					? el( ToggleControl, {
							label: i18n.panelAnimationFlipReverse,
							__next40pxDefaultSize: true,
							__nextHasNoMarginBottom: true,
							checked: !!attrs[ attrPrefix + 'FlipReverse' ],
							onChange: ( v ) => {
								const updates = {}
								updates[ attrPrefix + 'FlipReverse' ] = !!v
								props.setAttributes( updates )
							},
					  } )
					: null,
				type
					? el(
							Fragment,
							{},
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, directionLabel ),
								el( SelectControl, {
									label: '',
									'aria-label': directionLabel,
									__next40pxDefaultSize: true,
									__nextHasNoMarginBottom: true,
									value: directionValue,
									options: directionOptions,
									onChange: ( v ) => {
										const updates = {}
										updates[ attrPrefix + 'Direction' ] = v || 'normal'
										props.setAttributes( updates )
									},
								} )
							),
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.distance ),
								tbkktRangeNumberUnitControlRender( {
									el,
									RangeControl,
									label: i18n.distance,
									hideLabel: true,
									value: typeof attrs[ attrPrefix + 'Distance' ] === 'number'
										? animationGetSafeDistance( attrs[ attrPrefix + 'Distance' ] )
										: 200,
									min: 0,
									max: 3000,
									step: 10,
									onValueChange: ( v ) => {
										const updates = {}
										updates[ attrPrefix + 'Distance' ] = animationGetSafeDistance( v )
										props.setAttributes( updates )
									},
									unit: animationGetSafeDistanceUnit( attrs[ attrPrefix + 'DistanceUnit' ] || 'px' ),
									onUnitChange: ( v ) => {
										const updates = {}
										updates[ attrPrefix + 'DistanceUnit' ] = animationGetSafeDistanceUnit( v )
										props.setAttributes( updates )
									},
									units: DISTANCE_UNIT_OPTIONS,
									className: 'tbkkt-panel-animation-timing',
								} ),
								animationDistanceNeedsReset( attrs, attrPrefix )
									? tbkktResetControlLinkRender( {
										el,
										Button,
										className: 'tbkkt-panel-animation-distance-reset',
										label: i18n.reset,
										ariaLabel: i18n.panelAnimationResetDistance,
										onClick: () => {
											const updates = {}
											updates[ attrPrefix + 'Distance' ] = 200
											updates[ attrPrefix + 'DistanceUnit' ] = 'px'
											props.setAttributes( updates )
										},
									} )
									: null
							),
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.duration ),
								tbkktRangeNumberUnitControlRender( {
									el,
									RangeControl,
									label: i18n.duration,
									hideLabel: true,
									value: typeof attrs[ attrPrefix + 'Duration' ] === 'number' ? attrs[ attrPrefix + 'Duration' ] : 400,
									min: 0,
									max: 4000,
									step: 50,
									onValueChange: ( v ) => {
										const updates = {}
										updates[ attrPrefix + 'Duration' ] = Number.isFinite( Number( v ) )
											? Math.max( 0, Math.round( Number( v ) ) )
											: 400
										props.setAttributes( updates )
									},
									className: 'tbkkt-panel-animation-timing',
								} ),
								animationDurationNeedsReset( attrs, attrPrefix )
									? tbkktResetControlLinkRender( {
										el,
										Button,
										className: 'tbkkt-panel-animation-duration-reset',
										label: i18n.reset,
										ariaLabel: i18n.panelAnimationResetDuration,
										onClick: () => {
											const updates = {}
											updates[ attrPrefix + 'Duration' ] = 400
											props.setAttributes( updates )
										},
									} )
									: null
							),
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.delay ),
								tbkktRangeNumberUnitControlRender( {
									el,
									RangeControl,
									label: i18n.delay,
									hideLabel: true,
									value: typeof attrs[ attrPrefix + 'Delay' ] === 'number' ? attrs[ attrPrefix + 'Delay' ] : 0,
									min: 0,
									max: 4000,
									step: 50,
									onValueChange: ( v ) => {
										const updates = {}
										updates[ attrPrefix + 'Delay' ] = Number.isFinite( Number( v ) )
											? Math.max( 0, Math.round( Number( v ) ) )
											: 0
										props.setAttributes( updates )
									},
									className: 'tbkkt-panel-animation-timing',
								} ),
								animationDelayNeedsReset( attrs, attrPrefix )
									? tbkktResetControlLinkRender( {
										el,
										Button,
										className: 'tbkkt-panel-animation-delay-reset',
										label: i18n.reset,
										ariaLabel: i18n.panelAnimationResetDelay,
										onClick: () => {
											const updates = {}
											updates[ attrPrefix + 'Delay' ] = 0
											props.setAttributes( updates )
										},
									} )
									: null
							),
							el(
								Fragment,
								null,
								el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.panelAnimationEasing ),
								el( SelectControl, {
									label: '',
									'aria-label': i18n.panelAnimationEasing,
									__next40pxDefaultSize: true,
									__nextHasNoMarginBottom: true,
									value: attrs[ attrPrefix + 'Easing' ] || 'ease',
									options: EASING_OPTIONS,
									onChange: ( v ) => {
										const updates = {}
										updates[ attrPrefix + 'Easing' ] = v || 'ease'
										props.setAttributes( updates )
									},
								} )
							)
					  )
					: null
			)
		}

		return { register: animationRegisterHooks }
	}

	window.tbkktAnimationEngine = { createEngine: tbkktAnimationCreateEngine }
} )()