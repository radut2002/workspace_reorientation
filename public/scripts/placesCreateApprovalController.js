/**
 * Client-side JavaScript for place create management page (Clinic's creation page).
 * Requires a `__i18n` object.
 */
var PlacesCreateApprovalController = function () {

	/** jQuery selector for the approval save button. */
	var placeApprovalBtnSelector = '#approval-save-button';

	/** jQuery selector for the date-picker group class. */
	var datePickerGroupSelector = '.date-picker-effective-date-group';

	/** jQuery selector for the date-picker class. */
	var datePickerSelector = '.date-picker-effective-date';

	/** jQuery selector for the missing steps row. */
	var missingStepsRowSelector = '#missing-steps-row';

	/** jQuery selector for the missing steps row. */
	var missingStepsMessageSelector = '#missing-steps-message';


	var _setDateEffective = function (date) {
		$(datePickerGroupSelector).datepicker("update", moment(date).toDate());
		_updatePlaceApprovalBtnStatus();
	}

	var _handleDatePicker = function () {
		var startDate = moment(new Date(), dateFormat[__i18n.locale].shortDateFormat).toDate();
		if ($(datePickerGroupSelector).datepicker){
			$(datePickerGroupSelector).datepicker({
				autoclose: true,
				rtl: false,
				language: __i18n.locale,
				orientation: "left",
				format: datePickerShortDateFormat,
				startDate: startDate
			}).on('changeDate', function(event) {
				var plannedHours = PlacesConfigBaseScheduleController.getPlannedHours();
				plannedHours.effectiveDate = moment($(datePickerSelector).val(), dateFormat[__i18n.locale].shortDateFormat).toISOString();
				PlacesConfigBaseScheduleController.setPlannedHours(plannedHours);
				_updatePlaceApprovalBtnStatus();
			});
		}
	};

	/** Handle place create button click panel */
	var _handlePlaceApprovalButton = function () {
		$(placeApprovalBtnSelector).on('click', function (e) {
			if (!$(placeApprovalBtnSelector).hasClass('disabled')) {
				_activatePendingPlace(PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId);
			}
		});
	};

	/**
	 * Updates the "Approbation" button's status.
	 * If no planned hours are available, the button is disabled.
	 * If there are some planned hours, the button is active.
	 */
	var _updatePlaceApprovalBtnStatus = function () {
		if (!PlacesCreateController.hasStepsInError()
			&& PlacesConfigBaseScheduleController.getPlannedHours()
			&& moment(PlacesConfigBaseScheduleController.getPlannedHours().effectiveDate).isSameOrAfter(moment().startOf('day'))
			&& __userRole === __roleTypes.GESTIONNAIREETABLISSEMENT) {
			enableButtons(true, placeApprovalBtnSelector);
			setTooltip(placeApprovalBtnSelector, __i18n.activeNewClinicButtonTooltipMsg);
		} else {
			enableButtons(false, placeApprovalBtnSelector);
			setTooltip(placeApprovalBtnSelector, __i18n.disabledNewClinicButtonTooltipMsg);
		}
	}

	/**
	 * update and display missing steps message.
	 */
	var _updateMissingStepsMessage = function () {
		var hasStepsInError = PlacesCreateController.hasStepsInError();
		var stepsKeyInError = PlacesCreateController.stepsInError();
		toggleVisibility(hasStepsInError,missingStepsRowSelector);
		var steps = '';
		stepsKeyInError.forEach(function(item, idx) {
			steps += __i18n[item] + ((idx < stepsKeyInError.length -1) ? ', ' : '');
		});

		if (stepsKeyInError.length === 1){
			$(missingStepsMessageSelector).text(__i18n.missingStepsMessageSingular.replace('%r', steps));
		} else {
			$(missingStepsMessageSelector).text(__i18n.missingStepsMessagePlural.replace('%r', steps));
		}
	}

	/**
	 * activate a pending place configuration.
	 *
	 * @param {String} placeId ID of the place that needs to be deleted.
	 */
	function _activatePendingPlace(placeId) {
		$.ajax({
			type: 'PUT',
			url: '/activatePendingClinic/' + placeId,
			headers: { 'x-csrf-token': $(CSRF_SELECTOR).attr('content') },
			dataType: "json",
			data: {
				effectiveDate: moment(PlacesConfigBaseScheduleController.getPlannedHours().effectiveDate).toISOString()
			},
			xhrFields: {withCredentials: true}
		}).done(function (data) {
			toastr.success(__i18n.toastActivatePendingPlaceSuccessMsg, __i18n.toastActivatePendingPlaceSuccessTitle);
			enableButtons(false, placeApprovalBtnSelector);
			setTimeout(function(){ window.location.reload(); }, 2000);
		}).fail(function (xhr) {
			if (xhr.status !== 401) {
				var response = xhr.responseJSON;
				toastr.error(response.message, response.type);
			}
		});
	}


	return {
		init: function () {
			_handleDatePicker();
			_handlePlaceApprovalButton();
		},
		setDateEffective: _setDateEffective,
		updateMissingStepsMessage: _updateMissingStepsMessage,
		updatePlaceApprovalBtnStatus: _updatePlaceApprovalBtnStatus
	}

}();