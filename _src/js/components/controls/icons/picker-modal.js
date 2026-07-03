// --------------------------------------------------
//	Components: Controls: Icons: Picker Modal
// --------------------------------------------------


import { tbkktIconsApiFetchManifest } from './api.js'


const TBKKT_ICON_PICKER_PAGE_SIZE = 200

const iconsPickerModalGetSvgUrlById = ( id ) => {
	const base = window.tbkktIconsEditorData && window.tbkktIconsEditorData.svgBaseUrl
		? String( window.tbkktIconsEditorData.svgBaseUrl )
		: ''
	return `${ base }${ encodeURIComponent( id ) }.svg`
}

const iconsPickerModalGetLabelFromKebabId = ( id ) => {
	return String( id || '' )
		.split( '-' )
		.filter( Boolean )
		.map( ( w ) => w.charAt( 0 ).toUpperCase() + w.slice( 1 ) )
		.join( ' ' )
}

const iconsPickerModalGetDisplayLabel = ( icon ) => {
	if ( ! icon ) {
		return ''
	}
	const human = icon.label != null
		? String( icon.label ).trim()
		: ''
	if ( human ) {
		return human
	}
	const slug = String( icon.id || '' ).trim()
	return slug
		? iconsPickerModalGetLabelFromKebabId( slug )
		: ''
}

const iconsPickerModalGetCategories = ( icon ) => {
	if ( ! Array.isArray( icon.categories ) || ! icon.categories.length ) {
		return []
	}
	return icon.categories.map( ( c ) => String( c ).trim() ).filter( Boolean )
}

const iconsPickerModalGetCategoryKey = ( value ) => {
	return String( value || '' ).trim().toLowerCase()
}

const iconsPickerModalBuildCategorySidebarList = ( icons ) => {
	const labels = new Map()
	const counts = new Map()
	for ( const icon of icons ) {
		for ( const category of iconsPickerModalGetCategories( icon ) ) {
			const key = iconsPickerModalGetCategoryKey( category )
			if ( ! key ) continue
			labels.set( key, category )
			counts.set( key, ( counts.get( key ) || 0 ) + 1 )
		}
	}
	return Array.from( labels.keys() )
		.map( ( key ) => ( { key, label: labels.get( key ) || key, count: counts.get( key ) || 0 } ) )
		.sort( ( a, b ) => a.label.localeCompare( b.label ) || a.key.localeCompare( b.key ) )
}

const iconsPickerModalBuildCategorySidebarListFromManifest = ( manifest ) => {
	const counts = manifest && manifest.categoryCounts && typeof manifest.categoryCounts === 'object'
		? manifest.categoryCounts
		: null
	if ( ! counts ) return null

	const list = Object.keys( counts )
		.map( ( label ) => {
			const key = iconsPickerModalGetCategoryKey( label )
			const count = Number( counts[ label ] || 0 )
			return key
				? { key, label, count: Number.isFinite( count ) ? count : 0 }
				: null
		} )
		.filter( Boolean )
		.sort( ( a, b ) => a.label.localeCompare( b.label ) || a.key.localeCompare( b.key ) )

	return list
}

