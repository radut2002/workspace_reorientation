var PlacesCommonController = function () {

	/* ======================== Selectors section ======================== */

	/** jQuery selector for the date-picker. */
	var datePickerSelector = '.date-picker-common';

	/** jQuery selector for the Date From datepicker. */
	var datePickerFromSelector = '#date-picker-from';

	/** jQuery selector for the Date To datepicker. */
	var datePickerToSelector = '#date-picker-to';

	/** jQuery selector for the date-picker-preview. */
	var datePickerPreviewSelector = '#date-picker-preview';

	/** jQuery selector for the Filter Dates button. */
	var getBlockedButtonSelector = '#get-blocked-btn';

	/** jQuery selector for all the report related buttons. */
	var reportButtonsSelector = '#download-schedule-html,#download-schedule-word,#download-schedule-pdf';

	/** jQuery selector for convert to holiday button. */
	var convertToHolidaySelector = '#convert-holiday-button';

	/** jQuery selector for expand/collapse "Amendments" panel. */
	var amendmentsWholePortlet = '#amendments-whole-portlet';

	/** jQuery selector for expand/collapse "preview" panel. */
	var previewWholePortlet = '#preview-whole-portlet';

	/** jQuery selector for help status button. */
	var placeHelpModalBtnSelector = '#place-help-modal-btn';

	/**
	 * Global constant which contains the value of the speed of the fade in / fade
	 * out animation. The value represents miliseconds.
	 */
	var fadeInFadeOutSpeed = 200;

	/**
	 * Global constant which contain the value of the lowest opacity reached
	 * by the fading process for the Preview Schedule and Blocked Table.
	 */
	var fadeOutOpacityValue = 0.6;

	/**
	 * Global constant which contain the value of the lowest opacity reached
	 * by the fading process for the Preview Schedule and Blocked Table.
	 */
	var fadeInOpacityValue = 1;

	/**
	 * Init handler for UI time pickers in the Ajout d'un Etablissement section (which isn't use right now).
	 */
	var handleTimePickers = function () {
		if (jQuery().timepicker) {
			$('.timepicker-24').timepicker({
				autoclose: true,
				minuteStep: 5,
				showSeconds: false,
				showMeridian: false
			});

			// handle input group button click
			$('.timepicker').parent('.input-group').on('click', '.input-group-btn', function (e) {
				e.preventDefault();
				$(this).parent('.input-group').find('.timepicker').timepicker('showWidget');
			});
		}
	};

	/**
	 * Init handler for UI time pickers, which are the ones currently used in the Holidays And Blocked Time Slots section,
	 * and in the Schedule Overview and Management section.
	 */
	var handleDatePicker = function () {
		var startDate = moment('2015-06-15').format(dateFormat[__i18n.locale].shortDateFormat).toString();

		if ($().datepicker) {
			$(datePickerSelector).datepicker({
				autoclose: true,
				rtl: false,
				language: __i18n.locale,
				orientation: "left",
				format: datePickerShortDateFormat,
				startDate: startDate,
				todayBtn: 'linked',
				todayHighlight: 'true'
			});

			// handle input group button click
			$('.c').parent('.input-group').on('click', '.input-group-btn', function (e) {
				e.preventDefault();
				$(this).parent('.input-group').find('.timepicker').timepicker('showWidget');
			});
		}

		// Set for the first and last day of the current month.
		var momentFrom = moment().startOf('month').format(dateFormat[__i18n.locale].shortDateFormat).toString();
		var momentTo = moment().endOf('month').format(dateFormat[__i18n.locale].shortDateFormat).toString();
		var currentDate = moment().format(dateFormat[__i18n.locale].shortDateFormat).toString();
		var dateFrom = $(datePickerFromSelector);
		var dateTo = $(datePickerToSelector);

		$(datePickerSelector).val("");
		dateFrom.val(momentFrom);
		dateTo.val(momentTo);
		$(datePickerPreviewSelector).val(currentDate);
		$(datePickerSelector).trigger('changeDate');

		// On date change for the two date pickers of the Get Blocked Table.
		$(datePickerFromSelector + ', ' + datePickerToSelector).closest(datePickerSelector).datepicker().on('changeDate', function () {
			var difference = moment(dateTo.val()).endOf('day').diff(moment(dateFrom.val()).startOf('day'), 'days', true);

			PlacesHolidaysPunctualsController.handleVisualIndicatorsForSearchDateChange(difference < 0);
		});

		// Set change listener for preview
		$(datePickerPreviewSelector).on('changeDate', function (ev) {
			$(datePickerPreviewSelector).change();
		});
		$(datePickerPreviewSelector).change(function () {
			toggleButton(convertToHolidaySelector, true);
			PlacesPreviewController.setNeedsFadeInFadeOut(true);
			refreshTables();
		});
	};

	/**
	 * Toggles the state of a button.
	 * 
	 * @param {String} selector Selector of the button.
	 * @param {boolean} isDisabled Wether we want to disable the button or not.
	 */
	var toggleButton = function (selector, isDisabled) {
		enableButtons(!isDisabled, selector);
	};

	/**
	 * Triggers an update (submits) of the infos in the View By Day section and
	 * in the Holidays/Blocked Time Slots section.
	 */
	var refreshTables = function () {
		var selectedClinicInfos = PlacesInstitutionController.getSelectedClinicInfos();

		if (selectedClinicInfos && selectedClinicInfos.clinicPlaceId && selectedClinicInfos.clinicPlaceId !== "") {
			var dateFrom = $(datePickerFromSelector).val();

			if (dateFrom != null) {
				$(PlacesPreviewController.formViewDayScheduleSelector).submit();
			}
		}
	}

	/**
	 * Sets the tooltip for the report buttons in the Overview of a Specific Day section.
	 */
	var setupTooltips = function () {
		$(reportButtonsSelector).tooltip({trigger: 'hover'});
	}

	var invalidHandler = function (context) {
		return function () {
			$('.alert-danger', $(context)).show();
		}
	}
	
	var handlePlaceHelpModal = function () {
		var messageContent = $('#help-content').clone();
		$(placeHelpModalBtnSelector).click(function () {
			bootbox.dialog({
				title: '<i class="fa fa-question-circle"></i> <span class="caption-subject font-green-haze bold uppercase">  ' + __i18n.modalStatusHelpTitle + ' </span> ',
				message: messageContent,
				buttons: {
					cancel: {
						label: __i18n.okBtn,
						className: "btn-success"
					}
				},
				size: 'large'
			});
		});
	};

	return {
		init: function () {
			handleTimePickers();
			handleDatePicker();
			handleTogglePanel();
			setupTooltips();
			handlePlaceHelpModal();
		},
		refreshTables: refreshTables,
		handleTimePickers: handleTimePickers,
		handleDatePicker: handleDatePicker,
		toggleButton: toggleButton,
		invalidHandler: invalidHandler,
		amendmentsWholePortlet: amendmentsWholePortlet,
		previewWholePortlet: previewWholePortlet,
		convertToHolidaySelector: convertToHolidaySelector,
		fadeInFadeOutSpeed: fadeInFadeOutSpeed,
		fadeOutOpacityValue: fadeOutOpacityValue,
		fadeInOpacityValue: fadeInOpacityValue
	}
}();

