/** 
 * Client-side JS for the __Taking an appointment via a professional health partner__ section.
 * 
 * Requires a global `__i18n` object.
 * Requires a global `__hospitalIds` object.
 * Requires a global `__phoneNumberMask` object.
 * Requires a global `__countryRestrictions` object.
 * Requires a global `__selectedComplaint` object.
 * Requires a global `__suspectedCovid` object.
 */
var ScheduleProfessionalPartnerController = function () {
	/*
		Selectors' variable section.
	*/


	/** jQuery selector for the doctor input. */
	var doctorLookupSelector = "#doctor-lookup .typeahead";

	/** jQuery selector for the doctor id. */
	var doctorIdSelector = "#doctor-id";

	/** jQuery selector for the doctor name. */
	var doctorNameSelector = "#doctor-name";

	/** jQuery selector for the address input. */
	var doctorAddressSelector = "#doctor-address";

	/** jQuery selector for the formatted address input. */
	var doctorFormattedAddressSelector = "#doctor-formatted-address";

	/** jQuery selector for the phone input. */
	var doctorPhoneSelector = "#doctor-phone";

	/** jQuery selector for the dateTime input. */
	var dateTimePickerInputSelector = "#date-time-picker-rdv";

	/** jQuery selector for the dateTime button. */
	var dateTimePickerBtnSelector = "#date-time-picker-btn";

	/** jQuery selector for the form submit button. */
	var profileSubmitButtonSelector = '#doctor-rdv-submit-btn';


	/*
		Variable and constants section.
	*/


	/** Address object. */
	var _updateAddress = {
		address: "",
		formattedAddress: ""
	};

	/** States whether the controller is initialized or not. */
	var _controllerInitialized = false;


	/*
		Widgets initialization section.
	*/


	/**
	 * Initializes the __Doctor__ search (input) field.
	 */
	function _initDoctorTypeahead() {
		//setup bloodhound engine
		var suggestions = new Bloodhound({
			datumTokenizer: function (d) {
				return Bloodhound.tokenizers.whitespace(d);
			},
			queryTokenizer: Bloodhound.tokenizers.whitespace,
			remote: {
				url: '/getDoctors/' + __hospitalIds.toString() + '?search=%SEARCH',
				wildcard: '%SEARCH',
				cache: false
			}
		});
		suggestions.initialize();

		var suggestionTemplate = function (data) {
			return '<div><p>' + data.name + '</p><p style="font-size: 12px"><i>' + data.address + ((data.phone) ? '  -  ' + data.phone : '') + '</i><p></div>';
		}

		//assign it to input field
		$(doctorLookupSelector).typeahead({
			highlight: true,
			minLength: 1
		},
			{
				name: 'doctors',
				displayKey: 'name',
				source: suggestions.ttAdapter(),
				templates: {
					header: '<div class="pp-dropdown-header">' + __i18n.commonPartnerHealthProfessionals + '</div>',
					empty: '<div class="pp-dropdown-no-result">' + __i18n.commonNoResultsFound + '</div>',
					suggestion: suggestionTemplate,
					footer: '<div class="pp-dropdown-footer">' + __i18n.commonDropdownFooter + '</div>'
				}
			}).on('typeahead:selected', function ($e, datum) {
				//You may access the value object here
				_updateAddress.address = datum.address;
				_updateAddress.formattedAddress = datum.formattedAddress;
				$(doctorIdSelector).val(datum.doctorId);
				$(doctorAddressSelector).val(datum.address);
				$(doctorFormattedAddressSelector).val(datum.formattedAddress);
				$(doctorPhoneSelector).val(datum.phone);
				_setSubmitButtonState(false);
			}).on('keyup', function () {
				$(doctorIdSelector).val('');
				$(doctorAddressSelector).val('');
				$(doctorFormattedAddressSelector).val('');
				$(doctorPhoneSelector).val('');
				_setSubmitButtonState(true);
			});
	}

	/**
	 * Initializes the mask on the __Phone__ field.
	 */
	function _handleInputMasks() {
		$(doctorPhoneSelector).inputmask('mask', {
			mask: __phoneNumberMask
		});
	}

	/**
	 * Initializes the date time picker field.
	 */
	function _initDateTimePicker() {
		$(dateTimePickerInputSelector).datetimepicker({
			locale: __i18n.locale,
			format: dateFormat[__i18n.locale].shortDateTimeFormat,
			sideBySide: true,
			stepping: 30,
			allowInputToggle: true,
			defaultDate: false,
			minDate: moment(),
			maxDate: moment().add(1, 'days').endOf('day')
		});
		$(dateTimePickerInputSelector).data('DateTimePicker').clear();

		//trigger datepicker when click on calendar
		$(dateTimePickerBtnSelector).click(function () {
			$(dateTimePickerInputSelector).focus();
		});
	}


	/*
		Submit button (take appointment) section.
	*/


	/**
	 * Handles a click on the __Submit__ button (take an appointment).
	 */
	function _handleSubmitButtonClick() {
		var $submitButton = $(profileSubmitButtonSelector);

		$submitButton.click(function (event) {
			if ($submitButton.hasClass('disabled')) {
				return;
			}

			// Cleanup clipboard.
			copytext(' ');

			$($submitButton).addClass('disabled');
			$($submitButton).off('click');

			var doctor = {
				doctorId: parseInt($(doctorIdSelector).val()),
				name: $(doctorNameSelector).val(),
				address: $(doctorAddressSelector).val(),
				formattedAddress: $(doctorFormattedAddressSelector).val(),
				phone: $(doctorPhoneSelector).val()
			};
			var payload = {
				idClinic: null,
				date: $(dateTimePickerInputSelector).val() ? moment($(dateTimePickerInputSelector).val(), dateFormat[__i18n.locale].shortDateTimeFormat).toISOString() : moment().startOf('day').toISOString(),
				complaint: __selectedComplaint,
				suspectedCovid: __suspectedCovid,
				doctor: doctor,
				hasExternalAppointmentDateTime: !!$(dateTimePickerInputSelector).val()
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
					$($submitButton).removeClass('disabled');
					_handleSubmitButtonClick();
				}
			}

			RdvService.takeRdv(payload, sFunc, fFunc);
		});
	}

	/**
	 * Sets the state of the __Submit__ button.
	 * @param {boolean} disable Whether to disable or not the button.
	 */
	function _setSubmitButtonState(disable) {
		$(profileSubmitButtonSelector).toggleClass('disabled', disable);
	}


	/*
		Controller exports section.
	*/


	return {
		init: function () {
			if (_controllerInitialized) {
				return;
			}

			_initDoctorTypeahead();
			_handleInputMasks();
			_initDateTimePicker();
			_setSubmitButtonState(true);
			_handleSubmitButtonClick();

			_controllerInitialized = true;
		}
	};
}()
