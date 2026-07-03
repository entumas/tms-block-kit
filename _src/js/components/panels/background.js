// --------------------------------------------------
//	Components: Panels: Background
// --------------------------------------------------


import { tbkktRangeNumberUnitControlRender } from '../controls/range-number-unit.js'
import { tbkktResetControlLinkRender } from '../controls/reset-control-link.js'
import { tbkktColorControlRenderRow } from '../controls/color.js'
import { tbkktMediaControlRenderSlot } from '../controls/media.js'
import { tbkktBackgroundGetOverlayOpacityPercent } from '../shared/background.js'
import {
	TBKKT_INSPECTOR_PANEL_GROUP_STYLES,
	tbkktInspectorPanelWrapSlotContent,
} from '../../infrastructure/inspector-panel-group.js'


const tbkktBackgroundPanelBuildResolvedApis = () => {
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
	const blockEditor = window.wp && window.wp.blockEditor
		? window.wp.blockEditor
		: {}
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	return {
		PanelBody: components.PanelBody,
		Button: components.Button,
		Dropdown: components.Dropdown,
		ColorPalette: components.ColorPalette,
		RangeControl: components.RangeControl,
		SelectControl: components.SelectControl,
		ToggleControl: components.ToggleControl,
		TextControl: components.TextControl,
		MediaUpload: blockEditor.MediaUpload,
		MediaUploadCheck: blockEditor.MediaUploadCheck,
		InspectorControls: blockEditor.InspectorControls,
		el: elementApi.createElement,
		Fragment: elementApi.Fragment,
		useState: elementApi.useState,
		useEffect: elementApi.useEffect,
	}
}

const tbkktBackgroundPanelHasText = ( value ) => String( value || '' ).trim() !== ''

const tbkktBackgroundPanelResolvePaletteHex = ( palette, slug ) => {
	if ( ! slug ) return undefined
	const entry = palette.find( ( colorEntry ) => colorEntry && colorEntry.slug === slug )
	return entry && entry.color
		? entry.color
		: undefined
}

const tbkktBackgroundPanelResolveSlugFromPickerValue = ( palette, newColor ) => {
	if ( ! newColor ) return ''
	const raw = String( newColor )
	const varMatch = raw.match( /--wp--preset--color--([a-z0-9-]+)/i )
	if ( varMatch ) return varMatch[ 1 ]
	const lower = raw.toLowerCase()
	const entry = palette.find( ( colorEntry ) => colorEntry && String( colorEntry.color ).toLowerCase() === lower )
	return entry && entry.slug
		? entry.slug
		: ''
}

const tbkktBackgroundPanelGetMediaNameFromUrl = ( url, fallback ) => {
	const raw = String( url || '' ).trim()
	if ( ! raw ) return fallback
	const clean = raw.split( '?' )[ 0 ]
	const parts = clean.split( '/' )
	const file = parts.length
		? parts[ parts.length - 1 ]
		: ''
	return file || fallback
}

const tbkktBackgroundPanelResolveToggleControls = () => {
	const components = window.wp && window.wp.components
		? window.wp.components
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
		ToggleGroupControl: toggleGroupControl,
		ToggleGroupControlOption: toggleGroupControlOption,
	}
}

const tbkktBackgroundPanelRestoreDraftByType = (
	attributes,
	nextType,
	draftImage,
	draftVideo,
	setDraftImage,
	setDraftVideo
) => {
	const current = attributes.backgroundType || 'none'
	let imgDraft = draftImage
	let vidDraft = draftVideo

	if ( current === 'image' && nextType !== 'image' ) {
		imgDraft = {
			id: attributes.backgroundImageId || 0,
			url: attributes.backgroundImageUrl || '',
		}
		setDraftImage( imgDraft )
	}
	if ( current === 'video' && nextType !== 'video' ) {
		vidDraft = {
			id: attributes.backgroundVideoId || 0,
			url: attributes.backgroundVideoUrl || '',
			posterId: attributes.backgroundVideoPosterId || 0,
			posterUrl: attributes.backgroundVideoPosterUrl || '',
		}
		setDraftVideo( vidDraft )
	}

	return { imgDraft, vidDraft }
}

