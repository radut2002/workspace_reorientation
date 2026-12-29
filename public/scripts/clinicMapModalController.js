/**
 * Client-side JS for pages that display a modal of clinic maps/directions.
 *
 * Requires:
 * - `__currentPlace`: the current user's workplace ID.
 * - `__i18n`: with the following keys: `toastTypeError`, `errorFetchingDirection`, `unavailable`.
 */

var ClinicMapModalController = function() {
	'use strict';

	/** Maps of clinic direction information, keyed by clinic ID. */
	var _clinicDirections = {};

	/**
	 * Handles "clinic maps" button click and displays the appropriate modal dialog.
	 * Handles clicks on clinic tabs inside the "maps" modal dialog.
	 */
	function handleMapsModal () {
		$('.help-maps').click(function () {
			// Gets the dialog content by cloning an element from the current document.
			var sectorId = $(this).attr('data-target');
			var content = $('#sector-' + sectorId + '-maps-modal-body').clone();
			// Make div IDs unique by removing the `original-` prefix. This step is required for the
			// tabs to work properly after the clone.
			content.find('div[id|="original"]').each(function (index, elem) {
				var $elem = $(elem);
				$elem.attr('id', $elem.attr('id').substring('original-'.length));
			});

			// Ensure direction data is set for the first clinic tab.
			var firstClinicId = content.find('.clinic-map-tab').eq(0).data('clinicId');
			ensureMapsModalContent(firstClinicId);

			bootbox.dialog({
				title: $('#sector-maps-modal-title').html(),
				message: content,
				buttons: {
					cancel: {
						label: __i18n.okBtn,
						className: "btn-success"
					}
				},
				size: 'large'
			});

		});

		$('body').on('click', 'a.clinic-map-tab', function onClinicMapTabClick(evt) {
			ensureMapsModalContent($(evt.target).data('clinicId'));
		});

	}

	/**
	 * Makes sure the specified clinic has its direction information up to date, both in the clinic maps modal dialog
	 * (if displayed) and in the hidden dialog template. Data is fetched and set only once (per page lifetime).
	 *
	 * @param {String} clinicId The ID of the clinic for which direction data should be fetched and set.
	 */
	function ensureMapsModalContent(clinicId) {

		if (!(clinicId in _clinicDirections)) {

			fetchClinicDirection(clinicId, function setDirectionData(data) {

				$('.clinic-' + clinicId + '-distance-info').html(data.distance);
				$('.clinic-' + clinicId + '-duration-info').html(data.duration);

				// Load the static map image.
				var img = new Image();
				img.onload = function() {
					// On load success, insert the image in its container.
					$('.clinic-' + clinicId + '-map-container').empty().append(img);
				};
				img.onerror = function() {
					// On load error, indicate the map is not available.
					$('.clinic-' + clinicId + '-map-container').html('<div>' + __i18n.mapUnavailable + '</div>');

					// Copyrights information is included in the map image, but if the image can't be displayed, copyright
					// from the direction data is displayed.
					$('.clinic-' + clinicId + '-copyrights').html(data.copyrights);
				}
				img.src = '/staticmap/' + __currentPlace + '/' + clinicId + '?destinationType=place&language=' + __i18n.locale;

			});

		}
	}

	/**
	 * Fetches direction data from the back-end for the specified clinic and invoke a callback with the result.
	 *
	 * In case of error, calls back with and fake object that can still can be used for display.
	 *
	 * @param {String} clinicId The ID of the clinic for which direction data should be fetched.
	 * @param {Function} callback Called back with the resulting data.
	 */
	function fetchClinicDirection(clinicId, callback) {

		$.get('/direction/' + __currentPlace + '/' + clinicId + '?destinationType=place')

			.done(function(data) {
				_clinicDirections[clinicId] = data;
				callback(data);
			})

			.fail(function() {
				console.error(__i18n.errorFetchingDirection, 'for clinic: ' + clinicId);
				toastr.error(__i18n.errorFetchingDirection, __i18n.infoToastTypeError);

				var data = {
					distance: __i18n.unavailable,
					duration: __i18n.unavailable,
					copyrights: ''
				};
				_clinicDirections[clinicId] = data;
				callback(data);
			});

	}

	return {
		init: function() {
			handleMapsModal();
		}
	};

}();

jQuery(function() {
	ClinicMapModalController.init();
});
