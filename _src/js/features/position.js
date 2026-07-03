// --------------------------------------------------
//	Features: Position
// --------------------------------------------------


import { tbkktAxesLinkToggleControlRender } from '../components/controls/axes-link-toggle.js'
import { tbkktRangeNumberUnitControlRender } from '../components/controls/range-number-unit.js'
import { tbkktResetControlLinkRender } from '../components/controls/reset-control-link.js'
import {
	tbkktResponsiveEnginePanelBodyClassName,
	tbkktResponsiveEngineUsePreviewDevice,
} from '../infrastructure/responsive-engine.js'
import {
	tbkktStyleValueClampInt,
	tbkktStyleValueFormatLength,
	tbkktStyleValueSanitizeUnit,
} from '../utils/style-values.js'


;( () => {
	'use strict'

	const el = wp.element.createElement
	const Fragment = wp.element.Fragment
	const { addFilter } = wp.hooks
	const { InspectorControls } = wp.blockEditor
	const { PanelBody, SelectControl, RangeControl, Button, Tooltip } = wp.components
	const i18n = window.tbkktI18n || {}

	const TBKKT_POSITION_INLINE_INSPECTOR_BLOCK_NAMES = Object.freeze( [
		'tbkkt/icon',
		'tbkkt/container',
	] )
	const TBKKT_POSITION_BLOCK_EDIT_FILTER_PRIORITY = 5

	const POSITION_SLUGS = [ 'static', 'relative', 'absolute', 'fixed', 'sticky' ]
	const POSITION_OPTIONS = [
		{ label: i18n.default, value: '' },
		{ label: i18n.absolute, value: 'absolute' },
		{ label: i18n.fixed, value: 'fixed' },
		{ label: i18n.relative, value: 'relative' },
		{ label: i18n.static, value: 'static' },
		{ label: i18n.sticky, value: 'sticky' },
	]
	const OVERFLOW_SLUGS = [ 'visible', 'hidden', 'auto', 'scroll', 'clip' ]
	const OVERFLOW_OPTIONS = [
		{ label: i18n.default, value: '' },
		{ label: i18n.auto, value: 'auto' },
		{ label: i18n.clip, value: 'clip' },
		{ label: i18n.hidden, value: 'hidden' },
		{ label: i18n.scroll, value: 'scroll' },
		{ label: i18n.visible, value: 'visible' },
	]
	const UNIT_OPTIONS = [
		{ label: 'px', value: 'px' },
		{ label: '%', value: '%' },
		{ label: 'em', value: 'em' },
		{ label: 'rem', value: 'rem' },
		{ label: 'vw', value: 'vw' },
		{ label: 'vh', value: 'vh' },
	]
	const OFFSET_LIMIT = 2000
	const Z_INDEX_LIMIT = 10000
	const positionGetSafeSlug = ( slug ) => String( slug || '' ).toLowerCase().replace( /[^a-z0-9\-]/g, '' )
	const positionHasNumericValue = ( raw, limit = Z_INDEX_LIMIT ) =>
		tbkktStyleValueClampInt( raw, -limit, limit ) !== undefined
	const positionGetClampedRoundedValue = ( raw, limit ) => tbkktStyleValueClampInt( raw, -limit, limit )
	const positionGetSafeInsetUnit = ( unit ) => tbkktStyleValueSanitizeUnit( unit )
	const POSITION_INLINE_STYLE_KEYS = [
		'--tbkkt--position--z-index',
		'--tbkkt--position--z-index--tablet',
		'--tbkkt--position--z-index--mobile',
		'--tbkkt--position--top',
		'--tbkkt--position--right',
		'--tbkkt--position--bottom',
		'--tbkkt--position--left',
		'--tbkkt--position--top--tablet',
		'--tbkkt--position--right--tablet',
		'--tbkkt--position--bottom--tablet',
		'--tbkkt--position--left--tablet',
		'--tbkkt--position--top--mobile',
		'--tbkkt--position--right--mobile',
		'--tbkkt--position--bottom--mobile',
		'--tbkkt--position--left--mobile',
	]
	const POSITION_RESPONSIVE_DEVICE_CONFIG = Object.freeze( {
		desktop: Object.freeze( {
			positionKey: 'tbkktPosition',
			zIndexKey: 'tbkktZIndex',
			offsetKeys: Object.freeze( {
				top: 'tbkktOffsetTop',
				right: 'tbkktOffsetRight',
				bottom: 'tbkktOffsetBottom',
				left: 'tbkktOffsetLeft',
			} ),
			unitKeys: Object.freeze( {
				top: 'tbkktOffsetTopUnit',
				right: 'tbkktOffsetRightUnit',
				bottom: 'tbkktOffsetBottomUnit',
				left: 'tbkktOffsetLeftUnit',
			} ),
			classSuffix: '',
			varSuffix: '',
		} ),
		tablet: Object.freeze( {
			positionKey: 'tbkktPositionTablet',
			zIndexKey: 'tbkktZIndexTablet',
			offsetKeys: Object.freeze( {
				top: 'tbkktOffsetTopTablet',
				right: 'tbkktOffsetRightTablet',
				bottom: 'tbkktOffsetBottomTablet',
				left: 'tbkktOffsetLeftTablet',
			} ),
			unitKeys: Object.freeze( {
				top: 'tbkktOffsetTopUnitTablet',
				right: 'tbkktOffsetRightUnitTablet',
				bottom: 'tbkktOffsetBottomUnitTablet',
				left: 'tbkktOffsetLeftUnitTablet',
			} ),
			classSuffix: '-tablet',
			varSuffix: '--tablet',
		} ),
		mobile: Object.freeze( {
			positionKey: 'tbkktPositionMobile',
			zIndexKey: 'tbkktZIndexMobile',
			offsetKeys: Object.freeze( {
				top: 'tbkktOffsetTopMobile',
				right: 'tbkktOffsetRightMobile',
				bottom: 'tbkktOffsetBottomMobile',
				left: 'tbkktOffsetLeftMobile',
			} ),
			unitKeys: Object.freeze( {
				top: 'tbkktOffsetTopUnitMobile',
				right: 'tbkktOffsetRightUnitMobile',
				bottom: 'tbkktOffsetBottomUnitMobile',
				left: 'tbkktOffsetLeftUnitMobile',
			} ),
			classSuffix: '-mobile',
			varSuffix: '--mobile',
		} ),
	} )
	const POSITION_RESPONSIVE_DEVICES = [ 'desktop', 'tablet', 'mobile' ]
	const positionMergeInlineStyles = ( baseStyle, inlineStyles ) => {
		const nextStyle = Object.assign( {}, baseStyle || {} )
		POSITION_INLINE_STYLE_KEYS.forEach( ( key ) => {
			if ( Object.prototype.hasOwnProperty.call( nextStyle, key ) ) delete nextStyle[ key ]
		} )
		return Object.assign( nextStyle, inlineStyles || {} )
	}
	const tbkktPositionCreateEngine = ( config ) => {
		const supportedBlocks = ( config && config.supportedBlocks ) || []
		const isSupportedBlock = ( name ) => supportedBlocks.indexOf( name ) !== -1

		const positionBuildRenderProps = ( attrs ) => {
			const classes = []
			const inlineStyles = {}
			let hasAnyZIndex = false
			let hasAnyInset = false

			POSITION_RESPONSIVE_DEVICES.forEach( ( device ) => {
				const configByDevice = POSITION_RESPONSIVE_DEVICE_CONFIG[ device ]
				const classSuffix = configByDevice.classSuffix || ''
				const varSuffix = configByDevice.varSuffix || ''

				const position = positionGetSafeSlug( attrs && attrs[ configByDevice.positionKey ]? attrs[ configByDevice.positionKey ] : '' )
				if ( POSITION_SLUGS.includes( position ) ) {
					classes.push( 'tbkkt-position-' + position + classSuffix )
				}

				const z = tbkktStyleValueClampInt( attrs ? attrs[ configByDevice.zIndexKey ] : undefined, -Z_INDEX_LIMIT, Z_INDEX_LIMIT )
				const top = tbkktStyleValueClampInt( attrs ? attrs[ configByDevice.offsetKeys.top ] : undefined, -OFFSET_LIMIT, OFFSET_LIMIT )
				const right = tbkktStyleValueClampInt( attrs ? attrs[ configByDevice.offsetKeys.right ] : undefined, -OFFSET_LIMIT, OFFSET_LIMIT )
				const bottom = tbkktStyleValueClampInt( attrs ? attrs[ configByDevice.offsetKeys.bottom ] : undefined, -OFFSET_LIMIT, OFFSET_LIMIT )
				const left = tbkktStyleValueClampInt( attrs ? attrs[ configByDevice.offsetKeys.left ] : undefined, -OFFSET_LIMIT, OFFSET_LIMIT )
				const topUnit = positionGetSafeInsetUnit( attrs ? attrs[ configByDevice.unitKeys.top ] : 'px' )
				const rightUnit = positionGetSafeInsetUnit( attrs ? attrs[ configByDevice.unitKeys.right ] : 'px' )
				const bottomUnit = positionGetSafeInsetUnit( attrs ? attrs[ configByDevice.unitKeys.bottom ] : 'px' )
				const leftUnit = positionGetSafeInsetUnit( attrs ? attrs[ configByDevice.unitKeys.left ] : 'px' )

				if ( typeof z === 'number' ) {
					inlineStyles[ '--tbkkt--position--z-index' + varSuffix ] = String( z )
					classes.push( 'tbkkt-has-z-index' + classSuffix )
					hasAnyZIndex = true
				}
				if ( typeof top === 'number' ) {
					const token = tbkktStyleValueFormatLength( top, topUnit )
					if ( token ) inlineStyles[ '--tbkkt--position--top' + varSuffix ] = token
				}
				if ( typeof right === 'number' ) {
					const token = tbkktStyleValueFormatLength( right, rightUnit )
					if ( token ) inlineStyles[ '--tbkkt--position--right' + varSuffix ] = token
				}
				if ( typeof bottom === 'number' ) {
					const token = tbkktStyleValueFormatLength( bottom, bottomUnit )
					if ( token ) inlineStyles[ '--tbkkt--position--bottom' + varSuffix ] = token
				}
				if ( typeof left === 'number' ) {
					const token = tbkktStyleValueFormatLength( left, leftUnit )
					if ( token ) inlineStyles[ '--tbkkt--position--left' + varSuffix ] = token
				}
				if ( typeof top === 'number' || typeof right === 'number' || typeof bottom === 'number' || typeof left === 'number' ) {
					classes.push( 'tbkkt-has-inset' + classSuffix )
					hasAnyInset = true
				}
			} )
			if ( hasAnyZIndex && ! classes.includes( 'tbkkt-has-z-index' ) ) classes.push( 'tbkkt-has-z-index' )
			if ( hasAnyInset && ! classes.includes( 'tbkkt-has-inset' ) ) classes.push( 'tbkkt-has-inset' )

			const overflowMode = attrs && attrs.tbkktOverflowMode === 'axes'
				? 'axes'
				: 'general'
			if ( overflowMode === 'axes' ) {
				const ox = positionGetSafeSlug( attrs && attrs.tbkktOverflowX ? attrs.tbkktOverflowX : '' )
				const oy = positionGetSafeSlug( attrs && attrs.tbkktOverflowY ? attrs.tbkktOverflowY : '' )
				if ( OVERFLOW_SLUGS.includes( ox ) ) classes.push( 'tbkkt-overflow-x-' + ox )
				if ( OVERFLOW_SLUGS.includes( oy ) ) classes.push( 'tbkkt-overflow-y-' + oy )
			} else {
				const overflow = positionGetSafeSlug( attrs && attrs.tbkktOverflow ? attrs.tbkktOverflow : '' )
				if ( OVERFLOW_SLUGS.includes( overflow ) ) classes.push( 'tbkkt-overflow-' + overflow )
			}

			if ( classes.length === 0 && Object.keys( inlineStyles ).length === 0 ) return null
			return { classes, inlineStyles }
		}

		const POSITION_INSET_SIDE = {
			Top: 'top',
			Right: 'right',
			Bottom: 'bottom',
			Left: 'left',
		}

		const positionGetResponsiveConfig = ( device ) => POSITION_RESPONSIVE_DEVICE_CONFIG[ device ] || POSITION_RESPONSIVE_DEVICE_CONFIG.desktop

		const positionGetResponsiveInsetAttrKeys = ( device, side ) => {
			const responsiveConfig = positionGetResponsiveConfig( device )
			return {
				valueKey: responsiveConfig.offsetKeys[ side ],
				unitKey: responsiveConfig.unitKeys[ side ],
			}
		}

		const positionRenderInsetControl = ( props, label, device ) => {
			const side = POSITION_INSET_SIDE[ label ]
			const keys = positionGetResponsiveInsetAttrKeys( device, side )
			const control = tbkktRangeNumberUnitControlRender( {
				el,
				RangeControl,
				ariaLabel: i18n[ label.toLowerCase() ],
				value: typeof props.attributes[ keys.valueKey ] === 'number' ? props.attributes[ keys.valueKey ] : undefined,
				min: -OFFSET_LIMIT,
				max: OFFSET_LIMIT,
				step: 1,
				onValueChange: ( nextValue ) =>
					props.setAttributes( {
						[ keys.valueKey ]: positionGetClampedRoundedValue( nextValue, OFFSET_LIMIT ),
					} ),
				unit: positionGetSafeInsetUnit( props.attributes[ keys.unitKey ] || 'px' ),
				onUnitChange: ( nextUnit ) =>
					props.setAttributes( {
						[ keys.unitKey ]: positionGetSafeInsetUnit( nextUnit ),
					} ),
				units: UNIT_OPTIONS.map( ( option ) => option.value ),
				className: '',
			} )
			return el(
				'div',
				{
					className: [
						'tbkkt-panel-position-inset-row',
						side ? 'tbkkt-panel-position-inset-row-' + side : '',
					].filter( Boolean ).join( ' ' ),
				},
				el( 'span', {
					className: 'tbkkt-inspector-icon-marker tbkkt-inspector-icon-spacing-' + side,
					'aria-hidden': 'true',
				} ),
				el( 'div', { className: 'tbkkt-panel-position-inset-row-main' }, control )
			)
		}

		const positionDeviceInsetHasResettableState = ( attrs, device ) => {
			const cfg = positionGetResponsiveConfig( device )
			const sides = [ 'top', 'right', 'bottom', 'left' ]
			for ( let i = 0; i < sides.length; i++ ) {
				const side = sides[ i ]
				if ( positionHasNumericValue( attrs ? attrs[ cfg.offsetKeys[ side ] ] : undefined, OFFSET_LIMIT ) ) return true
			}
			return false
		}

		const positionIsInUse = ( attrs ) => {
			const pos = positionGetSafeSlug( attrs && attrs.tbkktPosition ? attrs.tbkktPosition : '' )
			const mode = attrs && attrs.tbkktOverflowMode === 'axes' ? 'axes' : 'general'
			const ox = positionGetSafeSlug( attrs && attrs.tbkktOverflowX ? attrs.tbkktOverflowX : '' )
			const oy = positionGetSafeSlug( attrs && attrs.tbkktOverflowY ? attrs.tbkktOverflowY : '' )
			const ov = positionGetSafeSlug( attrs && attrs.tbkktOverflow ? attrs.tbkktOverflow : '' )
			const hasResponsivePosition = POSITION_RESPONSIVE_DEVICES.some( ( device ) => {
				const configByDevice = POSITION_RESPONSIVE_DEVICE_CONFIG[ device ]
				return POSITION_SLUGS.includes( positionGetSafeSlug( attrs && attrs[ configByDevice.positionKey ] ? attrs[ configByDevice.positionKey ] : '' ) ) ||
					positionHasNumericValue( attrs ? attrs[ configByDevice.zIndexKey ] : undefined ) ||
					positionHasNumericValue( attrs ? attrs[ configByDevice.offsetKeys.top ] : undefined, OFFSET_LIMIT ) ||
					positionHasNumericValue( attrs ? attrs[ configByDevice.offsetKeys.right ] : undefined, OFFSET_LIMIT ) ||
					positionHasNumericValue( attrs ? attrs[ configByDevice.offsetKeys.bottom ] : undefined, OFFSET_LIMIT ) ||
					positionHasNumericValue( attrs ? attrs[ configByDevice.offsetKeys.left ] : undefined, OFFSET_LIMIT )
			} )

			return POSITION_SLUGS.includes( pos ) ||
				( mode === 'axes' && ( OVERFLOW_SLUGS.includes( ox ) || OVERFLOW_SLUGS.includes( oy ) ) ) ||
				( mode === 'general' && OVERFLOW_SLUGS.includes( ov ) ) ||
				mode === 'axes' ||
				hasResponsivePosition
		}

		const PositionControls = ( props ) => {
			const previewDevice = tbkktResponsiveEngineUsePreviewDevice()
			const responsiveConfig = positionGetResponsiveConfig( previewDevice )

			const resetInsetOnlyAttrsForActiveDevice = {
				[ responsiveConfig.offsetKeys.top ]: undefined,
				[ responsiveConfig.offsetKeys.right ]: undefined,
				[ responsiveConfig.offsetKeys.bottom ]: undefined,
				[ responsiveConfig.offsetKeys.left ]: undefined,
				[ responsiveConfig.unitKeys.top ]: 'px',
				[ responsiveConfig.unitKeys.right ]: 'px',
				[ responsiveConfig.unitKeys.bottom ]: 'px',
				[ responsiveConfig.unitKeys.left ]: 'px',
			}

			const overflowPerAxisMode = ( props.attributes.tbkktOverflowMode || 'general' ) === 'axes'
			const overflowLinkToggleLabel = overflowPerAxisMode
				? i18n.panelPositionOverflowTooltipLinked
				: i18n.panelPositionOverflowTooltipUnlinked

			return el(
				PanelBody,
				{
					title: i18n.position,
					initialOpen: positionIsInUse( props.attributes || {} ),
					className: tbkktResponsiveEnginePanelBodyClassName( 'tbkkt-panel-position tbkkt-panel tbkkt-panel-responsive', previewDevice ),
				},
				el(
					Fragment,
					null,
					el( 'p', { className: 'tbkkt-inspector-item-title tbkkt-inspector-item-title-device' }, i18n.position ),
					el( SelectControl, {
						label: '',
						'aria-label': i18n.position,
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
								value: ( props.attributes && props.attributes[ responsiveConfig.positionKey ] ) || '',
								options: POSITION_OPTIONS,
								onChange: ( v ) => props.setAttributes( { [ responsiveConfig.positionKey ]: v || '' } ),
					} )
				),
				el(
					Fragment,
					null,
					el( 'p', { className: 'tbkkt-inspector-item-title tbkkt-inspector-item-title-device' }, i18n.panelPositionZIndex ),
					tbkktRangeNumberUnitControlRender( {
						el,
						RangeControl,
						label: i18n.panelPositionZIndex,
						hideLabel: true,
						value:
							typeof props.attributes[ responsiveConfig.zIndexKey ] === 'number'
								? props.attributes[ responsiveConfig.zIndexKey ]
								: undefined,
						min: -Z_INDEX_LIMIT,
						max: Z_INDEX_LIMIT,
						step: 1,
						onValueChange: ( v ) =>
							props.setAttributes( {
								[ responsiveConfig.zIndexKey ]: positionGetClampedRoundedValue( v, Z_INDEX_LIMIT ),
							} ),
						className: 'tbkkt-panel-position-z-index',
					} ),
					typeof props.attributes[ responsiveConfig.zIndexKey ] === 'number'
						? tbkktResetControlLinkRender( {
							el,
							Button,
							className: 'tbkkt-panel-position-z-index-reset',
						label: i18n.reset,
						onClick: () => props.setAttributes( { [ responsiveConfig.zIndexKey ]: undefined } ),
						} )
						: null
				),
				el(
					Fragment,
					null,
					el(
						'div',
						{ className: 'tbkkt-panel-container-heading-row' },
						el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.overflow ),
						tbkktAxesLinkToggleControlRender( {
							el,
							Button,
							Tooltip,
							isPerAxis: overflowPerAxisMode,
							ariaLabel: overflowLinkToggleLabel,
							tooltipText: overflowLinkToggleLabel,
							onClick: () => {
								const next = ( props.attributes.tbkktOverflowMode || 'general' ) === 'axes'
									? 'general'
									: 'axes'
								if ( next === 'axes' ) {
									props.setAttributes( {
										tbkktOverflowMode: 'axes',
										tbkktOverflow: '',
									} )
								} else {
									props.setAttributes( {
										tbkktOverflowMode: 'general',
										tbkktOverflowX: '',
										tbkktOverflowY: '',
									} )
								}
							},
						} ),
					),
					( props.attributes.tbkktOverflowMode || 'general' ) === 'axes'
						? el(
							Fragment,
							null,
							el( 'p', { className: 'tbkkt-inspector-item-label tbkkt-control-label-inline' }, i18n.overflowX ),
							el( SelectControl, {
								label: '',
								'aria-label': i18n.overflowX,
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
								value: ( props.attributes && props.attributes.tbkktOverflowX ) || '',
								options: OVERFLOW_OPTIONS,
								onChange: ( v ) => props.setAttributes( { tbkktOverflowX: v || '' } ),
							} ),
							el( 'p', { className: 'tbkkt-inspector-item-label tbkkt-control-label-inline' }, i18n.overflowY ),
							el( SelectControl, {
								label: '',
								'aria-label': i18n.overflowY,
										__next40pxDefaultSize: true,
										__nextHasNoMarginBottom: true,
										value: ( props.attributes && props.attributes.tbkktOverflowY ) || '',
										options: OVERFLOW_OPTIONS,
										onChange: ( v ) => props.setAttributes( { tbkktOverflowY: v || '' } ),
							} )
						)
						: el( SelectControl, {
							label: '',
							'aria-label': i18n.overflow,
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
								value: ( props.attributes && props.attributes.tbkktOverflow ) || '',
								options: OVERFLOW_OPTIONS,
								onChange: ( v ) => props.setAttributes( { tbkktOverflow: v || '' } ),
						} ),
					el( 'p', { className: 'tbkkt-inspector-item-title tbkkt-inspector-item-title-device' }, i18n.inset ),
					positionRenderInsetControl( props, 'Top', previewDevice ),
					positionRenderInsetControl( props, 'Right', previewDevice ),
					positionRenderInsetControl( props, 'Bottom', previewDevice ),
					positionRenderInsetControl( props, 'Left', previewDevice ),
					positionDeviceInsetHasResettableState( props.attributes || {}, previewDevice )
						? tbkktResetControlLinkRender( {
							el,
							Button,
							className: 'tbkkt-panel-position-reset',
							label: i18n.reset,
							onClick: () => props.setAttributes( resetInsetOnlyAttrsForActiveDevice ),
						} )
						: null
				)
			)
		}

		const positionRenderInspectorPanel = ( props ) => (
			el( InspectorControls, { group: 'styles' }, el( PositionControls, props ) )
		)

		const positionShouldRenderInspectorInBlockEditFilter = ( blockName ) => (
			TBKKT_POSITION_INLINE_INSPECTOR_BLOCK_NAMES.indexOf( blockName ) === -1
		)

		const positionRegisterHooks = () => {
			addFilter( 'blocks.registerBlockType', 'tbkkt/position-register-attributes', ( settings, name ) => {
				if ( ! isSupportedBlock( name ) ) return settings
				const existing = settings.attributes || {}
				const defs = {
					tbkktPosition: { type: 'string', default: '' },
					tbkktPositionTablet: { type: 'string', default: '' },
					tbkktPositionMobile: { type: 'string', default: '' },
					tbkktZIndex: { type: 'number' },
					tbkktZIndexTablet: { type: 'number' },
					tbkktZIndexMobile: { type: 'number' },
					tbkktOverflowMode: { type: 'string', default: 'general' },
					tbkktOverflow: { type: 'string', default: '' },
					tbkktOverflowX: { type: 'string', default: '' },
					tbkktOverflowY: { type: 'string', default: '' },
					tbkktOffsetTop: { type: 'number' },
					tbkktOffsetTopTablet: { type: 'number' },
					tbkktOffsetTopMobile: { type: 'number' },
					tbkktOffsetRight: { type: 'number' },
					tbkktOffsetRightTablet: { type: 'number' },
					tbkktOffsetRightMobile: { type: 'number' },
					tbkktOffsetBottom: { type: 'number' },
					tbkktOffsetBottomTablet: { type: 'number' },
					tbkktOffsetBottomMobile: { type: 'number' },
					tbkktOffsetLeft: { type: 'number' },
					tbkktOffsetLeftTablet: { type: 'number' },
					tbkktOffsetLeftMobile: { type: 'number' },
					tbkktOffsetTopUnit: { type: 'string', default: 'px' },
					tbkktOffsetTopUnitTablet: { type: 'string', default: 'px' },
					tbkktOffsetTopUnitMobile: { type: 'string', default: 'px' },
					tbkktOffsetRightUnit: { type: 'string', default: 'px' },
					tbkktOffsetRightUnitTablet: { type: 'string', default: 'px' },
					tbkktOffsetRightUnitMobile: { type: 'string', default: 'px' },
					tbkktOffsetBottomUnit: { type: 'string', default: 'px' },
					tbkktOffsetBottomUnitTablet: { type: 'string', default: 'px' },
					tbkktOffsetBottomUnitMobile: { type: 'string', default: 'px' },
					tbkktOffsetLeftUnit: { type: 'string', default: 'px' },
					tbkktOffsetLeftUnitTablet: { type: 'string', default: 'px' },
					tbkktOffsetLeftUnitMobile: { type: 'string', default: 'px' },
				}
				const add = {}
				Object.keys( defs ).forEach( ( key ) => {
					if ( ! existing[ key ] ) add[ key ] = defs[ key ]
				} )
				if ( Object.keys( add ).length === 0 ) return settings
				return Object.assign( {}, settings, {
					attributes: Object.assign( {}, existing, add ),
				} )
			} )

			addFilter(
				'editor.BlockEdit',
				'tbkkt/position-controls',
				( BlockEditComponent ) => ( props ) => {
					if ( ! isSupportedBlock( props.name ) ) return el( BlockEditComponent, props )
					const positionPanel = positionShouldRenderInspectorInBlockEditFilter( props.name )
						? positionRenderInspectorPanel( props )
						: null
					return el( Fragment, {}, el( BlockEditComponent, props ), positionPanel )
				},
				TBKKT_POSITION_BLOCK_EDIT_FILTER_PRIORITY
			)

			addFilter( 'blocks.getSaveContent.extraProps', 'tbkkt/position-extra-props', ( props, block, attrs ) => {
				if ( ! block || ! isSupportedBlock( block.name ) ) return props
				const p = positionBuildRenderProps( attrs || {} )
				if ( ! p ) return props
				const existing = props.className
					? props.className + ' '
					: ''
				return Object.assign( {}, props, {
					className: existing + p.classes.join( ' ' ),
					style: positionMergeInlineStyles( props.style, p.inlineStyles ),
				} )
			} )

			addFilter( 'editor.BlockListBlock', 'tbkkt/position-editor-props', ( BlockListBlock ) => ( props ) => {
				if ( ! isSupportedBlock( props.name ) ) return el( BlockListBlock, props )
				const p = positionBuildRenderProps( props.attributes || {} )
				if ( ! p ) return el( BlockListBlock, props )
				const existing = props.className
					? props.className + ' '
					: ''
				const wrapperProps = Object.assign( {}, props.wrapperProps || {}, {
					style: positionMergeInlineStyles(
						( props.wrapperProps && props.wrapperProps.style ) || {},
						p.inlineStyles
					),
				} )
				return el( BlockListBlock, Object.assign( {}, props, { className: existing + p.classes.join( ' ' ), wrapperProps } ) )
			} )
		}
		return {
			register: positionRegisterHooks,
			renderInspectorPanel: positionRenderInspectorPanel,
		}
	}
	window.tbkktPositionEngine = { createEngine: tbkktPositionCreateEngine }
} )()