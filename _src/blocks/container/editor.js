// --------------------------------------------------
//	Block: Container: Editor.js
// --------------------------------------------------


import { tbkktBackgroundPanelRender } from '../../js/components/panels/background.js'
import { tbkktBackgroundCanvasRender } from '../../js/components/canvas/background.js'
import { tbkktShapeDividersPanelRender } from '../../js/components/panels/shape-dividers.js'
import { tbkktShapeDividersCanvasRenderPlacement } from '../../js/components/canvas/shape-dividers.js'
import {
	tbkktContainerPanelBuildInnerClassName,
	tbkktContainerPanelBuildInnerStyle,
	tbkktContainerPanelResolveOuterTag,
	tbkktContainerPanelBuildOuterClassName,
	tbkktContainerPanelBuildOuterStyle,
	tbkktContainerPanelRender,
} from '../../js/components/panels/container.js'
import {
	tbkktLayoutPanelBuildClassNames,
	tbkktLayoutPanelRender,
} from '../../js/components/panels/layout.js'
import {
	tbkktBlockGapItemBuildSurface,
	tbkktBlockGapItemRender,
} from '../../js/components/items/block-gap.js'
import {
	tbkktMinHeightItemBuildSurface,
	tbkktMinHeightItemRender,
} from '../../js/components/items/min-height.js'
import { tbkktBlockEditorOrderRootClassName } from '../../js/tools/block-root-classes.js'


;( ( wp ) => {
	const { registerBlockType } = wp.blocks
	const { InspectorControls, useBlockProps, useInnerBlocksProps, InnerBlocks } = wp.blockEditor
	const { createElement: el, Fragment } = wp.element
	const { useSelect } = wp.data
	const i18n = window.tbkktContainerEditorI18n || {}

	registerBlockType( 'tbkkt/container', {
		edit: ( props ) => {
			const { attributes, setAttributes } = props
			const themeColors = useSelect( ( select ) => {
				const blockEditor = select( 'core/block-editor' )
				const settings = blockEditor && typeof blockEditor.getSettings === 'function'
					? blockEditor.getSettings()
					: {}
				return settings && Array.isArray( settings.colors )
					? settings.colors
					: []
			}, [] )

			const outerTag = tbkktContainerPanelResolveOuterTag( attributes.tagName )
			const layoutClassNames = tbkktLayoutPanelBuildClassNames( attributes )
			const minHeightSurface = tbkktMinHeightItemBuildSurface( attributes )
			const blockGapSurface = tbkktBlockGapItemBuildSurface( attributes )

			const blockPropsRaw = useBlockProps( {
				className: [ tbkktContainerPanelBuildOuterClassName( attributes ), ...minHeightSurface.classes ].filter( Boolean ).join( ' ' ),
				style: Object.assign( {}, tbkktContainerPanelBuildOuterStyle( attributes ) || {}, minHeightSurface.style ),
			} )
			const blockProps = {
				...blockPropsRaw,
				className: tbkktBlockEditorOrderRootClassName( blockPropsRaw.className, 'container' ) || blockPropsRaw.className,
			}
			const innerBlocksProps = useInnerBlocksProps( {
				className: [ tbkktContainerPanelBuildInnerClassName( attributes, layoutClassNames ), ...blockGapSurface.classes ].filter( Boolean ).join( ' ' ),
				style: Object.assign( {}, tbkktContainerPanelBuildInnerStyle( attributes ) || {}, blockGapSurface.style ),
			}, { templateLock: false } )

			const backgroundEditorLayer = tbkktBackgroundCanvasRender( attributes )

			return el(
				Fragment,
				null,
				el( tbkktContainerPanelRender, {
					i18n,
					attributes,
					setAttributes,
				} ),
				el( tbkktLayoutPanelRender, {
					i18n,
					attributes,
					setAttributes,
				} ),
				typeof window.tbkktPositionPanelRender === 'function'
					? window.tbkktPositionPanelRender( props )
					: null,
				el( tbkktBackgroundPanelRender, { attributes, setAttributes, themeColors, i18n } ),
				el( tbkktShapeDividersPanelRender, {
					attributes,
					setAttributes,
					themeColors,
					i18n,
				} ),
				el(
					InspectorControls,
					{ group: 'dimensions' },
					el( tbkktBlockGapItemRender, {
						i18n,
						clientId: props.clientId,
						attributes,
						setAttributes,
					} ),
					el( tbkktMinHeightItemRender, {
						i18n,
						clientId: props.clientId,
						attributes,
						setAttributes,
					} )
				),
				el(
					outerTag,
					blockProps,
					tbkktShapeDividersCanvasRenderPlacement( {
						placement: 'top',
						attributes,
						setAttributes,
					} ),
					backgroundEditorLayer,
					el( 'div', innerBlocksProps ),
					tbkktShapeDividersCanvasRenderPlacement( {
						placement: 'bottom',
						attributes,
						setAttributes,
					} )
				)
			)
		},
		save: () => el( InnerBlocks.Content, null ),
	} )
} )( window.wp )