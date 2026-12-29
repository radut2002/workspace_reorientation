'use strict';

/**
 * Script for the Doctor service ($Ajax call).
 */
var GoogleMapService = function () {

	var directionsService = new google.maps.DirectionsService();

	function _getRoute(start, end, success, fail) {
		var request = {
			origin: start,
			destination: end,
			travelMode: google.maps.DirectionsTravelMode.DRIVING
		};
		directionsService.route(request, function(response, status) {
			if (status == google.maps.DirectionsStatus.OK) {
				success(response);
			} else {
				fail();
			}
		});
	}


	return {
		getRoute: _getRoute,
	}
}()
