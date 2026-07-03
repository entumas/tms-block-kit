// --------------------------------------------------
//	Block: Overlay panel: Editor.js
// --------------------------------------------------


import {
	tbkktAccessibilityPanelRender,
	tbkktAccessibilityPanelIsInUse,
} from '../../js/components/panels/accessibility.js'
import { tbkktAccessibilityBuildSemanticsDomAttrs } from '../../js/components/shared/accessibility.js'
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
import {
	tbkktOverlayBuildOverlayPhaseDataAttrs,
	tbkktOverlayGetAnimationIdDataAttrs,
} from '../../js/post-types/tms-overlay/animation-attrs.js'
import { tbkktOverlayPanelMoveToggleBlocksToBranch } from '../../js/post-types/tms-overlay/panel-inner-blocks.js'


if ( window.tbkktAnimationEngine && typeof window.tbkktAnimationEngine.createEngine === 'function' ) {
	window.tbkktAnimationEngine.createEngine( {
		supportedBlocks: [ 'tbkkt/overlay-panel' ],
		animationPanelMode: 'overlay',
		panelGroup: 'settings',
	} ).register()
}


;( ( wp ) => {
	const { registerBlockType } = wp.blocks
	const { InspectorControls, useBlockProps, useInnerBlocksProps, InnerBlocks } = wp.blockEditor
	const { createElement: el, Fragment, useLayoutEffect, useRef } = wp.element
	const { useMergeRefs } = wp.compose
	const { useSelect, useDispatch } = wp.data
	const i18n = window.tbkktOverlayPanelEditorI18n || {}

	const TBKKT_OVERLAY_LAYOUT_BLOCK_LOCK = { move: true, remove: true }

	const TBKKT_OVERLAY_LAYOUT_BLOCK_ICON_SVG_PATH = 'M21.3 10.8l-5.6-5.6c-.7-.7-1.8-.7-2.5 0l-5.6 5.6c-.7.7-.7 1.8 0 2.5l5.6 5.6c.3.3.8.5 1.2.5s.9-.2 1.2-.5l5.6-5.6c.8-.7.8-1.9.1-2.5zm-17.6 1L10 5.5l-1-1-6.3 6.3c-.7.7-.7 1.8 0 2.5L9 19.5l1.1-1.1-6.3-6.3c-.2 0-.2-.2-.1-.3z'

	const tbkktOverlayLayoutBlockIconSvg = ( pathD ) => el(
		'svg',
		{ xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', 'aria-hidden': 'true' },
		el( 'path', { fill: 'currentColor', d: pathD } )
	)

	const tbkktOverlayLayoutBlockIcon = {
		foreground: '#1e1e1e',
		src: tbkktOverlayLayoutBlockIconSvg( TBKKT_OVERLAY_LAYOUT_BLOCK_ICON_SVG_PATH ),
	}

	const TBKKT_OVERLAY_PANEL_TOGGLE_BLOCK_NAME = 'tbkkt/overlay-toggle'

	registerBlockType( 'tbkkt/overlay-panel', {
		icon: tbkktOverlayLayoutBlockIcon,
		edit: ( props ) => {
			const { attributes, setAttributes, context } = props
			const { updateBlockLock } = useDispatch( 'core/block-editor' )

			const overlayPostId = ( () => {
				const fromContext = context && context.postId ? Number( context.postId ) : 0
				if ( fromContext > 0 ) return fromContext
				const editor = wp.data.select( 'core/editor' )
				if ( editor && typeof editor.getCurrentPostType === 'function' && editor.getCurrentPostType() === 'tms-overlay' ) {
					const currentId = editor.getCurrentPostId ? Number( editor.getCurrentPostId() ) : 0
					if ( currentId > 0 ) return currentId
				}
				return 0
			} )()

			const panelAnimationIdAttrs = tbkktOverlayGetAnimationIdDataAttrs( overlayPostId )
			const panelOverlayPhaseAttrs = tbkktOverlayBuildOverlayPhaseDataAttrs( attributes )

			const outerTag = tbkktContainerPanelResolveOuterTag( attributes.tagName )
			const layoutClassNames = tbkktLayoutPanelBuildClassNames( attributes )
			const minHeightSurface = tbkktMinHeightItemBuildSurface( attributes )
			const blockGapSurface = tbkktBlockGapItemBuildSurface( attributes )

			const isAccessibilityPanelInUse = tbkktAccessibilityPanelIsInUse( attributes, {
				accessibilityPanelMode: 'semantics',
			} )

			const semanticsAttrs = tbkktAccessibilityBuildSemanticsDomAttrs( attributes )

			const blockPropsRaw = useBlockProps( {
				className: [
					'tbkkt-overlay-panel',
					tbkktContainerPanelBuildOuterClassName( attributes ),
					...minHeightSurface.classes,
				].filter( Boolean ).join( ' ' ),
				style: Object.assign( {}, tbkktContainerPanelBuildOuterStyle( attributes ) || {}, minHeightSurface.style ),
				...panelAnimationIdAttrs,
				...panelOverlayPhaseAttrs,
				...semanticsAttrs,
				'data-tbkkt-animation-client-id': props.clientId || '',
			} )
			const blockProps = {
				...blockPropsRaw,
				className: tbkktBlockEditorOrderRootClassName( blockPropsRaw.className, 'overlay-panel' ) || blockPropsRaw.className,
			}

			const overlayPanelToggleClientIds = useSelect( ( select ) => {
				return select( 'core/block-editor' ).getBlocks( props.clientId )
					.filter( ( block ) => block && block.name === TBKKT_OVERLAY_PANEL_TOGGLE_BLOCK_NAME )
					.map( ( block ) => block.clientId )
			}, [ props.clientId ] )

			const innerBlocksProps = useInnerBlocksProps( {
				className: [
					tbkktContainerPanelBuildInnerClassName( attributes, layoutClassNames ),
					...blockGapSurface.classes,
				].filter( Boolean ).join( ' ' ),
				style: Object.assign( {}, tbkktContainerPanelBuildInnerStyle( attributes ) || {}, blockGapSurface.style ),
			}, { templateLock: false } )

			const { children: innerBlocksList, ...innerWrapperProps } = innerBlocksProps

			const innerContainerRef = useRef( null )
			const toggleBranchRef = useRef( null )
			const innerContainerMergedRef = useMergeRefs( [ innerWrapperProps.ref, innerContainerRef ] )

			useLayoutEffect( () => {
				if ( typeof updateBlockLock !== 'function' ) return
				updateBlockLock( props.clientId, TBKKT_OVERLAY_LAYOUT_BLOCK_LOCK )
				overlayPanelToggleClientIds.forEach( ( clientId ) => {
					updateBlockLock( clientId, TBKKT_OVERLAY_LAYOUT_BLOCK_LOCK )
				} )
			}, [ props.clientId, overlayPanelToggleClientIds.join( ',' ), updateBlockLock ] )

			useLayoutEffect( () => {
				tbkktOverlayPanelMoveToggleBlocksToBranch(
					innerContainerRef.current,
					toggleBranchRef.current
				)
			}, [ innerBlocksList, overlayPanelToggleClientIds.join( ',' ) ] )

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
				el( tbkktAccessibilityPanelRender, {
					attributes,
					setAttributes,
					i18n,
					accessibilityPanelMode: 'semantics',
					initialOpen: isAccessibilityPanelInUse,
					isInUse: isAccessibilityPanelInUse,
					inspectorGroup: 'settings',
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
					el( 'div', {
						key: 'tbkkt-overlay-panel-toggle-branch',
						ref: toggleBranchRef,
						className: 'tbkkt-overlay-panel-toggle-branch',
					} ),
					el(
						'div',
						{
							key: 'tbkkt-overlay-panel-inner-branch',
							...innerWrapperProps,
							ref: innerContainerMergedRef,
						},
						innerBlocksList
					)
				)
			)
		},
		save: () => el( InnerBlocks.Content, null ),
	} )
} )( window.wp )