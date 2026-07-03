// --------------------------------------------------
//	Block: Overlay toggle: Editor.js
// --------------------------------------------------


import { tbkktAccessibilityPanelRender } from '../../js/components/panels/accessibility.js'
import {
	tbkktAppearanceBuildWrapperSurfaceProps,
	tbkktAppearanceEditorUseSurfaceIntegration,
	tbkktAppearancePanelRenderResponsiveSizeRotation,
} from '../../js/components/panels/appearance.js'
import {
	tbkktHoverColorPanelBuildInspectorProps,
	tbkktHoverColorBuildSurfaceProps,
	tbkktHoverColorPanelIsInUse,
	tbkktHoverColorPanelRender,
} from '../../js/components/panels/hover-color.js'
import {
	tbkktIconApplyNoLinkColorSupportFilter,
	tbkktIconBuildPanelsInUseState,
	tbkktIconPanelRender,
	tbkktIconPickerProviderRender,
	tbkktIconUseInlineSvgMarkup,
} from '../../js/components/panels/icon.js'
import { tbkktIconCanvasRender } from '../../js/components/canvas/icon.js'
import { tbkktIconResolveSlugAndImageIdFromAttributes } from '../../js/components/shared/icon.js'
import { tbkktBlockEditorOrderRootClassName } from '../../js/tools/block-root-classes.js'


