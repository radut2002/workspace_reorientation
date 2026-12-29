/**
 * Client-side JavaScript for place management page (Clinic's base schedule configuration section).
 * Requires a `__i18n` object.
 * Requires __canConfigurePlaces
 */
var PlacesConfigBaseScheduleController = function () {
	/** jQuery selector for the day buttons of the base schedule. */
	var baseScheduleDayButtonSelector = '.base-schedule-day-button';

	/** jQuery selector for the base schedule table. */
	var baseScheduleTableSelector = '#base-schedule-table';

	/** jQuery selector for the base schedule readonly table. */
	var baseScheduleReadonlyTableSelector = '#base-schedule-readonly-table';

	/** jQuery selector for the base schedule header title. */
	var baseScheduleHeaderTitleSelector = '.base-schedule-header-title';

	/** jQuery selector for the label 'number of punctual openings' for base schedule. */
	var scheduleNbOpenSlotLabelSelector = '#schedule-nb-open-slot-label';

	/** jQuery selector for the label 'number of punctual openings'. */
	var nbOpenSlotLabelSelector = '#nb-open-slot-label';

	/** jQuery selector for the label 'number of punctual openings' for readonly schedule. */
	var nbOpenSlotLabelReadonlySelector = '#nb-open-slot-label-readonly';

	/** jQuery selector for the time picker. */
	var timePickerPreviewSelector = '.time-picker-preview';

	/** jQuery selector for the time picker. */
	var timePickerPreviewGroupSelector = '.time-picker-preview-group';

	/** jQuery selector for the selected base schedule time picker. */
	var scheduleTimePickerOpenHourSelector = '#schedule-time-picker-open-hour';

	/** jQuery selector for the selected base schedule time picker. */
	var scheduleTimePickerCloseHourSelector = '#schedule-time-picker-close-hour';

	/** jQuery selector for the time picker. */
	var timePickerOpenHourSelector = '#time-picker-open-hour';

	/** jQuery selector for the time picker. */
	var timePickerCloseHourSelector = '#time-picker-close-hour';

	/** jQuery selector for the time picker. */
	var timePickerOpenHourGroupSelector = '#time-picker-open-hour-group';

	/** jQuery selector for the time picker. */
	var timepickerOpenHourClockBtnSelector = '#timepicker-open-hour-clock-btn';

	/** jQuery selector for the time picker. */
	var timePickerCloseHourGroupSelector = '#time-picker-close-hour-group';

	/** jQuery selector for the time picker. */
	var timepickerCloseHourClockBtnSelector = '#timepicker-close-hour-clock-btn';

	/** jQuery selector for the Save button for the base schedule. */
	var saveScheduleButtonSelector = "#save-schedule-button";

	/** jQuery selector for the Planned hours help block. */
	var plannedHoursHelpBlockSelector = "#planned-hours-help-block";

	/** jQuery selector for the Planned hours time help block. It is displayed when the minutes
	 * of the timepicker aren't '00' or '30'. */
	var plannedHoursTimeHelpBlockSelector = '#planned-hours-time-help-block';

	/** jQuery selector for the approve planned hours button. */
	var approvePlannedHoursBtnSelector = "#approve-planned-hours-btn";

	/** jQuery selector for the selected base schedule patient limit configuration select object. */
	var schedulePatientLimitConfigSelectSelector = "#schedule-patient-limit-config-select";

	/** jQuery selector for the selected base schedule unknown patient limit configuration select object. */
	var scheduleUnknownPatientLimitConfigSelectSelector = "#schedule-unknown-patient-limit-config-select";

	/** jQuery selector for the patient limit configuration select object. */
	var patientLimitConfigSelectSelector = "#patient-limit-config-select";

	/** jQuery selector for the unknown patient limit configuration select object. */
	var unknownPatientLimitConfigSelectSelector = "#unknown-patient-limit-config-select";

	/** jQuery selector for the patient limit label for the config. */
	var patientLimitLabelInfoSelector = '.patient-limit-label-info';

	/** jQuery selector for the patient limit label for the config. */
	var unknownPatientLimitLabelInfoSelector = '.unknown-patient-limit-label-info';

	/** jQuery selector for the agreement amount editable button. */
	var editableOpenSlotTriggerSelector = '#editable-open-slot-trigger';

	/** jQuery selector for the base schedule select. */
	var baseScheduleSelectSelector = '#base-schedule-select';

	/** jQuery selector for the _Display 24h_ switch. */
	var displayModeSwitchSelector = '#base-schedule-display-mode-switch';

	/** jQuery selector for the _Time Slots Intended (agreement)_ editable link. */
	var openSlotEditableLinkSelector = '#open-slot-editable-link';

	/** jQuery selector for the HTML options template for the Full Day display mode (option for 85+ slots per day). */
	var patientLimitsFullDayOptionTemplateSelector = '#base-schedule-patient-limits-full-day-option-template';

	/** jQuery selector for the class of the HTML option for the Full Day display mode (option for 85+ slots per day). */
	var patientLimitsFullDayOptionClassSelector = '.base-schedule-full-day-option';

	/** The maximum number of slots for a time of the day. */
	var MAX_NB_TIMESLOT = 3;

	/** The minimum number of slots for a time of the day. */
	var MIN_NB_TIMESLOT = 1;

	// Source values for the _Time Slots Intended (agreement)_ editable.
	var sourceValues = [];
	var source24hValues = [];
	for (var i = 0; i < 85; i++) {
		sourceValues.push({ value: i, text: i.toString() });
	}
	for (var i = 85; i <= 144; i++) {
		source24hValues.push({ value: i, text: i.toString() });
	}
	source24hValues = sourceValues.concat(source24hValues);

	var _configuredSchedule = [];

	var _plannedHours, _originalPlannedHours, _soonestPossibleEffectiveDate;

	var _days;

	var latestData;

	var isToBeRefreshFromTimePicker = false;

	var isTimePickerClickedByUser = false;

	var _is24hDisplay = false;

	var stats = {
		"current-schedule": {
			currentlyOpen: 0,
			normallyOpenSlots: 0
		},
		"planned-schedule": {
			currentlyOpen: 0,
			normallyOpenSlots: 0
		}
	};


	/*
		Utils functions section.
	*/


	/**
	 * Get short day name based on current selected day
	 */
	function _getCurrentDayShortDayName() {
		var longDayName = $(baseScheduleDayButtonSelector + '.active').find('div').text();
		var dayNumber = _days.indexOf(longDayName);

		return SHORT_DAY_NAMES[dayNumber > -1 ? dayNumber : 7];
	}


	/**
	 * Validates whether the hours are valid or not.
	 * - The `open` hours must be before or equal to `close` hours.
	 *
	 * @param {Object.<string, { open: Number, close: Number }>} hours Hours to validate.
	 * @returns {Boolean} Whether the hours are valid or not.
	 */
	function _areHoursValid(hours) {
		var result = true;
		var keys = Object.keys(hours);

		for (i = 0; i < keys.length; i++) {
			result = result && (hours[keys[i]].open <= hours[keys[i]].close);
		}

		return result;
	}

	/**
	 * Gets the class to be added to the agreement number. The class will influence the color of the text.
	 *
	 * @param {Number} currentlyOpen Number of currently opened slots.
	 * @param {Number} agreementOpen Number of opened slot from the agreement.
	 * @returns {String} Class based on the comparaison between the `currentlyOpen` and the `agreementOpen`.
	 */
	function getAgreementClass(currentlyOpen, agreementOpen) {
		return (currentlyOpen >= agreementOpen) ? "color-green-agreement-open-slot" : "color-red-agreement-open-slot";
	}


	/*
		Day schedule buttons section.
	*/


	/**
	 * Puts the appropriate days in the different Day Buttons.
	 * There are 8 buttons (7 days + 1 holiday). We only want to set the
	 * days translation accordingly to the selected language (locale).
	 */
	function _initBaseScheduleDayButtons() {
		$(baseScheduleDayButtonSelector).each(function (index, elem) {
			if (index !== 7) {	// We don't want to change the translation for the Holiday Button.
				$(elem).append('<div class="day-name">' + _days[(index + (__i18n.locale === 'fr' ? 1 : 0)) % 7] + '</div>');
			}
		});
	}

	/**
	 * Handles the click on a Day Button. Marks the clicked button as active
	 * and triggers a refresh for the base schedule table.
	 */
	function _handleBaseScheduleDayButtonsClick() {
		$(baseScheduleDayButtonSelector).on('click', function () {
			/*
				UI Part
			*/

			// Fade out animation.
			$(baseScheduleReadonlyTableSelector).removeClass('fadeInAnimation');
			$(baseScheduleReadonlyTableSelector).addClass('fadeOutAnimation');
			$(baseScheduleTableSelector).removeClass('fadeInAnimation');
			$(baseScheduleTableSelector).addClass('fadeOutAnimation');

			// Clearing the base schedule table.
			_clearAllBaseScheduleDayButtons();

			// Set the clicked button as active.
			$(this).addClass('active');
			var clickedDayName = $(this).children('.day-name').text();
			$(baseScheduleHeaderTitleSelector).text(clickedDayName);

			var selectedClinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
			$(baseScheduleHeaderTitleSelector).attr('id', 'rdv-clinic-' + selectedClinicId);

			/*
				Triggering the refresh of the Base Schedule Table.
			*/

			// Getting the short day name to make the request to the BE.
			var clickedDayNumber = _days.indexOf(clickedDayName);
			var clickedShortDayName = SHORT_DAY_NAMES[clickedDayNumber > -1 ? clickedDayNumber : 7];

			_updateBaseScheduleTable(clickedShortDayName);
			_updateBaseScheduleHoursAndLimits(clickedShortDayName);

			// Update the patient limit button value.
			$(patientLimitConfigSelectSelector).val(_getPlannedHours().patientLimit[clickedShortDayName]);

			// Update the unknown patient limit button value.
			$(unknownPatientLimitConfigSelectSelector).val(_getPlannedHours().unknownPatientLimit[clickedShortDayName]);
		});
	}

	/**
	 * Clears the active Day Button.
	 */
	function _clearAllBaseScheduleDayButtons() {
		$(baseScheduleDayButtonSelector).removeClass('active');
	}

	/**
	 * Draws the base schedule for the first day in the day list.
	 */
	function _drawBaseScheduleWithFirstDay() {
		$(baseScheduleDayButtonSelector).each(function (index, elem) {
			if (index === 0) {
				$(elem).click();
			}
		});
	}

	/**
	 * Initializes the locale day names for the base schedule.
	 */
	function _initDaysNameLocale() {
		_days = [
			__i18n.configurationBaseScheduleSundayLabel,
			__i18n.configurationBaseScheduleMondayLabel,
			__i18n.configurationBaseScheduleTuesdayLabel,
			__i18n.configurationBaseScheduleWednesdayLabel,
			__i18n.configurationBaseScheduleThursdayLabel,
			__i18n.configurationBaseScheduleFridayLabel,
			__i18n.configurationBaseScheduleSaturdayLabel
		];
	}


	/*
		Display mode section.
	*/


	/**
	 * Computes the state of the _Display 24h_ switch.
	 * The switch is disabled if some open/close hours are out of the boundaries of a "normal" day (7AM - 9PM).
	 */
	function _computeDisplayModeSwitchState(isComputeFromTimePicker) {
		var hours = _getPlannedHours().hours;
		var shouldDisplay24h = Object.keys(hours).some(function (dayName) {
			return hours[dayName].open < START_DAY_SCHEDULE_MINUTES || hours[dayName].close > END_DAY_SCHEDULE_MINUTES;
		});

		if (shouldDisplay24h) {
			if (!_is24hDisplay) {
				$(displayModeSwitchSelector).click();
			}

			$(displayModeSwitchSelector).bootstrapSwitch('disabled', true);
			setTooltip('.bootstrap-switch-disabled', __i18n.configurationBaseScheduleDisplayModeDisabledTooltipMsg, 'bottom');
		} else {
			$('.bootstrap-switch-disabled').tooltip('destroy');
			$(displayModeSwitchSelector).bootstrapSwitch('disabled', false);

			if (_is24hDisplay && !isComputeFromTimePicker) {
				$(displayModeSwitchSelector).click();
			}
		}
	}

	/**
	 * Initializes the _Display 24h_ switch component.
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
	 * Handles a state change of the _Display 24h_ switch.
	 * - Re-renders the schedules with the required format (24h or 7-21h).
	 * - Updates the open slot agreement options.
	 * - Updates the options of the patient limits HTML select component.
	 */
	function _handleDisplayFormatChange() {
		$(displayModeSwitchSelector).on('switchChange.bootstrapSwitch', function (e, state) {
			_is24hDisplay = state;

			$(timePickerPreviewSelector).timepicker('hideWidget');

			_updateBaseScheduleTable(_getCurrentDayShortDayName());

			// Update the open slot agreement source.
			$(openSlotEditableLinkSelector).editable('option', 'source', _is24hDisplay ? source24hValues : sourceValues);

			// Update the patient limits (both)
			var fullDayOptionsTemplate = $(patientLimitsFullDayOptionTemplateSelector).clone().children();

			if (_is24hDisplay) {
				$(patientLimitConfigSelectSelector).append(fullDayOptionsTemplate.clone());
				$(unknownPatientLimitConfigSelectSelector).append(fullDayOptionsTemplate.clone());
			} else {
				$(unknownPatientLimitConfigSelectSelector + ' ' + patientLimitsFullDayOptionClassSelector).remove();
				$(patientLimitConfigSelectSelector + ' ' + patientLimitsFullDayOptionClassSelector).remove();
			}
		});
	}


	/*
		Base schedule tables section.
	*/


	/**
	 * Initializes the Base Schedule DataTable.
	 *
	 * @param {String} scheduleTableSelector Selector of the table to be initialized.
	 */
	function _initBaseScheduleTable(scheduleTableSelector) {
		var table = $(scheduleTableSelector);
		var columns = buildColumnOptionsArray(1, table);
		var columnDefinitions = [{
			orderable: false,
			width: TIME_COLUMN_WIDTH + '%',
			createdCell: renderCell,
			targets: 0
		}, {
			orderable: false,
			width: '80%',
			createdCell: renderCell,
			targets: '_all'
		}];

		table.dataTable({
			bFilter: false,
			bInfo: false,
			bPaginate: false,
			bSortable: false,
			ordering: false,
			autoWidth: false,
			language: {
				infoEmpty: __i18n.previewEmptyInfoMessage,
				emptyTable: __i18n.previewEmptyTableMessage
			},
			columns: columns,
			columnDefs: columnDefinitions
		});
	}

	/**
	 * Updates the base schedule hours and limits values with the clicked day.
	 *
	 * @param {String} clickedShortDayName Clicked day name.
	 */
	var _updateBaseScheduleHoursAndLimits = function  (clickedShortDayName) {
		var requestedDayConfiguredSchedule = _configuredSchedule.filter(function(s) { return s.dayShortName === clickedShortDayName; })[0];

		var openAt = moment().startOf('day').set({
			hour: 0,
			minute: requestedDayConfiguredSchedule.hours.open,
			second: 0,
			millisecond: 0
		});

		var closeAt = moment().startOf('day').set({
			hour: 0,
			minute: requestedDayConfiguredSchedule.hours.close,
			second: 0,
			millisecond: 0
		});

		// Update the open/close hours value.
		$(scheduleTimePickerOpenHourSelector).timepicker('setTime', openAt.format(dateFormat[__i18n.locale].timeFormat)).blur();
		$(scheduleTimePickerCloseHourSelector).timepicker('setTime', closeAt.format(dateFormat[__i18n.locale].timeFormat)).blur();

		// Update the patient limit value.
		$(schedulePatientLimitConfigSelectSelector).val(requestedDayConfiguredSchedule.patientLimit);

		// Update the unknown patient limit value.
		$(scheduleUnknownPatientLimitConfigSelectSelector).val(requestedDayConfiguredSchedule.unknownPatientLimit);
	}

	/**
	 * Updates the base schedule table (both schedules) with the clicked day.
	 *
	 * @param {String} clickedShortDayName Clicked day name.
	 */
	function _updateBaseScheduleTable(clickedShortDayName) {
		var requestedDayConfiguredSchedule = _configuredSchedule.filter(function (s) { return s.dayShortName === clickedShortDayName; })[0];

		_refreshScheduleTable(requestedDayConfiguredSchedule, clickedShortDayName, baseScheduleReadonlyTableSelector, true);
		_refreshScheduleTable(requestedDayConfiguredSchedule, clickedShortDayName, baseScheduleTableSelector, true);
		_isPlannedHoursValid();
	}

	/**
	 * Builds the Base Schedule DataTable with Closed Clinic's slot only.
	 *
	 * * @param {String} scheduleTableSelector Selector of the table.
	 */
	var _buildEmptyBaseScheduleTable = function (scheduleTableSelector) {
		var dayInfo = {
			nbDays: 1,
			start: _is24hDisplay ? MIN_SCHEDULE_START : null,
			stop: _is24hDisplay ? MAX_SCHEDULE_END : null,
		};
		var data = initEmptyScheduleForClinics(['01'], dayInfo, null, null, __i18n.locale, __i18n.specificLocale, true, false);
		var table = $(scheduleTableSelector).DataTable();

		table.clear().rows.add(data, true).draw();
	}

	/**
	 * refresh schedule table.
	 *
	 * @param {Object} data, date(retrun from api call) to apply to table
	 * @param {String} requestedShortDayName The requested day in short format (should be part of the SHORT_DAY_NAMES enum)
	 * @param {Selector} scheduleTableSelector Table selector( two possibilities)
	 * @param {Boolean} isRefreshing, first api call or the 30 sec refresh
	 */
	function _refreshScheduleTable(data, requestedShortDayName, scheduleTableSelector, isRefreshing) {
		latestData = data;

		//check if value in _plannedHours is set for that day so use it
		var openAt = (_getPlannedHours().hours[requestedShortDayName].open != null) ?
			moment().startOf('day').set({
				hour: 0,
				minute: _getPlannedHours().hours[requestedShortDayName].open,
				second: 0,
				millisecond: 0
			}) :
			moment(data.opensAt);
		var closeAt = (_getPlannedHours().hours[requestedShortDayName].close != null) ?
			moment().startOf('day').set({
				hour: 0,
				minute: _getPlannedHours().hours[requestedShortDayName].close,
				second: 0,
				millisecond: 0
			}) :
			moment(data.closesAt);

		if (isRefreshing) {
			// Update open and close hours.
			_updateOpenCloseHours(openAt, closeAt);
		}

		//copies for time cell calculation
		var beginAtAsMinutes = moment.duration(moment(openAt).format('HH:mm')).asMinutes();
		var finishAtAsMinutes = moment.duration(moment(closeAt).format('HH:mm')).asMinutes();

		finishAtAsMinutes = finishAtAsMinutes === 0 ? 1440 : finishAtAsMinutes;

		// Fade in animation.
		$(scheduleTableSelector).addClass('fadeInAnimation');
		$(scheduleTableSelector).removeClass('fadeOutAnimation');

		// When changing the title of the table (with the new clicked day), the width of the column wasn't respected.
		// That's why it needs to be fixed everytime we draw back the table.
		$('.rdvHour').css('width', '20%');

		_buildEmptyBaseScheduleTable(scheduleTableSelector);	// Emptying the table before updating it.

		var schedule = data.schedule;
		var requestedTableToFill = $(scheduleTableSelector);
		var table = requestedTableToFill.DataTable();

		stats["current-schedule"] = {
			currentlyOpen: 0,
			normallyOpenSlots: data ? data.openSlotAgreementAmount : 0
		};

		var dataOpensAtAsMinutes = moment.duration(moment(data.opensAt).format('HH:mm')).asMinutes();
		var dataClosesAtAsMinutes = moment.duration(moment(data.closesAt).format('HH:mm')).asMinutes();

		dataClosesAtAsMinutes = dataClosesAtAsMinutes === 0 ? 1440 : dataClosesAtAsMinutes;	// Special case for the midnight hour.

		updateTablesWithScheduleForPlaceBaseConfig(scheduleTableSelector, schedule);

		table.column(0).nodes().each(function (cell, i) {
			var dateTimeToSearch = table.cell(i, 0).data().date;	// Table cell that contains the time.
			var cellAsMinutes = moment.duration(moment(dateTimeToSearch).format('HH:mm')).asMinutes();

			var multipleTimeslotIndex = 0;
			var nextCell = table.cell(i, 1).node();
			var nbMultipleTimeSlots = $(nextCell).parent().find('td').length - 1;
			var isMultipleTimeSlotRow = nbMultipleTimeSlots > 1;

			/*
				Section about the multiple timeslots of planned hours.
				It adds the multiple slots of the planned hours to the schedule.
				The problem was : it's simple to change the status of a cell from the configured schedule, but adding/removing slots isn't as simple.
			*/
			if (scheduleTableSelector === baseScheduleTableSelector) {
				var multipleSlotsForTime = _getPlannedHours().multipleSlots[requestedShortDayName].filter(function (p) {
					return p.time === cellAsMinutes;
				});

				// Retrieving the number of slots that there needs to be for a time.
				var nbPlannedSlotsForTime = 0;

				if (multipleSlotsForTime.length > 0) {
					nbPlannedSlotsForTime = multipleSlotsForTime[0].base;
				} else {
					nbPlannedSlotsForTime = 1;
				}

				// Special case where multipleSlots of the plannedhours are out of the planned open and close hours.
				if (!(cellAsMinutes >= beginAtAsMinutes && cellAsMinutes < finishAtAsMinutes)) {
					if (nbMultipleTimeSlots > 1) {
						var nbOfSlotsToRemove = nbMultipleTimeSlots === 2 ? 1 : 2;

						for (var k = 0; k < nbOfSlotsToRemove; k++) {
							$(nextCell).parent().find('td').last().remove();
						}

						// colspan to adjust on remaining cells.
						$(nextCell).attr('colspan', '6');
					}
				} else if (nbMultipleTimeSlots < nbPlannedSlotsForTime) {	// Add the missing cells for the timeslot based on plannedHours.
					var nbOfSlotsToAdd = nbPlannedSlotsForTime - nbMultipleTimeSlots;
					var colspanAttrToAdd = '';

					if (nbPlannedSlotsForTime === 2) {
						colspanAttrToAdd = ' colspan="3"';
						$(nextCell).attr('colspan', '3');
					} else if (nbPlannedSlotsForTime === 3) {
						colspanAttrToAdd = ' colspan="2"';
						$(nextCell).attr('colspan', '2');
						$(nextCell).next().attr('colspan', '2');
					}

					for (var k = 0; k < nbOfSlotsToAdd; k++) {
						var $newHtmlElem = $(
							'<td class="' + 'availableRDV' + '"' + colspanAttrToAdd + '">' +
								setStatusCellsGeneric(table, {status:'available'}, {}) +
							'</td>'
						);
						$newHtmlElem.insertAfter(nextCell);
					}
				} else if (nbMultipleTimeSlots > nbPlannedSlotsForTime) {	// Removes the excess cells for the timeslot based on plannedHours.
					var nbOfSlotsToRemove = nbMultipleTimeSlots - nbPlannedSlotsForTime;

					for (var k = 0; k < nbOfSlotsToRemove; k++) {
						$(nextCell).parent().find('td').last().remove();
					}

					// colspan to adjust on remaining cells.
					if (nbPlannedSlotsForTime === 1) {
						$(nextCell).attr('colspan', '6');
					} else if (nbPlannedSlotsForTime === 2) {
						$(nextCell).attr('colspan', '3');
						$(nextCell).next().attr('colspan', '3');
					}
				}

				// Compute again the number of multiple timeslots since we just added/removed some.
				nbMultipleTimeSlots = nbPlannedSlotsForTime;
				isMultipleTimeSlotRow = nbMultipleTimeSlots > 1;
			}

			do {	// The do-while will make us go through every multiple timeslots.
				cell = nextCell;

				if ($(cell).hasClass('availableRDV')) {
					stats["current-schedule"].currentlyOpen++;
				}

				if (scheduleTableSelector === baseScheduleTableSelector) {
					// If , in between opened hours of plannedHours AND NOT in between schedule opened hours.
					if ((cellAsMinutes >= beginAtAsMinutes && cellAsMinutes < finishAtAsMinutes) && !(cellAsMinutes >= dataOpensAtAsMinutes && cellAsMinutes < dataClosesAtAsMinutes)) {
						if ($(cell).hasClass('closedClinic')) {
							stats["current-schedule"].currentlyOpen++;
						}

						_setNewCell(cell, 'available');
					}

					// If , NOT in between opened hours of plannedHours AND in between schedule opened hours.
					if (!(cellAsMinutes >= beginAtAsMinutes && cellAsMinutes < finishAtAsMinutes) && (cellAsMinutes >= dataOpensAtAsMinutes && cellAsMinutes < dataClosesAtAsMinutes)) {
						if ($(cell).hasClass('availableRDV')) {
							stats["current-schedule"].currentlyOpen--;
						}

						_setNewCell(cell, 'closedClinic');
					}

					if ((cellAsMinutes >= beginAtAsMinutes && cellAsMinutes < finishAtAsMinutes)) {
						var requestedTableReadOnly = $(baseScheduleReadonlyTableSelector);
						var tableReadOnly = requestedTableReadOnly.DataTable();

						cellReadOnly = tableReadOnly.cell(i, 1).node();

						for (var ind = 0; ind < multipleTimeslotIndex; ind++) {	// Retreiving the same timeslot in the readonly schedule.
							cellReadOnly = $(cellReadOnly).next();
						}

						// If initially it's an open slot, but the slot is blocked.
						if ($(cellReadOnly).hasClass('availableRDV') && !_isTimeSlotBlocked(requestedShortDayName, cellAsMinutes, isMultipleTimeSlotRow, multipleTimeslotIndex)) {
							stats["current-schedule"].currentlyOpen--;
							_setNewCell(cell, 'closed');
						}

						// If initially it's a closed slot, but the slot isn't blocked anymore.
						if ($(cellReadOnly).hasClass('closed') && _isTimeSlotBlocked(requestedShortDayName, cellAsMinutes, isMultipleTimeSlotRow, multipleTimeslotIndex)) {
							stats["current-schedule"].currentlyOpen++;
							_setNewCell(cell, 'available');
						}

						// If initially it's a closed slot (out of business hours), but the slot is now blocked.
						if (($(cellReadOnly).hasClass('closedClinic') || (cellReadOnly.length === 0 && $(cell).hasClass('availableRDV'))) && !_isTimeSlotBlocked(requestedShortDayName, cellAsMinutes, isMultipleTimeSlotRow, multipleTimeslotIndex)) {
							stats["current-schedule"].currentlyOpen--;
							_setNewCell(cell, 'closed', true);
						}

						// Adds an hour glass icon the the multipleSlots cells which aren't there in the initial schedule (new/added multiple cells).
						if (cellReadOnly.length === 0) {
							var s = $(cell).hasClass('availableRDV') ? 'available' : 'closed';

							_setNewCell(cell, s, true);
						}
					}
				}

				nextCell = $(cell).next();
				multipleTimeslotIndex++;
			} while (nextCell && nextCell.length && nextCell[0].localName === 'td')

			if (scheduleTableSelector === baseScheduleTableSelector && (multipleTimeslotIndex > 1 || !$(cell).hasClass('closedClinic'))) {
				$(table.row(i).node()).append('<i class="fa fa-plus-circle schedule-config-plus-icon" />');
				$(table.row(i).node()).append('<i class="fa fa-minus-circle schedule-config-minus-icon" />');

				var $plusIcon = $(table.row(i).node()).children('.schedule-config-plus-icon');
				var $minusIcon = $(table.row(i).node()).children('.schedule-config-minus-icon');

				_setManageSlotCountIconState($plusIcon, 'plus', multipleTimeslotIndex, true);
				_setManageSlotCountIconState($minusIcon, 'minus', multipleTimeslotIndex, true);
			}
		});

		stats["planned-schedule"].currentlyOpen = stats["current-schedule"].currentlyOpen;

		if (scheduleTableSelector === baseScheduleTableSelector) {
			_initOpenSlotsValuesFor(nbOpenSlotLabelSelector, stats["planned-schedule"].currentlyOpen, stats["planned-schedule"].normallyOpenSlots);
		} else {
			_initOpenSlotsValuesFor(nbOpenSlotLabelReadonlySelector, stats["current-schedule"].currentlyOpen, stats["current-schedule"].normallyOpenSlots);
		}

		requestedTableToFill.dataTable().fnDraw();

		if (scheduleTableSelector === baseScheduleTableSelector) {
			stats["planned-schedule"].normallyOpenSlots = _getPlannedHours().openSlotAgreementAmount[requestedShortDayName];
			_setModifiedTimeSlotsChangedCount();
			_initTimeSlotEditable();
		}
	}

	/**
	 * Computes whether the current cell is blocked or not.
	 *
	 * @param {String} requestedShortDayName The requested day in short format (should be part of the `SHORT_DAY_NAMES` enum).
	 * @param {Number} timeAsMinutes Time of the current cell in minutes.
	 * @param {Boolean} isMultipleSlots Wether the current time is part of a multiple slot.
	 * @param {Number} idx Index of the column (index of the time slot we currently are computing).
	 * @returns {Boolean} Whether the current cell is blocked or not.
	 */
	function _isTimeSlotBlocked(requestedShortDayName, timeAsMinutes, isMultipleSlots, idx) {
		if (!isMultipleSlots) {
			return _getPlannedHours().blockedHours[requestedShortDayName].indexOf(timeAsMinutes) === -1;
		}

		var timeSlotInfos = _getPlannedHours().multipleSlots[requestedShortDayName].filter(function (s) {
			return s.time === timeAsMinutes;
		})[0];

		return timeSlotInfos.base - timeSlotInfos.closed > idx;
	}

	/**
	 * Adjusting the cell accordingly to it's new status.
	 *
	 * @param {jQueryElement} tableCellNode Currently manipulated cell of the base schedule.
	 * @param {string} status The cell's new status.
	 * @param {Boolean} [addHourGlass] addHourGlass (add hours glass).
	 */
	function _setNewCell(tableCellNode, status, addHourGlass) {
		var classToAdd = getStatusClass(status);

		$(tableCellNode).attr('class', classToAdd);
		_setNewClosedCellIcons(tableCellNode, status, addHourGlass);
	}

	/**
	 * Sets the main icon and adds the `HourGlass` icon for timeslot outside of default open/close hours or when clicking on timeslot.
	 *
	 * @param {jQuery Element} tableCellNode Currently manipulated cell of the base schedule.
	 * @param {string} status
	 * @param {Boolean} [addHourGlass] (add hours glass).
	 */
	function _setNewClosedCellIcons(cell, status, addHourGlass) {
		var addHourGlassIcon = !$(cell).find('i').hasClass('preview-table-hourglass-icon');

		if (addHourGlass != undefined) {
			addHourGlassIcon = addHourGlass;
		}

		$(cell).empty();
		status === 'available' ?
			$(cell).append('<i class="fa fa-plus-square" />') :
			$(cell).append('<i class="fa fa-times" />');
		addHourGlassIcon ?
			$(cell).append('<i class="fa fa-hourglass preview-table-hourglass-icon" />') :
			$(cell).children('.preview-table-hourglass-icon').remove();
	}

	/**
	 * Retrieves the configured schedule (the schedule on the left - for comparaison).
	 *
	 * @param {String} requestedScheduleId ID of the schedule we want.
	 */
	function _requestConfiguredScheduleForClinic(requestedScheduleId) {
		var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
		var sFunc = function (data) {
			_configuredSchedule = data;
			_requestPlannedHoursForClinic();
		}
		var fFunc = function (xhr) { }

		PlaceService.getConfiguredScheduleForClinic(clinicId, requestedScheduleId, sFunc, fFunc);
	}

	/**
	 * Updates the opening and closing hours timepicker
	 * @param {Moment} opening hour
	 * @param {Moment}closing hour
	 */
	function _updateOpenCloseHours(openHour, closeHour) {
		isTimePickerClickedByUser = false;
		$(timePickerOpenHourSelector).timepicker('setTime', openHour.format(dateFormat[__i18n.locale].timeFormat)).blur();
		$(timePickerCloseHourSelector).timepicker('setTime', closeHour.format(dateFormat[__i18n.locale].timeFormat)).blur();
	}

	/**
	 * Sets the display of the currently opened slots.
	 *
	 * @param {String} selector Selector for the open slots text.
	 * @param {Number} currentlyOpen The number of opened slots.
	 * @param {Number} agreementOpen The number of slots that should be opened based on the agreeement.
	 */
	function _initOpenSlotsValuesFor(selector, currentlyOpen, agreementOpen) {
		var className = getAgreementClass(currentlyOpen, agreementOpen);

		if (selector === nbOpenSlotLabelSelector) {
			$(selector).html('<strong class="' + className + '"><span class="time-slot-currently-open">' + currentlyOpen + '</span> / <span id="open-slot-editable-link" data-type="select"  data-title="' + __i18n.daysAGreementPopoverTitle + '">' + agreementOpen + '</span></strong>&nbsp' + '<i id="editable-open-slot-trigger" class="fa fa-pencil-square-o" aria-hidden="true"></i>'  + __i18n.timeSlotIntended);
			setTooltip(editableOpenSlotTriggerSelector, __i18n.timeSlotIntentedTooltip, 'bottom');
		} else {
			$(selector).html('<strong class="' + className + '"><span class="time-slot-currently-open">' + currentlyOpen + '</span> / ' + agreementOpen + '</a></strong>' + __i18n.timeSlotIntended);
		}
	}


	/*
		Time pickers section.
	*/


	/**
	 * Initializes the time pickers for the open and close hours.
	 */
	function _initTimePicker() {
		if (jQuery().timepicker) {
			$(timePickerPreviewSelector).timepicker({
				minuteStep: 30,
				snapToStep: true,
				showSeconds: false,
				showMeridian: false
			});

			$(timepickerOpenHourClockBtnSelector).on('click', function (e) {
				$(timePickerOpenHourSelector).click();
			});

			$(timepickerCloseHourClockBtnSelector).on('click', function (e) {
				$(timePickerCloseHourSelector).click();
			});
		}
	}

	/**
	 * Handles a `changeTime.timpicker` event on one of the time pickers.
	 */
	function _handleTimePickerOnChange() {
		$(timePickerPreviewGroupSelector).on('changeTime.timepicker', function (e) {
			if (isTimePickerClickedByUser) {
				var clickedShortDayName = _getCurrentDayShortDayName();
				var isValid = _isPlannedHoursValid();

				if (isValid) {
					var tmpClose = moment.duration($(timePickerCloseHourSelector).val()).asMinutes();

					_getPlannedHours().hours[clickedShortDayName].open = moment.duration($(timePickerOpenHourSelector).val()).asMinutes();
					_getPlannedHours().hours[clickedShortDayName].close = tmpClose === 0 ? 1440 : tmpClose;

					if (isToBeRefreshFromTimePicker) {
						_refreshScheduleTable(latestData, clickedShortDayName, baseScheduleTableSelector, false);
					}
				}

				if (__isClinicCreation) {
					enableButtons(_areHoursValid(_getPlannedHours().hours) && isValid, PlacesCreateController.createScheduleSaveButtonSelector);
				}

				_computeDisplayModeSwitchState(true);
			}
		});

		$(timePickerPreviewGroupSelector).on('click', function (e) {
			isTimePickerClickedByUser = true;
			isToBeRefreshFromTimePicker = true;
		});
	}


	/*
		Patient limits section.
	*/


	/**
	 * Handles a change of value of the patient limit select.
	 */
	function _handlePatientLimitSelectChange() {
		$(patientLimitConfigSelectSelector).on('change', function (e) {
			var clickedShortDayName = _getCurrentDayShortDayName();

			_getPlannedHours().patientLimit[clickedShortDayName] = parseInt($(this).val());

			_updateSavePlannedHoursBtnStatus();
			_updateApprovePlannedHoursBtnStatus();
		});

		setTooltip(patientLimitLabelInfoSelector, __i18n.configurationBaseSchedulePatientLimitTooltip);
	}

	/**
	 * Handles a change of value of the unknown patient limit select.
	 */
	function _handleUnknownPatientLimitSelectChange() {
		$(unknownPatientLimitConfigSelectSelector).on('change', function (e) {
			var clickedShortDayName = _getCurrentDayShortDayName();

			_getPlannedHours().unknownPatientLimit[clickedShortDayName] = parseInt($(this).val());

			_updateSavePlannedHoursBtnStatus();
			_updateApprovePlannedHoursBtnStatus();
		});

		setTooltip(unknownPatientLimitLabelInfoSelector, __i18n.configurationBaseScheduleUnknownPatientLimitTooltip);
	}


	/*
		Planned hours computation section.
	*/


	/**
	 * Validates whether or not the actual configured planned hours is valid.
	 * It also displays error messages for the invalid fields.
	 *
	 * @returns {Boolean} Whether the actual planned hours configuration is valid or not.
	 */
	function _isPlannedHoursValid() {
		var openAt = moment.duration($(timePickerOpenHourSelector).val()).asMinutes();
		var closeAt = moment.duration($(timePickerCloseHourSelector).val()).asMinutes();
		var isOpenBeforeClose = openAt <= closeAt || closeAt === 0;
		var isOpenTimeValid = openAt % 30 === 0;
		var isCloseTimeValid = closeAt % 30 === 0;

		$(timePickerOpenHourGroupSelector).removeClass('has-error');
		$(timePickerCloseHourGroupSelector).removeClass('has-error');

		if (!isOpenBeforeClose) {
			$(timePickerOpenHourGroupSelector).addClass('has-error');
			$(timePickerCloseHourGroupSelector).addClass('has-error');
		}

		if (!isOpenTimeValid) {
			$(timePickerOpenHourGroupSelector).addClass('has-error');
		}

		if (!isCloseTimeValid) {
			$(timePickerCloseHourGroupSelector).addClass('has-error');
		}

		toggleVisibility(!isOpenBeforeClose, plannedHoursHelpBlockSelector);
		toggleVisibility(!isOpenTimeValid || !isCloseTimeValid, plannedHoursTimeHelpBlockSelector);

		return isOpenBeforeClose && isOpenTimeValid && isCloseTimeValid;
	}

	/**
	 * Initializes the planned hours object for the controller.
	 *
	 * @param {Object} plannedHours Planned hours.
	 */
	function _initPlannedHours(plannedHours) {
		if (typeof plannedHours === "object") {
			_setPlannedHours(plannedHours);
			_setOriginalPlannedHours(JSON.parse(JSON.stringify(plannedHours)));
		}
	}

	/**
	 * Makes the Ajax call to get the planned hours of a specific clinic.
	 */
	function _requestPlannedHoursForClinic() {
		var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
		var sFunc = function (data, textStatus, jqXhr) {
			if (jqXhr.status === 204) {
				data = _convertConfiguredToPlannedHoursFormat(_configuredSchedule);
			}

			var clickedShortDayName = _getCurrentDayShortDayName();
			_initPlannedHours(data);

			stats["planned-schedule"].normallyOpenSlots = _getPlannedHours().openSlotAgreementAmount[clickedShortDayName];
			_initModifiedTimeSlotsChangedCount();
			_updateSavePlannedHoursBtnStatus();
			_updateApprovePlannedHoursBtnStatus();
			_drawBaseScheduleWithFirstDay();
			_computeDisplayModeSwitchState(false);

			if (__isClinicCreation) {
				PlacesCreateApprovalController.setDateEffective(_getPlannedHours().effectiveDate);
			}
		}
		var fFunc = function (xhr) { }

		PlaceService.getPlannedHoursForClinic(clinicId, sFunc, fFunc);
	}

	/**
	 * Converts the configured schedule data format to the planned hours' one.
	 * Will need to be refactored in the futur (both should have the same data format).
	 */
	function _convertConfiguredToPlannedHoursFormat(configuredSchedule) {
		var data = {
			openSlotAgreementAmount: {},
			hours: {},
			blockedHours: {},
			effectiveDate: null,
			patientLimit: {},
			unknownPatientLimit: {},
			schedule: {},
			multipleSlots: {}
		};

		SHORT_DAY_NAMES.forEach(function (day) {
			var d = JSON.parse(JSON.stringify(
				configuredSchedule.filter(function (s) {
					return s.dayShortName === day
				})[0]
			));

			data.openSlotAgreementAmount[day] = d.openSlotAgreementAmount;
			data.hours[day] = { open: d.hours.open, close: d.hours.close };
			data.blockedHours[day] = d.blockedHours;
			data.patientLimit[day] = d.patientLimit;
			data.unknownPatientLimit[day] = d.unknownPatientLimit;
			data.schedule[day] = d.schedule;
			data.multipleSlots[day] = d.multipleSlots ? d.multipleSlots : [];
		});

		return data;
	}


	/*
		Save button section.
	*/


	/**
	 * Handles a click on the __Save__ planned hours button.
	 */
	function _handleSaveScheduleButtonClick() {
		enableButtons(false, saveScheduleButtonSelector);

		$(saveScheduleButtonSelector).on('click', function () {
			if (!$(saveScheduleButtonSelector).hasClass('disabled')) {
				_savePlannedHoursDialog(savePlannedHoursExistingClinic);
			}
		});
	}

	/**
	 * Updates the "Save" button's status.
	 * - If no planned hours are available, the button is disabled.
	 * - If there are some planned hours, the button is active.
	 */
	function _updateSavePlannedHoursBtnStatus() {
		if (_isReadyToSavePlannedHours()) {
			setTooltip(saveScheduleButtonSelector, __i18n.activeSavePlannedHoursButtonTooltipMsg);
			enableButtons(true, saveScheduleButtonSelector);
		} else {
			setTooltip(saveScheduleButtonSelector, __i18n.disabledSavePlannedHoursButtonTooltipMsg);
			enableButtons(false, saveScheduleButtonSelector);
		}
	}

	/**
	 * Formats the modifications to be properly displayed in the modal.
	 *
	 * @returns {String} String containing the HTML elements for the modifications list.
	 */
	function _formatModificationsContent(isForApproveModal) {
		var result = "";

		result += _buildTimeSlotChangesList();
		result += _buildLimitChangesList('patientLimit', isForApproveModal);
		result += _buildLimitChangesList('unknownPatientLimit', isForApproveModal);
		result += _buildLimitChangesList('openSlotAgreementAmount', isForApproveModal);

		return result;
	}

	/**
	 * Builds and returns the HTML of the changes made to time slots.
	 *
	 * @returns {String} String containing the HTML elements for the modifications done in the _Time_.
	 */
	function _buildTimeSlotChangesList() {
		var result = "";
		var timeSlotsChangesCountValues = {};

		Object.keys(_getPlannedHours().hours).forEach(function (dayName) {
			timeSlotsChangesCountValues[dayName] = _countTimeSlotsChanges(dayName);
		});

		// Check if there has been modification in time slots.
		if (Object.keys(timeSlotsChangesCountValues).filter(function (val) { return timeSlotsChangesCountValues[val] > 0; }).length) {
			result = '<ul class="list-group">';
			result += '<li class="list-group-item d-flex justify-content-between align-items-center days-modification-list">';
			result += '<b>' + __i18n.modalSavePlannedHours_Modifications_Hdr + '</b>';
			result += '</li>';

			SHORT_DAY_NAMES.forEach(function (element, index) {
				var shortDayName = SHORT_DAY_NAMES[(index + (__i18n.locale === 'fr' ? 1 : 0)) % 7];

				if (timeSlotsChangesCountValues[index !== 7 ? shortDayName : SHORT_DAY_NAMES[index]]) {
					result += '<li class="list-group-item d-flex justify-content-between align-items-center days-modification-list">';
					result += index !== 7 ? _days[(index + (__i18n.locale === 'fr' ? 1 : 0)) % 7] : __i18n.configurationBaseScheduleHolidayLabel;
					result += '<span class="badge badge-primary badge-pill">' + timeSlotsChangesCountValues[index !== 7 ? shortDayName : SHORT_DAY_NAMES[index]] + '</span>';
					result += '</li>';
				}
			});

			result += '</ul>';
		}

		return result;
	}

	/**
	 * Builds and returns the HTML of the changes of the given limit.
	 *
	 * @param {String} param Key's name. 3 possibilities : `patientLimit`, `unknownPatientLimit`, `openSlotAgreementAmount`.
	 * @returns {String} String containing the HTML elements for the modifications done for the given param.
	 */
	function _buildLimitChangesList(param, isForApproveModal) {
		var result = "";
		var isApproveDiff = false;

		if (isForApproveModal) {
			isApproveDiff = _configuredSchedule.some(function (dayInfos) {
				var sDayName = dayInfos.dayShortName;
				var configLimitValue = dayInfos[param];
				var plannedLimitValue = _getPlannedHours()[param][sDayName];

				return configLimitValue !== plannedLimitValue;
			});
		}

		if (JSON.stringify(_getPlannedHours()[param]) !== JSON.stringify(_getOriginalPlannedHours()[param]) || isApproveDiff) {
			result += '<ul class="list-group">';
			result += '<li class="list-group-item d-flex justify-content-between align-items-center days-modification-list">';
			result += '<b>';

			switch (param) {
				case 'unknownPatientLimit':
					result += __i18n.configurationBaseScheduleUnknownPatientLimitChangesLabel;
					break;
				case 'patientLimit':
					result += __i18n.configurationBaseSchedulePatientLimitChangesLabel;
					break;
				case 'openSlotAgreementAmount':
					result += __i18n.configurationBaseScheduleOpenSlotsAgreementChangesLabel;
					break;
			}

			result += '</b>'
			result += '</li>';

			SHORT_DAY_NAMES.forEach(function (element, index) {
				var shortDayName = SHORT_DAY_NAMES[(index + (__i18n.locale === 'fr' ? 1 : 0)) % 7];
				var originalPlannedParamValue = _getOriginalPlannedHours()[param][index !== 7 ? shortDayName : SHORT_DAY_NAMES[index]];
				var plannedParamValue = _getPlannedHours()[param][index !== 7 ? shortDayName : SHORT_DAY_NAMES[index]];
				var configuredScheduleParamValue = _configuredSchedule.filter(function(s) { return s.dayShortName === (index !== 7 ? shortDayName : SHORT_DAY_NAMES[index]); })[0][param];

				if ((isApproveDiff && plannedParamValue !== configuredScheduleParamValue) || plannedParamValue !== originalPlannedParamValue) {
					var originalLimit = !isApproveDiff ? originalPlannedParamValue : configuredScheduleParamValue;
					var newLimit = plannedParamValue;

					if (originalLimit === 0 && param === 'unknownPatientLimit') {
						originalLimit = __i18n.configurationBaseScheduleKnownPatientOnlyLabel;
					}

					if (originalLimit === 999 && (param === 'unknownPatientLimit' || param === 'patientLimit')) {
						originalLimit = __i18n.configurationBaseSchedulePatientNoLimitLabel;
					}

					if (newLimit === 0 && param === 'unknownPatientLimit') {
						newLimit = __i18n.configurationBaseScheduleKnownPatientOnlyLabel;
					}

					if (newLimit === 999 && (param === 'unknownPatientLimit' || param === 'patientLimit')) {
						newLimit = __i18n.configurationBaseSchedulePatientNoLimitLabel;
					}

					result += '<li class="list-group-item d-flex justify-content-between align-items-center days-modification-list">';
					result += index !== 7 ? _days[(index + (__i18n.locale === 'fr' ? 1 : 0)) % 7] : __i18n.configurationBaseScheduleHolidayLabel;
					result += '<div style="float:right;">';
					result += '<span class="badge badge-primary badge-pill" style="float:none;">' + originalLimit + '</span>';
					result += '<i class="fa fa-arrow-right" style="padding-top:2px; margin:0px 5px; float:none;"></i>';
					result += '<span class="badge badge-primary badge-pill" style="float:none;">' + newLimit + '</span>';
					result += '</div>';
					result += '</li>';
				}
			});

			result += '</ul>';
		}

		return result;
	}


	/*
		Approve button section.
	*/


	/**
	 * Handles the click on the "Approbation" button.
	 * On click, it opens up a modal which allows the user to select an effective date and approve the basic schedule.
	 */
	function _handleApprovePlannedHoursButtonClick() {
		var approveBtn = $(approvePlannedHoursBtnSelector);

		approveBtn.click(function (e) {
			if (!approveBtn.hasClass('disabled')) {
				var messageContent = $('#approve-planned-hours-modal-content').clone(true);

				messageContent = messageContent.html().replace('__plannedHours', _formatModificationsContent(true));

				var approveBtnDialog = bootbox.dialog({
					title: '<span><b>' + __i18n.approvePlannedHoursModalTitle + '</b></span> ',
					message: messageContent,
					buttons: {
						cancel: {
							label: __i18n.commonCancel,
							className: "btn-default",
							callback: function () {
								return;
							}
						},
						proceed: {
							label: __i18n.approvePlannedHoursModalProceedButtonLabel,
							className: 'btn-success place-modal-planned-hours-button-proceed',
							callback: function () {
								var finalEffectiveDate = moment($('.bootbox .date-picker-effective-date').val(), dateFormat[__i18n.locale].shortDateFormat).toISOString();

								_getPlannedHours().effectiveDate = finalEffectiveDate;

								var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
								var payload = { 'effectiveDate': _getPlannedHours().effectiveDate };
								var sFunc = function (data) {
									_requestPlannedHoursForClinic();
									PlacesSchedulesListController.initSchedulesListTable(clinicId);
									toastr.success(__i18n.approvePlannedHoursSuccessMessage, __i18n.approvePlannedHoursModalTitle);
								}
								var fFunc = function (xhr) { }

								PlaceService.applyPlannedHoursForClinic(clinicId, payload, sFunc, fFunc);
							}
						}
					},
					size: 'medium'
				});

				$('.bootbox .date-picker-effective-date-group').datepicker({
					autoclose: true,
					rtl: false,
					language: __i18n.locale,
					orientation: "left",
					format: datePickerShortDateFormat,
					startDate: moment(_getSoonestPossibleEffectiveDate()).toDate()
				}).on('changeDate', function (event) {
					var clickedDate = $('.bootbox .date-picker-effective-date-group').val();

					_setApprovePlannedHoursModalProceedButton(clickedDate);
				});

				approveBtnDialog.init(function () {
					$(".bootbox .date-picker-effective-date-group").datepicker("update", moment(_getPlannedHours().effectiveDate).toDate());
					_setApprovePlannedHoursModalProceedButton(_getPlannedHours().effectiveDate);
				});
			}
		});
	}


	/**
	 * Updates the "Approbation" button's status.
	 * - If no planned hours are available, the button is disabled.
	 * - If there are some planned hours, the button is active.
	 */
	function _updateApprovePlannedHoursBtnStatus() {
		if (!_isReadyToSavePlannedHours() && _getPlannedHours().effectiveDate !== null) {
			setTooltip(approvePlannedHoursBtnSelector, __i18n.activeApprovePlannedHoursButtonTooltipMsg);
			enableButtons(true, approvePlannedHoursBtnSelector);
		} else {
			setTooltip(approvePlannedHoursBtnSelector, __i18n.disabledApprovePlannedHoursButtonTooltipMsg);
			enableButtons(false, approvePlannedHoursBtnSelector);
		}
	}

	/**
	 * Sets the state of the __Approve__ button and the date pickers based on the selected date in the modal.
	 *
	 * @param {Date | String} dateToComp Date for comparaison.
	 */
	function _setApprovePlannedHoursModalProceedButton(dateToComp) {
		if (moment(dateToComp).diff(_getSoonestPossibleEffectiveDate(), 'days') < 0) { // below zero if clicked is before the soonest available.
			// Disable "Proceed" button.
			enableButtons(false, '.bootbox .place-modal-planned-hours-button-proceed');
			$('.bootbox .place-modal-planned-hours-button-proceed').removeClass('btn-success').addClass('btn-disabled default');

			// Datepicker red border color.
			$('.bootbox .date-picker-effective-date').addClass('red-border-color');

			// Show date error message.
			$('.bootbox #approve-planned-hours-modal-date-error').removeClass('hidden');
		} else {
			// Enable "Proceed" button.
			enableButtons(true, '.bootbox .place-modal-planned-hours-button-proceed');
			$('.bootbox .place-modal-planned-hours-button-proceed').removeClass('btn-disabled default').addClass('btn-success');

			// Datepicker default border color.
			$('.bootbox .date-picker-effective-date').removeClass('red-border-color');

			// Hide date error message.
			$('.bootbox #approve-planned-hours-modal-date-error').addClass('hidden');
		}
	}


	/*
		Table events handle section.
	*/


	/**
	 * Handles the table events of the schedule on the right. There are no clicks allowed on the left schedule.
	 */
	function _handleTableEvents() {
		_handleBaseScheduleAvailableCellClick();
		_handleBaseScheduleClosedCellClick();
		_handleBaseScheduleAddTimeSlotClick();
		_handleBaseScheduleRemoveTimeSlotClick();
	}

	/**
	 * Handles a click on an available cell of the base schedule.
	 */
	function _handleBaseScheduleAvailableCellClick() {
		$(baseScheduleTableSelector).on('click', 'tr .availableRDV', function (e) {
			e.preventDefault();
			_baseScheduleCellClickRender(this, 'closed');
		});
	}

	/**
	 * Handles a click on closed cell of the base schedule.
	 */
	function _handleBaseScheduleClosedCellClick() {
		$(baseScheduleTableSelector).on('click', 'tr .closed', function (e) {
			e.preventDefault();
			_baseScheduleCellClickRender(this, 'available');
		});
	}

	/**
	 * Renders the changes based on the new status of the cell.
	 *
	 * @param {Object} cellElement The clicked cell.
	 * @param {String} status The desired status for the cell (`available` or `closed`).
	 */
	function _baseScheduleCellClickRender(cellElement, status) {
		var time = moment($(cellElement).closest('tr').children('td:first').children('.realDate-inCell').text()).format('HH:mm');
		var timeAsMinutes = moment.duration(time).asMinutes();
		var openingHourInMinutes = moment.duration(moment(latestData.opensAt).format('HH:mm')).asMinutes();
		var closingHoursInMinutes = moment.duration(moment(latestData.closesAt).format('HH:mm')).asMinutes();

		closingHoursInMinutes = closingHoursInMinutes === 0 ? 1440 : closingHoursInMinutes;

		var isWithinOldOpenningHours = (timeAsMinutes >= openingHourInMinutes && timeAsMinutes < closingHoursInMinutes);

		var clickedCellIndex = $(cellElement).closest('tr').children('td').index(cellElement);
		var mSlot = latestData.multipleSlots.filter(function (m) { return m.time === timeAsMinutes; });
		var initialNbMultipleSlots = mSlot.length > 0 ? mSlot[0].base : 1;
		var isOverInitialNbMultipleSlots = clickedCellIndex > initialNbMultipleSlots;

		var $cell = $(cellElement);
		var isMultipleTimeSlotRow = $cell.closest('tr').children('td').length > 2;	// The "2" is explained by the first `td` being the time.

		switch (status) {
			case 'closed':
				_addBlockedHourInPlannedHours(timeAsMinutes, isMultipleTimeSlotRow, false);
				stats["planned-schedule"].currentlyOpen--;

				break;
			case 'available':
				_removeBlockedHourInPlannedHours(timeAsMinutes, isMultipleTimeSlotRow, false);
				stats["planned-schedule"].currentlyOpen++;

				break;
		}

		_setNewCell($cell, status, !$cell.find('i').hasClass('preview-table-hourglass-icon') || !isWithinOldOpenningHours || isOverInitialNbMultipleSlots);
		_setOpenSlotsValues();
		_setModifiedTimeSlotsChangedCount();
		_updateSavePlannedHoursBtnStatus();
		_updateApprovePlannedHoursBtnStatus();
	}

	/**
	 * Adds a blocked hours and can also add a slot for the given time.
	 * - If single slot: Add the time in the `blockedHours` for the day.
	 * - If multiple slot: Adds 1 to `multipleSlots.closed` for the day. If `isAddSlot` is true, it also adds 1 to `multipleSlots.base`.
	 *
	 * @param {Number} timeAsMinutes Time of the current cell in minutes.
	 * @param {Boolean} isMultipleSlots Wether the current time is part of a multiple slot.
	 * @param {Boolean} isAddSlot Wether to add another slot for the current time (for _multipleSlots_ case only).
	 */
	function _addBlockedHourInPlannedHours(timeAsMinutes, isMultipleSlots, isAddSlot) {
		var clickedShortDayName = _getCurrentDayShortDayName();

		if (!isMultipleSlots) {
			if (_getPlannedHours().blockedHours[clickedShortDayName].indexOf(timeAsMinutes) === -1) {
				_getPlannedHours().blockedHours[clickedShortDayName].push(timeAsMinutes);
				_getPlannedHours().blockedHours[clickedShortDayName].sort(function (a, b) {
					return a - b
				});
			}
		} else {
			var timeSlotInfos = _getPlannedHours().multipleSlots[clickedShortDayName].filter(function (s) {
				return s.time === timeAsMinutes;
			})[0];

			if (!timeSlotInfos) {
				timeSlotInfos = {
					time: timeAsMinutes,
					base: 1,
					closed: 0
				};

				_getPlannedHours().multipleSlots[clickedShortDayName].push(timeSlotInfos);
				_getPlannedHours().multipleSlots[clickedShortDayName].sort(function (a, b) {
					return a.time - b.time
				});
			}

			timeSlotInfos.closed++;

			if (isAddSlot) {
				timeSlotInfos.base++;
			}
		}
	}

	/**
	 * Removes a blocked hours and can also remove a slot for the given time.
	 * - If single slot: Pops the time in the `blockedHours` for the day.
	 * - If multiple slot: Substracts 1 to `multipleSlots.closed` for the day.
	 *
	 * @param {Number} timeAsMinutes Time of the current cell in minutes.
	 * @param {Boolean} isMultipleSlots Wether the current time is part of a multiple slot.
	 * @param {Boolean} isRemoveSlot Wether to add another slot for the current time (for _multipleSlots_ case only).
	 */
	function _removeBlockedHourInPlannedHours(timeAsMinutes, isMultipleTimeSlotRow, isRemoveSlot) {
		var clickedShortDayName = _getCurrentDayShortDayName();

		if (!isMultipleTimeSlotRow) {
			_getPlannedHours().blockedHours[clickedShortDayName] = arrayRemove(_getPlannedHours().blockedHours[clickedShortDayName], timeAsMinutes);
		} else {
			var timeSlotInfos = _getPlannedHours().multipleSlots[clickedShortDayName].filter(function (s) {
				return s.time === timeAsMinutes;
			})[0];

			if (timeSlotInfos.closed > 0) {	// Could happen in the case were we want to remove a slot (base goes from 3 to 2 or 1) and all slots are opened.
				timeSlotInfos.closed--;
			}

			if (isRemoveSlot) {
				timeSlotInfos.base--;

				if (timeSlotInfos.base <= 1) {
					_getPlannedHours().multipleSlots[clickedShortDayName] = arrayRemove(_getPlannedHours().multipleSlots[clickedShortDayName], timeSlotInfos);
				}
			}
		}
	}

	/**
	 * Sets the numbers of the currently opened slots.
	 *
	 */
	function _setOpenSlotsValues() {
		var currentlyOpen = stats["planned-schedule"].currentlyOpen;
		var agreementOpen = stats["planned-schedule"].normallyOpenSlots;
		var className = getAgreementClass(currentlyOpen, agreementOpen);

		$(nbOpenSlotLabelSelector).find('.time-slot-currently-open').html(currentlyOpen);
		$(nbOpenSlotLabelSelector).find('strong').removeClass().addClass(className);
	}


	/*
		Adding and removing multiple slots section.
	*/


	/**
	 * Handles a click on the '+' icon of a timeslot.
	 */
	function _handleBaseScheduleAddTimeSlotClick() {
		$(baseScheduleTableSelector).on('click', 'tr .schedule-config-plus-icon', function (e) {
			e.preventDefault();

			var nbCurrentTimeSlots = $(e.target).siblings('td').length - 1;
			var time = moment($(e.target).closest('tr').children('td:first').children('.realDate-inCell').text()).format('HH:mm');
			var timeInMinutes = moment.duration(time).asMinutes();

			/*
				Validations - Check if the icon can be clicked or not.
			*/
			if ($(e.target).hasClass('disabled')) {
				return;
			} else if (nbCurrentTimeSlots >= MAX_NB_TIMESLOT) {
				toastr.warning(__i18n.configurationBaseScheduleAddSlotMaxLimitWarningMessage, __i18n.configurationBaseScheduleAddSlotMaxLimitWarningTitle);

				return;
			}

			/*
				Update the state of the +/- icon based on the current scenario.
			*/
			_setManageSlotCountIconState(e.target, 'plus', nbCurrentTimeSlots + 1, false);

			/*
				Fix the colspan of the other `td`.
			*/
			var $currentTimeSlots = $(e.target).siblings('td').slice(1);
			var newColspanValue = 1;

			switch (nbCurrentTimeSlots) {
				case 1:
					newColspanValue = 3;
					break;
				case 2:
					newColspanValue = 2;
					break;
			}

			$currentTimeSlots.attr('colspan', newColspanValue);

			/*
				Create the new cell to add.
			*/
			var $newHtmlElem = $(
				'<td class="closed" colspan="' + newColspanValue + '" ></td>'
			);

			_setNewClosedCellIcons($newHtmlElem, 'closed', true);

			/*
				Append the new cell in the row.
			*/
			$newHtmlElem.insertAfter($(e.target).siblings('td').last());

			/*
				Update the planned hours.
			*/
			_addBlockedHourInPlannedHours(timeInMinutes, true, true);

			if (nbCurrentTimeSlots === 1 && $currentTimeSlots.hasClass('closed')) {	// Special case when the only time slot is already closed. Kind of a "double" add.
				_addBlockedHourInPlannedHours(timeInMinutes, true, false);
			}

			/*
				Update the badge for the day.
			*/
			_setModifiedTimeSlotsChangedCount();

			/*
				Update __Save__ and __Approve__ buttons state.
			*/
			_updateSavePlannedHoursBtnStatus();
			_updateApprovePlannedHoursBtnStatus();
			_setModifiedTimeSlotsChangedCount();
		});
	}

	/**
	 * Handles a click on the '-' icon of a timeslot.
	 */
	function _handleBaseScheduleRemoveTimeSlotClick() {
		$(baseScheduleTableSelector).on('click', 'tr .schedule-config-minus-icon', function (e) {
			e.preventDefault();

			var nbCurrentTimeSlots = $(e.target).siblings('td').length - 1;
			var time = moment($(e.target).closest('tr').children('td:first').children('.realDate-inCell').text()).format('HH:mm');
			var timeInMinutes = moment.duration(time).asMinutes();

			/*
				Validations - Check if the icon can be clicked or not.
			*/
			if ($(e.target).hasClass('disabled')) {
				return;
			} else if (nbCurrentTimeSlots <= MIN_NB_TIMESLOT) {
				toastr.warning(__i18n.configurationBaseScheduleAddSlotMinLimitWarningMessage, __i18n.configurationBaseScheduleAddSlotMinLimitWarningTitle);

				return;
			}

			/*
				Update the state of the +/- icon based on the current scenario.
			*/
			_setManageSlotCountIconState(e.target, 'minus', nbCurrentTimeSlots - 1, false);

			/*
				Remove the last cell of the row.
			*/
			var $elemToRemove = $(e.target).siblings('td').last().remove();
			var elemToRemoveStatus = $elemToRemove.attr('class');

			$elemToRemove.remove();

			/*
				Fix the colspan of the other `td`.
			*/
			var $currentTimeSlots = $(e.target).siblings('td').slice(1);
			var newColspanValue = 1;

			switch (nbCurrentTimeSlots) {
				case 3:
					newColspanValue = 3;
					break;
				case 2:
					newColspanValue = 6;
					break;
			}

			$currentTimeSlots.attr('colspan', newColspanValue);

			/*
				Update the planned hours.
			*/
			_removeBlockedHourInPlannedHours(timeInMinutes, true, true);

			if (nbCurrentTimeSlots === 2 && $currentTimeSlots.last().hasClass('closed')) {
				_addBlockedHourInPlannedHours(timeInMinutes, false, false);
			} else if (nbCurrentTimeSlots === 2 && $currentTimeSlots.last().hasClass('availableRDV')) {
				_removeBlockedHourInPlannedHours(timeInMinutes, false, false);
			}

			/*
				Update service offering - open agreement amount widget and stats.
			*/
			if (elemToRemoveStatus === 'availableRDV') {
				stats["planned-schedule"].currentlyOpen--;
				_setOpenSlotsValues();
			}

			/*
				Update the badge for the day.
			*/
			_setModifiedTimeSlotsChangedCount();

			/*
				Update __Save__ and __Approve__ buttons state.
			*/
			_updateApprovePlannedHoursBtnStatus();
			_updateSavePlannedHoursBtnStatus();
		});
	}

	/**
	 * Sets the _plus_ and _minus_ icons state.
	 *
	 * @param {String} selector The icon's selector.
	 * @param {String} type Minus or plus icon. Value should be `minus` or `plus`.
	 * @param {Number} nbSlot The number of slots for a time.
	 * @param {Boolean} isOnInitialRefresh Whether it's on initial refreshing or on individual button change.
	 */
	function _setManageSlotCountIconState(selector, type, nbSlot, isOnInitialRefresh) {
		var tooltipMsg = '';

		if (nbSlot >= MAX_NB_TIMESLOT && type === 'plus') {
			tooltipMsg = __i18n.configurationBaseScheduleAddSlotMaxLimitTooltipMessage;
			$(selector).addClass('disabled');
		} else if (nbSlot <= MIN_NB_TIMESLOT && type === 'minus') {
			tooltipMsg = __i18n.configurationBaseScheduleAddSlotMinLimitTooltipMessage;
			$(selector).addClass('disabled');
		} else if (!isOnInitialRefresh) {
			var manageIcons = $(selector).parent().find('.schedule-config-plus-icon, .schedule-config-minus-icon');

			$(manageIcons).tooltip('destroy');
			$(manageIcons).removeClass('disabled');
		}

		if (tooltipMsg !== '') {
			setTooltip(selector, tooltipMsg, 'right');
		}
	}


	/*
		Modifications computation section.
	*/


	/**
	 * Count the differences beetween configured the actual schedule and the planned hours.
	 *
	 * @param {String} dayName Short name of the day to compute.
	 * @return {Number} The number of differences.
	 */
	function _countTimeSlotsChanges(dayName) {
		var plannedHours = _getPlannedHours();
		var schedule = _configuredSchedule.filter(function (item) {
			return item.dayShortName === dayName;
		})[0];

		var count = 0, start = 0, end = 1440, timeSlotInMinutes = 30, scheduleHours, modifiedPlannedHours;

		for (var i = start; i < end; i += timeSlotInMinutes) {
			var isScheduleMultipleSlotsForHour = _isMultipleSlotsForHour(schedule, i);
			var isPlannedHoursMultipleSlotsForHour = _isMultipleSlotsForHour(plannedHours, i, dayName);

			//schedule (left side)
			if (isScheduleMultipleSlotsForHour) {
				var item = _getMultipleSlotsItemForHour(schedule, i);
				scheduleHours = (i >= schedule.hours.open && i < schedule.hours.close) ?
					makeString(item.base - item.closed, 'o') + makeString(item.closed,'c') :
					'n';
			} else {
				scheduleHours = (i >= schedule.hours.open && i < schedule.hours.close) ?
					((schedule.blockedHours.indexOf(i) === -1) ? 'o' : 'c') :
					'n';
			}

			//plannedHours (right side)
			if (isPlannedHoursMultipleSlotsForHour) {
				var item = _getMultipleSlotsItemForHour(plannedHours, i, dayName);
				modifiedPlannedHours = (i >= plannedHours.hours[dayName].open && i < plannedHours.hours[dayName].close) ?
					makeString(item.base - item.closed, 'o') + makeString(item.closed,'c') :
					'n';
			} else {
				modifiedPlannedHours = (i >= plannedHours.hours[dayName].open && i < plannedHours.hours[dayName].close) ?
					((plannedHours.blockedHours[dayName].indexOf(i) === -1) ? 'o' : 'c') :
					'n';
			}
			count += LevenshteinDistance(scheduleHours, modifiedPlannedHours,false);

		}
		return count;

	}

	function _isMultipleSlotsForHour(collection, time, dayName) {
		if (dayName){
			return  collection.multipleSlots[dayName].filter(function(item){
				return item.time === time;
			}).length;
		} else {
			return  collection.multipleSlots.filter(function(item){
				return item.time === time;
			}).length;
		}
	}

	function _getMultipleSlotsItemForHour(collection, time, dayName) {
		if (dayName){
			return collection.multipleSlots[dayName].filter(function(item){
				return item.time === time;
			})[0];
		} else {
			return collection.multipleSlots.filter(function(item){
				return item.time === time;
			})[0];
		}
	}

	/**
	 * Initializes the number of modifications for each day based on the actual schedule.
	 */
	function _initModifiedTimeSlotsChangedCount() {
		$(baseScheduleDayButtonSelector).each(function (index, elem) {
			$(elem).find('span.badge').remove();

			var count;

			if (index !== 7) {	// We don't want to change the translation for the Holiday Button.
				count = _countTimeSlotsChanges(SHORT_DAY_NAMES[(index + (__i18n.locale === 'fr' ? 1 : 0)) % 7]);
			} else {
				count = _countTimeSlotsChanges(SHORT_DAY_NAMES[index]);
			}

			if (count) {
				$(elem).append('<span class="badge badge-default">' + count + '</span>');
				addBadgeToolTip($(elem).find('span.badge'), count);
			}
		});
	}

	/**
	 * Sets the modified timeslots changed count (badges) based on the planned hours.
	 */
	function _setModifiedTimeSlotsChangedCount() {
		var shortDayName = _getCurrentDayShortDayName();
		var count = _countTimeSlotsChanges(shortDayName);

		if (count) {
			if (!$(baseScheduleDayButtonSelector + '.active').find('span').hasClass('badge')) {
				$(baseScheduleDayButtonSelector + '.active').append('<span class="badge bg-blue-hoki">' + count + '</span>');

				addBadgeToolTip($(baseScheduleDayButtonSelector + '.active').find('span.badge'), count);
			} else {
				$(baseScheduleDayButtonSelector + '.active').find('span.badge').text(count);

				if (_isModificationsForTheDay(shortDayName)) {	// Change color, if modification for that day.
					$(baseScheduleDayButtonSelector + '.active').find('span.badge').removeClass('badge-default').removeClass('bg-red-mint').addClass('bg-blue-hoki');
				} else {
					$(baseScheduleDayButtonSelector + '.active').find('span.badge').removeClass('bg-blue-hoki').removeClass('bg-red-mint').addClass('badge-default');
				}
				addBadgeToolTip($(baseScheduleDayButtonSelector + '.active').find('span.badge'), count);
			}
			if (_getPlannedHours().hours[shortDayName].open > _getPlannedHours().hours[shortDayName].close) {
				$(baseScheduleDayButtonSelector + '.active').find('span.badge').removeClass('badge-default').removeClass('bg-blue-hoki').addClass('bg-red-mint');
			}
		} else {
			// Red-mint badge for hours in error.
			if (_getPlannedHours().hours[shortDayName].open > _getPlannedHours().hours[shortDayName].close) {
				if (!$(baseScheduleDayButtonSelector + '.active').find('span').hasClass('badge')) {
					$(baseScheduleDayButtonSelector + '.active').append('<span class="badge bg-red-mint">' + '?' + '</span>');
					addBadgeToolTip($(baseScheduleDayButtonSelector + '.active').find('span.badge'), 0);
				} else {
					$(baseScheduleDayButtonSelector + '.active').find('span.badge').removeClass('badge-default').removeClass('bg-blue-hoki').addClass('bg-red-mint');
				}
			} else { // Remove badge.
				$(baseScheduleDayButtonSelector + '.active').find('span.badge').remove();
			}
		}
	}

	/**
	 * Adds a tooltip on a badge.
	 *
	 * @param {String} selector Selector of the item to add the badge tooltip.
	 * @param {Number} count The number of differences to be displayed.
	 */
	function addBadgeToolTip(selector, count) {
		var message = "";

		switch (count) {
			case 0:
				message = __i18n.daysBadgeTooltipErrorInHours;
				break;
			case 1:
				message = __i18n.daysBadgeTooltipSingular;
				break;
			default:
				message = __i18n.daysBadgeTooltipPlural;
		}

		setTooltip(selector, message);
		enableButtons(false, selector);
	}

	/**
	 * Computes whether there are some modifications done to the day or not. It compares the original planned hours
	 * with the actual planned hours. More precisely, it compares the `blockedHours` and the `hours` of a day.
	 *
	 * @param {String} shortDayName Short name of the day.
	 * @returns {Boolean} Whether there are some modifications to the day or not.
	 */
	function _isModificationsForTheDay(shortDayName) {
		return JSON.stringify(_getOriginalPlannedHours().blockedHours[shortDayName]) !== JSON.stringify(_getPlannedHours().blockedHours[shortDayName]) ||
			JSON.stringify(_getOriginalPlannedHours().multipleSlots[shortDayName]) !== JSON.stringify(_getPlannedHours().multipleSlots[shortDayName]) ||
			JSON.stringify(_getOriginalPlannedHours().hours[shortDayName]) !== JSON.stringify(_getPlannedHours().hours[shortDayName]);
	}

	/**
	 * Determines whether the original planned hours are different from the actual planned hours or not.
	 * This will determine the state of the __Save__ button.
	 *
	 * @returns {Boolean} Whether the original planned hours are different from the actual planned hours or not.
	 */
	function _isReadyToSavePlannedHours() {
		return !(JSON.stringify(_getOriginalPlannedHours()) === JSON.stringify(_getPlannedHours()) || !_areHoursValid(_getPlannedHours().hours))
	}


	/*
		Open slot agreement amount editable widget section.
	*/


	/**
	 * Initializes the _Editable_ widget for the `openSlotAgreementAmount`.
	 */
	function _initTimeSlotEditable() {
		var shortDayName = _getCurrentDayShortDayName();

		$(openSlotEditableLinkSelector).editable({
			value: _getPlannedHours().openSlotAgreementAmount[shortDayName],
			source: _is24hDisplay ? source24hValues : sourceValues,
			toggle: 'manual',
			display: function (value, sourceData) {
				var shortDayName = _getCurrentDayShortDayName();
				_getPlannedHours().openSlotAgreementAmount[shortDayName] = parseInt(value);
				stats["planned-schedule"].normallyOpenSlots = _getPlannedHours().openSlotAgreementAmount[shortDayName];
				var className = getAgreementClass(stats["planned-schedule"].currentlyOpen, stats["planned-schedule"].normallyOpenSlots);
				$(this).text(stats["planned-schedule"].normallyOpenSlots);
				$(this).parent('strong').removeClass().addClass(className);
				_updateSavePlannedHoursBtnStatus();
				_updateApprovePlannedHoursBtnStatus();
			}
		});

		$(editableOpenSlotTriggerSelector).click(function (e) {
			e.stopPropagation();
			$(editableOpenSlotTriggerSelector).tooltip('hide');
			$(openSlotEditableLinkSelector).editable('toggle');
			$(openSlotEditableLinkSelector).removeAttr('tabindex');
		});
	}


	/*
		Comparaison schedule section.
	*/


	/**
	 * Initializes the dropdown with all the schedules' id and date.
	 *
	 * @param {Array} schedules List of schedules.
	 */
	function _initBaseScheduleSelect(schedules) {
		var now = moment().startOf('day');
		var oldSelect = $(baseScheduleSelectSelector + ' option');						// The old select object.
		var oldSelected = $(baseScheduleSelectSelector + ' option:selected');			// The old selected option.
		var oldSelectedValue = oldSelected.length > 0 ? oldSelected[0].value : null;	// The old selected option's value.
		var isOldSelectedValueStillThere = false;

		$(baseScheduleSelectSelector).empty();

		_setSoonestPossibleEffectiveDate(null);

		var firstIsPlannedHours = false;

		schedules.forEach(function (item, idx) {
			if (item.isSchedule && moment(item.dateTo).isSameOrAfter(now)) {
				var dateFrom = (idx === schedules.length - 1 && item.isSchedule) ? '\u221E' : moment(item.dateFrom).format(dateFormat[__i18n.locale].shortDateFormat);
				var dateTo = (idx === 0 || (idx === 1 && item.isSchedule && firstIsPlannedHours)) ? '\u221E' : moment(item.dateTo).format(dateFormat[__i18n.locale].shortDateFormat);

				$(baseScheduleSelectSelector).append(new Option(dateFrom + ' ' + __i18n.commonTo + ' ' + dateTo, item._id));

				if (idx === 0 || (idx === 1 && firstIsPlannedHours)) {
					_setSoonestPossibleEffectiveDate(moment(item.dateFrom).add(1, 'days'));
				}

				if (oldSelectedValue && oldSelectedValue === item._id) {
					isOldSelectedValueStillThere = true;
					$(baseScheduleSelectSelector + ' option:last').attr("selected", "selected");
				}
			} else if (!item.isSchedule && idx === 0) {
				firstIsPlannedHours = true;
			}
		});

		if (moment(_getSoonestPossibleEffectiveDate()).isBefore(moment())) {
			_setSoonestPossibleEffectiveDate(moment().add(2, 'days'));
		}

		if (!isOldSelectedValueStillThere) {	// When first load or clicking on a new clinic.
			$(baseScheduleSelectSelector).off('change');

			$(baseScheduleSelectSelector).on('change', function (e) {
				var requestedScheduleId = e.target.value;

				_requestConfiguredScheduleForClinic(requestedScheduleId);
			});

			$(baseScheduleSelectSelector + ' option:first').attr("selected", "selected");
			$(baseScheduleSelectSelector).trigger('change');
		} else if (oldSelect.length > 0 && oldSelect.length < $(baseScheduleSelectSelector + ' option').length) {	// When clicking the approve button.
			$(baseScheduleSelectSelector + ' option:first').attr("selected", "selected");
			$(baseScheduleSelectSelector).trigger('change');
		}
	}


	/*
		Getter/setter section.
	*/


	/**
	 * Public function to get the original planned hours (`_originalPlannedHours`).
	 *
	 * @returns {Object} The original planned hours.
	 */
	var _getOriginalPlannedHours = function () {
		return _originalPlannedHours;
	}

	/**
	 * Public function to set the original planned hours (`_originalPlannedHours`).
	 *
	 * @param {Object} value The new value for the original planned hours.
	 */
	var _setOriginalPlannedHours = function (value) {
		_originalPlannedHours = value;
	}

	/**
	 * Public function to get the current planned hours (`_plannedHours`).
	 *
	 * @returns {Object} The planned hours.
	 */
	var _getPlannedHours = function () {
		return _plannedHours;
	}

	/**
	 * Public function to set the current planned hours (`_plannedHours`).
	 *
	 * @param {Object} value The new value for the planned hours.
	 */
	var _setPlannedHours = function (value) {
		_plannedHours = value;
	}

	/**
	 * Public function to get the soonest possible effictive date (`_soonestPossibleEffectiveDate`).
	 *
	 * @returns {Object} The soonest possible effictive date.
	 */
	var _getSoonestPossibleEffectiveDate = function () {
		return _soonestPossibleEffectiveDate;
	}

	/**
	 * Public function to set the soonest possible effictive date (`_soonestPossibleEffectiveDate`).
	 *
	 * @param {Object} value The new value for the soonest possible effictive date.
	 */
	var _setSoonestPossibleEffectiveDate = function (value) {
		_soonestPossibleEffectiveDate = value;
	}

	return {
		init: function () {
			_handleDisplayFormatChange();
			_initTimePicker();
			_initDisplayModeSwitch();
			_handleTimePickerOnChange();
			_handlePatientLimitSelectChange();
			_handleUnknownPatientLimitSelectChange();
			_handleSaveScheduleButtonClick();
			_handleApprovePlannedHoursButtonClick();
			_handleBaseScheduleDayButtonsClick();
			_initDaysNameLocale();
			_initBaseScheduleDayButtons();
			_initBaseScheduleTable(baseScheduleReadonlyTableSelector);
			_initBaseScheduleTable(baseScheduleTableSelector);
			_buildEmptyBaseScheduleTable(baseScheduleReadonlyTableSelector);
			_buildEmptyBaseScheduleTable(baseScheduleTableSelector);
			_handleTableEvents();
		},
		initBaseScheduleSelect: _initBaseScheduleSelect,
		initModifiedTimeSlotsChangedCount: _initModifiedTimeSlotsChangedCount,
		updateSavePlannedHoursBtnStatus: _updateSavePlannedHoursBtnStatus,
		updateApprovePlannedHoursBtnStatus: _updateApprovePlannedHoursBtnStatus,
		getPlannedHours: _getPlannedHours,
		setPlannedHours: _setPlannedHours,
		setOriginalPlannedHours: _setOriginalPlannedHours,
		getSoonestPossibleEffectiveDate: _getSoonestPossibleEffectiveDate,
		formatModificationsContent: _formatModificationsContent,
		approvePlannedHoursBtnSelector: approvePlannedHoursBtnSelector,
		saveScheduleButtonSelector: saveScheduleButtonSelector
	}
}();
