// --------------------------------------------------
//	Native extensions: Responsive font size
// --------------------------------------------------


import {
	tbkktEditorPreviewDeviceRemoveClassesFromElement,
	tbkktEditorPreviewDeviceApplyClassesToPanelRoot,
} from '../infrastructure/editor-preview-device.js'
import {
	tbkktResponsiveEngineMergeStyle,
	tbkktResponsiveEngineRegisterAttributes,
	tbkktResponsiveEngineRegisterSaveProps,
	tbkktResponsiveEngineRegisterEditorBlockListProps,
	tbkktResponsiveEngineUsePreviewDevice,
	tbkktResponsiveEngineMarkPanelHeader,
} from '../infrastructure/responsive-engine.js'
import { tbkktResetControlLinkRender } from '../components/controls/reset-control-link.js'
import { tbkktStyleValueSanitizeLength } from '../utils/style-values.js'


;( () => {
	'use strict'

	const el = wp.element.createElement
	const { addFilter } = wp.hooks
	const { InspectorControls } = wp.blockEditor
	const { FontSizePicker, Button } = wp.components
	const { useEffect, useRef } = wp.element
	const i18n = window.tbkktI18n || {}

	const safeFontSizeSlug = ( slug ) =>
		String( slug )
			.toLowerCase()
			.replace( /[^a-z0-9\-]/g, '' )

	const findFontSizePickerDeviceRoot = ( start ) => {
		if ( ! start ) return null
		let n = start
		while ( n && n !== document.body ) {
			if ( n.querySelector && n.querySelector( '.components-font-size-picker__header' ) ) return n
			n = n.parentElement
		}
		return start
	}

	const buildFontSizeClasses = ( attributes, slugAttrByDevice ) => {
		const classes = []
		Object.keys( slugAttrByDevice || {} ).forEach( ( device ) => {
			const slugAttr = slugAttrByDevice[ device ]
			if ( ! slugAttr ) return
			if ( device === 'mobile' && tbkktStyleValueSanitizeLength( attributes && attributes.tbkktCustomFontSizeMobile ) ) return
			if ( device === 'tablet' && tbkktStyleValueSanitizeLength( attributes && attributes.tbkktCustomFontSizeTablet ) ) return

			if ( attributes && attributes[ slugAttr ] ) {
				const safeSlug = safeFontSizeSlug( attributes[ slugAttr ] )
				if ( safeSlug ) {
					classes.push( 'tbkkt-has-' + safeSlug + '-font-size-' + device )
				}
			}
		} )
		return classes
	}

	const buildFontSizePresetStyle = ( attributes, slugAttrByDevice ) => {
		const style = {}
		Object.keys( slugAttrByDevice || {} ).forEach( ( device ) => {
			const slugAttr = slugAttrByDevice[ device ]
			if ( ! slugAttr ) return
			if ( device === 'mobile' && tbkktStyleValueSanitizeLength( attributes && attributes.tbkktCustomFontSizeMobile ) ) return
			if ( device === 'tablet' && tbkktStyleValueSanitizeLength( attributes && attributes.tbkktCustomFontSizeTablet ) ) return

			const slug = safeFontSizeSlug( attributes && attributes[ slugAttr ] ? attributes[ slugAttr ] : '' )
			if ( ! slug ) return

			style[ '--tbkkt--preset--font-size--' + slug + '--' + device ] = 'var(--wp--preset--font-size--' + slug + ')'
		} )
		return style
	}

	const buildFontSizeCustomExtras = ( attributes ) => {
		const classes = []
		const style = {}
		const tablet = tbkktStyleValueSanitizeLength( attributes && attributes.tbkktCustomFontSizeTablet )
		const mobile = tbkktStyleValueSanitizeLength( attributes && attributes.tbkktCustomFontSizeMobile )
		if ( tablet ) {
			style[ '--tbkkt--font-size--tablet' ] = tablet
			classes.push( 'tbkkt-has-custom-font-size-tablet' )
		}
		if ( mobile ) {
			style[ '--tbkkt--font-size--mobile' ] = mobile
			classes.push( 'tbkkt-has-custom-font-size-mobile' )
		}
		return { classes, style }
	}

	const buildFontSizeRenderStyle = ( attributes, slugAttrByDevice ) =>
		tbkktResponsiveEngineMergeStyle(
			buildFontSizePresetStyle( attributes, slugAttrByDevice ),
			buildFontSizeCustomExtras( attributes ).style
		)

	const getFontSizes = () => {
		if ( ! wp.data || ! wp.data.select ) return []
		const settings =
			wp.data.select( 'core/block-editor' ) &&
			wp.data.select( 'core/block-editor' ).getSettings
				? wp.data.select( 'core/block-editor' ).getSettings()
				: null
		return ( settings && settings.fontSizes ) || []
	}

	const tbkktResponsiveFontSizeCreateEngine = ( config ) => {
		const supportedBlocks = ( config && config.supportedBlocks ) || []
		const sizeAttrByDevice = ( config && config.sizeAttrByDevice ) || {}
		const slugAttrByDevice = ( config && config.slugAttrByDevice ) || {}
		const isSupportedBlock = ( name ) => supportedBlocks.indexOf( name ) !== -1

		const tmsResponsiveFontSizeDeviceControls = ( props ) => {
			const attrs = props.attributes
			const setAttributes = props.setAttributes

			if ( ! FontSizePicker || ! wp.data || ! wp.data.select || ! wp.data.subscribe ) {
				return el(
					'p',
					{ className: 'tbkkt-panel-responsive-font-size-note' },
					i18n.panelResponsiveFontSizeUnavailable
				)
			}

			const device = tbkktResponsiveEngineUsePreviewDevice( { useUiFallback: false } )
			const fontSizePickerWrapperRef = useRef( null )
			// Map to restore original `display` even if we re-run hiding logic multiple times
			const hiddenFieldsetsRef = useRef( new Map() )

			// Visual substitution: hide the native FontSizePicker UI on mobile/tablet
			useEffect(
				() => {
					const restore = () => {
						hiddenFieldsetsRef.current.forEach( ( previousDisplay, node ) => {
							if ( node ) {
								node.style.display = previousDisplay
							}
						} )
						hiddenFieldsetsRef.current.clear()
					}

					if ( device === 'desktop' ) {
						restore()
						return undefined
					}

					const fontSizePickerWrapperEl = fontSizePickerWrapperRef.current
					if ( ! fontSizePickerWrapperEl ) return undefined

					// Scope to the same panel to avoid affecting other controls
					const panel = fontSizePickerWrapperEl.closest( '.components-panel__body' ) || fontSizePickerWrapperEl.parentElement
					if ( ! panel || ! panel.querySelectorAll ) return undefined

					const applyHide = () => {
						const fieldsets = panel.querySelectorAll( 'fieldset' )
						fieldsets.forEach( ( fieldset ) => {
							// Never hide the FontSizePicker wrapper we control
							if ( fontSizePickerWrapperEl.contains( fieldset ) ) return

							// Heuristic: FontSizePicker renders a toggle group or a select inside
							const hasPickerUi =
								fieldset.querySelector( '.components-toggle-group-control' ) ||
								fieldset.querySelector( '.components-custom-select-control' )

							if ( ! hasPickerUi ) return
							if ( hiddenFieldsetsRef.current.has( fieldset ) ) return

							hiddenFieldsetsRef.current.set( fieldset, fieldset.style.display )
							fieldset.style.display = 'none'
						} )
					}

					// First change sometimes happens before the DOM finishes updating; re-apply next frames
					restore()
					applyHide()

					// Re-apply shortly after the device switch so the editor has finished re-rendering
					const timeoutIdA = window.setTimeout
						? window.setTimeout( applyHide, 0 )
						: null
					const timeoutIdB = window.setTimeout
						? window.setTimeout( applyHide, 16 )
						: null
					const timeoutIdC = window.setTimeout
						? window.setTimeout( applyHide, 60 )
						: null

					return () => {
						if ( timeoutIdA ) window.clearTimeout( timeoutIdA )
						if ( timeoutIdB ) window.clearTimeout( timeoutIdB )
						if ( timeoutIdC ) window.clearTimeout( timeoutIdC )
						restore()
					}
				},
				[ device ]
			)

			// Device classes on the real root that wraps the native picker header (not only our inner wrapper)
			useEffect(
				() => {
					let previousRoot = null
					const syncRoot = () => {
						const wrapper = fontSizePickerWrapperRef.current
						if ( ! wrapper ) return

						const root = findFontSizePickerDeviceRoot( wrapper )
						if ( ! root || ! root.classList ) return

						if ( previousRoot && previousRoot !== root ) {
							tbkktEditorPreviewDeviceRemoveClassesFromElement( previousRoot )
						}
						previousRoot = root

						tbkktResponsiveEngineMarkPanelHeader( {
							root,
							headerSelector: '.components-font-size-picker__header, legend',
						} )
						tbkktEditorPreviewDeviceApplyClassesToPanelRoot( root, device )
					}

					syncRoot()
					const timeoutIdA = window.setTimeout
						? window.setTimeout( syncRoot, 0 )
						: null
					const timeoutIdB = window.setTimeout
						? window.setTimeout( syncRoot, 16 )
						: null
					const timeoutIdC = window.setTimeout
						? window.setTimeout( syncRoot, 60 )
						: null
					const timeoutIdD = window.setTimeout
						? window.setTimeout( syncRoot, 200 )
						: null
					const intervalId = window.setInterval
						? window.setInterval( syncRoot, 400 )
						: null

					return () => {
						if ( timeoutIdA ) window.clearTimeout( timeoutIdA )
						if ( timeoutIdB ) window.clearTimeout( timeoutIdB )
						if ( timeoutIdC ) window.clearTimeout( timeoutIdC )
						if ( timeoutIdD ) window.clearTimeout( timeoutIdD )
						if ( intervalId ) window.clearInterval( intervalId )
						if ( previousRoot ) tbkktEditorPreviewDeviceRemoveClassesFromElement( previousRoot )
					}
				},
				[ device ]
			)

			const sizeAttr = device === 'mobile'
				? sizeAttrByDevice.mobile
				: device === 'tablet'
					? sizeAttrByDevice.tablet
					: null
			const slugAttr = sizeAttr
				? sizeAttr + 'Slug'
				: ''
			const customFontAttr =
				device === 'tablet'
					? 'tbkktCustomFontSizeTablet'
					: device === 'mobile'
						? 'tbkktCustomFontSizeMobile'
						: ''
			const clearResponsiveMobileFontSize = () => {
				setAttributes( {
					fontSizeMobile: '',
					fontSizeMobileSlug: '',
					tbkktCustomFontSizeMobile: '',
				} )
			}
			const clearResponsiveTabletFontSize = () => {
				setAttributes( {
					fontSizeTablet: '',
					fontSizeTabletSlug: '',
					tbkktCustomFontSizeTablet: '',
				} )
			}
			const clearResponsiveFontSize = () => {
				clearResponsiveMobileFontSize()
				clearResponsiveTabletFontSize()
			}
			// Native desktop typography: preset slug `fontSize` and optional custom `style.typography.fontSize`
			const desktopFontTypographyHasOverride = ( attrsObj ) => {
				const a = attrsObj || {}
				if ( a.fontSize != null && String( a.fontSize ).trim() !== '' ) return true
				const currentStyle = a.style
				if (
					! currentStyle ||
					typeof currentStyle !== 'object' ||
					! currentStyle.typography ||
					typeof currentStyle.typography !== 'object'
				) return false
				const fs = currentStyle.typography.fontSize
				return fs != null && String( fs ).trim() !== ''
			}

			const tabletFontHasOverride = ( attrsObj ) => {
				const a = attrsObj || {}
				return String( a.fontSizeTablet || '' ).trim() !== ''
					|| String( a.fontSizeTabletSlug || '' ).trim() !== ''
					|| !! tbkktStyleValueSanitizeLength( a.tbkktCustomFontSizeTablet )
			}

			const mobileFontHasOverride = ( attrsObj ) => {
				const a = attrsObj || {}
				return String( a.fontSizeMobile || '' ).trim() !== ''
					|| String( a.fontSizeMobileSlug || '' ).trim() !== ''
					|| !! tbkktStyleValueSanitizeLength( a.tbkktCustomFontSizeMobile )
			}

			const clearResponsiveDesktopFontSize = () => {
				const updates = { fontSize: undefined }
				const currentStyle = attrs.style
				if (
					currentStyle &&
					typeof currentStyle === 'object' &&
					currentStyle.typography &&
					typeof currentStyle.typography === 'object'
				) {
					const typography = Object.assign( {}, currentStyle.typography )
					delete typography.fontSize
					if ( Object.keys( typography ).length > 0 ) {
						updates.style = Object.assign( {}, currentStyle, { typography: typography } )
					} else {
						const restStyle = Object.assign( {}, currentStyle )
						delete restStyle.typography
						updates.style =
							Object.keys( restStyle ).length > 0 ? restStyle : undefined
					}
				}
				setAttributes( updates )
			}
			let pickerValue = sizeAttr && attrs[ sizeAttr ]
				? attrs[ sizeAttr ]
				: undefined
			if ( sizeAttr && customFontAttr ) {
				const customSan = tbkktStyleValueSanitizeLength( attrs[ customFontAttr ] )
				if ( customSan ) pickerValue = customSan
			}
			const fontSizes = sizeAttr
				? getFontSizes()
				: []
			let resetControl = null
			if ( sizeAttr ) {
				const showResponsiveFontReset = device === 'tablet'
					? tabletFontHasOverride( attrs )
					: mobileFontHasOverride( attrs )
				if ( showResponsiveFontReset ) {
					resetControl = tbkktResetControlLinkRender( {
						el,
						Button,
						className: 'tbkkt-panel-responsive-font-size-reset',
						label: i18n.reset,
						onClick: device === 'tablet' ? clearResponsiveTabletFontSize : clearResponsiveMobileFontSize,
					} )
				}
			} else if ( device === 'desktop' && desktopFontTypographyHasOverride( attrs ) ) {
				resetControl = tbkktResetControlLinkRender( {
					el,
					Button,
					className: 'tbkkt-panel-responsive-font-size-reset',
					label: i18n.reset,
					onClick: clearResponsiveDesktopFontSize,
				} )
			}

			let pickerControl = null
			if ( sizeAttr ) {
				if ( ! Array.isArray( fontSizes ) || fontSizes.length === 0 ) {
					pickerControl = el(
						'p',
						{ className: 'tbkkt-panel-responsive-font-size-note' },
						i18n.panelResponsiveFontSizeNoSizes
					)
				} else {
					pickerControl = el( FontSizePicker, {
						key: 'tbkkt-fontsize-' + device,
						fontSizes: fontSizes,
						value: pickerValue,
						withSlider: false,
						withReset: false,
						disableCustomFontSizes: false,
						onChange: ( nextValue, selectedItem ) => {
							if ( nextValue === undefined || nextValue === null || nextValue === '' ) {
								if ( device === 'tablet' ) clearResponsiveTabletFontSize()
								else clearResponsiveMobileFontSize()
								return
							}

							let resolvedSize = selectedItem && typeof selectedItem.size !== 'undefined'
								? selectedItem.size
								: undefined

							if ( typeof resolvedSize === 'undefined' ) {
								if ( typeof nextValue === 'string' ) {
									const bySize = fontSizes.find( ( fs ) => fs.size === nextValue )
									const bySlug = fontSizes.find( ( fs ) => fs.slug === nextValue )
									resolvedSize =
										( bySize && bySize.size ) || ( bySlug && bySlug.size ) || nextValue
								} else {
									resolvedSize = nextValue
								}
							}

							let resolvedSlug = selectedItem && typeof selectedItem.slug !== 'undefined'
								? selectedItem.slug
								: ''

							if ( ! resolvedSlug ) {
								const sizeKey = typeof resolvedSize === 'string'
									? resolvedSize
									: String( resolvedSize )
								const bySize = fontSizes.find( ( fs ) => String( fs.size ) === sizeKey )
								const bySlug = fontSizes.find( ( fs ) => fs.slug === sizeKey )
								resolvedSlug = ( bySize && bySize.slug ) || ( bySlug && bySlug.slug ) || ''
							}

							const isReset = resolvedSize === undefined || resolvedSize === null || resolvedSize === ''

							if ( isReset ) {
								if ( device === 'tablet' ) clearResponsiveTabletFontSize()
								else clearResponsiveMobileFontSize()
								return
							}

							if ( resolvedSlug ) {
								setAttributes( {
									[ sizeAttr ]: resolvedSize,
									[ slugAttr ]: resolvedSlug,
									[ customFontAttr ]: '',
								} )
								return
							}

							const sizeStr = typeof resolvedSize === 'string'
								? resolvedSize
								: String( resolvedSize )
							const sanitized = tbkktStyleValueSanitizeLength( sizeStr )
							if ( ! sanitized ) {
								if ( device === 'tablet' ) clearResponsiveTabletFontSize()
								else clearResponsiveMobileFontSize()
								return
							}
							setAttributes( {
								[ sizeAttr ]: '',
								[ slugAttr ]: '',
								[ customFontAttr ]: sanitized,
							} )
						},
					} )
				}
			}

			return el(
				'div',
				{
					className: 'tbkkt-panel-responsive-font-size-picker',
					ref: fontSizePickerWrapperRef,
				},
				pickerControl,
				resetControl
			)
		}

		const register = () => {
			// Register responsive font attributes on the client side
			// This is critical so Gutenberg serializes them when saving the block
			tbkktResponsiveEngineRegisterAttributes( {
				addFilter,
				filterName: 'tbkkt/font-size-register-responsive-fonts',
				isSupportedBlock,
				attributeDefs: {
					fontSizeMobile: { type: 'string', default: '' },
					fontSizeMobileSlug: { type: 'string', default: '' },
					fontSizeTablet: { type: 'string', default: '' },
					fontSizeTabletSlug: { type: 'string', default: '' },
					tbkktCustomFontSizeTablet: { type: 'string', default: '' },
					tbkktCustomFontSizeMobile: { type: 'string', default: '' },
				},
			} )

			addFilter( 'editor.BlockEdit', 'tbkkt/font-size-controls', ( BlockEditComponent ) => ( props ) => {
				if ( ! isSupportedBlock( props.name ) ) {
					return el( BlockEditComponent, props )
				}

				return el(
					wp.element.Fragment,
					{},
					el( BlockEditComponent, props ),
					el(
						InspectorControls,
						{ group: 'typography' },
						el( tmsResponsiveFontSizeDeviceControls, props )
					)
				)
			} )

			const buildClasses = ( attributes ) =>
				buildFontSizeClasses( attributes, slugAttrByDevice )

			const applyFontSizeSaveProps = ( props, attributes ) => {
				const presetClasses = buildClasses( attributes )
				const custom = buildFontSizeCustomExtras( attributes )
				const allClasses = presetClasses.concat( custom.classes )
				const fontSizeStyle = buildFontSizeRenderStyle( attributes, slugAttrByDevice )
				const nextStyle = tbkktResponsiveEngineMergeStyle( props.style, fontSizeStyle )
				if ( allClasses.length === 0 && ! nextStyle ) return props

				const out = Object.assign( {}, props )
				if ( allClasses.length ) {
					const existingClass = props.className
						? props.className + ' '
						: ''
					out.className = existingClass + allClasses.join( ' ' )
				}
				if ( nextStyle ) out.style = nextStyle
				return out
			}

			// Editor canvas: typography reaches the block root (e.g. RichText <p>) via wrapperProps.style
			// Top-level props.style on BlockListBlock does not; same pattern as position.js
			const applyFontSizeBlockListProps = ( props, attributes ) => {
				const presetClasses = buildClasses( attributes )
				const custom = buildFontSizeCustomExtras( attributes )
				const allClasses = presetClasses.concat( custom.classes )
				const fontSizeStyle = buildFontSizeRenderStyle( attributes, slugAttrByDevice )
				const fontSizeKeys = Object.keys( fontSizeStyle || {} )
				const hasFontSizeVars = fontSizeKeys.length > 0

				if ( allClasses.length === 0 && ! hasFontSizeVars ) return props

				const out = Object.assign( {}, props )
				if ( allClasses.length ) {
					const existingClass = props.className
						? props.className + ' '
						: ''
					out.className = existingClass + allClasses.join( ' ' )
				}
				if ( hasFontSizeVars ) {
					const baseWrapper = props.wrapperProps || {}
					const baseWrapperStyle =
						baseWrapper.style && typeof baseWrapper.style === 'object' && ! Array.isArray( baseWrapper.style )
							? baseWrapper.style
							: {}
					const mergedWrapperStyle = tbkktResponsiveEngineMergeStyle( baseWrapperStyle, fontSizeStyle )
					out.wrapperProps = Object.assign(
						{},
						baseWrapper,
						mergedWrapperStyle ? { style: mergedWrapperStyle } : {}
					)
				}
				return out
			}

			tbkktResponsiveEngineRegisterSaveProps( {
				addFilter,
				filterName: 'tbkkt/font-size-extra-props',
				isSupportedBlock,
				applySaveProps: applyFontSizeSaveProps,
			} )

			// Ensure the editor preview updates immediately (canvas uses BlockListBlock wrapper)
			tbkktResponsiveEngineRegisterEditorBlockListProps( {
				el,
				addFilter,
				filterName: 'tbkkt/font-size-editor-classes',
				isSupportedBlock,
				applyBlockListProps: applyFontSizeBlockListProps,
			} )
		}

		return {
			register: register,
		}
	}

	window.tbkktFontSizeEngine = {
		createEngine: tbkktResponsiveFontSizeCreateEngine,
	}
} )()