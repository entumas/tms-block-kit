// --------------------------------------------------
//	Block: Icon: Editor.js
// --------------------------------------------------


import { tbkktAccessibilityPanelRender } from '../../js/components/panels/accessibility.js'
import { tbkktLinkPanelRender } from '../../js/components/panels/link.js'
import {
	tbkktHoverColorPanelBuildInspectorProps,
	tbkktHoverColorBuildSurfaceProps,
	tbkktHoverColorPanelIsInUse,
	tbkktHoverColorPanelRender,
} from '../../js/components/panels/hover-color.js'
import {
	tbkktAppearanceBuildWrapperSurfaceProps,
	tbkktAppearanceEditorUseSurfaceIntegration,
	tbkktAppearancePanelRenderResponsiveSizeRotation,
} from '../../js/components/panels/appearance.js'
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
	const {
		BlockControls,
		AlignmentToolbar,
		useBlockProps,
	} = wp.blockEditor
	const { createElement: el, useMemo, Fragment } = wp.element
	const { useSelect } = wp.data

	const i18n = window.tbkktIconBlockEditorI18n || {}

	tbkktIconApplyNoLinkColorSupportFilter( addFilter )


	const tbkktIconBlockEditInner = ( blockEditProps ) => {
		const { attributes, setAttributes } = blockEditProps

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

		const hasLinkUrl = String( attributes.linkUrl || '' ).trim() !== ''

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
				panelBodyClassName: 'tbkkt-panel-icon-appearance tbkkt-panel-responsive',
				contentClassName: 'tbkkt-panel-icon-appearance',
			},
		} )

		const wrapperStyleAndClasses = useMemo( () => {
			const appearanceProps = tbkktAppearanceBuildWrapperSurfaceProps( {
				appearanceSurfaces: appearanceIntegration.appearanceSurfaces,
				responsiveSizeSurface: appearanceIntegration.responsiveSizeSurface,
				baseClassName: 'tbkkt-icon',
				editorClassName: 'is-editor',
			} )

			const hoverRootSurface = hoverSurface && hoverSurface.nodeSurfaces && hoverSurface.nodeSurfaces.root
				? hoverSurface.nodeSurfaces.root
				: null

			const style = {
				...appearanceProps.style,
				...( hoverRootSurface && hoverRootSurface.style ? hoverRootSurface.style : {} ),
			}

			const extraClasses = [
				...( hoverRootSurface && Array.isArray( hoverRootSurface.classNames ) ? hoverRootSurface.classNames : [] ),
				hasLinkUrl ? 'has-link' : '',
			].filter( Boolean )

			const className = extraClasses.length
				? `${ appearanceProps.className } ${ extraClasses.join( ' ' ) }`.trim()
				: appearanceProps.className

			return { style, className }
		}, [ appearanceIntegration.appearanceSurfaces, appearanceIntegration.responsiveSizeSurface, hoverSurface, hasLinkUrl ] )

		const blockPropsRaw = useBlockProps( {
			className: wrapperStyleAndClasses.className,
			style: wrapperStyleAndClasses.style,
		} )
		const blockProps = {
			...blockPropsRaw,
			className: tbkktBlockEditorOrderRootClassName( blockPropsRaw.className, 'icon' ) || blockPropsRaw.className,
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

		const { isAccessibilityPanelInUse, isLinkPanelInUse } = tbkktIconBuildPanelsInUseState( attributes )
		const isHoverPanelInUse = tbkktHoverColorPanelIsInUse( {
			textRaw: attributes.hoverColor,
			backgroundRaw: attributes.hoverBackground,
		} )

		return el(
			Fragment,
			null,
			el(
				BlockControls,
				null,
				el( AlignmentToolbar, {
					value: attributes.align,
					onChange: ( align ) => setAttributes( { align } ),
				} )
			),
			el( 'div', blockProps, canvasInner ),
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
			el( tbkktLinkPanelRender, {
				url: attributes.linkUrl || '',
				newTab: !! attributes.linkNewTab,
				rel: attributes.linkRel || '',
				onUrlChange: ( v ) => setAttributes( { linkUrl: v } ),
				onNewTabChange: ( v ) => setAttributes( { linkNewTab: v } ),
				onRelChange: ( v ) => setAttributes( { linkRel: v } ),
				i18n,
				initialOpen: isLinkPanelInUse,
			} ),
			el( tbkktAppearancePanelRenderResponsiveSizeRotation, appearanceIntegration.appearanceInspectorPanelProps ),
			typeof window.tbkktPositionPanelRender === 'function'
				? window.tbkktPositionPanelRender( blockEditProps )
				: null,
			el(
				tbkktHoverColorPanelRender,
				tbkktHoverColorPanelBuildInspectorProps( {
					setAttributes,
					themeColors,
					hoverSurface,
					i18n,
					initialOpen: isHoverPanelInUse,
					isInUse: isHoverPanelInUse,
					panelClassName: 'tbkkt-panel-icon-hover-color',
				} )
			)
		)
	}

	registerBlockType( 'tbkkt/icon', {
		edit: ( props ) => el(
			tbkktIconPickerProviderRender,
			null,
			el( tbkktIconBlockEditInner, props )
		),
		save: () => null,
	} )
} )( window.wp )