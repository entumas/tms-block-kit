// --------------------------------------------------
//	Infrastructure: Supported blocks
// --------------------------------------------------


;( () => {
	'use strict'
	const tbkktSupportedBlocksGetList = ( featureKey ) => {
		const data = typeof window !== 'undefined' ? window.tbkktSupportedBlocksData : null
		if ( ! featureKey || ! data || ! data.features ) return []

		const list = data.features[ featureKey ]
		return Array.isArray( list ) ? list.slice() : []
	}
	window.tbkktSupportedBlocksGetList = tbkktSupportedBlocksGetList
} )()