const tbkktBackgroundPanelIsInUse = ( attributes ) => {
	const hasText = tbkktBackgroundPanelHasText

	const backgroundImageNumericId =
		typeof attributes.backgroundImageId === 'number'
			? attributes.backgroundImageId
			: Number( attributes.backgroundImageId ) || 0
	const backgroundVideoNumericId =
		typeof attributes.backgroundVideoId === 'number'
			? attributes.backgroundVideoId
			: Number( attributes.backgroundVideoId ) || 0

	const imageSelected =
		backgroundImageNumericId > 0 || hasText( attributes.backgroundImageUrl )

	const videoSelected =
		backgroundVideoNumericId > 0 || hasText( attributes.backgroundVideoUrl )

	const overlayColorSelected = hasText( attributes.backgroundOverlayColorSlug )

	const overlayOpacity =
		typeof attributes.backgroundOverlayOpacity === 'number'
			? attributes.backgroundOverlayOpacity
			: undefined
	const overlayOpacitySelected =
		typeof overlayOpacity === 'number'
		&& ! Number.isNaN( overlayOpacity )
		&& overlayOpacity > 0

	return (
		imageSelected
		|| videoSelected
		|| overlayColorSelected
		|| overlayOpacitySelected
	)
}

export const tbkktBackgroundPanelRender = ( { attributes, setAttributes, themeColors, i18n, initialOpen, backgroundPanelMode, inspectorGroup } ) => {
	const {
		PanelBody,
		Button,
		Dropdown,
		ColorPalette,
		RangeControl,
		SelectControl,
		ToggleControl,
		TextControl,
		MediaUpload,
		MediaUploadCheck,
		InspectorControls,
		el,
		Fragment,
		useState,
		useEffect,
	} = tbkktBackgroundPanelBuildResolvedApis()
	if ( ! PanelBody || ! Button || ! Dropdown || ! ColorPalette || ! RangeControl || ! SelectControl || ! ToggleControl || ! TextControl || ! MediaUpload || ! MediaUploadCheck || ! el || ! Fragment || ! useState || ! useEffect ) return null

	const { ToggleGroupControl, ToggleGroupControlOption } = tbkktBackgroundPanelResolveToggleControls()
	if ( ! ToggleGroupControl || ! ToggleGroupControlOption ) return null
	const [ draftImage, setDraftImage ] = useState( { id: 0, url: '' } )
	const [ draftVideo, setDraftVideo ] = useState( { id: 0, url: '', posterId: 0, posterUrl: '' } )

	useEffect( () => {
		if ( backgroundPanelMode === 'image' || backgroundPanelMode === 'video' ) {
			const currentType = attributes.backgroundType || 'none'
			if ( currentType !== backgroundPanelMode ) {
				setAttributes( { backgroundType: backgroundPanelMode } )
			}
		}
	}, [ backgroundPanelMode ] )

	const bgType = attributes.backgroundType || 'none'
	const imageId = attributes.backgroundImageId || 0
	const videoId = attributes.backgroundVideoId || 0
	const videoPosterId = attributes.backgroundVideoPosterId || 0

	const selectedImageLabel = attributes.backgroundImageUrl || ''
	const selectedVideoLabel = attributes.backgroundVideoUrl || ''
	const selectedPosterLabel = attributes.backgroundVideoPosterUrl || ''
	const imageName = tbkktBackgroundPanelGetMediaNameFromUrl( selectedImageLabel, i18n.selectedImage )
	const videoName = tbkktBackgroundPanelGetMediaNameFromUrl( selectedVideoLabel, i18n.selectedVideo )
	const posterName = tbkktBackgroundPanelGetMediaNameFromUrl( selectedPosterLabel, i18n.selectedPoster )

	const overlayOpacity = typeof attributes.backgroundOverlayOpacity === 'number'
		? attributes.backgroundOverlayOpacity
		: undefined
	const overlayOpacityPercent = tbkktBackgroundGetOverlayOpacityPercent( overlayOpacity )
	const overlayColorSlug = attributes.backgroundOverlayColorSlug || ''
	const overlayColorPickerValue = tbkktBackgroundPanelResolvePaletteHex( themeColors, overlayColorSlug )
	const resetLabel = i18n.reset

	const tbkktBackgroundPanelHandleBackgroundTypeChange = ( nextType ) => {
		const drafts = tbkktBackgroundPanelRestoreDraftByType(
			attributes,
			nextType,
			draftImage,
			draftVideo,
			setDraftImage,
			setDraftVideo
		)

		const nextAttrs = { backgroundType: nextType }
		const imageUrlAttr = ( attributes.backgroundImageUrl || '' ).trim()
		const videoUrlAttr = ( attributes.backgroundVideoUrl || '' ).trim()

		if ( nextType === 'none' ) {
			nextAttrs.backgroundImageId = undefined
			nextAttrs.backgroundImageUrl = ''
			nextAttrs.backgroundVideoId = undefined
			nextAttrs.backgroundVideoUrl = ''
			nextAttrs.backgroundVideoPosterId = undefined
			nextAttrs.backgroundVideoPosterUrl = ''
		} else if ( nextType === 'image' ) {
			nextAttrs.backgroundVideoId = undefined
			nextAttrs.backgroundVideoUrl = ''
			nextAttrs.backgroundVideoPosterId = undefined
			nextAttrs.backgroundVideoPosterUrl = ''
			const useImageUrl = imageUrlAttr || ( drafts.imgDraft.url || '' ).trim()
			if ( useImageUrl ) {
				if ( imageUrlAttr ) {
					nextAttrs.backgroundImageId = attributes.backgroundImageId || undefined
					nextAttrs.backgroundImageUrl = attributes.backgroundImageUrl
				} else {
					nextAttrs.backgroundImageId = drafts.imgDraft.id || undefined
					nextAttrs.backgroundImageUrl = drafts.imgDraft.url
				}
			} else {
				nextAttrs.backgroundImageId = undefined
				nextAttrs.backgroundImageUrl = ''
			}
		} else if ( nextType === 'video' ) {
			nextAttrs.backgroundImageId = undefined
			nextAttrs.backgroundImageUrl = ''
			const useVideoUrl = videoUrlAttr || ( drafts.vidDraft.url || '' ).trim()
			if ( useVideoUrl ) {
				if ( videoUrlAttr ) {
					nextAttrs.backgroundVideoId = attributes.backgroundVideoId || undefined
					nextAttrs.backgroundVideoUrl = attributes.backgroundVideoUrl
					const posterUrl = ( attributes.backgroundVideoPosterUrl || '' ).trim()
					if ( posterUrl ) {
						nextAttrs.backgroundVideoPosterId = attributes.backgroundVideoPosterId || undefined
						nextAttrs.backgroundVideoPosterUrl = attributes.backgroundVideoPosterUrl
					} else {
						nextAttrs.backgroundVideoPosterId = undefined
						nextAttrs.backgroundVideoPosterUrl = ''
					}
				} else {
					nextAttrs.backgroundVideoId = drafts.vidDraft.id || undefined
					nextAttrs.backgroundVideoUrl = drafts.vidDraft.url
					const posterUrl = ( drafts.vidDraft.posterUrl || '' ).trim()
					if ( posterUrl ) {
						nextAttrs.backgroundVideoPosterId = drafts.vidDraft.posterId || undefined
						nextAttrs.backgroundVideoPosterUrl = drafts.vidDraft.posterUrl
					} else {
						nextAttrs.backgroundVideoPosterId = undefined
						nextAttrs.backgroundVideoPosterUrl = ''
					}
				}
			} else {
				nextAttrs.backgroundVideoId = undefined
				nextAttrs.backgroundVideoUrl = ''
				nextAttrs.backgroundVideoPosterId = undefined
				nextAttrs.backgroundVideoPosterUrl = ''
			}
		}
		setAttributes( nextAttrs )
	}

	const panelInner = el(
		PanelBody,
		{
			title: i18n.background,
			initialOpen: typeof initialOpen === 'boolean' ? initialOpen : tbkktBackgroundPanelIsInUse( attributes ),
			className: 'tbkkt-panel tbkkt-panel-background',
		},
		el(
			'div',
			{ className: 'tbkkt-panel-background' },
			! backgroundPanelMode
				? el(
					'div',
					{ className: 'tbkkt-panel-background-type' },
					el( 'div', { className: 'tbkkt-panel-background-type-options' },
						el(
							ToggleGroupControl,
							{
								className: 'tbkkt-button-group tbkkt-button-group-text',
								value: bgType,
								isBlock: true,
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
								onChange: ( nextType ) => tbkktBackgroundPanelHandleBackgroundTypeChange( nextType || 'none' ),
							},
				[
						{ value: 'none', label: i18n.none },
						{ value: 'image', label: i18n.image },
						{ value: 'video', label: i18n.video },
						].map( ( option ) => el( ToggleGroupControlOption, {
								key: option.value,
								value: option.value,
								label: option.label,
							} ) )
						)
					)
				)
				: null,
			( bgType === 'image' || backgroundPanelMode === 'image' )
				? el(
					'div',
					{ className: 'tbkkt-panel-background-media' },
					tbkktMediaControlRenderSlot( {
						el,
						Button,
						MediaUpload,
						MediaUploadCheck,
						className: 'tbkkt-panel-background-image-media',
					removeAriaLabel: i18n.removeMedia,
					allowedTypes: [ 'image' ],
					mediaId: imageId,
					mediaUrl: selectedImageLabel,
					displayName: imageName,
					onSelect: ( media ) => {
						const id = media && media.id
							? Number( media.id )
							: 0
						const url = media && media.url
							? media.url
							: ''
						setDraftImage( { id, url } )
						setAttributes( {
							backgroundImageId: id || undefined,
							backgroundImageUrl: url,
						} )
					},
					onRemove: () => {
						setDraftImage( { id: 0, url: '' } )
						setAttributes( { backgroundImageId: undefined, backgroundImageUrl: '' } )
					},
					selectLabel: i18n.setImage,
					} ),
					! attributes.backgroundImageLayer
						? el( Fragment, null,
							el( SelectControl, {
								label: i18n.objectFit,
								value: attributes.backgroundImageObjectFit || '',
								options: [
									{ label: i18n.default, value: '' },
									{ label: i18n.cover, value: 'cover' },
									{ label: i18n.contain, value: 'contain' },
									{ label: i18n.fill, value: 'fill' },
									{ label: i18n.none, value: 'none' },
									{ label: i18n.scaleDown, value: 'scale-down' },
								],
								onChange: ( value ) => setAttributes( { backgroundImageObjectFit: value } ),
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
							} ),
							el( SelectControl, {
								label: i18n.objectPosition,
								value: attributes.backgroundImageObjectPosition || '',
								options: [
									{ label: i18n.default, value: '' },
									{ label: i18n.top, value: 'top' },
									{ label: i18n.bottom, value: 'bottom' },
									{ label: i18n.left, value: 'left' },
									{ label: i18n.right, value: 'right' },
									{ label: i18n.center, value: 'center' },
									{ label: i18n.topLeft, value: 'top-left' },
									{ label: i18n.topRight, value: 'top-right' },
									{ label: i18n.bottomLeft, value: 'bottom-left' },
									{ label: i18n.bottomRight, value: 'bottom-right' },
								],
								onChange: ( value ) => setAttributes( { backgroundImageObjectPosition: value } ),
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
							} )
						)
						: null,
					el( ToggleControl, {
						label: i18n.panelBackgroundImageAsLayer,
						checked: !! attributes.backgroundImageLayer,
						onChange: ( value ) => setAttributes( { backgroundImageLayer: value } ),
						__next40pxDefaultSize: true,
						__nextHasNoMarginBottom: true,
					} ),
					attributes.backgroundImageLayer
						? el( Fragment, null,
							el( SelectControl, {
								label: i18n.backgroundRepeat,
								value: attributes.backgroundImageLayerRepeat || '',
								options: [
									{ label: i18n.default, value: '' },
									{ label: i18n.noRepeat, value: 'no-repeat' },
									{ label: i18n.repeat, value: 'repeat' },
									{ label: i18n.repeatX, value: 'repeat-x' },
									{ label: i18n.repeatY, value: 'repeat-y' },
									{ label: i18n.space, value: 'space' },
									{ label: i18n.round, value: 'round' },
								],
								onChange: ( value ) => setAttributes( { backgroundImageLayerRepeat: value } ),
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
							} ),
							el( SelectControl, {
								label: i18n.backgroundPosition,
								value: attributes.backgroundImageLayerPosition || '',
								options: [
									{ label: i18n.default, value: '' },
									{ label: i18n.top, value: 'top' },
									{ label: i18n.bottom, value: 'bottom' },
									{ label: i18n.left, value: 'left' },
									{ label: i18n.right, value: 'right' },
									{ label: i18n.center, value: 'center' },
									{ label: i18n.topLeft, value: 'top-left' },
									{ label: i18n.topRight, value: 'top-right' },
									{ label: i18n.bottomLeft, value: 'bottom-left' },
									{ label: i18n.bottomRight, value: 'bottom-right' },
								],
								onChange: ( value ) => setAttributes( { backgroundImageLayerPosition: value } ),
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
							} ),
							el( SelectControl, {
								label: i18n.backgroundSize,
								value: attributes.backgroundImageLayerSize || '',
								options: [
									{ label: i18n.default, value: '' },
									{ label: i18n.auto, value: 'auto' },
									{ label: i18n.cover, value: 'cover' },
									{ label: i18n.contain, value: 'contain' },
									{ label: i18n.custom, value: 'custom' },
								],
								onChange: ( value ) => {
									const nextAttrs = { backgroundImageLayerSize: value }
									if ( value !== 'custom' ) {
										nextAttrs.backgroundImageLayerSizeCustom = ''
									}
									setAttributes( nextAttrs )
								},
								__next40pxDefaultSize: true,
								__nextHasNoMarginBottom: true,
							} ),
							attributes.backgroundImageLayerSize === 'custom'
								? el( TextControl, {
									label: i18n.panelBackgroundLayerSizeCustom,
									value: attributes.backgroundImageLayerSizeCustom || '',
									onChange: ( value ) => setAttributes( { backgroundImageLayerSizeCustom: value } ),
									__next40pxDefaultSize: true,
									__nextHasNoMarginBottom: true,
								} )
								: null
						)
				: null,
				)
				: null,
			( bgType === 'video' || backgroundPanelMode === 'video' )
				? el(
					'div',
					{ className: 'tbkkt-panel-background-media' },
					tbkktMediaControlRenderSlot( {
						el,
						Button,
						MediaUpload,
						MediaUploadCheck,
						className: 'tbkkt-panel-background-video-media',
					removeAriaLabel: i18n.removeMedia,
					allowedTypes: [ 'video' ],
					mediaId: videoId,
					mediaUrl: selectedVideoLabel,
					displayName: videoName,
					onSelect: ( media ) => {
						const id = media && media.id
							? Number( media.id )
							: 0
						const url = media && media.url
							? media.url
							: ''
						setDraftVideo( ( prev ) => ( { ...prev, id, url } ) )
						setAttributes( {
							backgroundVideoId: id || undefined,
							backgroundVideoUrl: url,
						} )
					},
					onRemove: () => {
						setDraftVideo( ( prev ) => ( { ...prev, id: 0, url: '' } ) )
						setAttributes( { backgroundVideoId: undefined, backgroundVideoUrl: '' } )
					},
					selectLabel: i18n.setVideo,
					} ),
					tbkktMediaControlRenderSlot( {
						el,
						Button,
						MediaUpload,
						MediaUploadCheck,
						className: 'tbkkt-panel-background-video-poster-media',
					removeAriaLabel: i18n.removeMedia,
					allowedTypes: [ 'image' ],
					mediaId: videoPosterId,
					mediaUrl: selectedPosterLabel,
					displayName: posterName,
					onSelect: ( media ) => {
						const posterId = media && media.id
							? Number( media.id )
							: 0
						const posterUrl = media && media.url
							? media.url
							: ''
						setDraftVideo( ( prev ) => ( { ...prev, posterId, posterUrl } ) )
						setAttributes( {
							backgroundVideoPosterId: posterId || undefined,
							backgroundVideoPosterUrl: posterUrl,
						} )
					},
					onRemove: () => {
						setDraftVideo( ( prev ) => ( { ...prev, posterId: 0, posterUrl: '' } ) )
						setAttributes( { backgroundVideoPosterId: undefined, backgroundVideoPosterUrl: '' } )
					},
					selectLabel: i18n.setPoster,
					} )
				)
				: null,
			( bgType === 'image' || bgType === 'video' || backgroundPanelMode === 'image' || backgroundPanelMode === 'video' )
				? el(
					'div',
					{ className: 'tbkkt-panel-background-overlay' },
					el( 'p', { className: 'tbkkt-inspector-item-title tbkkt-panel-background-overlay-title' }, i18n.overlay ),
					tbkktColorControlRenderRow( {
						el,
						Button,
						Dropdown,
						ColorPalette,
						className: 'tbkkt-panel-background-overlay-color',
						resetLabel,
						colors: themeColors,
						valueHex: overlayColorPickerValue,
						toggleAriaLabel: i18n.color,
						onChange: ( newColor ) => {
							if ( ! newColor ) {
								setAttributes( { backgroundOverlayColorSlug: '' } )
								return
							}
							const slug = tbkktBackgroundPanelResolveSlugFromPickerValue( themeColors, newColor )
							setAttributes( { backgroundOverlayColorSlug: slug } )
						},
						onReset: () => setAttributes( { backgroundOverlayColorSlug: '' } ),
					} ),
					el(
						'div',
						{ className: 'tbkkt-panel-background-overlay-opacity' },
						tbkktRangeNumberUnitControlRender( {
							el,
							RangeControl,
							className: 'tbkkt-panel-background-overlay-opacity-control',
							label: i18n.overlayOpacity,
							value: overlayOpacityPercent,
							min: 0,
							max: 100,
							step: 5,
							onValueChange: ( next ) => setAttributes( {
								backgroundOverlayOpacity: typeof next === 'number' ? next / 100 : undefined,
							} ),
						} ),
						typeof attributes.backgroundOverlayOpacity === 'number'
							? tbkktResetControlLinkRender( {
								el,
								Button,
								className: 'tbkkt-panel-background-overlay-opacity-reset',
								label: resetLabel,
								onClick: () => setAttributes( { backgroundOverlayOpacity: undefined } ),
							} )
							: null
					)
				)
				: null
		)
	)

	return tbkktInspectorPanelWrapSlotContent(
		el,
		InspectorControls,
		TBKKT_INSPECTOR_PANEL_GROUP_STYLES,
		inspectorGroup,
		panelInner
	)
}