export const tbkktIconsControlPickerModal = ( props ) => {
	const {
		isOpen,
		onClose,
		initialSlug,
		onSelect,
		chooseIcon,
		insertIcon,
		searchIcons,
		search: searchPlaceholder,
		all,
		loading,
		noIconResults,
		preview,
		categories,
		closeAria,
		pickerFilter,
		pickerLoadMore,
		pickerShowingCount,
	} = props

	const { createElement: el, createPortal, useEffect, useMemo, useState } = window.wp.element
	const { sprintf } = window.wp.i18n
	const [ manifest, setManifest ] = useState( null )
	const [ loadErr, setLoadErr ] = useState( '' )
	const [ search, setSearch ] = useState( '' )
	const [ activeCategory, setActiveCategory ] = useState( 'all' )
	const [ selectedSlug, setSelectedSlug ] = useState( initialSlug || '' )
	const [ gridVisibleCount, setGridVisibleCount ] = useState( TBKKT_ICON_PICKER_PAGE_SIZE )

	useEffect( () => {
		if ( ! isOpen ) return
		setManifest( null )
		setLoadErr( '' )
		setSearch( '' )
		setActiveCategory( 'all' )
		setSelectedSlug( initialSlug || '' )
		setGridVisibleCount( TBKKT_ICON_PICKER_PAGE_SIZE )
	}, [ isOpen, initialSlug ] )

	useEffect( () => {
		if ( ! isOpen ) return
		let cancelled = false
		;( async () => {
			try {
				const data = await tbkktIconsApiFetchManifest()
				if ( ! cancelled ) setManifest( data )
			} catch ( error ) {
				if ( ! cancelled ) setLoadErr( String( error && error.message ? error.message : error ) )
			}
		} )()
		return () => {
			cancelled = true
		}
	}, [ isOpen ] )

	const allIcons = useMemo(
		() => ( manifest && Array.isArray( manifest.icons ) ? manifest.icons : [] ),
		[ manifest ]
	)

	const categoryList = useMemo( () => {
		if ( ! manifest || ! allIcons.length ) return []
		const precomputed = iconsPickerModalBuildCategorySidebarListFromManifest( manifest )
		if ( precomputed && precomputed.length ) return precomputed
		return iconsPickerModalBuildCategorySidebarList( allIcons )
	}, [ manifest, allIcons ] )

	const filteredIcons = useMemo( () => {
		if ( ! allIcons.length ) return []
		const q = search.trim().toLowerCase()
		const effectiveCategory = q
			? 'all'
			: activeCategory
		let list = allIcons
		if ( effectiveCategory !== 'all' ) {
			list = list.filter( ( icon ) => iconsPickerModalGetCategories( icon ).some( ( c ) => iconsPickerModalGetCategoryKey( c ) === effectiveCategory ) )
		}
		if ( ! q ) return list
		return list.filter( ( icon ) => {
			if ( String( icon.id || '' ).toLowerCase().includes( q ) ) return true
			if ( String( icon.label || '' ).toLowerCase().includes( q ) ) return true
			if ( Array.isArray( icon.keywords ) && icon.keywords.some( ( k ) => String( k ).toLowerCase().includes( q ) ) ) return true
			return iconsPickerModalGetCategories( icon ).some( ( c ) => iconsPickerModalGetCategoryKey( c ).includes( q ) )
		} )
	}, [ allIcons, search, activeCategory ] )

	useEffect( () => {
		if ( ! isOpen ) return
		setGridVisibleCount( TBKKT_ICON_PICKER_PAGE_SIZE )
	}, [ isOpen, search, activeCategory, filteredIcons.length ] )

	const gridIcons = useMemo(
		() => filteredIcons.slice( 0, Math.min( gridVisibleCount, filteredIcons.length ) ),
		[ filteredIcons, gridVisibleCount ]
	)

	const selectedPreviewSrc = selectedSlug
		? iconsPickerModalGetSvgUrlById( selectedSlug )
		: ''

	const selectedIconMeta = useMemo( () => {
		const id = selectedSlug || ( filteredIcons[ 0 ] && filteredIcons[ 0 ].id ) || ''
		if ( ! id ) {
			return null
		}
		const row = allIcons.find( ( icon ) => icon.id === id )
		if ( row ) {
			return row
		}
		return { id, label: iconsPickerModalGetLabelFromKebabId( id ) }
	}, [ selectedSlug, filteredIcons, allIcons ] )

	const selectedPreviewName = selectedIconMeta
		? iconsPickerModalGetDisplayLabel( selectedIconMeta )
		: ''

	const canInsert = Boolean( selectedSlug || ( filteredIcons[ 0 ] && filteredIcons[ 0 ].id ) )
	const totalIcons = manifest && typeof manifest.totalIcons === 'number'
		? Number( manifest.totalIcons || 0 )
		: allIcons.length
	const activeCategoryData = activeCategory === 'all'
		? { label: String( all ), count: totalIcons }
		: ( categoryList.find( ( category ) => category.key === activeCategory ) || { label: String( all ), count: 0 } )
	const showingCountText = sprintf( pickerShowingCount, gridIcons.length, filteredIcons.length )

	const onInsert = () => {
		const slug = selectedSlug || ( filteredIcons[ 0 ] && filteredIcons[ 0 ].id ) || ''
		if ( ! slug ) return
		const chosen = String( slug )
		if ( typeof onSelect === 'function' ) {
			onSelect( chosen )
		}
		if ( typeof onClose === 'function' ) {
			onClose()
		}
	}

	if ( ! isOpen ) return null

	const modalNode = el(
		'div',
		{ className: 'tbkkt-icon-picker', role: 'dialog', 'aria-modal': 'true' },
		el( 'button', { type: 'button', className: 'tbkkt-icon-picker-backdrop', onClick: onClose, 'aria-hidden': 'true' } ),
		el( 'div', { className: 'tbkkt-icon-picker-modal' },
			el(
				'button',
				{
					type: 'button',
					className: 'tbkkt-icon-picker-close',
					onClick: onClose,
					'aria-label': closeAria,
				},
				'\u00d7'
			),
			el( 'div', { className: 'tbkkt-icon-picker-header' }, el( 'h1', null, chooseIcon ) ),
			el(
				'div',
				{ className: 'tbkkt-icon-picker-content' },
				el(
					'div',
					{ className: 'tbkkt-icon-picker-body' },
					el(
						'div',
						{ className: 'tbkkt-icon-picker-toolbar' },
						el(
							'p',
							{ className: 'tbkkt-icon-picker-filter' },
							el( 'span', { className: 'tbkkt-icon-picker-filter-label' }, pickerFilter ),
							el( 'span', { className: 'tbkkt-icon-picker-filter-term' }, activeCategoryData.label ),
							el( 'span', { className: 'tbkkt-icon-picker-filter-count' }, `(${ activeCategoryData.count })` )
						),
						el(
							'div',
							{ className: 'tbkkt-icon-picker-search' },
							el( 'label', { htmlFor: 'tbkkt-icon-picker-search' }, searchIcons ),
							el( 'input', {
								id: 'tbkkt-icon-picker-search',
								type: 'search',
								placeholder: searchPlaceholder,
								value: search,
								onInput: ( ev ) => setSearch( ev && ev.target ? String( ev.target.value || '' ) : '' ),
							} )
						)
					),
					el(
						'div',
						{ className: 'tbkkt-icon-picker-grid' },
						loadErr
							? el( 'p', null, loadErr )
							: ! manifest
								? el( 'p', null, loading )
								: ! filteredIcons.length
									? el( 'p', null, noIconResults )
									: [
										el(
											'ul',
											{ className: 'tbkkt-icon-picker-grid-list' },
											gridIcons.map( ( icon ) => {
												const cellLabel = iconsPickerModalGetDisplayLabel( icon )
												return el(
													'li',
													{ key: icon.id },
													el(
														'button',
														{
															type: 'button',
															className: 'tbkkt-icon-picker-grid-item' + ( selectedSlug === icon.id ? ' is-active' : '' ),
															onClick: () => setSelectedSlug( icon.id ),
															title: cellLabel,
														},
														el(
															'img',
															{
																className: 'tbkkt-icon-picker-grid-thumb',
																src: iconsPickerModalGetSvgUrlById( icon.id ),
																alt: cellLabel,
																loading: 'lazy',
																decoding: 'async',
																fetchPriority: 'low',
															}
														),
														el(
															'span',
															{ className: 'tbkkt-icon-picker-grid-label' },
															cellLabel
														)
													)
												)
											} )
										),
										el(
											'div',
											{ className: 'load-more-wrapper' },
											[
												el(
													'p',
													{ className: 'load-more-count' },
													showingCountText
												),
												gridIcons.length < filteredIcons.length
													? el(
														'button',
														{
															type: 'button',
															className: 'button button-primary tbkkt-icon-picker-load-more',
															onClick: () => {
																setGridVisibleCount( ( n ) => n + TBKKT_ICON_PICKER_PAGE_SIZE )
															},
														},
														pickerLoadMore
													)
													: null,
											]
										),
									]
					)
				),
				el(
					'aside',
					{ className: 'tbkkt-icon-picker-sidebar' },
					el(
						'div',
						{ className: 'tbkkt-icon-picker-preview' },
						el( 'label', null, preview ),
						selectedPreviewSrc
							? [
								selectedPreviewName
									? el(
										'p',
										{ className: 'tbkkt-icon-picker-preview-name' },
										selectedPreviewName
									)
									: null,
								el( 'img', {
									src: selectedPreviewSrc,
									alt: selectedPreviewName || '',
									loading: 'lazy',
									decoding: 'async',
									fetchPriority: 'low',
								} ),
							]
							: null
					),
					el(
						'div',
						{ className: 'tbkkt-icon-picker-categories' },
						el( 'label', null, categories ),
						el(
							'ul',
							null,
							el(
								'li',
								{ key: 'all' },
								el(
									'button',
									{
										type: 'button',
										className: 'tbkkt-icon-picker-categories-item' + ( activeCategory === 'all' ? ' is-active' : '' ),
										onClick: () => setActiveCategory( 'all' ),
									},
									el( 'span', { className: 'tbkkt-icon-picker-categories-term' }, all ),
									el( 'span', { className: 'tbkkt-icon-picker-categories-count' }, String( totalIcons ) )
								)
							),
							categoryList.map( ( category ) =>
								el(
									'li',
									{ key: category.key },
									el(
										'button',
										{
											type: 'button',
											className: 'tbkkt-icon-picker-categories-item' + ( activeCategory === category.key ? ' is-active' : '' ),
											onClick: () => setActiveCategory( category.key ),
										},
										el( 'span', { className: 'tbkkt-icon-picker-categories-term' }, category.label ),
										el( 'span', { className: 'tbkkt-icon-picker-categories-count' }, String( category.count ) )
									)
								)
							)
						)
					)
				)
			),
			el(
				'div',
				{ className: 'tbkkt-icon-picker-footer' },
				el(
					'button',
					{
						type: 'button',
						className: 'button button-primary button-large tbkkt-icon-picker-insert' + ( canInsert ? '' : ' button-disabled' ),
						onClick: onInsert,
						disabled: ! canInsert,
					},
					insertIcon
				)
			)
		)
	)

	if ( typeof document !== 'undefined' && document.body && typeof createPortal === 'function' ) {
		return createPortal( modalNode, document.body )
	}
	return modalNode
}