;( ( wp ) => {
	const { registerBlockType } = wp.blocks
	const { addFilter } = wp.hooks
	const { InspectorControls, useBlockProps } = wp.blockEditor
	const { PanelBody, SelectControl } = wp.components
	const { createElement: el, useMemo, useEffect, Fragment } = wp.element
	const { useSelect } = wp.data

	const i18n = window.tbkktOverlayToggleEditorI18n || {}
	const toggleEditorConfig = window.tbkktOverlayToggleEditorConfig || {}

	tbkktIconApplyNoLinkColorSupportFilter( addFilter )

	const OVERLAY_POST_TYPE = 'tms-overlay'
	const LAYOUT_PRESET_ROLE = toggleEditorConfig.layoutPresetRole || 'layout'
	const LAYOUT_ICON_SLUG = toggleEditorConfig.layoutIconSlug || 'x'

	const tbkktOverlayToggleIsOverlayResourceEditor = () => {
		const editor = wp.data.select( 'core/editor' )
		if ( ! editor || typeof editor.getCurrentPostType !== 'function' ) return false
		return editor.getCurrentPostType() === OVERLAY_POST_TYPE
	}

	const tbkktOverlayToggleResolveOverlayPostId = () => {
		const editor = wp.data.select( 'core/editor' )
		if (
			editor
			&& typeof editor.getCurrentPostType === 'function'
			&& editor.getCurrentPostType() === OVERLAY_POST_TYPE
		) {
			const currentId = editor.getCurrentPostId ? Number( editor.getCurrentPostId() ) : 0
			if ( currentId > 0 ) return currentId
		}
		return 0
	}

	const tbkktOverlayToggleIsDirectChildOfPanel = ( clientId ) => {
		if ( ! clientId ) return false
		const blockEditor = wp.data.select( 'core/block-editor' )
		const parentId = blockEditor.getBlockRootClientId( clientId )
		if ( ! parentId ) return false
		const parentBlock = blockEditor.getBlock( parentId )
		return !!( parentBlock && parentBlock.name === 'tbkkt/overlay-panel' )
	}

	const tbkktOverlayToggleBuildTargetOptions = ( overlayPosts, currentOverlayPost ) => {
		const options = [
			{ label: i18n.overlayToggleTargetEmpty, value: '0' },
			...overlayPosts.map( ( post ) => ( {
				label: post.title && post.title.rendered
					? post.title.rendered
					: `#${ post.id }`,
				value: String( post.id ),
			} ) ),
		]

		if ( ! currentOverlayPost || ! currentOverlayPost.id ) return options

		const currentValue = String( currentOverlayPost.id )
		if ( options.some( ( option ) => option.value === currentValue ) ) return options

		const currentLabel = currentOverlayPost.title
			? String( currentOverlayPost.title )
			: `#${ currentOverlayPost.id }`

		options.push( {
			label: currentLabel,
			value: currentValue,
		} )

		return options
	}

	const tbkktOverlayTogglePanelRender = ( {
		attributes,
		setAttributes,
		initialOpen,
		lockToggleFields,
		overlayPostId,
	} ) => {
		const overlayPosts = useSelect( ( select ) => {
			const records = select( 'core' ).getEntityRecords( 'postType', OVERLAY_POST_TYPE, {
				per_page: -1,
				status: [ 'publish', 'draft', 'pending', 'future', 'private' ],
				orderby: 'title',
				order: 'asc',
			} )
			return Array.isArray( records ) ? records : []
		}, [] )

		const currentOverlayPost = useSelect( ( select ) => {
			const editor = select( 'core/editor' )
			if (
				! editor
				|| typeof editor.getCurrentPostType !== 'function'
				|| editor.getCurrentPostType() !== OVERLAY_POST_TYPE
			) {
				return null
			}

			const postId = editor.getCurrentPostId ? Number( editor.getCurrentPostId() ) : 0
			if ( postId <= 0 ) return null

			const title = typeof editor.getEditedPostAttribute === 'function'
				? editor.getEditedPostAttribute( 'title' )
				: ''

			return {
				id: postId,
				title: title || '',
			}
		}, [] )

		const targetOptions = tbkktOverlayToggleBuildTargetOptions( overlayPosts, currentOverlayPost )

		const modeOptions = [
			{ label: i18n.open, value: 'open' },
			{ label: i18n.close, value: 'close' },
		]

		const resolvedTargetId = attributes.tbkktAnimationOverlayTogglePostId > 0
			? attributes.tbkktAnimationOverlayTogglePostId
			: overlayPostId

		const displayTargetId = lockToggleFields
			? String( resolvedTargetId || 0 )
			: String( attributes.tbkktAnimationOverlayTogglePostId || 0 )

		const displayMode = lockToggleFields
			? 'close'
			: ( attributes.tbkktAnimationOverlayToggleMode || 'open' )

		return el(
			InspectorControls,
			{ group: 'settings' },
			el(
				PanelBody,
				{
					title: i18n.toggle,
					initialOpen: !!initialOpen,
				},
				el( SelectControl, {
					label: i18n.context,
					value: displayMode,
					options: modeOptions,
					disabled: !!lockToggleFields,
					onChange: ( value ) => setAttributes( { tbkktAnimationOverlayToggleMode: value || 'open' } ),
				} ),
				el( SelectControl, {
					label: i18n.target,
					value: displayTargetId,
					options: targetOptions,
					disabled: !!lockToggleFields,
					onChange: ( value ) => setAttributes( {
						tbkktAnimationOverlayTogglePostId: parseInt( value, 10 ) || 0,
					} ),
				} )
			)
		)
	}

	const tbkktOverlayToggleBlockEditInner = ( blockEditProps ) => {
		const { attributes, setAttributes, clientId } = blockEditProps

		const isOverlayResourceEditor = useSelect( () => tbkktOverlayToggleIsOverlayResourceEditor(), [] )
		const overlayPostId = useSelect( () => tbkktOverlayToggleResolveOverlayPostId(), [] )
		const isInsideOverlayPanel = useSelect(
			() => tbkktOverlayToggleIsDirectChildOfPanel( clientId ),
			[ clientId ]
		)

		const isLayoutPreset = attributes.tbkktOverlayTogglePresetRole === LAYOUT_PRESET_ROLE
		const lockToggleFields = isOverlayResourceEditor && isLayoutPreset

		useEffect( () => {
			if ( ! isOverlayResourceEditor || ! isInsideOverlayPanel ) return

			if ( isLayoutPreset ) {
				const layoutAttrs = toggleEditorConfig.layoutAttrs
				if ( layoutAttrs && typeof layoutAttrs === 'object' ) {
					const nextAttrs = Object.assign( {}, layoutAttrs )
					const savedTargetId = Number( attributes.tbkktAnimationOverlayTogglePostId ) || 0
					const targetId = overlayPostId > 0 ? overlayPostId : savedTargetId
					if ( targetId > 0 ) {
						nextAttrs.tbkktAnimationOverlayTogglePostId = targetId
					}
					setAttributes( nextAttrs )
				}
				return
			}

			const publicAttrs = toggleEditorConfig.publicAttrs
			if ( publicAttrs && typeof publicAttrs === 'object' ) {
				setAttributes( publicAttrs )
			}
		}, [
			isOverlayResourceEditor,
			isInsideOverlayPanel,
			isLayoutPreset,
			overlayPostId,
			attributes.tbkktAnimationOverlayTogglePostId,
		] )

		useEffect( () => {
			if ( ! isOverlayResourceEditor || ! isLayoutPreset ) return

			const hasLayoutIcon = attributes.iconSlug === LAYOUT_ICON_SLUG
				&& ( attributes.imageId || 0 ) === 0
				&& attributes.iconSourceType !== 'image'

			if ( hasLayoutIcon ) return

			setAttributes( {
				iconSlug: LAYOUT_ICON_SLUG,
				imageId: 0,
				iconSourceType: 'icon',
			} )
		}, [
			isOverlayResourceEditor,
			isLayoutPreset,
			attributes.iconSlug,
			attributes.imageId,
			attributes.iconSourceType,
		] )

		const themeColors = useSelect( ( select ) => {
			const blockEditor = select( 'core/block-editor' )
			const settings = blockEditor && typeof blockEditor.getSettings === 'function'
				? blockEditor.getSettings()
				: {}
			return settings && Array.isArray( settings.colors )
				? settings.colors
				: []
		}, [] )

		const { slug, imageId } = tbkktIconResolveSlugAndImageIdFromAttributes( attributes )

		const media = useSelect(
			( select ) => {
				if ( ! imageId ) return null
				return select( 'core' ).getEntityRecord( 'postType', 'attachment', imageId )
			},
			[ imageId ]
		)

		const { inlineSvgSlug, inlineSvgHtml } = tbkktIconUseInlineSvgMarkup( { slug, imageId } )

		const hoverSurface = useMemo( () => tbkktHoverColorBuildSurfaceProps( {
			palette: themeColors,
			textRaw: attributes.hoverColor,
			backgroundRaw: attributes.hoverBackground,
		} ), [ themeColors, attributes.hoverColor, attributes.hoverBackground ] )

		const appearanceIntegration = tbkktAppearanceEditorUseSurfaceIntegration( {
			attributes,
			setAttributes,
			i18n,
			defaultDesktopSize: '48px',
			transformSurface: 'graphic',
			panelOptions: {
				panelBodyClassName: 'tbkkt-panel-overlay-toggle-appearance tbkkt-panel-responsive',
				contentClassName: 'tbkkt-panel-overlay-toggle-appearance',
			},
		} )

		const wrapperStyleAndClasses = useMemo( () => {
			const appearanceProps = tbkktAppearanceBuildWrapperSurfaceProps( {
				appearanceSurfaces: appearanceIntegration.appearanceSurfaces,
				responsiveSizeSurface: appearanceIntegration.responsiveSizeSurface,
				baseClassName: 'tbkkt-overlay-toggle',
				editorClassName: 'is-editor',
			} )

			const hoverRootSurface = hoverSurface && hoverSurface.nodeSurfaces && hoverSurface.nodeSurfaces.root
				? hoverSurface.nodeSurfaces.root
				: null

			const style = {
				...appearanceProps.style,
				...( hoverRootSurface && hoverRootSurface.style ? hoverRootSurface.style : {} ),
			}

			const extraClasses = hoverRootSurface && Array.isArray( hoverRootSurface.classNames )
				? hoverRootSurface.classNames
				: []

			const className = extraClasses.length
				? `${ appearanceProps.className } ${ extraClasses.join( ' ' ) }`.trim()
				: appearanceProps.className

			return { style, className }
		}, [ appearanceIntegration.appearanceSurfaces, appearanceIntegration.responsiveSizeSurface, hoverSurface ] )

		const blockPropsRaw = useBlockProps( {
			className: wrapperStyleAndClasses.className,
			style: wrapperStyleAndClasses.style,
			type: 'button',
		} )
		const blockProps = {
			...blockPropsRaw,
			className: tbkktBlockEditorOrderRootClassName( blockPropsRaw.className, 'overlay-toggle' ) || blockPropsRaw.className,
		}

		const selectedImageUrl = media && media.source_url
			? media.source_url
			: ''

		const canvasInner = tbkktIconCanvasRender( {
			i18n,
			attributes,
			slug,
			imageId,
			selectedImageUrl,
			inlineSvgSlug,
			inlineSvgHtml,
			appearanceSurfaces: appearanceIntegration.appearanceSurfaces,
			svgBaseUrl: window.tbkktIconsEditorData && window.tbkktIconsEditorData.svgBaseUrl,
		} )

		const { isAccessibilityPanelInUse } = tbkktIconBuildPanelsInUseState( attributes )
		const isHoverPanelInUse = tbkktHoverColorPanelIsInUse( {
			textRaw: attributes.hoverColor,
			backgroundRaw: attributes.hoverBackground,
		} )
		const isTogglePanelInUse = lockToggleFields
			|| ( attributes.tbkktAnimationOverlayTogglePostId || 0 ) > 0
			|| ( attributes.tbkktAnimationOverlayToggleMode && attributes.tbkktAnimationOverlayToggleMode !== 'open' )

		return el(
			Fragment,
			null,
			el( 'button', blockProps, canvasInner ),
			el( tbkktOverlayTogglePanelRender, {
				attributes,
				setAttributes,
				initialOpen: isTogglePanelInUse,
				lockToggleFields,
				overlayPostId,
			} ),
			el( tbkktIconPanelRender, {
				attributes,
				setAttributes,
				i18n,
				appearanceSurfaces: appearanceIntegration.appearanceSurfaces,
			} ),
		el( tbkktAccessibilityPanelRender, {
			attributes,
			setAttributes,
			i18n,
			accessibilityPanelMode: 'accessible',
			accessibleAttributeKeys: {
				decorative: 'isDecorative',
				label: 'iconLabel',
			},
			initialOpen: isAccessibilityPanelInUse,
			isInUse: isAccessibilityPanelInUse,
		} ),
			el( tbkktAppearancePanelRenderResponsiveSizeRotation, appearanceIntegration.appearanceInspectorPanelProps ),
			el(
				tbkktHoverColorPanelRender,
				tbkktHoverColorPanelBuildInspectorProps( {
					setAttributes,
					themeColors,
					hoverSurface,
					i18n,
					initialOpen: isHoverPanelInUse,
					isInUse: isHoverPanelInUse,
					panelClassName: 'tbkkt-panel-overlay-toggle-hover-color',
				} )
			)
		)
	}

	registerBlockType( 'tbkkt/overlay-toggle', {
		edit: ( props ) => el(
			tbkktIconPickerProviderRender,
			null,
			el( tbkktOverlayToggleBlockEditInner, props )
		),
		save: () => null,
	} )
} )( window.wp )