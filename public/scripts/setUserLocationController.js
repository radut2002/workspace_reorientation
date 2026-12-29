'use strict';

/**
 * Client-side JavaScript for the user location selection (Set User Location page).
 * Requires a `__i18n` object.
 */
var SetUserLocationController = function () {

	function handleUserLocationBtnClick() {
		$('.user-location-btn').on('click', function (event) {
			var requestedPlaceId = $(event.currentTarget).attr('value');
			
			$.ajax({
				type: 'PATCH',
				url: '/saveUserLocation/' + requestedPlaceId,
				headers: {'x-csrf-token': $(CSRF_SELECTOR).attr('content')},
				dataType: 'json',
				data: {},
				xhrFields: { withCredentials: true }
			}).done(function (data) {
				window.location = data.url;
			}).fail(function (xhr) {
				if (xhr.status !== 401) {
					toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
				}
			});
		});
	}
	
	return {
		init: function () {
			handleUserLocationBtnClick();
		}
	}
}();

$(document).ready(function () {
	SetUserLocationController.init();
});
