var ScheduleExternalController = function () {
	/*
		Selectors' variable.
	*/


	/** jQuery selector for the __Take External Appointment__ button. */
	var takeExternalAppointmentButtonSelector = '#take-ext-appt-button';


	/*
		Util functions section.
	*/


	/** 
	 * Toggles the spinner in the __Take appointment__ button.
	 * 
	 * @param {boolean} enable Whether the spinner should be enable or not.
	 */
	function _toggleTakeApptButtonSpinner(enable) {
		var $selector = $(takeExternalAppointmentButtonSelector);
		var span = '<span>&nbsp;</span>'
		var i = '<i class = "fa fa-spinner fa-spin"></i>';

		if (enable) {
			$selector.append(span).append(i);
		} else {
			$selector.find('span').remove();
			$selector.find('i').remove();
		}

		$selector.toggleClass('cursor-wait disabled', enable);
	}


	/*
		Take External Appt button section.
	*/


	/**
	 * Handles a click on the __Take External Appointment__ button.
	 */
	function _handleTakeApptButtonClick() {
		$(takeExternalAppointmentButtonSelector).on('click', function (e) {
			if ($(this).hasClass('disabled')) {
				return;
			}

			// Cleanup clipboard.
			copytext(' ');

			_toggleTakeApptButtonSpinner(true);

			var payload = {
				idClinic: null,
				date: moment().startOf('day').toISOString(),
				complaint: __selectedComplaint,
				suspectedCovid: __suspectedCovid
			};
			var sFunc = function (data) {
				var message = data.response.message;
				var idPatient = data.response.idPatient;
				var type = data.response.type;

				document.location.href = "/confirmRDV/" + idPatient;
				toastr.success(message, type);
			}
			var fFunc = function (xhr) {
				if (xhr.status !== 401) {
					_toggleTakeApptButtonSpinner(false);
				}
			}

			RdvService.takeRdv(payload, sFunc, fFunc);
		});
	}


	/*
		Controller reset section.
	*/


	/**
	 * Clears the _click_ event and removes the spinner on the __Take External Appt__ button.
	 */
	function _clearControllerEvents() {
		$(takeExternalAppointmentButtonSelector).off('click');
		_toggleTakeApptButtonSpinner(false);
	}


	/*
		Controller exports section.
	*/


	return {
		init: function () {
			_handleTakeApptButtonClick();
		},
		clearControllerEvents: _clearControllerEvents
	}
}();
