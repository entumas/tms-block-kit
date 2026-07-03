// --------------------------------------------------
//	Infrastructure: Responsive engine
// --------------------------------------------------


import {
	tbkktEditorPreviewDeviceGetTypeFromStore,
	tbkktEditorPreviewDeviceGetTypeFromUi,
	tbkktEditorPreviewDeviceParseValue,
	tbkktEditorPreviewDeviceNormalizeValue,
	tbkktEditorPreviewDeviceApplyClassesToPanelRoot,
	tbkktEditorPreviewDeviceRemoveClassesFromElement,
	tbkktEditorPreviewDeviceGetPanelClass,
} from './editor-preview-device.js'


export const TBKKT_RESPONSIVE_PANEL_ROOT_CLASS = 'tbkkt-panel-responsive'
export const TBKKT_INSPECTOR_ITEM_TITLE_CLASS = 'tbkkt-inspector-item-title'
export const TBKKT_INSPECTOR_ITEM_LABEL_CLASS = 'tbkkt-inspector-item-label'
export const TBKKT_INSPECTOR_ITEM_TITLE_DEVICE_CLASS = 'tbkkt-inspector-item-title-device'
export const TBKKT_INSPECTOR_ITEM_LABEL_DEVICE_CLASS = 'tbkkt-inspector-item-label-device'
const TBKKT_INSPECTOR_DEVICE_HEADER_CLASSES = [
	TBKKT_INSPECTOR_ITEM_TITLE_CLASS,
	TBKKT_INSPECTOR_ITEM_LABEL_CLASS,
	TBKKT_INSPECTOR_ITEM_TITLE_DEVICE_CLASS,
	TBKKT_INSPECTOR_ITEM_LABEL_DEVICE_CLASS,
]

export const tbkktResponsiveEngineMergeStyle = ( baseStyle, additions ) => {
	const next = Object.assign(
		{},
		baseStyle && typeof baseStyle === 'object' && ! Array.isArray( baseStyle ) ? baseStyle : {}
	)
	Object.keys( additions || {} ).forEach( ( key ) => {
		if ( additions[ key ] != null && additions[ key ] !== '' ) next[ key ] = additions[ key ]
	} )
	return Object.keys( next ).length > 0 ? next : undefined
}

export const tbkktResponsiveEngineRegisterAttributes = ( {
	addFilter,
	filterName,
	isSupportedBlock,
	attributeDefs,
} ) => {
	addFilter( 'blocks.registerBlockType', filterName, ( settings, blockName ) => {
		if ( ! isSupportedBlock( blockName ) ) return settings

		const existingAttributes = settings.attributes || {}
		const merged = Object.assign( {}, existingAttributes )
		let addedAny = false

		Object.keys( attributeDefs || {} ).forEach( ( key ) => {
			if ( ! merged[ key ] ) {
				merged[ key ] = attributeDefs[ key ]
				addedAny = true
			}
		} )

		if ( ! addedAny ) return settings
		return Object.assign( {}, settings, { attributes: merged } )
	} )
}

export const tbkktResponsiveEngineRegisterSaveProps = ( {
	addFilter,
	filterName,
	isSupportedBlock,
	applySaveProps,
} ) => {
	addFilter( 'blocks.getSaveContent.extraProps', filterName, ( props, block, attributes ) => {
		if ( ! block || ! isSupportedBlock( block.name ) ) return props
		return applySaveProps( props, attributes || {} )
	} )
}

export const tbkktResponsiveEngineRegisterEditorBlockListProps = ( {
	el,
	addFilter,
	filterName,
	isSupportedBlock,
	applyBlockListProps,
} ) => {
	addFilter( 'editor.BlockListBlock', filterName, ( BlockListBlock ) => ( props ) => {
		if ( ! isSupportedBlock( props.name ) ) return el( BlockListBlock, props )
		const next = applyBlockListProps( props, props.attributes || {} )
		return el( BlockListBlock, next )
	} )
}

