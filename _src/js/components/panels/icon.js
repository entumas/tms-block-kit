// --------------------------------------------------
//	Components: Panels: Icon
// --------------------------------------------------


import { tbkktMediaControlRenderSlot } from '../controls/media.js'
import { tbkktIconsControlPickerModal } from '../controls/icons/picker-modal.js'
import { tbkktIconsApiFetchSvgTextById } from '../controls/icons/api.js'
import { tbkktAppearanceEditorPreviewMarkupGlue } from './appearance.js'
import {
	tbkktIconBuildVectorSrc,
	tbkktIconDefaultAttrMap,
	tbkktIconResolveSlugAndImageIdFromAttributes,
} from '../shared/icon.js'
import {
	TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
	tbkktInspectorPanelWrapSlotContent,
} from '../../infrastructure/inspector-panel-group.js'
import { tbkktAccessibilityPanelIsInUse } from './accessibility.js'

export { tbkktIconDefaultAttrMap }


const tbkktIconHasText = ( value ) => String( value || '' ).trim() !== ''

const tbkktIconResolveSourceType = ( attributes, imageId, sourceTypeAttr ) => (
	attributes[ sourceTypeAttr ] === 'image' || imageId > 0 ? 'image' : 'icon'
)

const tbkktIconApplyGraphicClassesToMarkup = (
	markupHtml,
	classTokens = 'tbkkt-icon-graphic tbkkt-icon-svg',
	targetTag = 'svg'
) => {
	const raw = String( markupHtml || '' ).trim()
	if ( raw === '' ) return raw
	const tag = String( targetTag || '' ).trim().toLowerCase()
	if ( ! tag || ! new RegExp( `<${ tag }\\b`, 'i' ).test( raw ) ) return raw
	const classText = String( classTokens || '' ).trim()
	if ( ! classText ) return raw

	let done = false
	const openingTagRegex = new RegExp( `<${ tag }(\\s[^>]*)?>`, 'i' )
	return raw.replace( openingTagRegex, ( full, attrs ) => {
		if ( done ) return full
		done = true
		const rest = attrs || ''
		const classMatch = rest.match( /\bclass\s*=\s*(["'])(.*?)\1/s )
		if ( classMatch ) {
			const quote = classMatch[ 1 ]
			const merged = `${ classMatch[ 2 ] } ${ classText }`.trim()
			const nextRest = rest.replace(
				/\bclass\s*=\s*(["'])(.*?)\1/s,
				`class=${ quote }${ merged }${ quote }`
			)
			return `<${ tag }${ nextRest }>`
		}
		return `<${ tag } class="${ classText }"${ rest }>`
	} )
}

export const tbkktIconApplyNoLinkColorSupportFilter = ( addFilterApi ) => {
	if ( typeof addFilterApi !== 'function' ) return
	addFilterApi(
		'blocks.registerBlockType',
		'tbkkt/icon-color-no-link',
		( settings, name ) => {
			if ( name !== 'tbkkt/icon' || ! settings.supports || ! settings.supports.color ) return settings

			const color = { ...settings.supports.color }
			if ( Object.prototype.hasOwnProperty.call( color, 'link' ) ) delete color.link

			const dc = { ...( color.__experimentalDefaultControls || {} ) }
			if ( Object.prototype.hasOwnProperty.call( dc, 'link' ) ) delete dc.link

			return {
				...settings,
				supports: {
					...settings.supports,
					color: {
						...color,
						__experimentalTextColorLabel: window.wp.i18n.__( 'Icon', 'tms-block-kit' ),
						__experimentalDefaultControls: dc,
					},
				},
			}
		}
	)
}

export const tbkktIconBuildPanelsInUseState = ( attributes ) => ( {
	isAccessibilityPanelInUse: tbkktAccessibilityPanelIsInUse( attributes, {
		accessibilityPanelMode: 'accessible',
		accessibleAttributeKeys: {
			decorative: 'isDecorative',
			label: 'iconLabel',
		},
	} ),
	isLinkPanelInUse:
		tbkktIconHasText( attributes.linkUrl )
		|| !! attributes.linkNewTab
		|| tbkktIconHasText( attributes.linkRel ),
} )

const tbkktIconIsEventTargetInsideOverlay = ( ev ) => {
	const target = ev && ev.target
	if ( ! target || typeof target.closest !== 'function' ) return false
	return Boolean( target.closest( '.tbkkt-panel-icon-preview-overlay' ) )
}

export const tbkktIconPickerProviderRender = ( { children } ) => {
	const { createElement: el, Fragment } = window.wp.element
	return el( Fragment, null, children )
}

const tbkktIconPanelPrefetchSvgIgnore = () => {
	// Best-effort warm cache after picking an icon; network or missing SVG is non-fatal.
}

export const tbkktIconUseInlineSvgMarkup = ( { slug, imageId } ) => {
	const { useState, useEffect, useRef } = window.wp.element
	const [ inlineSvgSlug, setInlineSvgSlug ] = useState( '' )
	const [ inlineSvgHtml, setInlineSvgHtml ] = useState( '' )
	const slugLiveRef = useRef( '' )
	slugLiveRef.current = slug

	useEffect( () => {
		if ( imageId > 0 ) {
			setInlineSvgHtml( '' )
			setInlineSvgSlug( '' )
			return
		}
		const wanted = slug
		let cancel = false
		;( async () => {
			try {
				const t = await tbkktIconsApiFetchSvgTextById( wanted )
				if ( cancel || slugLiveRef.current !== wanted ) return
				setInlineSvgSlug( wanted )
				setInlineSvgHtml( tbkktIconApplyGraphicClassesToMarkup( t ) )
			} catch ( e ) {
				if ( cancel || slugLiveRef.current !== wanted ) return
				setInlineSvgSlug( wanted )
				setInlineSvgHtml( '' )
			}
		} )()
		return () => {
			cancel = true
		}
	}, [ slug, imageId ] )

	return {
		inlineSvgSlug,
		inlineSvgHtml,
	}
}

const tbkktIconBuildPickerSelectPatch = async ( chosenSlug, onPrefetchError, attrMap ) => {
	const next = String( chosenSlug || '' ).trim()
	if ( ! next ) return null
	try {
		await tbkktIconsApiFetchSvgTextById( next )
	} catch ( e ) {
		if ( typeof onPrefetchError === 'function' ) onPrefetchError()
	}
	return {
		[ attrMap.slug ]: next,
		[ attrMap.sourceType ]: 'icon',
		[ attrMap.imageId ]: 0,
	}
}

const tbkktIconPanelBuildInspectorPreviewNode = ( {
	el,
	i18n,
	slug,
	imageId,
	inlineSvgSlug,
	inlineSvgHtml,
	appearanceSurfaces,
	svgBaseUrl,
	mergeOpeningTargetTag,
	applyInnerSurfaceToElementProps,
	openPicker,
} ) => {
	if ( imageId > 0 ) return false
	const vectorSrc = tbkktIconBuildVectorSrc( slug, svgBaseUrl )
	const vectorInlineRaw = inlineSvgSlug === slug && String( inlineSvgHtml || '' ).trim() !== ''
		? String( inlineSvgHtml ).trim()
		: ''
	let vectorInline = ''
	if ( vectorInlineRaw ) {
		const { innerStyle, innerClassName } = appearanceSurfaces
		vectorInline = ( ! Object.keys( innerStyle ).length && ! innerClassName )
			? vectorInlineRaw
			: mergeOpeningTargetTag( vectorInlineRaw, innerStyle, innerClassName, 'svg' )
	}

	return el(
		'div',
		{ className: 'tbkkt-panel-icon-selector-row' },
		el(
			'div',
			{
				className: 'tbkkt-panel-icon-preview-card',
				role: 'group',
				'aria-label': i18n.chooseIcon,
				tabIndex: 0,
				onClick: ( ev ) => {
					if ( tbkktIconIsEventTargetInsideOverlay( ev ) ) return
					openPicker()
				},
				onKeyDown: ( ev ) => {
					if ( ev.key === 'Enter' || ev.key === ' ' ) {
						if ( tbkktIconIsEventTargetInsideOverlay( ev ) ) return
						ev.preventDefault()
						openPicker()
					}
				},
			},
			el(
				'div',
				{ className: 'tbkkt-panel-icon-preview-visual' },
				vectorInline
					? el( 'span', {
						key: 'tbkkt-icon-insp-svg-' + slug,
						className: 'tbkkt-panel-icon-preview-svg',
						dangerouslySetInnerHTML: { __html: vectorInline },
					} )
					: vectorSrc
						? el( 'img', applyInnerSurfaceToElementProps(
							appearanceSurfaces,
							'tbkkt-icon-graphic tbkkt-icon-svg tbkkt-panel-icon-preview-svg',
							{
								key: 'tbkkt-icon-insp-img-' + slug,
								src: vectorSrc,
								alt: '',
								loading: 'eager',
								decoding: 'async',
								fetchPriority: 'high',
							}
						) )
						: el( 'span', { className: 'tbkkt-panel-icon-preview-placeholder' }, i18n.loading )
			),
			el(
				'div',
				{ className: 'tbkkt-panel-icon-preview-overlay' },
				el(
					'div',
					{ className: 'tbkkt-panel-icon-preview-actions' },
					el(
						'button',
						{
							type: 'button',
							className: 'tbkkt-panel-icon-preview-action',
							onClick: ( ev ) => {
								ev.stopPropagation()
								openPicker()
							},
						},
						i18n.replace
					)
				)
			)
		)
	)
}

const tbkktIconPanelBuildSetSourceTypeHandler = ( { setAttributes, attrMap } ) => ( next ) => {
	if ( next === 'icon' ) {
		setAttributes( { [ attrMap.imageId ]: 0, [ attrMap.sourceType ]: 'icon' } )
	} else {
		setAttributes( { [ attrMap.sourceType ]: 'image' } )
	}
}

const tbkktIconPanelBuildImageSelectHandler = ( { setAttributes, attrMap } ) => ( media ) => {
	if ( media && media.id ) setAttributes( { [ attrMap.imageId ]: media.id, [ attrMap.sourceType ]: 'image' } )
}

const tbkktIconPanelBuildImageRemoveHandler = ( { setAttributes, attrMap } ) => () => {
	setAttributes( { [ attrMap.imageId ]: 0, [ attrMap.sourceType ]: 'icon' } )
}

const tbkktIconPanelBuildResolvedApis = () => {
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
	const blockEditor = window.wp && window.wp.blockEditor
		? window.wp.blockEditor
		: {}
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	const toggleGroupControl =
		typeof components.ToggleGroupControl === 'function'
			? components.ToggleGroupControl
			: components.__experimentalToggleGroupControl
	const toggleGroupControlOption =
		typeof components.ToggleGroupControlOption === 'function'
			? components.ToggleGroupControlOption
			: components.__experimentalToggleGroupControlOption

	return {
		el: typeof elementApi.createElement === 'function' ? elementApi.createElement : null,
		Fragment: elementApi.Fragment,
		PanelBody: components.PanelBody,
		Button: components.Button,
		ToggleGroupControl: toggleGroupControl,
		ToggleGroupControlOption: toggleGroupControlOption,
		MediaUpload: blockEditor.MediaUpload,
		MediaUploadCheck: blockEditor.MediaUploadCheck,
		InspectorControls: blockEditor.InspectorControls,
	}
}

const tbkktIconPanelRenderSourceTypeControl = ( {
	el,
	Button,
	ToggleGroupControl,
	ToggleGroupControlOption,
	sourceType,
	onSourceTypeChange,
	labelIcon,
	labelImage,
} ) => {
	if ( ToggleGroupControl && ToggleGroupControlOption ) {
		return el(
			ToggleGroupControl,
			{
				className: 'tbkkt-button-group tbkkt-button-group-text tbkkt-button-group-text-mode',
				value: sourceType,
				isBlock: true,
				__next40pxDefaultSize: true,
				__nextHasNoMarginBottom: true,
				onChange: onSourceTypeChange,
			},
			el( ToggleGroupControlOption, { value: 'icon', label: labelIcon } ),
			el( ToggleGroupControlOption, { value: 'image', label: labelImage } )
		)
	}
	if ( ! Button ) return null
	return el(
		'div',
		{ className: 'tbkkt-button-group tbkkt-button-group-text tbkkt-button-group-text-mode' },
		el( Button, {
			variant: 'secondary',
			className: [ 'tbkkt-button-group-fallback-item', sourceType === 'icon' ? 'is-pressed' : '' ].filter( Boolean ).join( ' ' ),
			pressed: sourceType === 'icon',
			onClick: () => onSourceTypeChange( 'icon' ),
		}, labelIcon ),
		el( Button, {
			variant: 'secondary',
			className: [ 'tbkkt-button-group-fallback-item', sourceType === 'image' ? 'is-pressed' : '' ].filter( Boolean ).join( ' ' ),
			pressed: sourceType === 'image',
			onClick: () => onSourceTypeChange( 'image' ),
		}, labelImage )
	)
}

export const tbkktIconPanelRender = ( { attributes, setAttributes, i18n, attrMap = tbkktIconDefaultAttrMap, appearanceSurfaces = null, inspectorGroup } ) => {
	const { useMemo, useState } = window.wp.element
	const { useSelect } = window.wp.data
	const [ pickerOpen, setPickerOpen ] = useState( false )
	const openPicker = () => setPickerOpen( true )
	const closePicker = () => setPickerOpen( false )

	const {
		el,
		Fragment,
		PanelBody,
		Button,
		ToggleGroupControl,
		ToggleGroupControlOption,
		MediaUpload,
		MediaUploadCheck,
		InspectorControls,
	} = tbkktIconPanelBuildResolvedApis()

	const { slug, imageId } = tbkktIconResolveSlugAndImageIdFromAttributes(
		attributes,
		attrMap
	)
	const sourceType = tbkktIconResolveSourceType( attributes, imageId, attrMap.sourceType )

	const media = useSelect(
		( select ) => {
			if ( ! imageId ) return null
			return select( 'core' ).getEntityRecord( 'postType', 'attachment', imageId )
		},
		[ imageId ]
	)

	const { inlineSvgSlug, inlineSvgHtml } = tbkktIconUseInlineSvgMarkup( { slug, imageId } )

	const selectedImageUrl = media && media.source_url
		? media.source_url
		: ''
	const selectedImageName = media && media.title && media.title.rendered
		? media.title.rendered
		: ( media && media.filename ? media.filename : i18n.setImage )

	const iconPreviewNode = useMemo( () => {
		if ( ! el ) return null
		return tbkktIconPanelBuildInspectorPreviewNode( {
			el,
			i18n,
			slug,
			imageId,
			inlineSvgSlug,
			inlineSvgHtml,
			appearanceSurfaces,
			svgBaseUrl: window.tbkktIconsEditorData && window.tbkktIconsEditorData.svgBaseUrl,
			...tbkktAppearanceEditorPreviewMarkupGlue,
			openPicker,
		} )
	}, [
		el,
		i18n,
		slug,
		imageId,
		inlineSvgSlug,
		inlineSvgHtml,
		appearanceSurfaces,
	] )

	const onSourceTypeChange = useMemo(
		() => tbkktIconPanelBuildSetSourceTypeHandler( { setAttributes, attrMap } ),
		[ setAttributes, attrMap ]
	)
	const onImageSelect = useMemo(
		() => tbkktIconPanelBuildImageSelectHandler( { setAttributes, attrMap } ),
		[ setAttributes, attrMap ]
	)
	const onImageRemove = useMemo(
		() => tbkktIconPanelBuildImageRemoveHandler( { setAttributes, attrMap } ),
		[ setAttributes, attrMap ]
	)

	if ( ! el || ! PanelBody ) return null

	const sourceTypeControl = tbkktIconPanelRenderSourceTypeControl( {
		el,
		Button,
		ToggleGroupControl,
		ToggleGroupControlOption,
		sourceType,
		onSourceTypeChange,
		labelIcon: i18n.icon,
		labelImage: i18n.image,
	} )

	const canRenderImageSlot = Boolean( Button && MediaUpload && MediaUploadCheck )

	const imageModeMediaSlot = canRenderImageSlot
		? tbkktMediaControlRenderSlot( {
			el,
			Button,
			MediaUpload,
			MediaUploadCheck,
			className: 'tbkkt-panel-icon-media',
			allowedTypes: [ 'image' ],
			mediaId: imageId,
			mediaUrl: selectedImageUrl,
			displayName: selectedImageName,
			onSelect: onImageSelect,
			onRemove: onImageRemove,
			selectLabel: i18n.setImage,
			resetLabel: i18n.removeImage,
			replaceLabel: i18n.replace,
		} )
		: el( 'p', { className: 'tbkkt-inspector-help' }, i18n.controlMediaUnavailable )

	const imageModeBlock = Fragment
		? el(
			Fragment,
			null,
			imageModeMediaSlot,
			el( 'p', { className: 'tbkkt-inspector-help' }, i18n.panelIconImageMode )
		)
		: el(
			'div',
			{ className: 'tbkkt-panel-icon-image-mode' },
			imageModeMediaSlot,
			el( 'p', { className: 'tbkkt-inspector-help' }, i18n.panelIconImageMode )
		)

	const panelInner = el(
		PanelBody,
		{
			title: i18n.icon,
			initialOpen: true,
			className: 'tbkkt-panel tbkkt-panel-icon',
		},
		el(
			'div',
			{ className: 'tbkkt-panel-icon-source' },
			sourceTypeControl
		),
		sourceType === 'icon' && iconPreviewNode,
		sourceType === 'image' && imageModeBlock,
		el( tbkktIconsControlPickerModal, {
			isOpen: pickerOpen,
			onClose: closePicker,
			initialSlug: slug,
			onSelect: async ( chosenSlug ) => {
				const patch = await tbkktIconBuildPickerSelectPatch( chosenSlug, tbkktIconPanelPrefetchSvgIgnore, attrMap )
				if ( patch ) setAttributes( patch )
			},
			chooseIcon:         i18n.chooseIcon,
			insertIcon:         i18n.insertIcon,
			searchIcons:        i18n.searchIcons,
			search:             i18n.search,
			all:                i18n.all,
			loading:            i18n.loading,
			noIconResults:      i18n.controlIconPickerNoResults,
			preview:            i18n.preview,
			categories:         i18n.categories,
			closeAria:          i18n.close,
			pickerFilter:       i18n.controlIconPickerFilter,
			pickerLoadMore:     i18n.loadMore,
			pickerShowingCount: i18n.controlIconPickerCount,
		} )
	)

	return tbkktInspectorPanelWrapSlotContent(
		el,
		InspectorControls,
		TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
		inspectorGroup,
		panelInner
	)
}