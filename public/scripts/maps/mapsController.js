var MapsController = function () {
	/*
		Variable and constants section.
	*/
	/**
	 * Max zoom level to go for markers cluster.
	 */
	var MAX_ZOOM_LEVEL = 15;
	/**
	 * Max number of ids in api call.
	 */
	var MAX_CLINIC_IDS = 25;

	/**
	 * The default zoom level, but could be set to different value.
	 */
	var _zoomLevelOnInit = 10;

	/**
	 * The ID of the interval used for the map's  clinics avalabilities auto-refresh.
	 */
	var _clinicsAvalabilitiesTimeIntervalId = null;

	/**
	 * Enum of the Google Maps events.
	 */
	var MAPS_EVENT = {
		TILESLOADED: 'tilesloaded'
	};

	/**
	 * The Map object.
	 */
	var _map = null;

	var _directionsDisplay = null;

	/**
	 * The Map bounds object.
	 */
	var _mapbounds = null;

	/**
	 * The list of clinics and institutions for the map.
	 */
	var _clinicsAndInstitutions = [];

	/**
	 * List of the markers for the Map.
	 */
	var _markersList = { clinic: [], hospital: [] };

	/**
	 * List of the markers cluster for the Map.
	 */
	var _markerClusterer;
	/**
	 * The currently opened _Info Window_.
	 */
	var _openedInfoWindow;

	/**
	 * The temporary position for postal code marker (LatLng object).
	 */
	var _positionPostalCode;
	var _postalCodeMarker;

	/**
	 * The current clinic' marker.
	 */
	var _currentSelectedClinicMarker;

	/**
	 * The isDisplayClinicPathInfo.
	 */
	var _isDisplayClinicPathInfo = false;

	/**
	 * It is not possible to 'setCenter' or 'setZoom' before the tiles are loaded. The behavior isn't
	 * what we want before that. This variable states whether the tiles are loaded or not.
	 */
	var _tilesLoaded = false;

	/*
		Utils section.
	*/

	/**
	 * Reset informations.
	 */
	function _resetInformations() {
		_clinicsAndInstitutions = [];
		_markersList = { clinic: [], hospital: [] };
		_tilesLoaded = false;
	}


	/*
		Map build and create section.
	*/


	/**
	 * Initializes the __Map__ object.
	 *
	 * @param {HTMLElement} mapElement HTML element of the Map container.
	 */
	function _createMap(mapElement) {
		// Get the map's center location as the first hospital's location in the list.
		var hospitalLocation;

		_clinicsAndInstitutions.some(function (place) {
			if (place.placeType === __placeTypes.hospital) {
				hospitalLocation = place.location;

				return false;
			}

			return true;
		});

		var hospitalLatLng = new google.maps.LatLng(
			hospitalLocation.coordinates[1],
			hospitalLocation.coordinates[0]
		);


		_map = new google.maps.Map(mapElement, {
			streetViewControl: false,
			mapTypeControl: false,
			center: hospitalLatLng,
			zoom: _zoomLevelOnInit,
			styles: [{ featureType: 'poi', stylers: [{ visibility: 'off' }] }],
			mapTypeId: google.maps.MapTypeId.ROADMAP
		});

		_directionsDisplay = new google.maps.DirectionsRenderer({
			suppressMarkers: true,
			preserveViewport: true
		});
		_directionsDisplay.setMap(_map);

		google.maps.event.addListenerOnce(_map, MAPS_EVENT.TILESLOADED, function (e) {
			_tilesLoaded = true;
		});
	}

	/**
	 * Initializes the __Map__ options.
	 */
	function _defaultMapOptions() {
		_map.setOptions({
			streetViewControl: false,
			mapTypeControl: false,
			navigationControl: true,
			scrollwheel: true,
			zoomControl: true,
			fullscreenControl: true,
		});
	}

	/**
	 * Gets the clinics and the institutions from the BE.
	 * Once retrieved, it:
	 * - Builds the markers.
	 * - Displays the markers.
	 * - Centers and fits the map with the markers.
	 *
	 * @param {HTMLElement} mapElement HTML element of the Map container.
	 */
	function _getDataAndInitMap(mapElement) {
		var sFunc = function (data) {
			_resetInformations();
			_clinicsAndInstitutions = data;
			_createMap(mapElement);
			_initPlaceMarkers();
			_initMarkerClusterer();
			_displayMarkers();
			_mapbounds = _getMapLatLngBounds();
			_centerMapToMarkers();
			_getClinicsAvailability();
		}
		var fFunc = function (xhr) { }

		if ($(mapElement).children().length === 0) {
			PlaceService.getClinicsAndHospitals('', __selectedComplaint.complaintId, __suspectedCovid, sFunc, fFunc);
		} else {
			_centerMapToMarkers();
		}
	}

	/**
	 * Prepare clinics' ID for call.
	 *
	 * @returns {[number]} List of clinics' ID.
	 */
	function _getClinicIds() {
		return _clinicsAndInstitutions.filter(function (place) {
			return place.placeType === __placeTypes.clinic;
		}).map(function (place) {
			return place.placeId;
		});
	}

	/**
	 * Changes clinic icon based on avalability (can we take an appointment).
	 *
	 * @param {Array} clinics result from ScheduleService.scheduleByClinics
	 */
	function _updateMarkerBasedOnAvalability(clinics) {
		// Filter maker list in case of data loaded in chunk.
		var clinicIds = clinics.map(function (clinic) { return clinic.placeId });
		var filteredMarkerList = _markersList[__placeTypes.clinic].filter(function (marker) {
			return clinicIds.indexOf(marker.placeId) !== -1;
		});

		filteredMarkerList.forEach(function (marker) {
			var foundClinics = _clinicsAndInstitutions.filter(function (place) {
				return marker.placeType === __placeTypes.clinic && place.placeId === marker.placeId;
			});

			if (foundClinics && foundClinics.length) {
				// Clinic with its sisterClinics.
				var ids = (foundClinics[0].sisterClinics && foundClinics[0].sisterClinics.length) ? [foundClinics[0].placeId].concat(foundClinics[0].sisterClinics) : [foundClinics[0].placeId];
				var filteredClinics = clinics.filter(function (clinic) {
					return ids.indexOf(clinic.placeId) !== -1;
				});
				// Availability calculation.
				var hasAvailability = filteredClinics.some(function (clinic) {
					return clinic.hasAvailableTimeSlots;
				});
				//ownPatientOnly calculation
				var ownPatientOnly = filteredClinics.every(function (clinic) {
					return clinic.ownPatientOnly;
				});
				//isComplaintExcluded calculation
				var isComplaintExcluded = filteredClinics.every(function (clinic) {
					return clinic.isComplaintExcluded;
				});

				marker.setIcon({
					scaledSize: new google.maps.Size(25, 41),
					url: (hasAvailability) ? __mapIconsUrl.clinicAvailable : __mapIconsUrl.clinicUnavailable,
					optimized: false
				});
				marker.set('hasAvailability', hasAvailability);
				marker.set('ownPatientOnly', ownPatientOnly);
				marker.set('isComplaintExcluded', isComplaintExcluded);
			}
		});

		_refreshMarkers();
	}

	/**
	 * Gets the clinics' availability to update their marker.
	 */
	function _getClinicsAvailability() {
		var clinicIds = _getClinicIds().chunk(MAX_CLINIC_IDS); // Clinics ID in chunk for performance
		var payload = {
			previewDate: moment().format(dateFormat[__i18n.locale].shortDateFormat).toString(),
			nbrDays: 2,
			selectedComplaintId: __selectedComplaint.complaintId,
			useSupportPandemicClinics: __suspectedCovid,
			checkForTimeslotAvailability: true
		}
		var sFunc = function (data) {
			_updateMarkerBasedOnAvalability(data);
		}
		var fFunc = function (xhr) { }

		clinicIds.forEach(function (ids, i) {
			setTimeout(ScheduleService.scheduleByClinics, (350 * i), ids, payload, sFunc, fFunc);
		});
	}


	/*
		Info Window section.
	*/


	/**
	 * Builds the content for an Info Content based on the given place.
	 *
	 * @param {object} place A place (_clinic_ or _hospital_).
	 * @returns {string} The content of an _info content_.
	 */
	function _buildInfoWindowContent(place) {
		var hasPhone = place.phone && place.phone !== '';
		var content = "<h4><b>" + place.description + "</b></h4>" +
			"<p class='italic margin-bottom-5'>" + place.address + "</p>" +
			(hasPhone ? "<p class='margin-bottom-5'>" + place.phone + "</p>" : '');

		return content;
	}

	/**
	 * Opens a marker's info window. It also ensures that one info window
	 * is open at a time.
	 *
	 * @param {google.maps.Marker} marker A marker.
	 */
	function _openInfoWindowOfMarker(marker) {
		_closeInfoWindow();
		_openedInfoWindow = marker.get('infoWindow');
		_openedInfoWindow.open(_map, marker);
	}

	/**
	 * Close info window.
	 */
	function _closeInfoWindow() {
		if (_openedInfoWindow) {
			_openedInfoWindow.close();
		}
	}


	/*
		Maps marker section.
	*/


	/**
	 * Adds a click listener on a marker to ensure only one info window is open
	 * at a time. Handles the logic when the user clicks on a marker.
	 *
	 * @param {google.maps.Marker} marker A marker.
	 */
	function _addClickListenerToMarker(marker) {
		marker.addListener('click', function () {
			_openInfoWindowOfMarker(marker);
			toggleVisibility(false, selectedClinicFullSchedulePortletSelector);


			// Search for the marker's associated clinic object.
			if (marker.get('placeType') === 'clinic') {
				_currentSelectedClinicMarker = marker;
				var clinic = _clinicsAndInstitutions.filter(function (place) {
					return place.placeType === marker.placeType && place.placeId === marker.placeId;
				})[0];

				if (marker.get('sisterClinics').length) {
					var sisterPlaces = [];

					marker.get('sisterClinics').forEach(function (placeId) {
						var place = _clinicsAndInstitutions.filter(function (place) {
							return place.placeId === placeId;
						});

						if (place.length && place[0].sisterClinicType !== 'GENERIC') {
							sisterPlaces.push(place[0]);
						}
					});
				}

				MapsSchedulePanelController.setSelectedClinicDetails(clinic);
				MapsSchedulePanelController.fetchScheduleData(clinic);

				//if we display path info, toggle a click
				if (_isDisplayClinicPathInfo) {
					$(clinicPathButtonSelector).click();
				}

			} else {
				MapsSchedulePanelController.clearMapsSchedulePanel();
			}
		});
	}

	/**
	 * Checks if we include the sister clinic on map.
	 *
	 * @param {object} place A clinic.
	 * @returns {boolean} Whether or not the place has `GENERIC` syster clinics and supports pandemic.
	 */
	function _isSisterClinicToBeInclude(place) {
		return place.placeType === 'clinic' &&
			(place.sisterClinicType === 'GENERIC' || place.sisterClinicType === 'CNESST') &&
			place.supportPandemic &&
			__suspectedCovid;
	}

	/**
	 * Initializes the list of markers based on the list of places.
	 * Each clinic and hospital has its marker.
	 */
	function _initPlaceMarkers() {
		_markersList = { clinic: [], hospital: [] };

		_clinicsAndInstitutions.forEach(function (place) {
			//make sure there is a location
			if (place.location && place.location.coordinates && place.location.coordinates.length === 2) {
				if (!place.sisterClinicType || _isSisterClinicToBeInclude(place)) {	// No marker for sister clinics.
					var placePosition = new google.maps.LatLng(
						place.location.coordinates[1],
						place.location.coordinates[0]
					);
					var markerOptions = {
						position: placePosition,
						center: placePosition,
						icon: {
							scaledSize: new google.maps.Size(25, 41),
							optimized: false
						}
					};

					if (place.placeType === __placeTypes.clinic) {
						markerOptions.icon['url'] = __mapIconsUrl.clinic;
					} else if (place.placeType === __placeTypes.hospital) {
						markerOptions.icon['url'] = __mapIconsUrl.hospital;
						markerOptions['zIndex'] = 999;
					}

					/*
						Info window
					*/
					var infoWindow = new google.maps.InfoWindow({
						content: _buildInfoWindowContent(place),
						infoBoxClearance: new google.maps.Size(1, 1)
					});

					/*
						Marker
					*/
					var marker = new google.maps.Marker(markerOptions);

					_markersList[place.placeType].push(marker);
					marker.set('infoWindow', infoWindow);
					marker.set('placeId', place.placeId);
					marker.set('placeType', place.placeType);
					marker.set('sisterClinics', place.sisterClinics || []);
					marker.set('supportPandemic', place.supportPandemic);
					_addClickListenerToMarker(marker);
				}
			}
		});
	}

	/**
	 * Initializes the Marker Clusterer.
	 */
	function _initMarkerClusterer() {
		if (_markerClusterer) {
			_markerClusterer.clearMarkers();
		}

		_markerClusterer = new MarkerClusterer(_map, _markersList.clinic, {
			styles: [
				{
					height: 41,
					url: __mapIconsUrl.cluster,
					width: 25,
					textSize: 18,
					anchorText: [2, 0],
					textColor: "white"
				},
			],
			gridSize: 10,
			maxZoom: MAX_ZOOM_LEVEL,
			zoomOnClick: false,
			averageCenter: true
		});

		google.maps.event.clearListeners(_markerClusterer, 'click');
		google.maps.event.addListener(_markerClusterer, 'click', _handleMarkerClustererClick);
	}

	/**
	 * Initializes the Marker Clusterer.
	 */
	function _handleMarkerClustererClick(e) {
		var clusterMarkerPlaceIds = e.getMarkers().map(function (marker) { return marker.placeId; });
		var clinicsInfos =
			_clinicsAndInstitutions
				.filter(function (place) { return clusterMarkerPlaceIds.indexOf(place.placeId) !== -1; })
				.map(function (place) { return { placeId: place.placeId, name: place.name, location: place.location }; });

		// Compute the distance between the clinics in the cluster.
		var isSameLocation = true;

		for (var i = 0; i < clinicsInfos.length; i++) {
			for (var j = i + 1; j < clinicsInfos.length; j++) {

				var coordinates1 = clinicsInfos[i].location.coordinates;
				var coordinates2 = clinicsInfos[j].location.coordinates;
				var distance = getMetersDistanceFromLatLng(coordinates1[1], coordinates1[0], coordinates2[1], coordinates2[0]);

				if (Math.abs(distance) > 10) {
					j = i = clinicsInfos.length; //exit loop
					isSameLocation = false;
				}
			}
		}

		var clusterIconCenter = e.clusterIcon_.center_;

		if (isSameLocation) {
			var infoWindowContent = '<h4 class="bold">' + __i18n.mapInfoWindowSelectClinicTitleLabel + '</h4>';

			infoWindowContent += '<p class="margin-bottom-5 italic">' + __i18n.mapInfoWindowSameAddrClinicsP1 + '</p>';
			infoWindowContent += '<p class="margin-bottom-5 italic">' + __i18n.mapInfoWindowSameAddrClinicsP2 + '</p>';

			clinicsInfos.forEach(function (info) {
				infoWindowContent += '<button class="btn blue-hoki marker-cluster-clinic-button margin-bottom-5 full-width center-text" placeId="' + info.placeId + '">' + info.name + '</button>';
			});

			var infoWindow = new google.maps.InfoWindow({
				content: infoWindowContent,
				infoBoxClearance: new google.maps.Size(1, 1),
				position: clusterIconCenter
			});

			_closeInfoWindow();
			_openedInfoWindow = infoWindow;
			_openedInfoWindow.open({
				map: _map
			});

			google.maps.event.addListener(_openedInfoWindow, 'domready', _handleInfoWindowButtonClick);
		} else {
			var marker = e.getMarkers()[0];

			_map.panTo(marker.getPosition());
			_map.setZoom(_map.getZoom() + 2);
		}
	}

	function _handleInfoWindowButtonClick() {
		$('.marker-cluster-clinic-button').on('click', function () {
			var placeId = $(this).attr('placeId');

			_selectClinicMarkerById(placeId, false);
		});
	}

	/**
	 * Will display the markers of the places with the specified placeType on the map.
	 */
	function _displayMarkers() {
		for (var key in _markersList) {
			_markersList[key].forEach(function (marker) {
				marker.setMap(_map);
			});
		}
	}

	/**
	 * Will return the bounds of map, to display all markers.
	 *
	 * @returns {google.maps.Bounds} The map bounds for the current list of markers.
	 */
	function _getMapLatLngBounds() {
		var bounds = new google.maps.LatLngBounds();

		for (var key in _markersList) {
			_markersList[key].forEach(function (marker) {
				bounds.extend(marker.getPosition());
			});
		}

		return bounds;
	}

	/**
	 * Will center and zoom the map to fit all the markers specified in the function parameters.
	 */
	function _centerMapToMarkers() {
		if (!_tilesLoaded) {
			google.maps.event.addListenerOnce(_map, MAPS_EVENT.TILESLOADED, function (e) {
				_tilesLoaded = true;
				_map.fitBounds(_mapbounds);
				_map.setCenter(_mapbounds.getCenter());
				_zoomLevelOnInit = _map.getZoom();
			});
		} else {
			_map.fitBounds(_mapbounds);
			_map.setCenter(_mapbounds.getCenter());
			_map.setZoom(_zoomLevelOnInit);
		}
	}

	/**
	 * Selects a clinic marker on the map. This means:
	 * - Pans to that marker.
	 * - Opens that marker's info window.
	 *
	 * @param {string} clinicId ID of a clinic (principal or sister clinic's ID).
	 * @param {boolean} withAnimation, trigger map animation.
	 */
	function _selectClinicMarkerById(clinicId, withAnimation) {
		var markers = _markersList[__placeTypes.clinic].filter(function (m) {
			return m.placeId === clinicId || m.sisterClinics.indexOf(clinicId) !== -1;
		});

		if (markers.length === 0) {
			toastr.error(__i18n.searchClinicOnMapError, __i18n.toastTypeError);
			return;
		}

		var marker = markers[0];

		marker.setMap(_map);

		if (withAnimation) {
			// Do animation for transition to marker.position.
			_map.setZoom(_zoomLevelOnInit);
			MapsHelper.smoothlyAnimatePanTo(_map, _mapbounds, marker.position, function () {
				_defaultMapOptions();
				_map.setZoom(_zoomLevelOnInit + 2);
				_initMarkerClusterer();
				_refreshMarkers();
				new google.maps.event.trigger(marker, 'click');
			});
		} else {
			new google.maps.event.trigger(marker, 'click');
		}
	}

	/**
	 * Pans to a desired postal code's area whilst also showing at least one clinic marker to the user.
	 *
	 * @param {string} postal Postal code.
	 */
	function _panToPostalCode(postalCode) {
		MapsLocationService.getLocation(postalCode, __countryRestrictions, function (location, status) {
			if (status === 'OK') {
				if (_postalCodeMarker) {	// Remove if already exists.
					_removeMarkerFromMap(_postalCodeMarker);
				}

				if (_openedInfoWindow) {	// close existing info window.
					_openedInfoWindow.close();
				}

				if (location) {	// Add Marker for postal code and animate to it.
					_positionPostalCode = new google.maps.LatLng(location.lat(), location.lng());
					_postalCodeMarker = _addMarkerToMap(_positionPostalCode);
					_map.setZoom(_zoomLevelOnInit);
					MapsHelper.smoothlyAnimatePanTo(_map, _mapbounds, _positionPostalCode, function () {
						_defaultMapOptions();
						_map.setZoom(_zoomLevelOnInit);
						_initMarkerClusterer();
						_refreshMarkers();
					});
				}
			} else {
				if (status === "ZERO_RESULTS") {
					toastr.warning(__i18n.postalCodeSearchNoResultMsg, __i18n.commonWarning);
				} else {
					toastr.error(__i18n.postalCodeSearchError, __i18n.toastTypeError);
				}
			}
		});
	}

	/**
	 * Adds a marker to the map.
	 *
	 * @param {google.maps.LatLng} position
	 * @returns {google.maps.Marker} The created marker.
	 */
	function _addMarkerToMap(position) {
		var markerOptions = {
			position: position,
			center: position
		};
		var marker = new google.maps.Marker(markerOptions);

		marker.setMap(_map);

		return marker;
	}

	/**
	 * Removes a marker from the map.
	 *
	 * @param {google.maps.Marker}
	 */
	function _removeMarkerFromMap(marker) {
		if (!marker) {
			return;
		}

		marker.setMap(null);
		_markerClusterer.removeMarker(marker);
	}



	// Show/hide any markers currently in the array based on conditions.
	function _refreshMarkers() {
		var isComplaintExcluded = $(clinicMaskExcludedComplaintSelector).iCheck('update')[0].checked;
		var hasNoAvailability = $(clinicMaskWithoutAvailabilitySelector).iCheck('update')[0].checked;
		var ownPatientOnly = $(clinicMaskPatientOnlySelector).iCheck('update')[0].checked;

		_markerClusterer.clearMarkers();

		_markersList.clinic.forEach(function (marker) {
			var hide = (isComplaintExcluded && marker.isComplaintExcluded) ||
				(hasNoAvailability && !marker.hasAvailability && !marker.isComplaintExcluded) ||
				(ownPatientOnly && marker.ownPatientOnly);

			if (hide) {
				if (marker.infowindow) { marker.infowindow.close(); }

				marker.setMap(null);
				_markerClusterer.removeMarker(marker);
			} else {
				marker.setMap(_map);
				_markerClusterer.addMarker(marker);
			}
		});

		_markerClusterer.repaint();
	}


	/*
		Return to hospital button section.
	*/


	/**
	 * Handles a click on the __Return to home__ button.
	 */
	function _defaultResultButtonHandler() {
		$(defaultClinicResultButtonSelector).on('click', function () {
			if (_postalCodeMarker) {	//remove postal code marker if already exists
				_removeMarkerFromMap(_postalCodeMarker);
			}

			if (_openedInfoWindow) {	// Close info window if already exists.
				_openedInfoWindow.close();
			}

			_map.setZoom(_zoomLevelOnInit);
			MapsHelper.smoothlyAnimatePanTo(_map, _mapbounds, _mapbounds.getCenter(), function () {
				_defaultMapOptions();
				_map.setZoom(_zoomLevelOnInit);
				_initMarkerClusterer();
				_refreshMarkers();
			});
		});
	}


	/*
		Getter - setter functions section.
	*/


	/**
	 * Getter for _postalCodeMarker.
	 */
	function _getPostalCodeMarker() {
		return _postalCodeMarker;
	}

	/**
	 * Getter for _clinicsAndInstitutions.
	 */
	function _getClinicsAndInstitutions() {
		return _clinicsAndInstitutions;
	}

	/**
	 * Getter for _currentSelectedClinicMarker.
	 */
	function _getCurrentSelectedClinicMarker() {
		return _currentSelectedClinicMarker;
	}

	/*
		Common functions for the Maps controllers.
	*/


	/**
	 * Removes the event handler for the selector item.
	 */
	function _resetHandler(selector, eventType) {
		$(selector).off(eventType);
	}

	/**
	 * Sets an interval to automatically refresh the schedule display.
	 */
	function _setClinicsAvalabilitiesAutoRefresh() {
		_clinicsAvalabilitiesTimeIntervalId = setInterval(function () {
			_getClinicsAvailability();
		}, SCHEDULE_REFRESH_INTERVAL);
	}

	/**
	 * Clears the time interval (schedule's auto-refresh).
	 */
	function _clearClinicsAvalabilitiesAutoRefresh() {
		clearAutoRefresh(_clinicsAvalabilitiesTimeIntervalId);
	}

	/**
	 * Handles the click on the display mask panel button.
	 */
	function _handleMaskClinicsPanelToggle() {
		$(maskClinicsPanelToggleButtonSelector).off('click');
		$(maskClinicsPanelToggleButtonSelector).on('click', function (e) {
			toggleVisibility(!$(maskClinicsPanelSelector).is(':visible'), maskClinicsPanelSelector);
		}).on('mouseleave', function () {
			// Check for classes,in case tooltip stays attach to button.
			$(".tooltip, .fade, .top,.in").tooltip('hide')
		});
	}

	/**
	 * get user lng lat base on user lieu pratique.
	 * @param {string} placeId
	 */
	function _getUserLngLat(placeId) {
		//check if user placeId is in markers' hospital
		var markers = _markersList[__placeTypes.hospital].filter(function (m) {
			return m.placeId === placeId;
		});
		if (markers && markers.length) {
			return markers[0].position;
		} else {
			//return first hopital
			return _markersList[__placeTypes.hospital][0].position;
		}
	}

	/**
	 * Handles the click on the display mask checkboxes.
	 */
	function _handleCheckboxClick() {
		$('input[name="clinic-mask-checkbox"]').off('ifChanged');
		$('input[name="clinic-mask-checkbox"]').on('ifChanged', function (event) {
			_refreshMarkers();
		});
	}

	/**
	 * Handles a click on the __Path__ button.
	 * Retrieves and displays the direction to a clinic.
	 */
	function _handleClinicPathClick() {
		$(clinicPathButtonSelector).on('click', function (e) {
			_isDisplayClinicPathInfo = true;
			var sFunc = function (response) {
				//get value from response routes
				if (response.routes && response.routes.length && response.routes[0].legs && response.routes[0].legs.length) {
					toggleVisibility(true, clinicPathInfoPanelSelector);
					_directionsDisplay.setDirections(response);
					$('.clinic-distance-info').html(response.routes[0].legs[0].distance.text);
					$('.clinic-duration-info').html(response.routes[0].legs[0].duration.text);
				} else {
					_directionsDisplay.setDirections(null);
					$('.clinic-distance-info').html("");
					$('.clinic-duration-info').html("");
				}
			}
			var fFunc = function () {
				console.error(__i18n.errorFetchingDirection, 'for clinic: ' + _currentSelectedClinicMarker.placeId);
				toastr.error(__i18n.errorFetchingDirection, __i18n.toastTypeError);
			}

			//prepare lat/lng from current working place and selected clinic
			var start = _getUserLngLat(__currentPlace);
			var end = _currentSelectedClinicMarker.position;

			GoogleMapService.getRoute(start, end, sFunc, fFunc);

		}).on('mouseleave', function () {
			// Check for classes,in case tooltip stays attach to button.
			$(".tooltip, .fade, .top,.in").tooltip('hide')
		});
	}

	/**
	 * Gets distance in meters between 2 LatLng points.
	 * 
	 * @param {number} lat1 Latitude of first point.
	 * @param {number} lng1 Longitude of first point.
	 * @param {number} lat2 Latitude of second point.
	 * @param {number} lng2 Longitude of second point.
	 * @returns Distance in meters between the 2 points.
	 * {@link https://newbedev.com/how-to-convert-latitude-or-longitude-to-meters}
	 */
	function getMetersDistanceFromLatLng(lat1, lng1, lat2, lng2) {
		var latMid, m_per_deg_lat, m_per_deg_lon, deltaLat, deltaLon;

		latMid = (lat1 + lat2) / 2.0;

		// Convert lat and lng to degrees and then convert them in meters.
		m_per_deg_lat = 111132.954 - 559.822 * Math.cos(2.0 * latMid) + 1.175 * Math.cos(4.0 * latMid);
		m_per_deg_lon = (3.14159265359 / 180) * 6367449 * Math.cos(latMid);

		// Computer difference for lats and lngs.
		deltaLat = Math.abs(lat1 - lat2);
		deltaLon = Math.abs(lng1 - lng2);

		// Apply Pythagorean theorem to get distance between 2 points.
		return Math.sqrt(Math.pow(deltaLat * m_per_deg_lat, 2) + Math.pow(deltaLon * m_per_deg_lon, 2));
	}

	return {
		/**
		 * Initializes the Maps controller.
		 *
		 * @param {HTMLElement} mapElement The map container.
		 */
		init: function (mapElement) {
			_getDataAndInitMap(mapElement);

			// Initialize the search Ctrl.
			MapsSearchClinicNameController.init();

			// Initialize the search postal code Ctrl.
			MapsSearchPostalCodeController.init();

			// Initialize the maps sechedule panel Ctrl.
			MapsSchedulePanelController.init();

			// Initialize location service.
			MapsLocationService.init();

			// Initialize the maps open timeslots panel Ctrl (quick rdvs).
			MapsOpenSlotsController.init();
			_defaultResultButtonHandler();

			// Make the portlet headers collaspsable.
			handleTogglePanel();

			_handleMaskClinicsPanelToggle();

			// Checkbox click to show/hide clinic markers.
			_handleCheckboxClick();

			// Display info on route from hospital to clinic.
			_handleClinicPathClick();

		},
		clearClinicsAvalabilitiesAutoRefresh: _clearClinicsAvalabilitiesAutoRefresh,
		closeInfoWindow: _closeInfoWindow,
		panToPostalCode: _panToPostalCode,
		selectClinicMarkerById: _selectClinicMarkerById,
		setClinicsAvalabilitiesAutoRefresh: _setClinicsAvalabilitiesAutoRefresh,
		removeMarkerFromMap: _removeMarkerFromMap,
		/* getter - setter */
		getPostalCodeMarker: _getPostalCodeMarker,
		getClinicsAndInstitutions: _getClinicsAndInstitutions,
		getCurrentSelectedClinicMarker: _getCurrentSelectedClinicMarker,
		/* common functions for the Maps controllers */
		resetHandler: _resetHandler
	}
}();
