'use strict';
/**
 * Controller for the rendez-vous search page.
 * 
 * Requires a global `__i18n` variable with localized strings.
 */
var SearchController = function () {
	/** Selector for the RDV'S id. */
	var idRdvSelector = '#id-rdv';

	/** Selector for the RDV's idPatient. */
	var idPatientSelector = '#id-patient';

	/** Selector for the clinic's name. */
	var clinicNameSelector = '#clinic-name';

	/** Selector for the patient's origin clinic's name */
	var originHospitalDescriptionSelector = '#origin-clinic-description';

	var appointmentTypeNameSelector = '#appointment-type-name';

	/** Selector for the clinic's label. */
	var clinicLabelSelector = '#clinic-label';

	/** Selector for the clinic's events. */
	var clinicEventsSelector = '.clinic-events';

	/** Selector for the RDV time. */
	var rdvTimeSelector = '#rdv-time';

	/** Selector for the RDV complaint. */
	var rdvComplaintSelector = '#rdv-complaint';

	/** Selector for the RDV status. */
	var rdvStatusSelector = '#rdv-status';

	/** Selector for the 'suspectedCovid' message row. */
	var suspectedCovidMsgRowSelector = '#suspected-covid-msg-row';

	/** Selector prefix for event time. */
	var eventTimePrefixSelector = '#event_time_';

	/** Selector prefix for event user. */
	var eventUserPrefixSelector = '#event_user_';

	/** Selector for the external RDV label. */
	var externalRdvLabelSelector = "#external-rdv-label";
	
	/** Selector for the search appointment by ID form. */
	var searchApptByIdSelector = '.search-appt-by-id';

	/** Selector for the labels row. */
	var labelsRowSelector = "#labels-row";

	/** Array of the possible RDV'S statuses. */
	var possibleStatus = ['taken', 'arrived', 'seen', 'cancelled', 'left', 'returned', 'removed'];

	var missingInfoString = '&mdash;';

	/**
	 * Checks if the given field value is null.
	 * 
	 * @param {String} field Any information about an appointment.
	 * @returns {Boolean} Whether the field is null of not.
	 */
	 function checkNullField(field) {
		return field == null || field === '' ? missingInfoString : field;
	}

	function getUserFromEvent(event) {
		if (event && event.user) {
			var fullName = '';

			if (event.user.firstName) {
				fullName += event.user.firstName;
			}

			if (event.user.lastName) {
				fullName += ' ' + event.user.lastName;
			}

			return fullName;
		} else {
			return missingInfoString;
		}
	}

	function getTimeFromEvent(event) {
		if (event && event.time) {
			return moment(event.time).format(dateFormat[__i18n.locale].shortDateTimeFormat);
		} else {
			return missingInfoString;
		}
	}

	/**
	 * Displays to appointment's appropriate informations.
	 * 
	 * @param {Object} rdvDetails Details of the appointment.
	 */
	function displayRdvResults(rdvDetails) {
		$(idPatientSelector).html(rdvDetails.idPatient);
		$(clinicNameSelector).html(checkNullField(rdvDetails.placeDetails.description ? rdvDetails.placeDetails.description : rdvDetails.doctorName));
		$(originHospitalDescriptionSelector).html(rdvDetails.descriptionPlaceCreator)

		if (rdvDetails.rdvType) {
			$(appointmentTypeNameSelector).html(getRdvTypeInfoFromKey(rdvDetails.rdvType).localizedLabel);
		}

		$(clinicLabelSelector).html(rdvDetails.doctorName ? __i18n.labelDoctor : __i18n.labelClinic);
		$(rdvTimeSelector).html(rdvDetails.idClinic || rdvDetails.hasExternalAppointmentDateTime ? moment(rdvDetails.rdvTime).format(dateFormat[__i18n.locale].longDateFormatWithTime) : missingInfoString);
		$(rdvComplaintSelector).html(checkNullField(rdvDetails.localizedComplaint));
		$(rdvStatusSelector).html(checkNullField(rdvDetails.localizedStatus));

		toggleVisibility(rdvDetails.idClinic, clinicEventsSelector);
		toggleVisibility(rdvDetails.suspectedCovid, suspectedCovidMsgRowSelector)
		toggleVisibility(!rdvDetails.idClinic, labelsRowSelector, externalRdvLabelSelector)

		for (var i = 0; i < possibleStatus.length; i++) {
			var currentStatus = possibleStatus[i];

			$(eventTimePrefixSelector + currentStatus).html(getTimeFromEvent(rdvDetails.interactionEvents[currentStatus]));
			$(eventUserPrefixSelector + currentStatus).html(getUserFromEvent(rdvDetails.interactionEvents[currentStatus]));
		}
	}

	/**
	 * Clears all the fields of informations.
	 */
	function _clearRdvResults() {
		$(idPatientSelector).html(missingInfoString);
		$(clinicNameSelector).html(missingInfoString);
		$(appointmentTypeNameSelector).html(missingInfoString);
		$(originHospitalDescriptionSelector).html(missingInfoString);
		$(clinicLabelSelector).html(missingInfoString);
		$(rdvTimeSelector).html(missingInfoString);
		$(rdvComplaintSelector).html(missingInfoString);
		$(rdvStatusSelector).html(missingInfoString);

		toggleVisibility(true, clinicEventsSelector);
		toggleVisibility(false, suspectedCovidMsgRowSelector, labelsRowSelector, externalRdvLabelSelector)

		for (var i = 0; i < possibleStatus.length; i++) {
			var currentStatus = possibleStatus[i];

			$(eventTimePrefixSelector + currentStatus).html(missingInfoString);
			$(eventUserPrefixSelector + currentStatus).html(missingInfoString);
		}
	}

	/**
	 * Handles the validation of an appointment search.
	 */
	function _handleSearchById() {
		$(searchApptByIdSelector).validate({
			errorElement: 'span', // Default input error message container.
			errorClass: 'help-block', // Default input error message class.
			focusInvalid: false, // Do not focus the last invalid input.
			rules: {
				idRdv: {
					required: true,
					maxlength: 10,
					number: true
				}
			},
			messages: {
				idRdv: {
					required: __i18n.rvIdRequired,
					maxlength: __i18n.rvIdMaxLength,
					number: __i18n.rvIdNumber
				}
			},
			invalidHandler: function (event, validator) { // Display error alert on form submit.
				$('.alert-danger', $(searchApptByIdSelector)).show();
			},
			highlight: function (element) { // Hightlight error inputs.
				$(element).closest('.form-group').addClass('has-error'); // Set error class to the control group.
			},
			success: function (label) {
				label.closest('.form-group').removeClass('has-error');
				label.remove();
			},
			errorPlacement: function (error, element) {
				error.insertAfter(element);
			},
			submitHandler: function (form) {
				_clearRdvResults();

				var idRdv = $(idRdvSelector).val();
				var sFunc = function (rdv) {
					if (rdv) {
						toastr.success(__i18n.rvFoundMessage, __i18n.rvFoundTitle);
						displayRdvResults(rdv);
					} else {
						toastr.warning(__i18n.rvNotFoundMessage, __i18n.commonWarning);
					}
				}
				var fFunc = function (xhr) { }

				RdvService.searchRdvById(idRdv, sFunc, fFunc);

				return false; // Required to block normal submit since we used ajax.
			}
		});
	}

	return {
		init: function () {
			_handleSearchById();
		}
	};
}();

$(document).ready(function () {
	SearchController.init();
});
