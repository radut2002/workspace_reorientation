'use strict';

/**
 * Maps helper, all you need to animation transition from point A to point B.
 */
var MapsLocationService = function () {
	/**
	 * The Geocoder object.
	 */
	var _geocoder = null;

	/**
	 * Initializes the different external services used by the map.
	 */
	function _initMapsLocationServices() {
		if (!_geocoder) {
			_geocoder = new google.maps.Geocoder();
		}
	}

	/**
	 * Get location (lat lgn) of address if country restrict to it
	 * @param {String} address to lock for.
	 * @param {String} country restrict search to country if exists.
	 * @returns {callback} callback.
	 */
	function _getLocation(address, country, callback) {
		var request = { address: address };
		if (country) { request.region = country; };

		_geocoder.geocode(request, function (result, status) {
			if (status === 'OK') {
				//check result
				var location = null;
				if (result.length === 1) {
					location = result[0].geometry.location;
				} else {
					//check for result that match country
					for (var i = 0; i < result.length; i++) {
						var country = _getInfoFromAddressComponents(result[i], 'country').short_name;
						if (country === request.region) {
							location = result[i].geometry.location;
							break;
						};
					}
				}
				callback(location, status);
			} else {
				callback(null, status);
			}
		});
	}

	/**
	 *
	 * @param {Object} placeResult Object containing address info from Maps api.
	 * @param {*} property The property we want to extract from the placeResult.
	 * @returns {Object} The object matching with the property being searched for.
	 */
	function _getInfoFromAddressComponents(placeResult, property) {
		var item;
		for (var i = 0; i < placeResult.address_components.length; i++) {
			for (var j = 0; j < placeResult.address_components[i].types.length; j++) {
				if (placeResult.address_components[i].types[j] === property) {
					item = placeResult.address_components[i];
					return item;
				}
			}
		}
	}

	return {
		init: function () {
			_initMapsLocationServices();
		},
		getLocation: _getLocation
	}
}();
