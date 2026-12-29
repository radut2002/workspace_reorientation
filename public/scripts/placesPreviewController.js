/**
 * Client-side JavaScript for place management page.
 * Requires a `__i18n` object.
 */
var PlacesPreviewController = function () {

	/** jQuery selector for the preview view. */
	var previewSchedulePanelSelector = '#preview-schedule-panel';

	/** jQuery selector for the preview view. */
	var currentHolidaysAndPunctualsPanelSelector = '#current-holidays-and-punctuals-panel';

	/** jQuery selector for the date-paginator. */
	var datePaginatorSelector = '#datepaginator';

	/** jQuery selector for the Selected Clinic. */
	var idSelectedClinicSelector = '.id-selected-clinic';

	/** jQuery selector for the Selected Clinic. */
	var nameSelectedClinicSelector = '.name-selected-clinic';

	/** jQuery selector for the Selected ClinicSelected Clinic. */
	var automaticClosureDelaySelector = '.automatic-closure-delay';

	/** jQuery selector for the date-picker-preview. */
	var datePickerPreviewSelector = '#date-picker-preview';

	/** jQuery selector for the id date-picker. */
	var datePickerIdSelector = '#date-picker';

	/** jQuery selector for all the report related buttons. */
	var reportButtonsSelector = '#download-schedule-html,#download-schedule-word,#download-schedule-pdf';

	/** Minimum Rdv Delay*/
	var MinimumRdvDelay = moment.duration(2, 'hour');

	/** jQuery selector for the label 'number of punctual openings'. */
	var nbPunctualOpeningsLabelSelector = '#nb-punctual-openings-label';

	/** jQuery selector for the label 'number of punctual closures'. */
	var nbPunctualClosuresLabelSelector = '#nb-punctual-closures-label';

	/** jQuery selector for the label 'number of normally open time slots'. */
	var nbNormallyOpenLabelSelector = '#nb-normally-open-label';

	/** jQuery selector for the label 'number of currently open slots'. */
	var nbCurrentlyOpenLabelSelector = '#nb-currently-open-label';

	/** jQuery selector for the patient limit container. */
	var patientLimitContainerSelector = '#patient-limit-container';

	/** jQuery selector for the patient limit container. */
	var patientLimitLabelSelector = '#patient-limit-label';

	/** jQuery selector for the unknown patient limit container. */
	var unknownPatientLimitLabelSelector = '#unknown-patient-limit-label';

	/** jQuery selector for the 'holiday' label. */
	var holidayDayLabelColSelector = '#holiday-day-label-col';

	/** jQuery selector for the 'Reset schedule' button. */
	var resetScheduleButtonSelector = '#reset-schedule-button';

	/** jQuery selector for the 'Convert holiday' button text. */
	var convertHolidayButtonTextSelector = '#convert-holiday-button-text';

	/** jQuery selector for the 'Convert holiday' button icon. */
	var convertHolidayButtonIconSelector = '#convert-holiday-button-icon';

	/** jQuery selector for the 'Close All' button. */
	var closeAllButtonSelector = '#close-all-button';

	/** jQuery selector for the preview table. */
	var previewTableSelector = '#previewTable'

	/** jQuery selector for the preview table portlet title. */
	var previewDateTitleSelector = '#portlet-body-preview-table';

	/** jQuery selector for schedule list back button. */
	var scheduleListBackButtonSelector = '#schedule-list-back-button';

	/** jQuery selector for schedule clinic form. */
	var formViewDayScheduleSelector = 'form.viewDaySchedule';

	/** jQuery selector for the display mode switch. */
	var displayModeSwitchSelector = '#preview-display-mode-switch';

	/** jQuery selector for the schedule modifications' results portlet. */
	var scheduleModificationsResultsPortletSelector = '#amendments-whole-portlet';

	/** Global holidayEvent. */
	var holidayEvent = null;

	/** 24 hours display state. */
	var _is24hDisplay = false;

	/** Global stats. */
	var _stats = {
		currentlyOpen: 0,
		puncOpenings: 0,
		puncClosures: 0,
		normallyOpenSlots: 0
	};

	/**
	 * Global variable which is used to know if we need to apply
	 * the fade in / fade out animation to the preview table.
	 */
	var _needsFadeInFadeOut = false;

	/**
	 * Loads the informations of a clinic and submits the form to display it's schedule.
	 */
	function _loadClinicInfos() {
		var selectedClinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;

		$(nameSelectedClinicSelector).attr('id', 'rdv-clinic-' + selectedClinicId);
		$(formViewDayScheduleSelector).submit();
		setElementsText(idSelectedClinicSelector, PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId);
		setElementsText(nameSelectedClinicSelector, PlacesInstitutionController.getSelectedClinicInfos().clinicName);
		setElementsText(automaticClosureDelaySelector, PlacesInstitutionController.getSelectedClinicInfos().clinicAutomaticClosureDelay);
		toggleVisibility(true, previewSchedulePanelSelector, currentHolidaysAndPunctualsPanelSelector);
	}


	/*
		Date utils section.
	*/


	function _checkIfDateBeforeTomorrowAtMidnight(date) {
		var dateToVerify = moment(date, dateFormat[__i18n.locale].shortDateFormat);

		return dateToVerify.isBefore(moment().add(1, 'day').endOf('day'));
	}

	function _checkIfBeforeToday(date) {
		var dateToVerify = moment(date, dateFormat[__i18n.locale].shortDateFormat);

		return dateToVerify.isBefore(moment().startOf('day'));
	}

	function _checkIfTimeSlotAfterMinRdvDelay(date) {
		var automaticClosureDelay = -1;

		if (PlacesInstitutionController.getSelectedClinicInfos().clinicAutomaticClosureDelay !== null) {
			automaticClosureDelay = parseInt(PlacesInstitutionController.getSelectedClinicInfos().clinicAutomaticClosureDelay);
		}

		var minRdvDelay = (automaticClosureDelay >= 0) ? moment.duration(automaticClosureDelay, 'minute') : moment.duration(MinimumRdvDelay);

		return moment(date).isAfter(moment().add(minRdvDelay).startOf('minute'));
	}

	/**
	 * Initializes the __Date Paginator__ widget.
	 */
	function _initDatePaginator() {
		var selectedDate = moment($(datePickerPreviewSelector).val());
		var startDate = moment($(datePickerPreviewSelector).val()).subtract(7, 'days');
		var endDate = moment($(datePickerPreviewSelector).val()).add(7, 'days');
		var options = {
			selectedDate: selectedDate,
			startDate: startDate,
			endDate: endDate,
			width: 700,
			showCalendar: false,
			onSelectedDateChanged: function (event, date) {
				$(datePickerIdSelector).datepicker('setDate', date.format(dateFormat[__i18n.locale].shortDateFormat).toString());
				_needsFadeInFadeOut = true;
				PlacesCommonController.refreshTables();
			},
			text: dateFormat[__i18n.locale].datePaginatorShortDateFormat,
			textSelected: dateFormat[__i18n.locale].datePaginatorLongDateFormatWithoutArticle,
			hint: dateFormat[__i18n.locale].datePaginatorLongDateFormatWithoutBreak,
			selectedDayTooltipMessage: __i18n.datepaginatorSelectedDateTooltip,
			todayTooltipMessage: __i18n.datepaginatorTodayTooltip
		};

		$(datePaginatorSelector).datepaginator(options);
	}


	/**
	 * Sets the _needsFadeInFadeOut_ global variable.
	 *
	 * @function setNeedsFadeInFadeOut
	 * @param  {Boolean} value The new value for the _needsFadeInFadeOut_ variable.
	 */
	function _setNeedsFadeInFadeOut(value) {
		_needsFadeInFadeOut = value;
	}

	/**
	 * Handles a click on the __Back__ button of the __Schedule List__.
	 */
	function _handleScheduleListBackButton() {
		$(scheduleListBackButtonSelector).click(function () {
			toggleVisibility(true, PlacesInstitutionController.configurationPanelSelector);
			toggleVisibility(false, previewSchedulePanelSelector, scheduleListBackButtonSelector, currentHolidaysAndPunctualsPanelSelector);
			scrollToElement(PlacesSchedulesListController.schedulesListWholePortletSelector);
		});
	}


	/*
		Preview table section.
	*/


	/**
	 * Initializes the Preview datatable.
	 */
	function _initPreviewTable() {
		var previewTable = $(previewTableSelector);
		var columns = buildColumnOptionsArray(1, previewTable, true);
		var columnDefinitions = [{
			orderable: false,
			width: TIME_COLUMN_WIDTH + '%',
			createdCell: renderCell,
			targets: 0
		}, {
			orderable: false,
			width: "80%",
			createdCell: renderCell,
			targets: '_all'
		}];

		previewTable.dataTable({
			bFilter: false,
			bInfo: false,
			bPaginate: false,
			bSortable: false,
			ordering: false,
			language: {
				infoEmpty: __i18n.previewEmptyInfoMessage,
				emptyTable: __i18n.previewEmptyTableMessage
			},
			autoWidth: false,
			columns: columns,
			columnDefs: columnDefinitions,
			headerCallback: _headerCallback
		});
	}

	/**
	 * Inits the table of the given sector ID with closed time slots.
	 *
	 * @function initTablesWithTimeSlotClosed
	 * @param {String} sectorId Sector or Clinic ID to draw.
	 * @param {{ start: Number, stop: Number}} [hours] (Optional) Desired schedule start and stop hours.
	 */
	function _initTablesWithTimeSlotClosed(clinicId, hours) {
		var selectedDate = $(datePickerPreviewSelector).val();
		var data = initEmptyScheduleForClinics([clinicId], { start: hours.start, stop: hours.stop, nbDays: 1 }, null, selectedDate, __i18n.locale, __i18n.specificLocale, true, false);
		var table = $(previewTableSelector).DataTable();

		table.clear().rows.add(data, true).draw();
	}

	/**
	 * Function to set update the schedule
	 */
	function _updateTablesWithScheduleForSectors(data, dayHours) {
		var schedule = data[0];
		var rdvCount = 0;

		for (var j = 0; j < schedule.rdvs.length; j++) {
			var timeSlots = schedule.rdvs[j].timeSlots;

			for (var k = 0; k < timeSlots.length; k++) {
				var isAppointmentStatus =
					timeSlots[k].status !== 'available' &&
					timeSlots[k].status !== 'softLocked' &&
					timeSlots[k].status !== 'closed';

				if (isAppointmentStatus) {
					rdvCount++;
				}
			}
		}

		var someRdv = rdvCount !== 0;

		_setReportButtonsState(someRdv);

		if (someRdv) {
			$('#preview-text').html('');
		} else {
			var selectedMoment = moment($(datePickerPreviewSelector).val());

			if (selectedMoment.isBefore(moment().startOf('day'))) {
				$('#preview-text').html('<h4>' + __i18n.reportNoRDV + '</h4>');
			} else {
				$('#preview-text').html('<h4>' + __i18n.reportNoRDVFuture + '</h4>');
			}
		}

		_stats = {
			currentlyOpen: 0,
			puncOpenings: schedule.nbPunctualOpenings ? schedule.nbPunctualOpenings : 0,
			puncClosures: schedule.nbPunctualClosures ? schedule.nbPunctualClosures : 0,
			normallyOpenSlots: schedule.nbTimeSlotOpenNormally ? schedule.nbTimeSlotOpenNormally : 0
		};

		var functionSet = {
			checkIfTimeSlotAfterMinRdvDelay: _checkIfTimeSlotAfterMinRdvDelay,
			setCellPunctualIcon: _setCellPunctualIcon,
			computeCurrentlyOpenSlots: _computeCurrentlyOpenSlots
		};

		updateTablesWithScheduleForPlacePreview(data, functionSet);
		_setDatatableTooltips();
		_setStatusOfDayLabels(data[0].holidayEvents);
		_setTableHeaderClockIcon(!data[0].isCurrentActiveSchedule);
		_setTableHeaderClockTooltips(!data[0].isCurrentActiveSchedule);
	}

	/**
	 * Computes the currently open slots of a timeslot.
	 *
	 * @param {{ status: String }} timeSlot The informations about the current timeslot.
	 */
	function _computeCurrentlyOpenSlots(timeSlot) {
		if (timeSlot.status === 'available' || timeSlot.status === 'softLocked') {
			_stats.currentlyOpen++;
		}
	}


	/*
		Preview table indicators section.
	*/


	/**
	 * Sets the download report buttons state (visible or hidden).
	 *
	 * @function setReportButtonsState
	 * @param {Boolean} visible Visible state of the report buttons.
	 */
	function _setReportButtonsState(visible) {
		$(reportButtonsSelector).toggle(visible);
	}

	/**
	 * Sets the wrench icon for either punctual closures and openings.
	 * If no wrench icon needs be shown and one was previously shown, it deletes it.
	 *
	 * @param {Object} timeSlot
	 * @param {jQuery Element} cell
	 */
	function _setCellPunctualIcon(timeSlot, cell) {
		// If the slot is a punctual opening or a punctual closure, add a wrench top right of the cell.
		if (timeSlot.punctualClosure) {			// The time slot is a punctual closure.
			$(cell).append('<span class="fa fa-wrench preview-table-wrench-icon wrench-punctual-closure" />');
		} else if (timeSlot.punctualOpening) {	// The time slot is a punctual opening.
			$(cell).append('<span class="fa fa-wrench preview-table-wrench-icon wrench-punctual-opening" />');
		} else if ($(cell).children('.preview-table-wrench-icon').length > 0) {
			// If there has been a wrench before and it needs to be removed ...
			$(cell).children('.preview-table-wrench-icon').remove();
		}
	}

	/**
	 * Sets a tooltip for every time slots that is off hours, or a punctual closure or opening.
	 */
	function _setDatatableTooltips() {
		// Tooltip on the off hours slots.
		$(previewTableSelector + ' tbody tr .closedClinic').tooltip('destroy');
		setTooltip(previewTableSelector + ' tbody tr .closedClinic', __i18n.closedClinicTooltip);

		// Tooltips on the wrench for the punctual openings and closures
		$('.wrench-punctual-closure').each(function (index, elem) {
			$(elem).parent().tooltip('destroy');
			$(elem).parent().attr({ title: __i18n.wrenchPunctualClosureTooltip }).tooltip({
				"html": true,
				"container": "body"
			});
		});
		$('.wrench-punctual-opening').each(function (index, elem) {
			$(elem).parent().tooltip('destroy');
			$(elem).parent().attr({ title: __i18n.wrenchPunctualOpeningTooltip }).tooltip({
				"html": true,
				"container": "body"
			});
		});

		// Tooltip on the cells that don't respect the min RDV delay (unclickable cell due to time).
		$('.unclickable').each(function (index, elem) {
			$(elem).tooltip('destroy'); // orelse, it shows the old tooltip and the new one
			setTooltip(elem, __i18n.unclickablePreviewCellTooltip);
		});
	}

	/**
	 * Sets the __Status of the Day__'s label.
	 *
	 * @param {Array} holidayEvents Events
	 */
	function _setStatusOfDayLabels(holidayEvents) {
		toggleVisibility(holidayEvents[0] ? holidayEvents[0].isAHoliday : false, holidayDayLabelColSelector);

		$(nbCurrentlyOpenLabelSelector).html('<strong>' + _stats.currentlyOpen + '</strong> ' + (_stats.currentlyOpen > 1 ? __i18n.nbCurrentlyAvailableSlotsPluralLabel : __i18n.nbCurrentlyAvailableSlotsSingularLabel));
		$(nbPunctualOpeningsLabelSelector).html('<strong class="color-green-punctual-opening">' + _stats.puncOpenings + '</strong> ' + (_stats.puncOpenings > 1 ? __i18n.punctualOpeningsPluralLabel : __i18n.punctualOpeningsSingularLabel));
		$(nbPunctualClosuresLabelSelector).html('<strong class="color-green-punctual-closure">' + _stats.puncClosures + '</strong> ' + (_stats.puncClosures > 1 ? __i18n.punctualClosuresPluralLabel : __i18n.punctualClosuresSingularLabel));
		$(nbNormallyOpenLabelSelector).html('<strong>' + _stats.normallyOpenSlots + '</strong> ' + (_stats.normallyOpenSlots > 1 ? __i18n.nbDayNormallyOpenPluralLabel : __i18n.nbDayNormallyOpenSingularLabel));
	}

	/**
	 * Sets the clock icon in the clinic column header if today not in displayed schedule.
	 * If no wrench icon needs be shown and one was previously shown, it deletes it.
	 *
	 * @param {boolean} insert clock icon
	 */
	function _setTableHeaderClockIcon(insert) {
		if (insert) {
			if (!$('h4' + nameSelectedClinicSelector + " i").length) {
				$('h4' + nameSelectedClinicSelector).append('<i class="fa fa-clock-o preview-table-clock-icon float-right"/>');
			}
		} else {
			$('h4' + nameSelectedClinicSelector + " i").remove();
		}
	}

	/**
	 * Sets a tooltip for the clock icon in the table header.
	 *
	 * @param {boolean} insert tooltips
	 */
	function _setTableHeaderClockTooltips(insert) {
		if (insert) {
			var selector = 'h4' + nameSelectedClinicSelector + " i";

			setTooltip(selector, __i18n.differentFromCurrentScheduleTooltip);
		} else {
			$(selector).tooltip('destroy');
		}
	}


	/*
		Preview table events hanlding section.
	*/


	/**
	 * Handles the possible click events of the table.
	 */
	function _handlePreviewTablesEvents() {
		var table = $(previewTableSelector);

		table.on('click', '.goingRDV, .waitingRDV, .absentRDV, .seenRDV, .returnedRDV', function (e) {
			e.preventDefault();
			bootbox.dialog({
				title: '<span class="caption-subject font-green-haze bold"><i class="fa fa-ban font-red-flamingo"></i>&nbsp;' + __i18n.modalSlotTakenTitle + '</span>',
				message: '<div style="width: 100%;"><h4>' + __i18n.modalSlotTakenMessage + '</h4></div>',
				buttons: {
					cancel: {
						label: __i18n.commonOk,
						className: "btn-success pull-right",
						callback: function () {
							return;
						}
					}
				}
			});
		});

		table.on('click', '.openSlot', function (e) {
			e.preventDefault();
			$(this).tooltip('hide');
			_openSlotClick(this);
		});

		table.on('click', '.blockedSlot', function (e) {
			if ($(this).attr('class').indexOf("RDV") === -1) {
				e.preventDefault();
				$(this).tooltip('hide');
				_blockedSlotClick(this);
			}
		});
	};

	/**
	 * When an opened slot is clicked, this function is called. It makes the call to the back-end to add
	 * a punctual closure at the clicked time slot.
	 *
	 * @param {String} clickedCell
	 */
	function _openSlotClick(clickedCell) {
		var selectedDate = new Date($(clickedCell).closest('tr').children('td:first').children('.realDate-inCell').text());
		var selectedClinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
		var isSoon = _checkIfDateBeforeTomorrowAtMidnight(selectedDate);
		var popupMessage = '<div style="width: 100%;">';
		var continueBtnMsg = '';
		var punctualType = '';

		if ($(clickedCell).children('.fa-wrench').length > 0) {	// If the cell is currently a punctual opening
			popupMessage = popupMessage + __i18n.removePunctualOpeningProceedMessage + '<br/><h4>' + __i18n.modalClosureSelected + '<b>' + moment(selectedDate).format(dateFormat[__i18n.locale].shortDateTimeFormat) + '</b></h4>';
			continueBtnMsg = __i18n.modalProceedBtnLabel;
			punctualType = 'removeOpening';
		} else {												// If the cell is not a punctual opening
			popupMessage = popupMessage + __i18n.modalClosureQuestion + '<br/><h4>' + __i18n.modalClosureSelected + '<b>' + moment(selectedDate).format(dateFormat[__i18n.locale].shortDateTimeFormat) + '</b></h4>';
			continueBtnMsg = __i18n.modalClosureBtn;
			punctualType = 'addClosure';
		}

		if (isSoon) {	// Add a caution message if the clicked cell is within the 48h.
			popupMessage = popupMessage + '<br/><h4 class="font-red-flamingo"><b>' + __i18n.modalClosureWarn + '</b></h4></div>';
			_buildPunctualClosureModal(
				popupMessage,
				continueBtnMsg,
				selectedDate,
				punctualType,
				selectedClinicId
			);
		} else {	// No need to display confirm modal ( > 48 hrs ).
			if (punctualType === 'addClosure') {
				_requestAddPunctualClosure(selectedClinicId, selectedDate);
			} else if (punctualType === 'removeOpening') {
				_requestRemovePunctualOpening(selectedClinicId, selectedDate);
			}
		}
	}

	/**
	 * Builds the modal that is shown when an open time slot is clicked.
	 *
	 * @param {string} popupMsg The modal's core message
	 * @param {string} continueMsg The modal's continue button message
	 * @param {Date} selectedDate Date associated to the clicked cell
	 * @param {string} clickedCell Selector of the clicked cell
	 * @param {boolean} isSoon Whether the requested punctual is within 48h
	 * @param {string} punctualType Whether the it's removing an opening or adding a closure
	 */
	function _buildPunctualClosureModal(popupMsg, continueMsg, selectedDate, punctualType, selectedClinicId) {
		bootbox.dialog({
			title: __i18n.modalClosureTitle,
			message: popupMsg,
			buttons: {
				cancel: {
					label: __i18n.commonCancel,
					className: "btn-default pull-left",
					callback: function () {
						return;
					}
				},
				waitingRdv: {
					label: continueMsg,
					className: "red-flamingo",
					callback: function () {
						if (punctualType === 'addClosure') {
							_requestAddPunctualClosure(selectedClinicId, selectedDate);
						} else if (punctualType === 'removeOpening') {
							_requestRemovePunctualOpening(selectedClinicId, selectedDate);
						}
					}
				}
			}
		});
	}

	/**
	 * Requests to remove a punctual opening for a clinic at a precise time.
	 *
	 * @param {String} clinicId ID of the clinic.
	 * @param {String} dateTime Date of the punctual opening to add.
	 */
	 function _requestRemovePunctualOpening(clinicId, dateTime) {
		var payload = { punctualDate: moment(dateTime).toISOString() };
		var sFunc = function (data) {
			toggleVisibility(false, scheduleModificationsResultsPortletSelector);
			toastr.success(__i18n.modalOpeningRemoveSuccessMessage, __i18n.modalOpeningRemoveSuccessTitle);
			PlacesCommonController.refreshTables();
		}
		var fFunc = function (xhr) {
			PlacesCommonController.refreshTables();
		}

		PlaceService.removePunctualOpening(clinicId, payload, sFunc, fFunc);
	}

	/**
	 * Requests a punctual closure for a clinic at a precise time.
	 *
	 * @param {String} clinicId ID of the clinic.
	 * @param {String} dateTime Date of the punctual opening to add.
	 */
	 function _requestAddPunctualClosure(clinicId, dateTime) {
		var payload = { punctualDate: moment(dateTime).toISOString() };
		var sFunc = function (data) {
			toggleVisibility(false, scheduleModificationsResultsPortletSelector);
			toastr.success(__i18n.modalClosureSuccessMessage, __i18n.modalClosureSuccessTitle);
			PlacesCommonController.refreshTables();
		}
		var fFunc = function (xhr) {
			PlacesCommonController.refreshTables();
		}

		PlaceService.addHolidays(clinicId, payload, sFunc, fFunc);
	}

	/**
	 * Handles a clicked blocked slot. It whether adds a punctual opening or removes a punctual closure.
	 * @param {string} clickedCell Clicked cell selector
	 */
	function _blockedSlotClick(clickedCell) {
		var selectedDate = new Date($(clickedCell).closest('tr').children('td:first').children('.realDate-inCell').text());
		var selectedClinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;

		if ($(clickedCell).children('.fa-wrench').length > 0) {	// If the clicked cell is a punctual closure
			var isSoon = _checkIfDateBeforeTomorrowAtMidnight(selectedDate);

			if (isSoon) {
				var popupMessage = '<div style="width: 100%;">' + __i18n.removePunctualClosureProceedMessage + '</div>';

				bootbox.dialog({
					title: __i18n.modalOpeningTitle,
					message: popupMessage,
					buttons: {
						cancel: {
							label: __i18n.commonCancel,
							className: "btn-default pull-left",
							callback: function () {
								return;
							}
						},
						waitingRdv: {
							label: __i18n.modalProceedBtnLabel,
							className: "red-flamingo",
							callback: function () {
								_requestRemovePunctualClosure(selectedClinicId, selectedDate);
							}
						}
					}
				});
			} else {
				_requestRemovePunctualClosure(selectedClinicId, selectedDate);
			}
		} else {
			if (_checkIfTimeSlotAfterMinRdvDelay(selectedDate)) {	// If the clicked cell is simply a closed slot
				_requestAddPunctualOpening(selectedClinicId, selectedDate);
			}
		}
	}

	/**
	 * Requests a punctual opening for a clinic at a precise time.
	 *
	 * @param {String} clinicId ID of the clinic.
	 * @param {String} dateTime Date of the punctual opening to add.
	 */
	function _requestAddPunctualOpening(clinicId, dateTime) {
		var payload = { punctualDate: moment(dateTime).toISOString() };
		var sFunc = function (data) {
			toggleVisibility(false, scheduleModificationsResultsPortletSelector);
			toastr.success(__i18n.modalAddPunctualOpeningSuccessMessage, __i18n.modalAddPunctualOpeningSuccessTitle);
			PlacesCommonController.refreshTables();
		}
		var fFunc = function (xhr) {
			PlacesCommonController.refreshTables();
		}

		PlaceService.addPunctualOpening(clinicId, payload, sFunc, fFunc);
	}

	/**
	 * Requests to remove a punctual closure for a clinic at a precise time.
	 *
	 * @param {String} clinicId ID of the clinic.
	 * @param {String} dateTime Date of the punctual closure to remove.
	 */
	function _requestRemovePunctualClosure(clinicId, dateTime) {
		var payload = { punctualDate: moment(dateTime).toISOString() };
		var sFunc = function (data) {
			toggleVisibility(false, scheduleModificationsResultsPortletSelector);
			toastr.success(__i18n.modalClosureRemoveSuccessMessage, __i18n.modalClosureRemoveSuccessTitle);
			PlacesCommonController.refreshTables();
		}
		var fFunc = function (xhr) {
			PlacesCommonController.refreshTables();
		}

		PlaceService.removePunctualClosure(clinicId, payload, sFunc, fFunc);
	}


	/*
		View day form section.
	*/

	/**
	 * Initializes the form.
	 */
	function _handleViewDayScheduleForm() {
		$('.viewDaySchedule').validate({
			errorElement: 'span', //default input error message container
			errorClass: 'help-block', // default input error message class
			focusInvalid: false, // do not focus the last invalid input
			rules: {},
			messages: {},
			invalidHandler: PlacesCommonController.invalidHandler('.viewDaySchedule'),  //display error alert on form submit
			highlight: function (element) { // hightlight error inputs
				$(element)
					.closest('.form-group').addClass('has-error'); // set error class to the control group
			},
			success: function (label) {
				label.closest('.form-group').removeClass('has-error');
				label.remove();
			},
			errorPlacement: function (error, element) {
				error.insertAfter(element.closest('.input-icon'));
			},
			submitHandler: _submitViewDayScheduleForm
		});
	}

	/**
	 * Handles a submit of the __View Day Schedule__ form.
	 *
	 * @function _submitViewDayScheduleForm
	 * @param {Any} form The current form.
	 */
	var _submitViewDayScheduleForm = function (form) {
		$('.tooltip').each(function (index, elem) {
			$(elem).tooltip('hide');
		});

		var selectedClinic = PlacesInstitutionController.getSelectedClinicInfos().clinicName;

		if (selectedClinic === __i18n.warnSelectClinic) {
			toastr.error(__i18n.toastSelectFirst, __i18n.infoToastError);

			return false;
		}

		if (_needsFadeInFadeOut) {
			pulsateItem(datePickerIdSelector, 500);
			$(previewTableSelector).removeClass("fadeInAnimation");
			$(previewDateTitleSelector).removeClass("fadeInAnimation");
			$(previewTableSelector).addClass("fadeOutAnimation");
			$(previewDateTitleSelector).addClass("fadeOutAnimation");
		}

		_initDatePaginator();
		_setResetDefaultScheduleButtonState(false, false, {}, true);
		_setCloseAllButtonState(false);
		_requestGetScheduleByClinic(form);
	}

	/**
	 * Requests the `scheduleByClinic` call.
	 *
	 * @param {Object} form The form (date).
	 */
	function _requestGetScheduleByClinic(form) {
		var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
		var payload = $(form).serialize();
		var sFunc = function (data) {
			var selectedDate = $(datePickerPreviewSelector).val();

			if (_needsFadeInFadeOut) {
				$(previewTableSelector).removeClass("fadeOutAnimation");
				$(previewDateTitleSelector).removeClass("fadeOutAnimation");
				$(previewTableSelector).addClass("fadeInAnimation");
				$(previewDateTitleSelector).addClass("fadeInAnimation");
				_setNeedsFadeInFadeOut(false);
			}

			$('#preview-date-label').text(moment(selectedDate).format(dateFormat[__i18n.locale].longDateFormatWithoutArticle));
			toggleVisibility(true, PlacesCommonController.previewWholePortlet);	// Shows back the preview table portlet.
			$('.tooltip').tooltip('destroy');	// Destroy all tooltip that are currently opened in the schedule.

			// Builds the preview table
			var hours = {
				start: _is24hDisplay ? moment().startOf('day') : getMinDate(data),
				stop: _is24hDisplay ? moment().endOf('day') : getMaxDate(data)
			};

			_initTablesWithTimeSlotClosed(clinicId, hours);
			_updateTablesWithScheduleForSectors(data, hours);	//display update for all cases
			$('#PreviewLoaded').show();

			var holidayEvents = data[0].holidayEvents;
			var holidayEvent = _getHolidayEvent(selectedDate, holidayEvents);
			var isBeforeToday = _checkIfBeforeToday(selectedDate);
			var isSoon = _checkIfDateBeforeTomorrowAtMidnight(selectedDate);

			var openSlotsWithRdv = false;
			for (var index = 0; index < data[0].rdvs.length; index++) {
				var rdv = data[0].rdvs[index];

				if (rdv.timeSlots.length > 1) {
					var containsRdv = rdv.timeSlots.some(function (timeSlot) {
						return timeSlot.status === 'taken';
					});
					var containsOpenSlots = rdv.timeSlots.some(function (timeSlot) {
						return timeSlot.status === 'available' || timeSlot.status === 'softLocked';
					});

					if (containsRdv && containsOpenSlots) {
						openSlotsWithRdv = true;

						break;
					}
				}
			}

			_setConvertHolidayButtonState(isBeforeToday, isSoon, holidayEvent);
			_setResetDefaultScheduleButtonState(isBeforeToday, isSoon, holidayEvent, false);
			_setCloseAllButtonState(isBeforeToday, openSlotsWithRdv);
			_setPatientLimitLabels(data[0].patientLimit, data[0].unknownPatientLimit);
		}
		var fFunc = function (xhr) {
			if (xhr.status !== 401) {
				_initTablesWithTimeSlotClosed(clinicId, {});
			}
		}

		ScheduleService.scheduleByClinics(clinicId, payload, sFunc, fFunc);

		return false; // Required to block normal submit since we use ajax.
	}

	/**
	 * Returns the element that matches the date passed in params.
	 *
	 * @param {string} date Selected date in the date picker (YYYY-MM-DD).
	 * @param {Object[]} holidayEvents { cannotBeAHoliday: boolean, date: string, reason: string }
	 */
	function _getHolidayEvent(date, holidayEvents) {
		var elem, dateToVerify = moment(date, dateFormat[__i18n.locale].shortDateFormat);

		for (var i = 0; i < holidayEvents.length; i++) {
			elem = holidayEvents[i];

			if (dateToVerify.isSame(moment(elem.date))) {
				return elem;
			}
		}

		return null;
	}


	/**
	 * Sets the patient limits labels.
	 *
	 * @param {Number} patientLimit The patient limit for the day.
	 * @param {Number} unknownPatientLimit The unknown patient limit for the day.
	 */
	function _setPatientLimitLabels(patientLimit, unknownPatientLimit) {
		if (patientLimit !== 999 || unknownPatientLimit !== 999) {
			toggleVisibility(true, patientLimitContainerSelector);

			if (patientLimit !== 999) {
				toggleVisibility(true, patientLimitLabelSelector);
				$(patientLimitLabelSelector).html('<b>' + patientLimit + '</b> ' + (patientLimit > 1 ? __i18n.patientLimitPluralLabel : __i18n.patientLimitSingularLabel));
			} else {
				toggleVisibility(false, patientLimitLabelSelector);
			}

			if (unknownPatientLimit !== 999) {
				toggleVisibility(true, unknownPatientLimitLabelSelector);

				if (unknownPatientLimit === 0) {
					$(unknownPatientLimitLabelSelector).html(__i18n.configurationBaseScheduleKnownPatientOnlyLabel);
				} else {
					$(unknownPatientLimitLabelSelector).html('<b>' + unknownPatientLimit + '</b> ' + (unknownPatientLimit > 1 ? __i18n.unknownPatientLimitPluralLabel : __i18n.unknownPatientLimitSingularLabel));
				}
			} else {
				toggleVisibility(false, unknownPatientLimitLabelSelector);
			}
		} else {
			toggleVisibility(false, patientLimitContainerSelector);
		}
	}


	/*
		Quick action buttons section.
	*/


	/**
	 * Sets the `Convert to Holiday` button state.
	 *
	 * @param {Boolean} isBeforeToday True if the current selected date is before today's date.
	 * @param {Boolean} isSoon True if the selected date is within 2 days.
	 * @param {Object} holidayEvent Holiday event.
	 */
	function _setConvertHolidayButtonState(isBeforeToday, isSoon, holidayEvent) {
		// Bring button back to initial state
		$(PlacesCommonController.convertToHolidaySelector).blur(); // To remove the clicked state of the 'convert' button
		$(PlacesCommonController.convertToHolidaySelector).unbind('click');

		// Text and state of the Convert to Holiday Button
		if (holidayEvent != null && holidayEvent.isAHoliday) {
			$(convertHolidayButtonTextSelector).text(__i18n.btnConvertRemoveDefaultHolidayLabel);
			$(PlacesCommonController.convertToHolidaySelector).removeClass('add-holiday');
			$(PlacesCommonController.convertToHolidaySelector).addClass('remove-holiday');
			$(convertHolidayButtonIconSelector).removeClass('fa-calendar-plus-o');
			$(convertHolidayButtonIconSelector).addClass('fa-calendar-times-o');
		} else {
			$(convertHolidayButtonTextSelector).text(__i18n.btnConvertApplyDefaultHolidayLabel);
			$(PlacesCommonController.convertToHolidaySelector).removeClass('remove-holiday');
			$(PlacesCommonController.convertToHolidaySelector).addClass('add-holiday');
			$(convertHolidayButtonIconSelector).removeClass('fa-calendar-times-o');
			$(convertHolidayButtonIconSelector).addClass('fa-calendar-plus-o');
		}

		// Tooltip of the Convert to Holiday Button
		var isAHoliday = holidayEvent != null && holidayEvent.isAHoliday;
		var msg = "";

		if (isBeforeToday) {
			PlacesCommonController.toggleButton(PlacesCommonController.convertToHolidaySelector, true);
			msg = isAHoliday ? __i18n.btnConvertRemoveNotPossibleTooLateTooltip : __i18n.btnConvertNotPossibleTooLateTooltip;
		} else if (isSoon) {   // Disable button (within 48 h)
			PlacesCommonController.toggleButton(PlacesCommonController.convertToHolidaySelector, true);
			msg = isAHoliday ? __i18n.btnConvertRemoveNotPossibleTooltip : __i18n.btnConvertNotPossibleTooltip;
		} else {        // Enable button
			PlacesCommonController.toggleButton(PlacesCommonController.convertToHolidaySelector, false);
			_handleConvertHolidayButtonClick();
			msg = isAHoliday ? __i18n.btnConvertRemoveDefaultHolidayTooltip : __i18n.btnConvertApplyDefaultHolidayTooltip;
		}

		setTooltip(PlacesCommonController.convertToHolidaySelector, msg, 'bottom');
	}

	/**
	 * Sets the `Reset to Default` button state.
	 *
	 * @param {Boolean} isBeforeToday True if the current selected date is before today's date.
	 * @param {Boolean} isSoon True if the selected date is within 2 days.
	 * @param {Object} holidayEvent Holiday event.
	 * @param {Boolean} isLoading True if the schedule is in the loading state.
	 */
	function _setResetDefaultScheduleButtonState(isBeforeToday, isSoon, holidayEvent, isLoading) {
		// Bring button back to initial state
		$(resetScheduleButtonSelector).blur(); // To remove the clicked state of the 'convert' button
		$(resetScheduleButtonSelector).unbind('click');

		if (isLoading) {
			PlacesCommonController.toggleButton(resetScheduleButtonSelector, true);
		} else if (isBeforeToday) { // Disable button (within 48 h)
			PlacesCommonController.toggleButton(resetScheduleButtonSelector, true);
			setTooltip(resetScheduleButtonSelector, __i18n.btnResetDefaultScheduleNotPossibleTooltipTooLate, 'bottom');
		} else if (isSoon) {
			PlacesCommonController.toggleButton(resetScheduleButtonSelector, true);
			setTooltip(resetScheduleButtonSelector, __i18n.btnResetDefaultScheduleNotPossibleTooltipTooSoon, 'bottom');
		} else if (holidayEvent == null && _stats.puncOpenings === 0 && _stats.puncClosures === 0) {     // There's no holiday, punctuals, opennings or punctuals closures
			PlacesCommonController.toggleButton(resetScheduleButtonSelector, true);
			setTooltip(resetScheduleButtonSelector, __i18n.btnResetDefaultScheduleNotPossibleTooltip, 'bottom');
		} else {
			PlacesCommonController.toggleButton(resetScheduleButtonSelector, false);
			_handleResetScheduleButton();
			setTooltip(resetScheduleButtonSelector, __i18n.btnResetDefaultScheduleTooltip, 'bottom');
		}
	}

	/**
	 * Sets the `Close All` button state.
	 *
	 * @param {Boolean} isBeforeToday True if the current selected date is before today's date.
	 * @param {Boolean} openSlotsWithRdv
	 */
	function _setCloseAllButtonState(isBeforeToday, openSlotsWithRdv) {
		$(closeAllButtonSelector).blur(); // To remove the clicked state of the 'convert' button
		$(closeAllButtonSelector).unbind('click');

		if (openSlotsWithRdv) {
			PlacesCommonController.toggleButton(closeAllButtonSelector, true);
			setTooltip(closeAllButtonSelector, __i18n.btnCloseAllTooltipOpenSlotsWithAppts, 'bottom');
		} else if (isBeforeToday) {
			PlacesCommonController.toggleButton(closeAllButtonSelector, true);
			setTooltip(closeAllButtonSelector, __i18n.btnCloseAllTooltipTooLate, 'bottom');
		} else if ($('#previewTable').find('.openSlot').length === 0) {
			PlacesCommonController.toggleButton(closeAllButtonSelector, true);
			setTooltip(closeAllButtonSelector, __i18n.btnCloseAllTooltipNoOpenedSlots, 'bottom');
		} else {
			PlacesCommonController.toggleButton(closeAllButtonSelector, false);
			_handleCloseAllButtonClick();
			setTooltip(closeAllButtonSelector, __i18n.btnCloseAllTooltip, 'bottom');
		}
	}

	/**
	 * Handles a click on the __Reset Schedule__ button.
	 */
	function _handleResetScheduleButton() {
		$(resetScheduleButtonSelector).click(function () {
			if ($(this).hasClass('disabled')) {
				return;
			}

			_buildResetScheduleModal();
		});
	}

	/**
	 * Builds the __Reset Schedule__ modal.
	 */
	function _buildResetScheduleModal() {
		var selectedClinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
		var dateToReset = moment($(datePickerPreviewSelector).val(), dateFormat[__i18n.locale].shortDateFormat).toISOString();
		var popupMessage = _computeResetSchedulePopupMessage(holidayEvent);

		bootbox.dialog({
			title: __i18n.modalResetScheduleTitle,
			message: popupMessage,
			buttons: {
				cancel: {
					label: __i18n.commonCancel,
					className: "btn-default pull-left",
					callback: function () {
						return;
					}
				},
				proceedButton: {
					label: __i18n.modalProceedBtnLabel,
					className: "red-flamingo",
					callback: function () {
						_resetDaySchedule(selectedClinicId, dateToReset);
					}
				}
			}
		});
	}

	/**
	 * Makes an AJAX call to reset the schedule's day.
	 *
	 * @param {String} clinicId ID of the clinic.
	 * @param {String} dateToReset Date of the day to reset.
	 */
	function _resetDaySchedule(clinicId, dateToReset) {
		var payload = { resetDate: dateToReset };
		var sFunc = function (data) {
			toggleVisibility(false, scheduleModificationsResultsPortletSelector);
			toastr.success(__i18n.modalResetScheduleSuccessMessage, __i18n.modalResetScheduleSuccessTitle);
			PlacesCommonController.refreshTables();
		}
		var fFunc = function (xhr) { }

		PlaceService.resetDaySchedule(clinicId, payload, sFunc, fFunc);
	}

	/**
	 * Handles a click on the `Convert to Holiday` button.
	 */
	function _handleConvertHolidayButtonClick() {
		$(PlacesCommonController.convertToHolidaySelector).click(function () {
			var selectedDate = $(datePickerPreviewSelector).val();
			var selectedClinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
			var isAddHoliday = $(this).hasClass('add-holiday');
			var dateToConvert = moment(selectedDate, dateFormat[__i18n.locale].shortDateFormat).toISOString();
			var isSoon = _checkIfDateBeforeTomorrowAtMidnight(selectedDate);

			if (!isSoon) {
				_requestAddHolidays(
					selectedClinicId,
					dateToConvert,
					isAddHoliday);
			} else {
				toastr.error(__i18n.errorInvalidDate, __i18n.infoToastError);
				_needsFadeInFadeOut = false;
				PlacesCommonController.refreshTables();
			}
		});
	}

	/**
	 * Makes the AJAX call to add/remove a holiday.
	 *
	 * @param {String} selectedClinicId Selected clinic's ID.
	 * @param {Date} dateToConvert Date for which we want to set the holiday.
	 * @param {Boolean} isAddHoliday True if we add a holiday. False if we remove a holiday.
	 */
	function _requestAddHolidays(selectedClinicId, dateToConvert, isAddHoliday) {
		var payload = isAddHoliday ? { holidayDate: dateToConvert } : { holidayDateToDelete: dateToConvert };
		var sFunc = function (data) {
			toggleVisibility(false, scheduleModificationsResultsPortletSelector);
			toastr.success(
				isAddHoliday ? __i18n.modalHolidaySuccessMessage : __i18n.modalHolidayRemoveSuccessMessage,
				isAddHoliday ? __i18n.modalHolidaySuccessTitle : __i18n.modalHolidayRemoveSuccessTitle);
			PlacesCommonController.refreshTables();
		}
		var fFunc = function (xhr) { }

		if (isAddHoliday) {
			PlaceService.addHolidays(selectedClinicId, payload, sFunc, fFunc);
		} else {
			PlaceService.removeHoliday(selectedClinicId, payload, sFunc, fFunc);
		}
	}

	/**
	 * Computes the body message for the __Reset Schedule__ modal.
	 *
	 * @param {Object} holidayEvent Information about the holiday.
	 * @returns {String} Reset schedule message of the modal.
	 */
	function _computeResetSchedulePopupMessage(holidayEvent) {
		var msg = __i18n.modalResetScheduleMessage;
		var msgSuffixe = __i18n.modalResetScheduleMessageSuffixe;
		var punctualInnerMsg = '';
		var nbrToInclude = (_stats.puncOpenings !== 0) + (_stats.puncClosures !== 0) + (holidayEvent != null);

		function _computeSeparator() {
			switch (nbrToInclude) {
				case 1:
					return '';
				case 2:
					return ' ' + __i18n.commonAnd + ' ';
				case 3:
					return ', ';
			}
		}

		// The case of singular in french.
		msg = msg.replace('%2$s', (_stats.puncOpenings === 0 && _stats.puncClosures === 0 && holidayEvent != null) ? msgSuffixe : '');

		if (nbrToInclude === 1 && ((_stats.puncOpenings + _stats.puncClosures + Number(holidayEvent != null)) === 1) && __i18n.locale === 'fr') {
			msg = msg.replace('définies', 'définie');
		}

		if (_stats.puncOpenings !== 0) {
			punctualInnerMsg += _stats.puncOpenings + ' ' + ((_stats.puncOpenings > 1) ? __i18n.punctualOpeningsPluralLabel : __i18n.punctualOpeningsSingularLabel) + _computeSeparator();
			nbrToInclude--;
		}

		if (_stats.puncClosures !== 0) {
			punctualInnerMsg += _stats.puncClosures + ' ' + ((_stats.puncClosures > 1) ? __i18n.punctualClosuresPluralLabel : __i18n.punctualClosuresSingularLabel) + _computeSeparator();
		}

		if (holidayEvent != null) {
			punctualInnerMsg += __i18n.holidayLabel
		}

		return msg.replace('%1$s', punctualInnerMsg);
	}

	/**
	 * Handles a click on the `Close All` button.
	 */
	function _handleCloseAllButtonClick() {
		$(closeAllButtonSelector).click(function (e) {
			var selectedDate = $(datePickerPreviewSelector).val();
			var selectedClinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;

			if (moment(selectedDate).startOf('day').diff(moment(), 'days') < 2) {	// Inside 2 days, show a modal confirmation.
				var body = $('#modal-schedule-close-all-body').clone(true)

				body = body.html().replace('__selectedSlot', moment(selectedDate).format(dateFormat[__i18n.locale].longDateFormat));
				bootbox.dialog({
					title: __i18n.btnCloseAllSuccessTitle,
					message: body,
					buttons: {
						cancel: {
							label: __i18n.commonCancel,
							className: "btn-default pull-left",
							callback: function () {
								return;
							}
						},
						ok: {
							label: __i18n.commonOk,
							className: "green-haze pull-right",
							callback: function () {
								_requestCloseAllDay(selectedClinicId);
							}
						}
					}
				});
			} else {
				_requestCloseAllDay(selectedClinicId);
			}
		});
	}

	/**
	 * Builds the payload for the `closeAllDay` AJAX call.
	 *
	 * @returns { timeslotsToClose: [String], punctualOpeningsToRemove: [String] } Payload of the Close Day AJAX call.
	 */
	function _computeCloseAllPayload() {
		var payload = {
			timeslotsToClose: [],
			punctualOpeningsToRemove: []
		};
		var table = $(previewTableSelector).DataTable();

		table.rows().every(function (rowIdx, tableLoop, rowLoop) {
			var $row = $(this.node());
			var timeSlotDateTime = new Date($row.children('td:first').children('.realDate-inCell').text());

			$row.children('td.openSlot').each(function (index, elem) {
				if ($(elem).children('.fa-wrench').length > 0) {
					payload.punctualOpeningsToRemove.push(timeSlotDateTime.toISOString());
				} else {
					payload.timeslotsToClose.push(timeSlotDateTime.toISOString());
				}
			});
		});

		return payload;
	}

	/**
	 * Makes the `closeAllDay` AJAX call.
	 *
	 * @param {String} selectedClinicId Selected clinic's ID.
	 */
	function _requestCloseAllDay(selectedClinicId) {
		var payload = _computeCloseAllPayload();
		var sFunc = function (data) {
			toggleVisibility(false, scheduleModificationsResultsPortletSelector);
			toastr.success(__i18n.btnCloseAllSuccessMsg, __i18n.btnCloseAllSuccessTitle);
			PlacesCommonController.refreshTables();
		}
		var fFunc = function (xhr) {
			if (xhr.status !== 401) {
				PlacesCommonController.refreshTables();
			}
		}

		PlaceService.closeAllDay(selectedClinicId, payload, sFunc, fFunc);
	}


	/*
		Schedule download section.
	*/


	/**
	 * Handles the __Schedule Download__ buttons.
	 */
	function _handleScheduleDownload() {
		function validateScheduleDownload() {
			var selectedDate = $(datePickerPreviewSelector).val();
			if (!PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId) {
				toastr.error(__i18n.downloadErrorClinic);
				return false;
			} else if (!selectedDate) {
				toastr.error(__i18n.downloadErrorDate);
				return false;
			}
			return true;
		}

		function downloadSchedule(format) {
			if (validateScheduleDownload()) {
				window.open('/reports/byClinic/' + PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId + '/' + format + '?date=' + $(datePickerPreviewSelector).val());
			}
		}

		$('#download-schedule-html').on('click', function () {
			downloadSchedule('html');
		});

		$('#download-schedule-word').on('click', function () {
			downloadSchedule('docx');
		});

		$('#download-schedule-pdf').on('click', function () {
			downloadSchedule('pdf');
		});
	}


	/*
		Auto-refresh section.
	*/

	/**
	 * Sets an interval that refreshes the tables every 45 seconds.
	 *
	 * @function autoRefresh
	 */
	function _autoRefreshSchedule() {
		setInterval(function () {
			if ($(previewSchedulePanelSelector).is(":visible") && PlacesInstitutionController.getSelectedClinicInfos().placeType === 'clinic') {
				_needsFadeInFadeOut = false;
				PlacesCommonController.refreshTables();
			}
		}, SCHEDULE_REFRESH_INTERVAL);
	}


	/*
		Display mode switch section.
	*/


	/**
	 * Initializes the display mode switch.
	 */
	function _initDisplayModeSwitch() {
		$(displayModeSwitchSelector).bootstrapSwitch({
			state: false,
			disabled: false,
			size: 'small',
			onText: __i18n.commonActivated,
			offText: __i18n.commonDeactivated,
			onColor: 'primary', // Must be `primary`. This color has been overwritten in the CSS `custom.css` file.
		});
	}

	/**
	 * Handles state changes on the display mode switch.
	 */
	function _handleDisplayModeSwitchChange() {
		$(displayModeSwitchSelector).on('switchChange.bootstrapSwitch', function (e, state) {
			_is24hDisplay = state;
			_needsFadeInFadeOut = false;
			PlacesCommonController.refreshTables();
		});
	}


	return {
		init: function () {
			_needsFadeInFadeOut = false;
			_initPreviewTable();
			_initDisplayModeSwitch();
			_handleDisplayModeSwitchChange();
			_handlePreviewTablesEvents();
			_handleScheduleDownload();
			_handleViewDayScheduleForm();
			 _autoRefreshSchedule();
			_handleConvertHolidayButtonClick();
			_handleResetScheduleButton();
			_handleCloseAllButtonClick();
			_handleScheduleListBackButton();
		},
		loadClinicInfos: _loadClinicInfos,
		datePickerIdSelector: datePickerIdSelector,
		scheduleListBackButtonSelector: scheduleListBackButtonSelector,
		previewSchedulePanelSelector: previewSchedulePanelSelector,
		currentHolidaysAndPunctualsPanelSelector: currentHolidaysAndPunctualsPanelSelector,
		nameSelectedClinicSelector: nameSelectedClinicSelector,
		idSelectedClinicSelector: idSelectedClinicSelector,
		automaticClosureDelaySelector: automaticClosureDelaySelector,
		formViewDayScheduleSelector: formViewDayScheduleSelector,
		setNeedsFadeInFadeOut: _setNeedsFadeInFadeOut,
	}
}();