export const tbkktResponsiveEngineUsePreviewDevice = ( options = {} ) => {
	const { useUiFallback = true, pollMs = 350 } = options
	const { useEffect, useRef, useState } = wp.element
	const readStore = () => tbkktEditorPreviewDeviceParseValue( tbkktEditorPreviewDeviceGetTypeFromStore() )
	const readUi = () => ( useUiFallback ? tbkktEditorPreviewDeviceParseValue( tbkktEditorPreviewDeviceGetTypeFromUi() ) : undefined )
	const read = () => readStore() || readUi() || 'desktop'
	const [ device, setDevice ] = useState( read )
	const lastKnownDeviceRef = useRef( device )

	useEffect( () => {
		const syncDevice = () => {
			const next = read()
			lastKnownDeviceRef.current = next
			setDevice( ( prev ) => ( prev === next ? prev : next ) )
		}
		syncDevice()
		let unsubscribe = null
		if ( wp.data && wp.data.subscribe ) unsubscribe = wp.data.subscribe( () => syncDevice() )
		const intervalId = window.setInterval
			? window.setInterval( syncDevice, pollMs )
			: null
		return () => {
			if ( typeof unsubscribe === 'function' ) unsubscribe()
			if ( intervalId ) window.clearInterval( intervalId )
		}
	}, [ useUiFallback, pollMs ] )

	return (
		tbkktEditorPreviewDeviceParseValue( tbkktEditorPreviewDeviceGetTypeFromStore() ) ||
		( useUiFallback ? tbkktEditorPreviewDeviceParseValue( tbkktEditorPreviewDeviceGetTypeFromUi() ) : undefined ) ||
		lastKnownDeviceRef.current ||
		device ||
		'desktop'
	)
}

export const tbkktResponsiveEngineNormalizeDevice = ( value ) => {
	return tbkktEditorPreviewDeviceNormalizeValue( value )
}

export const tbkktResponsiveEngineMarkPanelHeader = ( {
	root,
	headerSelector,
	rootClassName = TBKKT_RESPONSIVE_PANEL_ROOT_CLASS,
	titleClassName = TBKKT_INSPECTOR_ITEM_TITLE_CLASS,
	labelClassName = TBKKT_INSPECTOR_ITEM_LABEL_CLASS,
	titleDeviceClassName = TBKKT_INSPECTOR_ITEM_TITLE_DEVICE_CLASS,
	labelDeviceClassName = TBKKT_INSPECTOR_ITEM_LABEL_DEVICE_CLASS,
} ) => {
	if ( !root || !root.classList ) return null
	if ( rootClassName ) root.classList.add( rootClassName )

	const selector = String( headerSelector || '' ).trim()
	if ( ! selector || ! root.querySelectorAll ) return null
	const candidates = Array.from( root.querySelectorAll( selector ) || [] )
	if ( candidates.length === 0 ) return null

	candidates.forEach( ( node ) => {
		if ( ! node || ! node.classList ) return
		TBKKT_INSPECTOR_DEVICE_HEADER_CLASSES.forEach( ( className ) => {
			node.classList.remove( className )
		} )
	} )

	const visibleCandidate = candidates.find( ( node ) => {
		if ( ! node ) return false
		try {
			const cs = window.getComputedStyle( node )
			return cs.display !== 'none' && cs.visibility !== 'hidden'
		} catch ( e ) {
			return true
		}
	} )

	const chosen = visibleCandidate || candidates[ 0 ]
	if ( chosen && chosen.classList ) {
		const isLegend = chosen.tagName === 'LEGEND'
		chosen.classList.add( isLegend ? labelClassName : titleClassName )
		chosen.classList.add( isLegend ? labelDeviceClassName : titleDeviceClassName )
	}
	return chosen || null
}

export const tbkktResponsiveEnginePanelBodyClassName = ( baseClassName, device ) => {
	const base = String( baseClassName || '' ).trim()
	const deviceClass = tbkktEditorPreviewDeviceGetPanelClass( device )
	if ( ! deviceClass ) return base
	return base ? `${ base } ${ deviceClass }` : deviceClass
}

export const tbkktResponsiveEngineSyncPanelDeviceClasses = ( {
	root,
	panelSelector = '',
	device = 'desktop',
} ) => {
	const panelRoot = root && root.classList
		? root
		: ( String( panelSelector || '' ).trim() ? document.querySelector( String( panelSelector || '' ).trim() ) : null )
	if ( ! panelRoot || ! panelRoot.classList ) return () => {}
	tbkktEditorPreviewDeviceApplyClassesToPanelRoot( panelRoot, device )
	return () => {
		tbkktEditorPreviewDeviceRemoveClassesFromElement( panelRoot )
	}
}