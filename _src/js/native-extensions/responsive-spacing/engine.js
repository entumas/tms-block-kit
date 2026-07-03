// --------------------------------------------------
//	Native extensions: Responsive spacing: Engine
// --------------------------------------------------


import {
	tbkktEditorPreviewDeviceRemoveClassesFromElement,
	tbkktEditorPreviewDeviceApplyClassesToPanelRoot,
} from '../../infrastructure/editor-preview-device.js'
import {
	tbkktResponsiveEngineMergeStyle,
	tbkktResponsiveEngineRegisterAttributes,
	tbkktResponsiveEngineRegisterSaveProps,
	tbkktResponsiveEngineRegisterEditorBlockListProps,
	tbkktResponsiveEngineUsePreviewDevice,
	tbkktResponsiveEngineMarkPanelHeader,
} from '../../infrastructure/responsive-engine.js'
import { tbkktResetControlLinkRender } from '../../components/controls/reset-control-link.js'
import { tbkktInlineIconsBuildElement } from '../../tools/inline-icons.js'
import { tbkktStyleValueSanitizeLength } from '../../utils/style-values.js'


export const tbkktSpacingEngineCreate = ( engineOptions ) => {
	const el = wp.element.createElement
	const { addFilter } = wp.hooks
	const { InspectorControls } = wp.blockEditor
	const { RangeControl, Button, VStack, __experimentalVStack } = wp.components
	const spacingCustomValueButtonIcon = tbkktInlineIconsBuildElement( 'settings', null )
	const VStackComp = VStack || __experimentalVStack
	const { useEffect, useMemo, useRef, useState } = wp.element
	const i18n = window.tbkktI18n || {}
	const options = Object.assign(
		{
			propertyKey: 'margin',
			defaultPresetSlug: '20',
			defaultOptionKey: 'default',
			resetKey: 'reset',
		},
		engineOptions || {}
	)

	// Substrings to match the native spacing fieldset <legend> in the current locale
	const getSpacingLegendMatchTokens = () => {
		const key = options.propertyKey
		if ( ! key || typeof key !== 'string' ) return []
		const msgid = key.charAt( 0 ).toUpperCase() + key.slice( 1 ).toLowerCase()
		const __core = wp.i18n && typeof wp.i18n.__ === 'function'
			? wp.i18n.__
			: null
		const localized = __core
			? __core( msgid, 'default' )
			: msgid
		const tokens = []
		const add = ( s ) => {
			const t = String( s || '' ).toLowerCase().trim()
			if ( t && tokens.indexOf( t ) === -1 ) tokens.push( t )
		}
		add( localized )
		add( msgid )
		return tokens
	}

	const safeSlug = ( slug ) => String( slug || '' ).toLowerCase().replace( /[^a-z0-9\-]/g, '' )

	const tbkktGetUnitControlComponent = () => {
		const be = wp.blockEditor
		const comp = be && ( be.__experimentalUnitControl || be.UnitControl )
		if ( comp ) return comp
		const c = wp.components
		return c && ( c.__experimentalUnitControl || c.UnitControl )
	}

	const DEFAULT_SPACING_PRESET_SLUGS = [ '20', '30', '40', '50', '60', '70', '80' ]

	const normalizeThemeSpacingToPresets = ( theme ) => {
		if ( ! theme ) return null
		if ( Array.isArray( theme ) ) {
			const out = []
			theme.forEach( ( item ) => {
				if ( typeof item === 'string' ) {
					const slug = safeSlug( item )
					if ( slug ) out.push( { slug, name: item } )
					return
				}
				if ( ! item || typeof item !== 'object' ) return
				const slug = safeSlug( item.slug != null? item.slug : '' )
				if ( ! slug ) return
				const nameRaw = item.name != null
					? item.name : item.title != null
					? item.title : slug
				out.push( { slug, name: String( nameRaw ) } )
			} )
			return out.length > 0
				? out
				: null
		}
		if ( typeof theme === 'object' ) {
			const out = []
			Object.keys( theme ).forEach( ( key ) => {
				const slug = safeSlug( key )
				if ( ! slug ) return
				const entry = theme[ key ]
				const nameRaw =
					entry && typeof entry === 'object' && entry.name != null
						? entry.name
						: entry && typeof entry === 'object' && entry.title != null
							? entry.title
							: key
				out.push( { slug, name: String( nameRaw ) } )
			} )
			return out.length > 0
				? out
				: null
		}
		return null
	}

	const getSpacingPresets = () => {
		const fallback = DEFAULT_SPACING_PRESET_SLUGS.map( ( slug ) => ( { slug, name: slug } ) )
		if ( ! wp.data || ! wp.data.select ) return fallback
		const settings = wp.data.select( 'core/block-editor' )
		if ( ! settings || typeof settings.getSettings !== 'function' ) return fallback
		const editorSettings = settings.getSettings()
		const theme =
			editorSettings &&
			editorSettings.spacing &&
			editorSettings.spacing.spacingSizes &&
			editorSettings.spacing.spacingSizes.theme
		const normalized = normalizeThemeSpacingToPresets( theme )
		return normalized && normalized.length > 0
			? normalized
			: fallback
	}

	const tbkktResponsiveSpacingCreateEngine = ( config ) => {
		const supportedBlocks = ( config && config.supportedBlocks ) || []
		const sideSlugAttrByDevice = ( config && config.sideSlugAttrByDevice ) || {}
		const isSupportedBlock = ( name ) => supportedBlocks.indexOf( name ) !== -1

		const getDeviceSideSlugConfig = ( device ) => {
			const cfg = sideSlugAttrByDevice[ device ]
			if ( ! cfg || typeof cfg !== 'object' ) return { top: '', right: '', bottom: '', left: '' }
			return {
				top: cfg.top || '',
				right: cfg.right || '',
				bottom: cfg.bottom || '',
				left: cfg.left || '',
			}
		}

		const spacingCustomAttrKeyFor = ( side, device ) => {
			const pk = options.propertyKey
			const pkCap = pk.charAt( 0 ).toUpperCase() + pk.slice( 1 ).toLowerCase()
			const sCap = side.charAt( 0 ).toUpperCase() + side.slice( 1 )
			const dCap = device.charAt( 0 ).toUpperCase() + device.slice( 1 )
			return 'tbkktCustom' + pkCap + sCap + dCap
		}

		const spacingDeviceHasResettabletbkktAttrs = ( blockAttrs, device ) => {
			const deviceCfg = getDeviceSideSlugConfig( device )
			const a = blockAttrs || {}
			const sides = [ 'top', 'right', 'bottom', 'left' ]
			for ( let i = 0; i < sides.length; i++ ) {
				const side = sides[ i ]
				const attrKey = deviceCfg[ side ]
				if ( ! attrKey ) continue
				const customKey = spacingCustomAttrKeyFor( side, device )
				if ( tbkktStyleValueSanitizeLength( String( a[ customKey ] != null ? a[ customKey ] : '' ) ) ) return true
				if ( String( a[ attrKey ] != null ? a[ attrKey ] : '' ).trim() !== '' ) return true
			}
			return false
		}

		const nativeSpacingStyleKeys = [
			options.propertyKey,
			options.propertyKey + 'Block',
			options.propertyKey + 'Inline',
			options.propertyKey + 'BlockStart',
			options.propertyKey + 'BlockEnd',
			options.propertyKey + 'InlineStart',
			options.propertyKey + 'InlineEnd',
			options.propertyKey + 'Top',
			options.propertyKey + 'Bottom',
			options.propertyKey + 'Left',
			options.propertyKey + 'Right',
		]

		const tbkktGetBlockAttributesForSpacingSync = ( clientId, fallbackAttrs ) => {
			if ( clientId && wp.data && wp.data.select ) {
				const select = wp.data.select( 'core/block-editor' )
				if ( select && typeof select.getBlockAttributes === 'function' ) {
					const fromStore = select.getBlockAttributes( clientId )
					if ( fromStore && typeof fromStore === 'object' ) return fromStore
				}
			}
			return fallbackAttrs || {}
		}

		const tbkktHasAnyResponsiveSideSlugForAttrs = ( attrsObj ) => {
			const a = attrsObj || {}
			return [ 'mobile', 'tablet' ].some( ( dev ) => {
				const s = getDeviceSideSlugConfig( dev )
				const keys = [ s.top, s.right, s.bottom, s.left ].filter( Boolean )
				if ( keys.length === 0 ) return false
				return keys.some(
					( k ) => String( a[ k ] != null ? a[ k ] : '' ).trim() !== ''
				)
			} )
		}

		const tbkktHasAnyResponsiveSpacingOverrideInAttrs = ( attrsObj ) => {
			if ( tbkktHasAnyResponsiveSideSlugForAttrs( attrsObj ) ) return true
			const a = attrsObj || {}
			return [ 'mobile', 'tablet' ].some( ( dev ) =>
				[ 'top', 'right', 'bottom', 'left' ].some( ( side ) => {
					const ckey = spacingCustomAttrKeyFor( side, dev )
					return !!tbkktStyleValueSanitizeLength(
						String( a[ ckey ] != null ? a[ ckey ] : '' )
					)
				} )
			)
		}

		const hasDesktopSpacingStyle = ( attrsMaybe ) => {
			const a = attrsMaybe || {}
			const styleObj = a.style
			if ( ! styleObj || typeof styleObj !== 'object' ) return false
			const spacing = styleObj.spacing
			if ( ! spacing || typeof spacing !== 'object' ) return false
			const box = spacing[ options.propertyKey ]
			if ( box != null ) {
				if ( typeof box === 'string' ) return box.trim() !== ''
				if ( typeof box === 'object' && ! Array.isArray( box ) ) {
					return Object.values( box ).some(
						( v ) => v != null && String( v ).trim() !== ''
					)
				}
			}
			return nativeSpacingStyleKeys.some( ( key ) =>
				Object.prototype.hasOwnProperty.call( spacing, key )
			)
		}

		const buildClasses = ( attributes ) => {
			const attrs = attributes || {}
			const classes = []
			Object.keys( sideSlugAttrByDevice ).forEach( ( device ) => {
				const cfg = getDeviceSideSlugConfig( device )
				;[ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
					const key = cfg[ side ]
					if ( ! key ) return
					const ckey = spacingCustomAttrKeyFor( side, device )
					if ( tbkktStyleValueSanitizeLength( attrs[ ckey ] || '' ) ) return
					const slug = safeSlug( attrs[ key ] || '' )
					if ( ! slug ) return
					classes.push( 'tbkkt-has-' + slug + '-' + options.propertyKey + '-' + side + '-' + device )
				} )
			} )
			Object.keys( sideSlugAttrByDevice ).forEach( ( device ) => {
				;[ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
					const ckey = spacingCustomAttrKeyFor( side, device )
					const val = tbkktStyleValueSanitizeLength( attrs[ ckey ] || '' )
					if ( ! val ) return
					classes.push( 'tbkkt-has-custom-' + options.propertyKey + '-' + side + '-' + device )
				} )
			} )
			return classes
		}

		const buildPresetSpacingStyle = ( attributes ) => {
			const attrs = attributes || {}
			const style = {}
			const seen = {}
			Object.keys( sideSlugAttrByDevice ).forEach( ( device ) => {
				const cfg = getDeviceSideSlugConfig( device )
				;[ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
					const key = cfg[ side ]
					if ( ! key ) return
					const ckey = spacingCustomAttrKeyFor( side, device )
					if ( tbkktStyleValueSanitizeLength( attrs[ ckey ] || '' ) ) return
					const slug = safeSlug( attrs[ key ] || '' )
					if ( ! slug || slug === '0' ) return
					const pairKey = slug + '--' + device
					if ( seen[ pairKey ] ) return
					seen[ pairKey ] = true
					style[ '--tbkkt--preset--spacing--' + slug + '--' + device ] = 'var(--wp--preset--spacing--' + slug + ')'
				} )
			} )
			return style
		}

		const buildCustomSpacingStyle = ( attributes ) => {
			const attrs = attributes || {}
			const style = {}
			Object.keys( sideSlugAttrByDevice ).forEach( ( device ) => {
				;[ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
					const ckey = spacingCustomAttrKeyFor( side, device )
					const val = tbkktStyleValueSanitizeLength( attrs[ ckey ] || '' )
					if ( ! val ) return
					const cssVar = '--tbkkt--' + options.propertyKey + '-' + side + '--' + device
					style[ cssVar ] = val
				} )
			} )
			return style
		}

		const buildSpacingRenderStyle = ( attributes ) =>
			tbkktResponsiveEngineMergeStyle(
				buildPresetSpacingStyle( attributes ),
				buildCustomSpacingStyle( attributes )
			)

		const findNativeSpacingSizesFieldset = ( root ) => {
			if ( ! root || ! root.querySelectorAll ) return null
			const legendTokens = getSpacingLegendMatchTokens()
			const fieldsets = Array.from( root.querySelectorAll( 'fieldset.spacing-sizes-control' ) || [] )
			const spacingFieldsets = fieldsets.filter( ( fs ) => {
				const header = fs.querySelector( 'legend' )
				if ( ! header ) return false
				const text = ( header.textContent || '' ).trim().toLowerCase()
				return legendTokens.some( ( token ) => text.includes( token ) )
			} )
			if ( spacingFieldsets.length === 0 ) return null
			const visible = spacingFieldsets.find( ( fs ) => {
				try {
					return window.getComputedStyle( fs ).display !== 'none'
				} catch ( e ) {
					return true
				}
			} )
			return visible || spacingFieldsets[ 0 ]
		}

		const SpacingInspectorExtras = ( props ) => {
			const effectiveDevice = tbkktResponsiveEngineUsePreviewDevice( { useUiFallback: true, pollMs: 350 } )
			return el( ResponsiveSpacingSidesControls, Object.assign( {}, props, { effectiveDevice } ) )
		}

		const ResponsiveSpacingSidesControls = ( props ) => {
			const attrs = props.attributes || {}
			const setAttributes = props.setAttributes
			const isSelected = !! props.isSelected
			const clientId = props.clientId
			const [ portalReady, setPortalReady ] = useState( false )
			const [ desktopFieldsetReady, setDesktopFieldsetReady ] = useState( false )
			const portalTargetRef = useRef( null )
			const spacingFieldsetDeviceRootRef = useRef( null )
			const hiddenNodesRef = useRef( [] )
			const autoSeedDesktopRef = useRef( false )
			const prevHadDesktopSpacingRef = useRef( null )
			const attrsRef = useRef( attrs )
			const clientIdRef = useRef( clientId )
			const setAttributesRef = useRef( setAttributes )

			attrsRef.current = attrs
			clientIdRef.current = clientId
			setAttributesRef.current = setAttributes

			const effectiveDevice = props.effectiveDevice || 'desktop'
			const defaultPresetVarSlug = safeSlug(
				String( options.defaultPresetSlug != null ? options.defaultPresetSlug : '20' )
			)

			useEffect( () => {
				if ( ! isSelected || effectiveDevice !== 'desktop' || ! setAttributes ) return
				const nowHasDesktopSpacing = hasDesktopSpacingStyle( attrs )
				const prevHasDesktopSpacing = prevHadDesktopSpacingRef.current
				prevHadDesktopSpacingRef.current = nowHasDesktopSpacing
				if ( prevHasDesktopSpacing === null ) return
				if ( ! prevHasDesktopSpacing || nowHasDesktopSpacing ) return

				const updates = {}
				let hasUpdates = false
				;[ 'mobile', 'tablet' ].forEach( ( dev ) => {
					const cfg = getDeviceSideSlugConfig( dev )
					;[ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
						const slugKey = cfg[ side ]
						if ( slugKey && String( attrs[ slugKey ] != null ? attrs[ slugKey ] : '' ).trim() !== '' ) {
							updates[ slugKey ] = ''
							hasUpdates = true
						}
						const ckey = spacingCustomAttrKeyFor( side, dev )
						if ( String( attrs[ ckey ] != null ? attrs[ ckey ] : '' ).trim() !== '' ) {
							updates[ ckey ] = ''
							hasUpdates = true
						}
					} )
				} )
				if ( hasUpdates ) setAttributes( updates )
			}, [ isSelected, effectiveDevice, attrs, setAttributes ] )

			useEffect( () => {
				if (
					! isSelected ||
					effectiveDevice !== 'desktop' ||
					! desktopFieldsetReady ||
					! clientId ||
					! setAttributes
				) {
					return
				}
				if ( autoSeedDesktopRef.current ) return

				const dataSelect = wp.data && wp.data.select && wp.data.select( 'core/block-editor' )
				if ( dataSelect && typeof dataSelect.getSelectedBlockClientId === 'function' ) {
					if ( dataSelect.getSelectedBlockClientId() !== clientId ) return
				}

				const aFresh = tbkktGetBlockAttributesForSpacingSync( clientId, attrsRef.current )

				if ( hasDesktopSpacingStyle( aFresh ) ) {
					autoSeedDesktopRef.current = true
					return
				}

				if ( tbkktHasAnyResponsiveSpacingOverrideInAttrs( aFresh ) ) {
					autoSeedDesktopRef.current = true
					return
				}

				const currentStyle = aFresh.style && typeof aFresh.style === 'object'
					? aFresh.style
					: {}
				const currentSpacing =
					currentStyle.spacing && typeof currentStyle.spacing === 'object'
						? currentStyle.spacing
						: {}

				const nextStyle = Object.assign( {}, currentStyle, {
					spacing: Object.assign( {}, currentSpacing, {
						[ options.propertyKey ]:
							'var:preset|spacing|' + ( defaultPresetVarSlug || '20' ),
					} ),
				} )

				autoSeedDesktopRef.current = true
				setAttributes( { style: nextStyle } )
			}, [ isSelected, effectiveDevice, desktopFieldsetReady, clientId, setAttributes, defaultPresetVarSlug ] )

			useEffect( () => {
				const restore = () => {
					hiddenNodesRef.current.forEach( ( node ) => {
						if ( node ) node.style.display = ''
					} )
					hiddenNodesRef.current = []
				}
				restore()
				const root =
					document.querySelector( '.edit-post-sidebar' ) ||
					document.querySelector( '.interface-interface-skeleton__body' ) ||
					null
				if ( ! root ) return

				const syncUI = () => {
					restore()
					const prevFieldset = spacingFieldsetDeviceRootRef.current
					const chosen = findNativeSpacingSizesFieldset( root )
					if ( prevFieldset && prevFieldset !== chosen ) {
						tbkktEditorPreviewDeviceRemoveClassesFromElement( prevFieldset )
					}
					if ( ! chosen ) {
						if ( prevFieldset ) tbkktEditorPreviewDeviceRemoveClassesFromElement( prevFieldset )
						spacingFieldsetDeviceRootRef.current = null
						portalTargetRef.current = null
						setPortalReady( false )
						setDesktopFieldsetReady( false )
						return
					}
					spacingFieldsetDeviceRootRef.current = chosen
					tbkktResponsiveEngineMarkPanelHeader( {
						root: chosen,
						headerSelector: '.spacing-sizes-control__header, legend',
					} )
					let chosenIsVisible = false
					try {
						chosenIsVisible = window.getComputedStyle( chosen ).display !== 'none'
					} catch ( e ) {
						chosenIsVisible = true
					}
					if ( effectiveDevice === 'desktop' ) {
						tbkktEditorPreviewDeviceRemoveClassesFromElement( chosen )
						portalTargetRef.current = null
						setPortalReady( false )
						setDesktopFieldsetReady( chosenIsVisible )
						return
					}
					tbkktEditorPreviewDeviceApplyClassesToPanelRoot( chosen, effectiveDevice )
					setDesktopFieldsetReady( false )
					const container = chosen.querySelector( '.components-v-stack' ) || chosen
					let target = container.querySelector( '.tbkkt-panel-responsive-spacing-' + options.propertyKey + '-sides-target' )
					if ( ! target ) {
						target = document.createElement( 'div' )
						target.className = 'tbkkt-panel-responsive-spacing-' + options.propertyKey + '-sides-target'
						container.appendChild( target )
					}

					const toHide = Array.from( chosen.querySelectorAll( '.spacing-sizes-control__wrapper' ) || [] ).filter(
						( node ) => target && ! target.contains( node )
					)
					toHide.forEach( ( node ) => {
						if ( node ) node.style.display = 'none'
					} )

					const toggleButtons = Array.from( chosen.querySelectorAll( 'button' ) || [] ).filter( ( btn ) => {
						const t = ( btn.textContent || '' ).trim().toLowerCase()
						return t === 'axes' || t === 'sides' || t === 'ejes' || t === 'lados'
					} )
					// Only hide margin/padding *link* controls
					const anchorButtons = Array.from( chosen.querySelectorAll( 'button' ) || [] ).filter( ( btn ) => {
						if ( target && target.contains( btn ) ) return false
						const aria = ( btn.getAttribute( 'aria-label' ) || '' ).trim().toLowerCase()
						return (
							aria.includes( 'link' ) ||
							aria.includes( 'unlink' ) ||
							aria.includes( 'vinc' ) ||
							aria.includes( 'desvinc' ) ||
							aria.includes( 'enlace' ) ||
							aria.includes( 'ancla' )
						)
					} )
					toggleButtons.forEach( ( btn ) => {
						if ( btn ) btn.style.display = 'none'
					} )
					anchorButtons.forEach( ( btn ) => {
						if ( btn ) btn.style.display = 'none'
					} )

					hiddenNodesRef.current = toHide.concat( toggleButtons ).concat( anchorButtons )
					portalTargetRef.current = target
					setPortalReady( true )
				}

				syncUI()
				const t0 = window.setTimeout
					? window.setTimeout( syncUI, 0 )
					: null
				const t1 = window.setTimeout
					? window.setTimeout( syncUI, 50 )
					: null
				const intervalId = window.setInterval
					? window.setInterval( syncUI, 300 )
					: null
				return () => {
					if ( t0 ) window.clearTimeout( t0 )
					if ( t1 ) window.clearTimeout( t1 )
					if ( intervalId ) window.clearInterval( intervalId )
					restore()
					const fs = spacingFieldsetDeviceRootRef.current
					if ( fs ) tbkktEditorPreviewDeviceRemoveClassesFromElement( fs )
					spacingFieldsetDeviceRootRef.current = null
				}
			}, [ effectiveDevice ] )

			const presets = useMemo( () => getSpacingPresets(), [] )
			const presetSlugs = presets.map( ( p ) => p.slug )
			const max = presetSlugs.length
			const cfg = getDeviceSideSlugConfig( effectiveDevice )

			if ( effectiveDevice === 'desktop' || ! portalReady || ! portalTargetRef.current ) return null

			if ( !cfg.top && !cfg.right && !cfg.bottom && !cfg.left ) return null
			const valueFromSlug = ( slug ) => {
				if ( ! slug ) return 0
				const idx = presetSlugs.indexOf( safeSlug( slug ) )
				return idx === -1
					? 0
					: idx + 1
			}
			const slugFromValue = ( value ) => {
				const n = Number( value )
				if ( Number.isNaN( n ) || n < 0 ) return ''
				if ( n === 0 ) return '0'
				return presetSlugs[ n - 1 ] || ''
			}

			const marks = { 0: i18n[ options.defaultOptionKey ] }
			presets.forEach( ( preset, idx ) => {
				marks[ idx + 1 ] = preset.name
			} )

			const renderTooltip = ( rawValue ) => {
				const n = Math.round( Number( rawValue ) )
				if ( Number.isNaN( n ) || n <= 0 ) {
					return i18n[ options.defaultOptionKey ]
				}
				const preset = presets[ n - 1 ]
				return preset
					? preset.name
					: String( n )
			}

			const UnitControlComp = tbkktGetUnitControlComponent()

			const makeControl = ( side, label ) => {
				const attrKey = cfg[ side ]
				if ( ! attrKey ) return null
				const customKey = spacingCustomAttrKeyFor( side, effectiveDevice )
				const savedCustom = tbkktStyleValueSanitizeLength( attrs[ customKey ] || '' )
				const showCustom = !!savedCustom

				const presetControl = el( RangeControl, {
					label: label,
					hideLabelFromVision: true,
					className: 'spacing-sizes-control__range-control',
					value: valueFromSlug( attrs[ attrKey ] || '' ),
					min: 0,
					max,
					step: 1,
					__next40pxDefaultSize: true,
					__nextHasNoMarginBottom: true,
					marks,
					withInputField: false,
					renderTooltipContent: renderTooltip,
					onChange: ( nextValue ) => {
						const snapped = Math.max( 0, Math.min( max, Math.round( nextValue ) ) )
						setAttributes( {
							[ attrKey ]: slugFromValue( snapped ),
							[ customKey ]: '',
						} )
					},
				} )

				const onCustomToggle = ( checked ) => {
					if ( checked ) {
						const existing = tbkktStyleValueSanitizeLength( attrs[ customKey ] || '' )
						const nextVal = existing || '0px'
						setAttributes( {
							[ attrKey ]: '',
							[ customKey ]: nextVal,
						} )
					} else {
						setAttributes( { [ customKey ]: '' } )
					}
				}

				const customControl = UnitControlComp
					? el( UnitControlComp, {
						label: label,
						hideLabelFromVision: true,
						className: 'spacing-sizes-control__range-control tbkkt-panel-responsive-spacing-unit',
						value: attrs[ customKey ] != null ? String( attrs[ customKey ] ) : '',
						onChange: ( nextVal ) => {
							let raw = ''
							if ( typeof nextVal === 'string' ) {
								raw = nextVal
							} else if ( nextVal && typeof nextVal === 'object' ) {
								const v = nextVal.value != null
									? String( nextVal.value )
									: ''
								const u = nextVal.unit != null
									? String( nextVal.unit )
									: ''
								raw = u
									? v + u
									: v
							} else {
								raw = String( nextVal || '' )
							}
							const s = tbkktStyleValueSanitizeLength( raw )
							if ( ! s ) {
								setAttributes( { [ customKey ]: '', [ attrKey ]: '' } )
								return
							}
							setAttributes( { [ customKey ]: s, [ attrKey ]: '' } )
						},
						units: [
							{ value: 'px', label: 'px' },
							{ value: '%', label: '%' },
							{ value: 'em', label: 'em' },
							{ value: 'rem', label: 'rem' },
							{ value: 'vh', label: 'vh' },
							{ value: 'vw', label: 'vw' },
						],
					} )
					: el( RangeControl, {
						label: label,
						hideLabelFromVision: true,
						className: 'spacing-sizes-control__range-control',
						value: 0,
						min: 0,
						max: 1,
						step: 1,
						disabled: true,
					help: i18n.controlResponsiveSpacingUnavailable,
					} )

				return el(
					'div',
					{
						key: 'tbkkt-' + options.propertyKey + '-' + side + '-row-' + effectiveDevice,
						className:
							'spacing-sizes-control__wrapper tbkkt-panel-responsive-spacing-side-row tbkkt-panel-responsive-spacing-side-row-' +
							side,
					},
					el( 'span', {
						className: 'tbkkt-inspector-icon-marker tbkkt-inspector-icon-spacing-' + side,
						'aria-hidden': 'true',
					} ),
					el(
						'div',
						{ className: 'tbkkt-panel-responsive-spacing-side-row-main' },
						showCustom ? customControl : presetControl
					),
					el( Button, {
						className:
							'components-button is-compact tbkkt-panel-responsive-spacing-custom-value-button',
						variant: 'tertiary',
						size: 'small',
						icon: spacingCustomValueButtonIcon || undefined,
						onClick: () => onCustomToggle( ! showCustom ),
						'aria-label': i18n.custom,
						isPressed: showCustom,
					} )
				)
			}

			const resetUpdates = {}
			;[ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
				if ( cfg[ side ] ) resetUpdates[ cfg[ side ] ] = ''
				resetUpdates[ spacingCustomAttrKeyFor( side, effectiveDevice ) ] = ''
			} )

			const showSpacingReset = spacingDeviceHasResettabletbkktAttrs( attrs, effectiveDevice )

			const rows = [
				makeControl( 'top', i18n.top ),
				makeControl( 'right', i18n.right ),
				makeControl( 'bottom', i18n.bottom ),
				makeControl( 'left', i18n.left ),
				showSpacingReset
					? el(
						'div',
						{ key: 'tbkkt-reset-' + effectiveDevice },
						tbkktResetControlLinkRender( {
							el,
							Button,
							className: 'tbkkt-panel-responsive-spacing-reset',
							label: i18n[ options.resetKey ],
							onClick: () => setAttributes( resetUpdates ),
						} )
					)
					: null,
			].filter( Boolean )

			const contentStack = VStackComp
				? el( VStackComp, { spacing: 2 }, ...rows )
				: el( 'div', { className: 'components-flex components-flex-col components-h-stack' }, ...rows )

			return wp.element.createPortal(
				el(
					'div',
					{ className: 'tbkkt-panel-responsive-spacing-' + options.propertyKey },
					contentStack
				),
				portalTargetRef.current
			)
		}

		const register = () => {
			const responsiveAttributeDefs = {}
			;[ 'mobile', 'tablet' ].forEach( ( device ) => {
				const cfg = getDeviceSideSlugConfig( device )
				;[ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
					const attrKey = cfg[ side ]
					if ( attrKey ) responsiveAttributeDefs[ attrKey ] = { type: 'string', default: '' }
					responsiveAttributeDefs[ spacingCustomAttrKeyFor( side, device ) ] = { type: 'string', default: '' }
				} )
			} )
			tbkktResponsiveEngineRegisterAttributes( {
				addFilter,
				filterName: 'tbkkt/' + options.propertyKey + '-register-responsive-sides',
				isSupportedBlock,
				attributeDefs: responsiveAttributeDefs,
			} )

			addFilter(
				'editor.BlockEdit',
				'tbkkt/' + options.propertyKey + '-sides-controls',
				( BlockEditComponent ) => ( props ) => {
					if ( ! isSupportedBlock( props.name ) ) return el( BlockEditComponent, props )
					return el(
						wp.element.Fragment,
						{},
						el( BlockEditComponent, props ),
						el( InspectorControls, { group: 'styles' }, el( SpacingInspectorExtras, props ) )
					)
				}
			)

			const applySpacingSaveProps = ( props, attributes ) => {
				const extra = buildClasses( attributes )
				const spacingStyle = buildSpacingRenderStyle( attributes )
				const nextStyle = tbkktResponsiveEngineMergeStyle( props.style, spacingStyle )
				if ( extra.length === 0 && ! nextStyle ) return props
				const out = Object.assign( {}, props )
				if ( extra.length ) {
					const existingClass = props.className
						? props.className + ' '
						: ''
					out.className = existingClass + extra.join( ' ' )
				}
				if ( nextStyle ) out.style = nextStyle
				return out
			}

			// Editor canvas: classes and --tbkkt--* vars must share the same node (useBlockProps root).
			const applySpacingBlockListProps = ( props, attributes ) => {
				const extra = buildClasses( attributes )
				const spacingStyle = buildSpacingRenderStyle( attributes )
				const spacingKeys = Object.keys( spacingStyle || {} )
				const hasSpacingVars = spacingKeys.length > 0
				if ( extra.length === 0 && ! hasSpacingVars ) return props

				const baseWrapper = props.wrapperProps || {}
				const baseWrapperStyle =
					baseWrapper.style && typeof baseWrapper.style === 'object' && ! Array.isArray( baseWrapper.style )
						? baseWrapper.style
						: {}
				const mergedWrapperStyle = hasSpacingVars
					? tbkktResponsiveEngineMergeStyle( baseWrapperStyle, spacingStyle )
					: baseWrapperStyle
				const wrapperClassName = [
					baseWrapper.className,
					...extra,
				].filter( Boolean ).join( ' ' )

				const wrapperProps = Object.assign( {}, baseWrapper )
				if ( mergedWrapperStyle && Object.keys( mergedWrapperStyle ).length > 0 ) {
					wrapperProps.style = mergedWrapperStyle
				}
				if ( wrapperClassName ) {
					wrapperProps.className = wrapperClassName
				}

				return Object.assign( {}, props, { wrapperProps } )
			}

			tbkktResponsiveEngineRegisterSaveProps( {
				addFilter,
				filterName: 'tbkkt/' + options.propertyKey + '-sides-extra-props',
				isSupportedBlock,
				applySaveProps: applySpacingSaveProps,
			} )

			tbkktResponsiveEngineRegisterEditorBlockListProps( {
				el,
				addFilter,
				filterName: 'tbkkt/' + options.propertyKey + '-sides-editor-classes',
				isSupportedBlock,
				applyBlockListProps: applySpacingBlockListProps,
			} )
		}
		return { register }
	}
	return { createEngine: tbkktResponsiveSpacingCreateEngine }
}