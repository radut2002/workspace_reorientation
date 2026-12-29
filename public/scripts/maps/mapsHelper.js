'use strict';

/**
 * Maps helper, all you need to animation transition from point A to point B.
 */
var MapsHelper = function () {
	var _panPath = [];   // An array of points the current panning action will use
	var _panQueue = [];  // An array of subsequent panTo actions to take
	var STEPS = 10;     // The number of steps that each panTo action will undergo

	/*
	 * Handy functions to project lat/lng to pixel
	 * Extracted from: https://developers.google.com/maps/documentation/javascript/examples/map-coordinates
	 **/
	function _project(latLng) {
		var TILE_SIZE = 256;

		var siny = Math.sin(latLng.lat() * Math.PI / 180);

		// Truncating to 0.9999 effectively limits latitude to 89.189. This is
		// about a third of a tile past the edge of the world tile.
		siny = Math.min(Math.max(siny, -0.9999), 0.9999);

		return new google.maps.Point(
			TILE_SIZE * (0.5 + latLng.lng() / 360),
			TILE_SIZE * (0.5 - Math.log((1 + siny) / (1 - siny)) / (4 * Math.PI)));
	}

	/**
	 * Handy functions to project lat/lng to pixel
	 * Extracted from: https://developers.google.com/maps/documentation/javascript/examples/map-coordinates
	 **/
	function _getPixel(latLng, zoom) {
		var scale = 1 << zoom
		var worldCoordinate = _project(latLng)
		return new google.maps.Point(
			Math.floor(worldCoordinate.x * scale),
			Math.floor(worldCoordinate.y * scale));
	}

	/**
	 * Given a map, return the map dimension (width and height)
	 * in pixels.
	 **/
	function _getMapDimenInPixels(map) {
		var zoom = map.getZoom()
		var bounds = map.getBounds()
		var southWestPixel = _getPixel(bounds.getSouthWest(), zoom)
		var northEastPixel = _getPixel(bounds.getNorthEast(), zoom)
		return {
			width: Math.abs(southWestPixel.x - northEastPixel.x),
			height: Math.abs(southWestPixel.y - northEastPixel.y)
		};
	}

	/**
	 * Given a map and a destLatLng returns true if calling
	 * map.panTo(destLatLng) will be smoothly animated or false
	 * otherwise.
	 *
	 * optionalZoomLevel can be optionally be provided and if so
	 * returns true if map.panTo(destLatLng) would be smoothly animated
	 * at optionalZoomLevel.
	 **/
	function _willAnimatePanTo(map, destLatLng, optionalZoomLevel) {
		var dimen = _getMapDimenInPixels(map);

		var mapCenter = map.getCenter();
		optionalZoomLevel = !!optionalZoomLevel ? optionalZoomLevel : map.getZoom();
		var destPixel = _getPixel(destLatLng, optionalZoomLevel);
		var mapPixel = _getPixel(mapCenter, optionalZoomLevel);
		var diffX = Math.abs(destPixel.x - mapPixel.x);
		var diffY = Math.abs(destPixel.y - mapPixel.y);
		return diffX < dimen.width && diffY < dimen.height;
	}

	/**
	 * Returns the optimal zoom value when animating
	 * the zoom out.
	 *
	 * The maximum change will be currentZoom - 3.
	 * Changing the zoom with a difference greater than
	 * 3 levels will cause the map to "jump" and not
	 * smoothly animate.
	 *
	 * Unfortunately the magical number "3" was empirically
	 * determined as we could not find any official docs
	 * about it.
	 **/
	function _getOptimalZoomOut(map, latLng, currentZoom) {
		if (_willAnimatePanTo(map, latLng, currentZoom - 1)) {
			return currentZoom - 1;
		} else if (_willAnimatePanTo(map, latLng, currentZoom - 2)) {
			return currentZoom - 2;
		} else {
			return currentZoom - 3;
		}
	}

	/**
	 * Given a map and a destLatLng, smoothly animates the map center to
	 * destLatLng by zooming out until distance (in pixels) between map center
	 * and destLatLng are less than map width and height, then panTo to destLatLng
	 * and finally animate to restore the initial zoom.
	 *
	 * optionalAnimationEndCallback can be optionally be provided and if so
	 * it will be called when the animation ends
	 */
	function _smoothlyAnimatePanTo(map, bounds, destLatLng, optionalAnimationEndCallback) {
		var initialZoom = map.getZoom();

		function zoomIn() {
			if (map.getZoom() < initialZoom) {
				map.setZoom(Math.min(map.getZoom() + 3, initialZoom));
			} else {
				google.maps.event.clearListeners(map, 'idle');

				if (!!optionalAnimationEndCallback) {
					optionalAnimationEndCallback()
				}
			}
		}

		function zoomOut() {
			if (_willAnimatePanTo(map, destLatLng)) {
				google.maps.event.clearListeners(map, 'idle');
				google.maps.event.addListener(map, 'idle', zoomIn);
				_panTo(map, bounds, destLatLng);
			} else {
				map.setZoom(_getOptimalZoomOut(map, destLatLng, map.getZoom()));
			}
		}

		//here you should disable all the ui controls that your app uses
		map.setOptions({
			mapTypeControl: false,
			navigationControl: false,
			scrollwheel: false,
			streetViewControl: false,
			zoomControl: false,
			fullscreenControl: false
		});
		map.setZoom(_getOptimalZoomOut(map, destLatLng, initialZoom));
		google.maps.event.addListener(map, 'idle', zoomOut);
	}

	function _panTo(map, bounds, destLatLng) {
		var newLat = destLatLng.lat();
		var newLng = destLatLng.lng();

		if (_panPath.length > 0) {
			// We are already panning...queue this up for next move
			_panQueue.push([newLat, newLng]);
		} else {
			// Lets compute the points we'll use
			_panPath.push("LAZY SYNCRONIZED LOCK");  // make length non-zero - 'release' this before calling setTimeout
			var curLat = bounds.getCenter().lat();
			var curLng = bounds.getCenter().lng();
			var dLat = (newLat - curLat) / STEPS;
			var dLng = (newLng - curLng) / STEPS;

			for (var i = 0; i < STEPS; i++) {
				_panPath.push([curLat + dLat * i, curLng + dLng * i]);
			}
			_panPath.push([newLat, newLng]);
			_panPath.shift();      // LAZY SYNCRONIZED LOCK
			setTimeout(_doPan, 20, map);
		}
	}

	function _doPan(map) {
		var next = _panPath.shift();
		if (next != null) {
			// Continue our current pan action
			map.panTo(new google.maps.LatLng(next[0], next[1]));
			setTimeout(_doPan, 20, map);
		} else {
			// We are finished with this pan - check if there are any queue'd up locations to pan to
			var queued = _panQueue.shift();
			if (queued != null) {
				map.panTo(new google.maps.LatLng(queued[0], queued[1]));
			}
		}
	}

	return {
		smoothlyAnimatePanTo: _smoothlyAnimatePanTo
	}
}();


