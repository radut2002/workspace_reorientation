/** MAX OF VISIBLE SECTOR TABS. */
var MAXTABS_INDEX = 5

/** The Width (in percent) of the time column. */
var TIME_COLUMN_WIDTH = 20;

/** The default number of days in a schedule. */
var DEFAULT_DAY_COUNT = 2;

/** The maximal time of day for which a day starts (inclusive). */
var MIN_SCHEDULE_START = { hour: 0, minute: 0, second: 0, millisecond: 0 };

/** The minimal time of day for which a day starts (inclusive). */
var MAX_SCHEDULE_START = { hour: 7, minute: 0, second: 0, millisecond: 0 };

/** The minimal time of day for which a day ends (inclusive). */
var MIN_SCHEDULE_END = { hour: 20, minute: 30, second: 0, millisecond: 0 };

/** The maximal time of day for which a day ends (inclusive). */
var MAX_SCHEDULE_END = { hour: 23, minute: 30, second: 0, millisecond: 0 };

/** The length of time slots in a schedule. */
var SCHEDULE_SLOT_DURATION = moment.duration(30, 'minute');

/** Represents 7AM in minutes - The end of a `day` schedule. */
var START_DAY_SCHEDULE_MINUTES = 420;

/** Represents 9PM in minutes - The end of a `day` schedule. */
var END_DAY_SCHEDULE_MINUTES = 1260;

/** Interval of 5 minutes in ms for the current date auto-refresh.  */
var SET_CURRENT_DATE_TIME_INTERVAL = 1000 * 5 * 60;

/** Interval for the schedule auto-refresh. */
var SCHEDULE_REFRESH_INTERVAL = 45000;

/** jQuery selector for the Confirm Appointment modal body. */
var modalConfirmRdvBody = '#delete-rdv-modal-body';

/** jQuery selector for the Confirm Appointment modal reference number text. */
var modalConfirmRdvPatientId = '#modal-confirm-rdv-patient-id';

/** jQuery selector for the personalized specification block. */
var personalizedSpecSection = '#personalized-spec-section';

/** jQuery selector for the personalized specification text. */
var personalizedSpecText = '#modal-confirm-rdv-personalized-spec';

/** jQuery selector for the Confirm Appointment modal date text. */
var modalConfirmRdvDate = '#modal-confirm-rdv-date';

/** jQuery selector for the Confirm Appointment modal place creator text. */
var modalConfirmRdvPlaceCreator = '#modal-confirm-rdv-place-creator';

/** jQuery selector for the Confirm Appointment modal complaint text. */
var modalConfirmRdvComplaint = '#modal-confirm-rdv-complaint';

/** jQuery selector for the Confirm Appointment modal COVID text. */
var modalConfirmRdvCovidMsg = '#modal-confirm-rdv-covid';

/** jQuery id for the simple schedule button Selector. */
var simpleScheduleBtnSelector = '#simple-schedule-btn';

/** jQuery id for the extended schedule button Selector. */
var extendedScheduleBtnSelector = '#extended-schedule-btn';

/** jQuery selector for the schedule by clinic table. */
var scheduleByClinicTableSelector = '#schedule-table';

/** Class selector for the icon of a _Soft Locked_ time slot. */
var isSoftLockedIconClass = 'fa-unlock-alt';

/** Class selector for the icon of a _Hard Locked_ time slot. */
var isHardLockedIconClass = 'fa-lock';

/** Class selector for the icon of a _Phone Appointment_ time slot. */
var isPhoneApptIconClass = 'fa-phone';

//GLobal for sections classes
var simplifiedSections = [".section-night-1", ".section-night-2", ".section-am-1", ".section-am-2", ".section-pm-1", ".section-pm-2", ".section-evening-1", ".section-evening-2"];

/** jQuery selector for the user email selector. */
var userEmailSelector = '#email';

/** jQuery selector for the display mode button. */
var displayModeBtnSelector = '#display-mode-btn';

/** jQuery id for the simple schedule button. */
var simpleScheduleBtnId = 'simple-schedule-btn';

/** jQuery selector for the take appointment modal body. */
var takeRdvModalBodySelector = '#take-rdv-modal-body';

/** jQuery selector for the Selected CSST Only row in the take appointment modal. */
var takeRdvModalSelectedCsstOnlyRowSelector = '#selected-csst-only-row';

/** jQuery selector for the Selected personalized specification row in the take appointment modal. */
var takeRdvModalSelectedPersonalizedSpecRowSelector = '#rdv-has-personalized-specification';

/** jQuery selector for the appointment clinic name text in the take appointment modal. */
var takeRdvModalRdvClinicTextSelector = '#rdv-clinic-text';

/** jQuery selector for the appointment date and time text in the take appointment modal. */
var takeRdvModalRdvDateTimeTextSelector = '#rdv-date-time-text';

/** jQuery selector for the appointment complaint text in the take appointment modal. */
var takeRdvModalRdvComplaintTextSelector = '#rdv-complaint-text';

/** jQuery selector for the appointment suspected COVID message in the take appointment modal. */
var takeRdvModalRdvSuspectedCovidMsgSelector = '#suspected-covid-warning-message';

/** jQuery selector for the suspected covid warning message row in the take appointment modal. */
var takeRdvModalSuspectedCovidWarningRowSelector = '#suspected-covid-warning-row';

/** jQuery selector for the proceed button in the take appointment modal. */
var takeRdvModalProceedBtnSelector = '.schedule-modal-appointment-button-proceed';

/** jQuery selector for the Know Patient Only Warning Row in the take appointment modal. */
var takeRdvModalKnowPatientOnlyWarningRowSelector = '#known-patient-only-warning-row';

/** jQuery selector for the Confirm Known Patient Input in the take appointment modal. */
var takeRdvModalConfirmKnowPatientInputSelector = '#confirm-known-patient';

/** jQuery selector for the isPhoneAppoinment Row in the take appointment modal. */
var takeRdvModalIsPhoneAppointmentRowSelector = '#rdv-is-phone-appointment-row';

/** Global for display mode. */
var isSimpleDisplayMode = false;

/** Global for display mode count click. */
var countDisplayModeClick = 0;

//GLobal for currentSelectedSection
var currentSelectedSection = '';

//Var controle to execute code only one after table render completed
var isTableRenderCompleted = false;

//Var controle to execute code once page is rendered
var isSectorTriggeredByUser = false;

function getStatusSlotClass(status) {
	switch (status) {
		case "available":
		case "softLocked":
			return "openSlot";
		case "taken":
		case "arrived":
		case "left":
		case "seen":
		case "cancelled":
		case "removed":
		case "returned":
		case "unavailable":
		case "closed":
		case "locked":
			return "blockedSlot";
		case "closedClinic":
		default:
			return "";
	}
}

function getColArray(n) {
	var results = [];

	for (var i = 1; i <= n; i++) {
		results.push(i);
	}

	return results;
}

function getTableConfigFromSectorId(sectorId) {
	var nbrClinic = getAllClinicsForSector(sectorId).length;
	var targets = getColArray(nbrClinic);
	var width = Math.floor((100 - TIME_COLUMN_WIDTH) / nbrClinic).toString() + '%';

	return ({
		tableId: '#rdv-table-sector-' + sectorId,
		amountOfClinics: nbrClinic,
		sectorId: sectorId,
		width: width,
		targets: targets
	});
}

function getActiveTable() {
	var sector = getActiveSectorId();

	return ($('#rdv-table-sector-' + sector));
}

function getActiveSectorId() {
	// Extract active sector ID from visible sector div's ID.
	// div ID is in the form "sector-<sectorId>".
	var elemId = $('div[id^="sector"].active').attr('id');
	var sectorId = elemId.split('-')[1];

	return sectorId;
}

function getAllSectors() {
	var sectorIds = [];

	$.each($('div[id^="sector"][name="sector"]'), function (index, element) {
		// Extract sector ID from element ID.
		// Element ID is in the form "sector-<sectorId>".
		var sectorId = element.id.split('-')[1];
		sectorIds.push(sectorId);
	});
	return sectorIds;
}

function getAllClinicsForSector(sectorId) {
	var results = [];

	$.each($('h4[id|="rdv-clinic"]'), function () {
		// Id is in the format "rdv-clinic-<sector>-<clinic>"
		var idParts = $(this).attr('id').split('-');
		// If the sector ID (for the current element) match the specified sector,
		if (idParts[2] === sectorId) {
			// push the clinic ID.
			results.push(idParts[3]);
		}
	});
	return results;
}

/**
 * Initializes an empty schedule for the given sector ID.
 *
 * @param {Number} sectorId ID of the sector.
 * @param {{ start: Number, stop: Number, nbDays: Number}} daysInfo Days infos.
 * @param {{ start: Number, stop: Number}} sectorHoursAsMinutes (Optional) sectors schedule start and stop.
 * @param {Moment=} dateStart Date of the first day of the schedule.
 * @param {String} languageCode ex fr.
 * @param {String} specificLanguageCode ex fr-ca.
 * @param {Boolean} showClosedHours Show or not the off hours slots
 * @param {Boolean} hasSimpleDisplayControl, do injection for simple display
 */
function initEmptySchedule(sectorId, daysInfo, sectorHours, languageCode, specificLanguageCode, showClosedHours, hasSimpleDisplayControl) {
	if (!daysInfo.nbDays) {
		daysInfo.nbDays = DEFAULT_DAY_COUNT;
	}

	var clinicIds = getAllClinicsForSector(sectorId);

	return initEmptyScheduleForClinics(clinicIds, daysInfo, sectorHours, null, languageCode, specificLanguageCode, showClosedHours, hasSimpleDisplayControl);
}

/**
 * Computes the number of minutes that has past in the given day.
 *
 * @param {Moment} m A moment date.
 * @returns {Number} The minutes of the day.
 */
function minutesOfDay(m) {
	if (!moment.isMoment(m)) {
		m = moment(m);
	}

	return m.minutes() + m.hours() * 60;
}

/**
 * Computes whether the given hours is a _Full Day_, meaning that the clinic is
 * on a 24h hours schedule.
 * - True, if start hour is before 7AM OR stop hour if after 8:30PM.
 * - False, in other cases.
 *
 * @param {{ start: Date, stop: Date }} dayHours The start and stop hours of a clinic.
 * @returns {Boolean} Wether it's a full day or not.
 */
function isFullDaySchedule(dayHours) {
	return minutesOfDay(dayHours.start) < minutesOfDay(MAX_SCHEDULE_START) || minutesOfDay(dayHours.stop) > minutesOfDay(MIN_SCHEDULE_END)
}

function getLabelForSimplifiedLine(hours) {
	switch (hours) {
		case 0:
			return __i18n.commonNight;
		case 6:
			return __i18n.commonAM;
		case 12:
			return __i18n.commonPM;
		case 18:
			return __i18n.commonEvening;
	}
}

var isInSectorMinutes = function (time, sectorHours) {
	var timeAsMinutes = time.hours() * 60 + time.minutes();
	var startAsMinutes = sectorHours.start.hours() * 60 + sectorHours.start.minutes();
	var stopAsMinutes = sectorHours.stop.hours() * 60 + sectorHours.stop.minutes();

	return timeAsMinutes >= startAsMinutes && timeAsMinutes <= stopAsMinutes;
}

/**
 * Toggle dropDown menu in schedule and scheduleReadOnly if necessary.
 *
 * @param {Number} index of the dropDown item
 * @param {String} value to set in dropDown (dropdown-toggle).
 * @param {String} [label] optional default value (dropdown-toggle).
 * @param {Number} [nbOpenedSlots] The number of opened slots for the sector if it's in the dropdown.
 * @param {String} badgeId id for the dynamic badge.
 */
function HandleDropDown(index, value, label, nbOpenedSlots, badgeId) {
	var caret = '<b class="caret"></b>';

	if (index >= 0) {
		$('#dropdown-toggle-sectors').html(value + caret);

		if (nbOpenedSlots != null) {
			var colorClass = nbOpenedSlots > 0 ? 'badge-green' : 'badge-danger';
			var badgeToInsert = '<span class="badge schedule-sector-badge ' + colorClass + ' hidden" id="' + badgeId + '">' + nbOpenedSlots + '</span>';

			$('#dropdown-toggle-sectors').append(badgeToInsert);
		}
	} else {
		$('#dropdown-toggle-sectors').html((label || __i18n.commonOtherSectors) + caret);
	}
}

/**
 * Function which return the current date formated
 *
 * @param {String} format to use.
 * @param {String} language Current language.
 * @returns Localized formatted current date.
 */
var GetCurrentDate = function (format, language) {
	return moment().locale(language).format(format);
}

//handle help modal
var handleHelpModal = function () {
	var messageContent = $('#help-content').clone();
	$('.help-modal').click(function () {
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


/*
	  BuildDynamicTables section
*/

/**
 * Builds an empty schedule object to initialize a schedule table.
 *
 * @param {Array<String>} clinicIds Clinic IDs.
 * @param {{ start: Number, stop: Number, nbDays: Number}} daysInfo Contains the number of days to include in the generated schedule, the starting and ending hours for the days.
 * @param {{ start: Number, stop: Number}} sectorHours (Optional) sectors schedule start and stop.
 * @param {Moment=} dateStart (Optional) Date of the first day of the schedule.
 * @param {string} languageCode ex fr.
 * @param {string} specificLanguageCode ex fr-ca.
 * @param {boolean} showClosedHours Show or not the off hours slots
 * @param {Boolean} hasSimpleDisplayControl, do injection for simple display
 */
function initEmptyScheduleForClinics(clinicIds, daysInfo, sectorHours, dateStart, languageCode, specificLanguageCode, showClosedHours, hasSimpleDisplayControl) {
	var results = [];
	var time;	// Iteratee for each day.
	var item;	// Object representing each time slots.
	var j;

	// If there's no `dateStart`, fix today as the starting date.
	if (!dateStart) {
		time = moment().startOf('day');
	} else {
		time = moment(dateStart).startOf('day');
	}

	// If the start day hours is not appropriate, fix it to default (7AM).
	if (!daysInfo.start || minutesOfDay(daysInfo.start) > minutesOfDay(MAX_SCHEDULE_START)) {
		daysInfo.start = MAX_SCHEDULE_START;
	}
	// If the stop day hours is not appropriate, fix it to default (9PM).
	if (!daysInfo.stop || minutesOfDay(daysInfo.stop) < minutesOfDay(MIN_SCHEDULE_END)) {
		daysInfo.stop = MIN_SCHEDULE_END;
	}

	// Ensure that the days info are Moment's objects.
	if (!moment.isMoment(daysInfo.start)) {
		daysInfo.start = moment(daysInfo.start);
	}
	if (!moment.isMoment(daysInfo.stop)) {
		daysInfo.stop = moment(daysInfo.stop);
	}

	time.set({ 'hours': daysInfo.start.hours(), 'minutes': daysInfo.start.minutes() });

	var nbSlotsPerDay = (minutesOfDay(daysInfo.stop) - minutesOfDay(daysInfo.start)) / 30;
	var cpt = 0;
	var cptDay = 0;
	var isBetweenSectorHours = false;

	while (cptDay < daysInfo.nbDays) { // Iterate through the number of days to display.
		if (cptDay > 0) {	// Day split header for other than the first day.
			cpt = 0;
			time.subtract(SCHEDULE_SLOT_DURATION);	// Needed for the case where the 30 minutes adds a day (when stop time is midnight).
			time.set({ 'hours': daysInfo.start.hours(), 'minutes': daysInfo.start.minutes() });
			time.add(1, 'days');
			item = {
				Time: {
					date: formatDateForSchedule(time, languageCode, specificLanguageCode),
					displayTime: "line"
				},
				clinicRdvs: []
			};

			for (j = 0; j < clinicIds.length; j++) {
				item.clinicRdvs.push({ status: "line" });
			}

			results.push(item);
		}

		while (cpt <= nbSlotsPerDay) {	// Iterate through time of day.
			var dateTime = time.clone();

			if (hasSimpleDisplayControl && dateTime.minutes() === 0 && (dateTime.hours() === 0 || dateTime.hours() === 6 || dateTime.hours() === 12 || dateTime.hours() === 18)) {
				item = {
					Time: {
						date: getLabelForSimplifiedLine(dateTime.hours()),
						sectionStartTime: dateTime.format(dateFormat[__i18n.locale].timeFormat),
						sectionStopTime: dateTime.clone().add(5, 'hours').add(30, 'minutes').format(dateFormat[__i18n.locale].timeFormat),
						displayTime: "simplified-line"
					},
					clinicRdvs: []
				};
				for (j = 0; j < clinicIds.length; j++) {
					item.clinicRdvs.push({ status: "simplified-line" });
				}
				results.push(item);
			}

			if (hasSimpleDisplayControl && sectorHours) {
				isBetweenSectorHours = isInSectorMinutes(dateTime, sectorHours);
			}

			item = {
				Time: {
					date: dateTime.toISOString(),
					displayTime: dateTime.format(dateFormat[languageCode].timeFormat),
					isInSectorHours: isBetweenSectorHours
				},
				clinicRdvs: []
			};


			for (j = 0; j < clinicIds.length; j++) {
				item.clinicRdvs.push({ status: showClosedHours ? "closedClinic" : "closed" });
			}

			results.push(item);
			time.add(SCHEDULE_SLOT_DURATION);
			cpt++;
		}

		cptDay++;
	}

	return results;
}

/**
 *
 * Updates the data table with the given schedule.
 *
 * @param {String} sectorId ID of the sector to display.
 * @param {Array} schedule The whole schedule to display (complex object).
 * @param {Boolean} isWithTakeRdv Whether or not you can take an appointment on an available slot.
 * @param {Boolean} canDeleteRdv Whether or not to display the delete button on appointments.
 */
function updateTablesWithScheduleForSectors(sectorId, schedule, isWithTakeRdv, canDeleteRdv) {
	var requestedTableToFill = getTableFromSectorId(sectorId);
	var table = requestedTableToFill.DataTable();

	updateTablesWithSchedule('global', table, requestedTableToFill, schedule, isWithTakeRdv, canDeleteRdv);
}

/**
 *
 * Updates the data table with the given schedule.
 * @param {string} selector , table selector.
 * @param {Array} schedule The whole schedule to display (complex object).
 * @param {Boolean} isWithTakeRdv Whether or not you can take an appointment on an available slot.
 * @param {Boolean} canDeleteRdv Whether or not to display the delete button on appointments.
 */
function updateTablesWithScheduleForAppointments(selector, schedule, isWithTakeRdv, canDeleteRdv) {
	var requestedTableToFill = $(selector);
	var table = requestedTableToFill.DataTable();

	updateTablesWithSchedule('global', table, requestedTableToFill, schedule, isWithTakeRdv, canDeleteRdv);
}

/**
 *
 * Updates the data table with the given schedule.
 * @param {string} selector , table selector.
 * @param {Array} schedule The whole schedule to display (complex object).
 * @param {Boolean} isWithTakeRdv Whether or not you can take an appointment on an available slot.
 * @param {Boolean} canDeleteRdv Whether or not to display the delete button on appointments.
 */
function updateTablesWithScheduleForClinics(selector, schedule, isWithTakeRdv, canDeleteRdv) {
	var requestedTableToFill = $(selector);
	var table = requestedTableToFill.DataTable();

	updateTablesWithSchedule('clinic', table, requestedTableToFill, schedule, isWithTakeRdv, canDeleteRdv, null,true);
}

/**
 * Updates the data table with the given schedule. Generic function for the
 * schedule in the Place Preview section.
 *
 * @param {Array} schedule The whole schedule to display (complex object).
 */
function updateTablesWithScheduleForPlacePreview(schedule, previewFunctionSet) {
	var previewTableSelector = '#previewTable';
	var requestedTableToFill = $(previewTableSelector);
	var table = requestedTableToFill.DataTable();

	updateTablesWithSchedule('preview', table, requestedTableToFill, schedule, false, false, previewFunctionSet, true);
}

/**
 *
 * Updates the data table with the given schedule.Generic function for the
 * schedule in the Place Base Schedule Configuration section.
 *
 * @param {Array} schedule The whole schedule to display (complex object).
 */
function updateTablesWithScheduleForPlaceBaseConfig(tableSelector, schedule) {
	var requestedTableToFill = $(tableSelector);
	var table = requestedTableToFill.DataTable();

	updateTablesWithSchedule('global', table, requestedTableToFill, schedule, false, false);
}

/**
 * Updates the table with the given schedule.
 *
 * @param {String} type The type of the table being updated (`clinic`, `global` or 'preview').
 * @param {Datatable} table The current datatable object being updated.
 * @param {String} tableSelector The selector of the table being updated.
 * @param {Object} schedule The whole schedule to display.
 * @param {Boolean} isWithTakeRdv Whether or not you can take an appointment on an available slot.
 * @param {Boolean} canDeleteRdv Whether or not to display the delete button on appointments.
 * @param {object} previewFunctionSet, function to stricly be used for previewTable
 * @param {Boolean} isRoleClinic Whether or not to display info.
 */
function updateTablesWithSchedule(type, table, tableSelector, schedule, isWithTakeRdv, canDeleteRdv, previewFunctionSet, isRoleClinic) {
	if (typeof(isRoleClinic) === "undefined") { isRoleClinic = false;}
	var rdvs = {};	// Pre-build Enumerable of rdvs for each placeId in the sectors.

	for (var j = 0; j < schedule.length; j++) {
		rdvs[schedule[j].placeId] = Enumerable.from(schedule[j].rdvs);

		// Add a `colspan` to all the columns' header.
		$(table.column(j + 1).header()).attr('colspan', '6');
	}

	table.column(0).nodes().each(function (cell, i) {	// Loop on column _Time_.
		var dateTimeToSearch = table.cell(i, 0).data().date;

		for (var j = 0; j < schedule.length; j++) {		// Loop on the columns.
			var currentCellColHeader = table.column(j + 1).header();

			if (!currentCellColHeader) {
				continue;
			}

			var currentHeaderId = $(currentCellColHeader).children('h4').attr('id').split('-');
			var currentPlaceId = currentHeaderId[currentHeaderId.length - 1];
			var newValue = rdvs[currentPlaceId].where(function (item) {
				return item.time === dateTimeToSearch;
			}).firstOrDefault();

			if (!newValue) {
				continue;
			}

			for (var k = 0; k < newValue.timeSlots.length; k++) {	// Iterate through the multiple slots of a timeslots.
				var classToAdd = getStatusClass(newValue.timeSlots[k].status, newValue.timeSlots[k].ownership, isWithTakeRdv, canDeleteRdv, type === 'global' ? newValue.timeSlots[k].isPhoneAppointment : false);

				if (type === 'preview') {
					var isUnclickable =
						(schedule[j].isPatientLimitReach && (newValue.timeSlots[k].status === 'closed' || newValue.timeSlots[k].status === 'locked')) ||
						(classToAdd.indexOf("RDV") === -1 && previewFunctionSet != null && !previewFunctionSet.checkIfTimeSlotAfterMinRdvDelay(dateTimeToSearch));

					if (isUnclickable) {
						classToAdd = 'unclickable';
					} else {
						classToAdd += ' ' + getStatusSlotClass(newValue.timeSlots[k].status);
					}
				}

				if (k === 0) {
					// For the first slot, use the default `td`.
					table.cell(i, j + 1).data(newValue.timeSlots[k]);
					cell = table.cell(i, j + 1).node();
					$(cell).attr('class', '');
					$(cell).addClass(classToAdd);

					if (newValue.timeSlots.length === 2) {
						$(cell).attr('colspan', '3');
					} else if (newValue.timeSlots.length === 3) {
						$(cell).attr('colspan', '2');
					}

					// For the 'global' schedule only :
					if (type === 'global' && $(cell).hasClass('takeRDV')) {
						$(cell).attr('place-id', currentPlaceId);
					}

					// When there's more than one cell in the timeslot, the `idPatient` will not be shown.
					if (newValue.timeSlots.length > 1) {
						$(cell).find('.div-wrapper > .idPatient-inCell').addClass('hidden');

						var patientId = $(cell).find('.div-wrapper > .idPatient-inCell').text();

						if (type !== 'preview' && type !== 'clinic') {
							setTooltip($(cell), patientId, 'top');
						}
					}

					if (type === 'clinic' && newValue.timeSlots[k].status !== rdvStatus.TAKEN && rdvStatus.REMOVED && rdvStatusesValues.indexOf(newValue.timeSlots[k].status) !== -1) {
						$(cell).append('<i class="fa fa-undo readonly-table-revert-icon" />');
					}

					if (type === 'preview' && previewFunctionSet != null) {
						previewFunctionSet.setCellPunctualIcon(newValue.timeSlots[k], cell);
						previewFunctionSet.computeCurrentlyOpenSlots(newValue.timeSlots[k]);
					}
				} else {
					// For all the other multiple slots, append a new `td` in the row.
					var firstCellOfSlot = table.cell(i, j + 1).node();
					var colspanAttrToAdd = "";

					if (newValue.timeSlots.length === 2) {
						// All the multiple slots will need to be colspan 3 to fit in one cell (2 x 3 = 6).
						colspanAttrToAdd = ' colspan="3"';	// Colspan for the cell we are currently adding.
						$(firstCellOfSlot).attr('colspan', '3'); 	// Colspan for the first cell in the time slot. by default, this cell is set to colspan 6.
					} else if (newValue.timeSlots.length === 3) {
						// All the multiple slots will need to be colspan 2 to fit in one cell (3 x 2 = 6).
						colspanAttrToAdd = ' colspan="2"';
						$(firstCellOfSlot).attr('colspan', '2');

						if (k === 2) {	// We want to insert the last cell after the second one. So, take the first cell, go to the next one, and insert after it.
							firstCellOfSlot = $(firstCellOfSlot).next();
						}
					}

					var $newHtmlElem = $(
						'<td class="' + classToAdd + '"' + colspanAttrToAdd + ' place-id="' + currentPlaceId + '">' +
						setStatusCellsGeneric(table, newValue.timeSlots[k], {}, isRoleClinic) +
						'</td>'
					);
					var patientId = $newHtmlElem.find('.div-wrapper > .idPatient-inCell').text();

					$newHtmlElem.find('.div-wrapper > .idPatient-inCell').addClass('hidden');
					$newHtmlElem.insertAfter(firstCellOfSlot);

					if (type !== 'preview') {
						if (type !== 'clinic') {
							setTooltip($(firstCellOfSlot).next(), patientId, 'top');
						}
					} else {
						previewFunctionSet.setCellPunctualIcon(newValue.timeSlots[k], $(firstCellOfSlot).next());
						previewFunctionSet.computeCurrentlyOpenSlots(newValue.timeSlots[k]);
					}

					if (type === 'clinic' && newValue.timeSlots[k].status !== rdvStatus.TAKEN && rdvStatus.REMOVED && rdvStatusesValues.indexOf(newValue.timeSlots[k].status) !== -1) {
						$(firstCellOfSlot).next().append('<i class="fa fa-undo readonly-table-revert-icon" />');
					}
				}
			}
		}
	});

	// Update first column of line (repeating title).
	$(tableSelector).find("td.line:nth-child(1)").css("font-size", "1.5em");
	table.draw();
}

/**
 * Computes the _Simplified Line_ indicators and the number of opened slots' badge.
 * - Computes the number of opened slots and displays it.
 * - Displays an icon of the slots of a section are _soft-locked_ or _hard-locked_.
 *
 * @param {String} sectorId The current sector ID to be computed.
 */
function computeSimplifiedLinesIndicators(sectorId) {
	var requestedTableToFill = getTableFromSectorId(sectorId);
	var table = requestedTableToFill.DataTable();
	var nbColumns = table.init().columns.length

	table.column(0).nodes().each(function (cell, i) {
		var isSimplifiedLine = $(cell).hasClass('simplified-line');

		if (isSimplifiedLine) {
			for (var colIndex = 1; colIndex < nbColumns; colIndex++) {
				var isSoftLocked = false;
				var isHardLocked = false;
				var isPhoneAppoinment = false;
				var nbOpenedSlots = 0;

				for (var rowIndex = 1; rowIndex <= 12; rowIndex++) {
					var $slot = $(table.cell(i + rowIndex, colIndex).node());
					var colspanNumber = $slot.attr('colspan');
					var nbMultipleSlots =
						colspanNumber === '6' ? 1 :
							colspanNumber === '3' ? 2 : 3;

					do {
						var isOpenedSlot = $slot.hasClass('takeRDV') || $slot.hasClass('availableRDV');

						nbOpenedSlots += isOpenedSlot ? 1 : 0;

						if (!isSoftLocked && $slot.find('i').hasClass(isSoftLockedIconClass)) {
							isSoftLocked = true;
						}

						if (!isHardLocked && $slot.find('i').hasClass(isHardLockedIconClass)) {
							isHardLocked = true;
						}

						if (!isPhoneAppoinment && $slot.find('i').hasClass('phoneAppointmentIcon')) {
							isPhoneAppoinment = true;
						}

						$slot = $slot.next();
						nbMultipleSlots--;
					} while (nbMultipleSlots > 0);
				}

				var $sectionHdrClinicCell = $(table.cell(i, colIndex).node());

				$sectionHdrClinicCell.find('span').text(nbOpenedSlots);
				$sectionHdrClinicCell.find('span').addClass('bold');

				if (nbOpenedSlots === 0) {
					$sectionHdrClinicCell.addClass('color-red');
				} else {
					$sectionHdrClinicCell.addClass('color-green');
				}

				if (isSoftLocked) {
					$sectionHdrClinicCell.append('<i class="fa ' + isSoftLockedIconClass + '"></i>');
				}

				if (isHardLocked) {
					$sectionHdrClinicCell.append('<i class="fa ' + isHardLockedIconClass + '"></i>');
				}

				if (isPhoneAppoinment && nbOpenedSlots > 0) {
					$sectionHdrClinicCell.append('<i class="fa ' + isPhoneApptIconClass + '"></i>');
				}
			}
		}
	});
}

/**
 * Computes the number of opened slots' badge.
 * - Computes the number of opened slots and displays it in the sector tab.
 *
 * @param {String} sectorId The current sector ID to be computed.
 * @param {Number} nbAvailableTimeSlotsForSector Available timeslots for sector.
 */
function renderAvailableTimeSlotsForSectorTab(sectorId, nbAvailableTimeSlotsForSector) {
	var badgeSelector = '#schedule-sector-badge-' + sectorId;

	$(badgeSelector).text(nbAvailableTimeSlotsForSector);

	if (nbAvailableTimeSlotsForSector <= 0) {
		$(badgeSelector).addClass('badge-danger').removeClass('badge-green hidden');
	} else {
		$(badgeSelector).removeClass('badge-danger hidden').addClass('badge-green');
	}
};
/**
 * Renders each cell of the table.
 *
 * @param {node} cell The `td` tag that has been created.
 * @param {Any} cellData Cell data.
 * @param {Any} rowData Data source object/array for the whole row.
 * @param {Number} rowIndex Index of the current row.
 * @param {Number} colIndex Index of the current column.
 */
function renderCell(cell, cellData, rowData, rowIndex, colIndex) {
	if (colIndex === 0) {	// Time column.
		if (rowData.Time.displayTime === "line") {
			$(cell).attr('class', "line");
		} else if (rowData.Time.displayTime === "simplified-line") {
			$(cell).attr('class', "simplified-line");
		} else {
			$(cell).attr('class', "rdvHour");
		}
	} else {	// All others columns.
		var evaluateStatus = rowData.clinicRdvs[colIndex - 1].status;
		var ownership = rowData.clinicRdvs[colIndex - 1].ownership;
		var isPhoneAppt = rowData.clinicRdvs[colIndex - 1].isPhoneAppointment;
		var classToAdd = getStatusClass(evaluateStatus, ownership, true, true, isPhoneAppt);

		$(cell).attr('class', classToAdd);
		$(cell).attr('colspan', '6');
	}
}

/**
 * Renders each row of the table.
 *
 * @param {node} row `tr` row element to render.
 * @param {Object} data Data for the current row.
 * @param {Number} dataIndex The current data index.
 */
function renderCreatedRow(row, data, dataIndex) {
	var classToAdd = "";
	var displayTime = data.Time.displayTime;

	if (displayTime === "simplified-line") {
		switch (data.Time.date) {
			case __i18n.commonNight:
				classToAdd = "hdr-section-night-";
				break;
			case __i18n.commonAM:
				classToAdd = "hdr-section-am-";
				break;
			case __i18n.commonPM:
				classToAdd = "hdr-section-pm-";
				break;
			case __i18n.commonEvening:
				classToAdd = "hdr-section-evening-";
				break;
		}

		classToAdd += (dataIndex < 52 ? '1' : '2');
	} else if (displayTime !== "line") {
		var rowTime = moment(data.Time.date);

		if (rowTime.hours() < 6) {
			classToAdd = "section-night-";
		} else if (rowTime.hours() < 12) {
			classToAdd = "section-am-";
		} else if (rowTime.hours() < 18) {
			classToAdd = "section-pm-";
		} else if (rowTime.hours() < 24) {
			classToAdd = "section-evening-";
		}

		classToAdd += (dataIndex < 52 ? '1' : '2');

		if (!data.Time.isInSectorHours) {
			classToAdd += " outside-extended-hours"
		}
	}

	$(row).addClass(classToAdd);
}

/**
 * Inits the table of the given sector ID with closed time slots.
 *
 * @param {String} sectorId Sector or Clinic ID to draw.
 * @param {{ start: Number, stop: Number}} hours (Optional) Desired schedule start and stop hours.
 * @param {{ start: Number, stop: Number}} sectorHours (Optional) sectors schedule start and stop.
 * @param {Boolean} showClosedHours Show or not the off hours slots
 * @param {Boolean} hasSimpleDisplayControl, do injection for simple display
 */
function initTablesWithTimeSlotClosed(sectorId, hours, sectorHours, showClosedHours, hasSimpleDisplayControl) {
	var data = initEmptySchedule(sectorId, {
		start: hours.start,
		stop: hours.stop,
		nbDays: 2
	}, sectorHours, __i18n.locale, __i18n.specificLocale, showClosedHours, hasSimpleDisplayControl);
	var table = getTableFromSectorId(sectorId).DataTable();

	table.clear().rows.add(data, true).draw();

	if (hasSimpleDisplayControl) {
		handleScheduleSectionButton();

		if (currentSelectedSection === '') {
			currentSelectedSection = getSectionBasedOnHour(moment().add(30, 'minutes').hour());
		}

		$('.' + currentSelectedSection).click(); 	// Initializes the proper section.
		// Generate a click on display mode button to refresh.
		isTableRenderCompleted = true;

		if ($(extendedScheduleBtnSelector).hasClass('active')) {
			$(extendedScheduleBtnSelector).click();
		}
	}
}

/**
 * Builds the `columns` DataTable option's array.
 *
 * @param {Number} amountOfClinics Number of clinics in the table.
 * @param {*} table The current table.
 * @param {boolean} isRoleClinic, custom render if has a clinic role
 * @returns {Array} Columns options for DataTable.
 */
function buildColumnOptionsArray(amountOfClinics, table, isRoleClinic) {
	if (typeof(isRoleClinic) === "undefined") { isRoleClinic = false;}
	/**
	 * Sets the inside elements of a __Time__ cell. The time cell is the first column of the whole table.
	 *
	 * @param {Object} data The data for the cell (based on _columns.data_).
	 * @param {String} type The type call data requested.
	 * @param {Object} row The full data source for the row.
	 * @param {{ row: Number, col: Number, settings: Object }} meta The _DataTables.Settings_ object for the table in question.
	 * @returns {String} HTML elements that the cell should contain.
	 */
	function setTimeCells(data, type, row, meta) {
		if (data.displayTime === "line") {
			return data.date;
		} else if (data.displayTime === "simplified-line") {
			return (
				'<span class="bold">' + data.date + '</span>' +
				'<span class="hdr-section-start-time-label">' + data.sectionStartTime + '</span>' +
				'<span class="hdr-section-stop-time-label">' + data.sectionStopTime + '</span>' +
				'<i class="fa fa-expand hdr-section-expand-icon"></i>'
			);
		} else {
			return (
				'<span class="rdv-hiddenData realDate-inCell">' + data.date +
				'</span> <span class="displayedTime">' + data.displayTime + '</span>'
			);
		}
	}

	/**
	 * Sets the inside elements of a cell (icons in the cell).
	 *
	 * @param {Object} data The data for the cell (based on _columns.data_).
	 * @param {String} type The type call data requested.
	 * @param {Object} row The full data source for the row.
	 * @param {{ row: Number, col: Number, settings: Object }} meta The _DataTables.Settings_ object for the table in question.
	 * @returns {String} HTML elements, as a string, that the cell should contain.
	 */
	function setStatusCells(data, type, row, meta) {
		return setStatusCellsGeneric(table, data, meta, isRoleClinic);
	}

	var columns = [{	// Time column
		data: 'Time',
		render: setTimeCells
	}];

	for (var i = 0; i < amountOfClinics; i++) {	// Clinics columns
		columns.push({
			data: 'clinicRdvs.' + i.toString(),
			render: setStatusCells
		});
	}

	return columns;
}

/**
 * Sets the inside elements of a cell (icons in the cell).
 *
 * @param {HTMLElement} table The table element.
 * @param {{ status: String, isPhoneAppointment: Boolean, ownership: Boolean, patientId: String }} data The data for the cell.
 * @param {{ row: Number, col: Number, settings: Object }} meta The _DataTables.Settings_ object for the table in question.
 * @param {boolean} isRoleClinic, custom render if has a clinic role
 * @returns {String} HTML elements, as a string, that the cell should contain.
 */
function setStatusCellsGeneric(table, data, meta, isRoleClinic) {
	var currentCellData = data;
	var status = currentCellData.status;
	switch (status) {
		case "closed":
		case 'closedClinic':
			return ('<i class="fa fa-times"></i>');
		case "unavailable":
			return ('<i class="fa fa-ban"></i>');
		case "available":
			if (!isRoleClinic && currentCellData.isPhoneAppointment) {
				return ('<i class="fa ' + isPhoneApptIconClass + ' phoneAppointmentIcon"></i><i class="fa fa-plus-square"></i>');
			} else {
				return ('<i class="fa fa-plus-square"></i>');
			}
		case "locked":
			if(isRoleClinic ){
				return ('<i class="fa fa-times"></i>');
			}
			else if (currentCellData.isPhoneAppointment) {
				return ('<i class="fa ' + isPhoneApptIconClass + ' phoneAppointmentIcon"></i><i class="fa ' + isHardLockedIconClass + '"></i>');
			} else {
				return ('<i class="fa ' + isHardLockedIconClass + '"></i>');
			}
		case 'softLocked':
			if(isRoleClinic ){
				return ('<i class="fa fa-plus-square"></i>');
			}
			else if (currentCellData.isPhoneAppointment) {
				return ('<i class="fa ' + isPhoneApptIconClass + ' phoneAppointmentIcon"></i><i class="fa ' + isSoftLockedIconClass + '"></i>');
			} else {
				return ('<i class="fa ' + isSoftLockedIconClass + '"></i>');
			}
		case "taken":
			if (currentCellData.ownership) {
				if (!isRoleClinic && currentCellData.isPhoneAppointment) {
					return ('<i class="fa ' + isPhoneApptIconClass + ' phoneAppointmentIcon"></i><div class="div-wrapper"><i class="fa fa-cab"></i> <span class="idPatient-inCell">' +
						currentCellData.patientId + '</span>' + '</div><i class="fa fa-times canDeleteIcon"></i>'
					);
				} else {
					return ('<div class="div-wrapper"><i class="fa fa-cab"></i> <span class="idPatient-inCell">' +
						currentCellData.patientId + '</span>' + '</div><i class="fa fa-times canDeleteIcon"></i>'
					);
				}
			} else {
				if (!isRoleClinic && currentCellData.isPhoneAppointment) {
					return ('<i class="fa fa-phone phoneAppointmentIcon"></i><div class="div-wrapper"><i class="fa fa-cab"></i> <span class="idPatient-inCell">' +
						currentCellData.patientId + '</span></div>'
					);
				} else {
					return ('<div class="div-wrapper"><i class="fa fa-cab"></i> <span class="idPatient-inCell">' +
						currentCellData.patientId + '</span></div>'
					);
				}
			}
		case "arrived":
		case "left":
			return ('<div class="div-wrapper"><i class="fa fa-history"></i> <span class="idPatient-inCell">' +
				currentCellData.patientId + '</span></div>'
			);
		case "seen":
			return ('<div class="div-wrapper"><i class="fa fa-check"></i> <span class="idPatient-inCell">' +
				currentCellData.patientId + '</span></div>'
			);
		case "cancelled":
			return ('<div class="div-wrapper"><i class="fa fa-taxi"></i> <span class="idPatient-inCell">' +
				currentCellData.patientId + '</span></div>'
			);
		case "removed":
			return ('<div class="div-wrapper"><i class="fa fa-trash"></i> <span class="idPatient-inCell">' +
				currentCellData.patientId + '</span></div>'
			);
		case "returned":
			return ('<div class="div-wrapper"><i class="fa fa-ambulance"></i> <span class="idPatient-inCell">' +
				currentCellData.patientId + '</span></div>'
			);
		case "line":
			var clinicPlaceId = table.find('th').eq(meta.col).children('.clinic-name-th').attr('id').split('-').pop();
			var clinicName = table.find('th').eq(meta.col).children('.clinic-name-th').text();
			var clinicPhoneAppointmentMessage = table.find('th').eq(meta.col).children('.clinic-phone-appointment').text();
			var clinicPersonalizedSpec = table.find('th').eq(meta.col).children('.clinic-personalized-spec').text();
			var clinicPatientMessage = table.find('th').eq(meta.col).children('.clinic-own-patient').text();
			var clinicPandemicMessage = table.find('th').eq(meta.col).children('.label-pandemic').text();
			var clinicCsstMessage = table.find('th').eq(meta.col).children('.label-cnesst').text();

			var clinicInfo = {
				placeId: clinicPlaceId,
				name: clinicName,
				appointmentType: clinicPhoneAppointmentMessage ? __rdvTypes.PHONE_AT_TIME_OF_APPOINTMENT : null,
				ownPatientOnly: clinicPatientMessage ? true : false,
				sisterClinicType: clinicCsstMessage ? sisterClinicTypes.cnesst : null,
				supportPandemic: clinicPandemicMessage ? true : false,
				personalizedSpecification: clinicPersonalizedSpec
			};

			if (typeof __suspectedCovid !== 'undefined' && typeof __isPandemicComplaint !== 'undefined') {
				return getClinicHeaderTagsHtmlTemplate(clinicInfo, null, __suspectedCovid, __isPandemicComplaint);
			} else {
				return getClinicHeaderTagsHtmlTemplate(clinicInfo, null, __reorPandemicMode, null);
			}

		case "simplified-line":
			return '<span>0/0</span>';
		default:
			return ("Erreur - EmptyData");
	}
}

/**
 *
 * Returns the status class for datatable cells (clinic's hour slots - td tags).
 *
 * @param {String} status The cell (slot) status.
 * @param {Boolean} ownership Wether the user has an ownership on the rdv (for deletion purpose).
 * @param {Boolean} isWithTakeRDV Whether or not user can take rdv on available slot.
 * @param {Boolean} canDeleteRdv Whether of not display the delete button.
 * @param {Boolean} hasPhoneAppointment Whether of not display the phone icon.
 * @returns {String} The associated status class.
 */
function getStatusClass(status, ownership, isWithTakeRDV, canDeleteRdv, hasPhoneAppointment) {
	switch (status) {
		case "closed":
			return "closed";
		case "unavailable":
			return "blockedClinic";
		case "available":
		case "softLocked":
			var classReturned = (isWithTakeRDV) ? "takeRDV" : "availableRDV";

			classReturned += (hasPhoneAppointment) ? " hasPhoneAppointment" : "";

			return classReturned;
		case "taken":
			var classReturned = "goingRDV";

			classReturned += (canDeleteRdv && ownership) ? " canDelete" : "";
			classReturned += hasPhoneAppointment ? " hasPhoneAppointment" : "";

			return classReturned;
		case "arrived":
			return "waitingRDV";
		case "left":
			return "absentRDV";
		case "seen":
			return "seenRDV";
		case "cancelled":
			return "absentRDV";
		case "removed":
			return "absentRDV";
		case "returned":
			return "returnedRDV";
		case "line":
			return "line";
		case "simplified-line":
			return "simplified-line";
		case "locked":
			var classReturned = (isWithTakeRDV) ? "locked" : "closed";
			classReturned += (hasPhoneAppointment) ? " hasPhoneAppointment" : "";

			return classReturned;
		default:
			return "closedClinic";
	}
}

/**
 * Dynamically modifies the header row. In our case, it is used to fix the colspan of the header columns.
 *
 * @param {Node} thead `thead` element of the table's header.
 * @param {Array} data Full data array of the table.
 * @param {Integer} start Index for the current display starting point in the display array.
 * @param {Integer} end Index for the current display ending point in the display array.
 * @param {Array} display Index array to translate the visual position to the full data aray.
 */
function _headerCallback(thead, data, start, end, display) {
	$(thead).find('th').each(function (index, element) {
		if (index > 0) {
			$(element).attr('colspan', '6');
		}
	});
}


/*
	TABLE EVENT SECTION
*/

/**
 * Handles a click on the delete button.
 *
 * @param {String} appointmentId Appointment's reference number.
 */
function _requestDeleteRdv(appointmentId) {
	var sFunc = function (data) {
		var message = data.message;
		var type = data.type;

		toastr.success(message, type);
		requestGetScheduleBySector(getActiveSectorId(), true);
	}
	var fFunc = function (xhr) {
		if (xhr.status !== 401) {
			requestGetScheduleBySector(getActiveSectorId(), true);
		}
	}

	RdvService.removeAppointment(appointmentId, sFunc, fFunc);
}

/**
 * Builds and displays the modal to take actions on a `goingRDV` cell.
 *
 * @param {String} clickedCellSeclector Selector of the clicked cell.
 */
function goingRdvClick(clickedCellSeclector) {
	var selectedPatientId = $(clickedCellSeclector).find('.div-wrapper > .idPatient-inCell').text();

	var sFunc = function (data) {
		var selectedDate = new Date($(clickedCellSeclector).closest('tr').children('td:first').children('.realDate-inCell').text());
		var content = $(modalConfirmRdvBody).clone();
		var title = '';
		var availableButtons = {
			cancel: {
				label: __i18n.cancelBtn,
				className: "btn-default pull-left",
				callback: function () {
					return;
				}
			},
			confirmRdv: {
				label: __i18n.accessTicketBtn,
				className: "green-haze schedule-modal-appointment-button-access",
				callback: function () {
					document.location.href = "/confirmRDV/" + selectedPatientId;
				}
			}
		};

		if (data.personalizedSpecification) {
			content.find(personalizedSpecSection).removeClass('hidden');
			content.find(personalizedSpecText).text(data.personalizedSpecification);
		}

		content.find(modalConfirmRdvPatientId).text(selectedPatientId);
		content.find(modalConfirmRdvDate).text(moment(selectedDate).format(dateFormat[__i18n.locale].longDateFormatWithTime));
		content.find(modalConfirmRdvPlaceCreator).text(data.placeCreatorDescription);
		content.find(modalConfirmRdvComplaint).text((__i18n.specificLocale === "en-ca" || __i18n.specificLocale === "fr-ca") ? data.complaintNames[__i18n.locale] : data.complaintNames[__i18n.specificLocale]);
		content.find(modalConfirmRdvCovidMsg).toggleClass('hidden', !data.suspectedCovid);

		if ($(clickedCellSeclector).hasClass('canDelete')) {
			title = $('#delete-rdv-modal-title').html();
			availableButtons.removeRdv = {
				label: __i18n.deleteRDVBtn,
				className: "red",
				callback: function () {
					_requestDeleteRdv(selectedPatientId);
				}
			};
		} else {
			content.find('#delete-rdv-warning-message').remove();	// Confirm only, remove warning message.
			title = __i18n.accessTicketTitle;
		}

		var rdvDialog = bootbox.dialog({
			title: title,
			message: content,
			buttons: availableButtons
		});

		//cleanup clipboard
		rdvDialog.init(function () {
			$('.bootbox .schedule-modal-appointment-button-access').on('click', function (e) {
				copytext(' ', this);
			});
		});

	}
	var fFunc = function (xhr) {
	}

	RdvService.getRdvById(selectedPatientId, sFunc, fFunc);
}

/**
 * Handling of table events
 * @param {boolean} canDeleteRdv.
 * */
function handleSectorChange(canDeleteRdv) {
	$('a[name="change-to-sector"]').on('click', function (e) {
		// Get the sector ID from the element ID
		// Element ID is in the form "change-to-sector-<sectorId>".
		var sectorId = e.target.id.split('-')[3];

		//Handle DropDown menu, if present
		if (__isAddingDropDown) {
			var index = $(this).closest('#dropdown-menu-sectors').find('> li > a').index(this);
			var value = $(this).closest('#dropdown-menu-sectors').find('> li > a').eq(index).text();
			var nbOpenedSlots = $(this).closest('#dropdown-menu-sectors').find('> li > span').eq(index).text();

			HandleDropDown(index, value, null, nbOpenedSlots, "schedule-sector-badge-" + sectorId);
		}

		// Refresh the table
		requestGetScheduleBySector(sectorId, canDeleteRdv);

		autoScrollToActiveSection();
	});
}

/**
 * Sets up automatic table reload every 25 seconds.
 * Only reloads the currently displayed table.
 * @param {boolean} canDeleteRdv.
 */
var autoRefresh = function (canDeleteRdv) {
	setInterval(function () {
		requestGetScheduleBySector(getActiveSectorId(), canDeleteRdv);
	}, 30000);
};

/**
 * Clear auto refresh interval.
 * @param {object} handle to interval.
 */
function clearAutoRefresh(autoRefreshId) {
	if (!autoRefreshId) {
		return;
	}
	clearInterval(autoRefreshId);
}

/**
 * Sets the tooltip for the report buttons and the Convert to Holiday button
 * in the preview section.
 */
function setupTooltips() {
	$('[data-toggle="tooltip"]').tooltip();
}

var handleScheduleSectionButton = function () {
	$('tr[class^="hdr-section-"]').click(function () {
		// Remove old active-section class.
		var oldSectionClass = currentSelectedSection;

		if (oldSectionClass) {
			$('.' + oldSectionClass).removeClass('active-hdr-section');
			oldSectionClass = '.' + oldSectionClass.slice("hdr-".length) + ' td.rdvHour';
			$(oldSectionClass).removeClass('active-section');
		}

		var classList = $(this).attr('class').split(/\s+/);
		var sectionClass = classList.filter(function (item) {
			return startsWith(item, "hdr-section-");
		});

		currentSelectedSection = sectionClass[0];
		sectionClass = '.' + sectionClass[0].slice("hdr-".length);

		// Set new active-section class.
		$('.' + currentSelectedSection).addClass('active-hdr-section');
		var activeSectionClass = sectionClass + ' td.rdvHour';
		$(activeSectionClass).addClass('active-section');

		toggleVisibility(false, simplifiedSections.join(", "));
		toggleVisibility(true, sectionClass);
	});
}

var getSectionBasedOnHour = function (hour) {
	if (hour >= 0 && hour < 6) {
		return "hdr-section-night-1";
	} else if (hour >= 6 && hour < 12) {
		return "hdr-section-am-1";
	} else if (hour >= 12 && hour < 18) {
		return "hdr-section-pm-1";
	} else {
		return "hdr-section-evening-1";
	}
}

function autoScrollToActiveSection() {
	if (__isExtendedScheduleMode && $(simpleScheduleBtnSelector).hasClass('active')) {
		scrollToElement('.active-hdr-section:visible', 500);
	}
}


/**
 * Returns the min hour for a schedule.
 *
 * @param {[{ rdvs: { time: String } }]} items Schedule collection.
 * @returns {Date} The min hour of the collection.
 */
function getMinDate(items) {
	return moment(_.minBy(
		_.flatMap(items, function (item) {
			return _.map(item.rdvs, function (rdv) {
				return rdv.time;
			});
		}),
		function (item) {
			return minutesOfDay(item);
		}
	));
}

/**
 * Returns the max hour for a schedule.
 *
 * @param {[{ rdvs: { time: String } }]} items Schedule collection.
 * @returns {Date} The max hour of the collection.
 */
function getMaxDate(items) {
	return moment(_.maxBy(
		_.flatMap(items, function (item) {
			return _.map(item.rdvs, function (rdv) {
				return rdv.time;
			});
		}),
		function (item) {
			return minutesOfDay(item);
		}
	));
}


/*
	Display mode section.
*/


/**
 * Handles a click on the __Display Mode__ button.
 */
function _handleScheduleButton() {
	if (__isExtendedScheduleMode) {
		$(displayModeBtnSelector + ' .btn').click(function () {
			isSimpleDisplayMode = $(this).attr('id') === simpleScheduleBtnId;

			var hasChanged = !$(this).hasClass('active green-sharp');

			if (hasChanged) {
				$(this).addClass('active green-sharp').siblings().removeClass('active green-sharp');
			}

			if (isTableRenderCompleted) {
				_handleSimpleDisplayMode(isSimpleDisplayMode);

				if (countDisplayModeClick && hasChanged) {	// Do not save on init or if button did not change.
					_saveDisplayModeConfigurationInUserProfile(isSimpleDisplayMode);
				}
			}
			countDisplayModeClick++;
		});
	}
}

/**
 * Initializes the the __Display Mode__ buttons with the good value.
 */
function _initScheduleButton() {
	if (__isExtendedScheduleMode) {
		var selector = __isSimpleDisplayMode ? simpleScheduleBtnSelector : extendedScheduleBtnSelector;

		$(selector).click();
	}
}

/**
 * Handles a click on the _Display Mode_ button.
 *
 * @param {Boolean} isSimpleDisplayMode Whether it's in _Simple_ display mode or not.
 */
function _handleSimpleDisplayMode(isSimpleDisplayMode) {
	toggleVisibility(isSimpleDisplayMode, 'tr[class^="hdr-section-"]');
	$('table.rdvTable tr.active-hdr-section').removeClass('active-hdr-section');
	$('table.rdvTable td.active-section').removeClass('active-section');

	if (isSimpleDisplayMode) {
		if (currentSelectedSection === '') {
			currentSelectedSection = getSectionBasedOnHour(moment().hour());
		}

		$('.' + currentSelectedSection).click();// Initializes the proper section.
	} else {
		toggleVisibility(true, simplifiedSections.join(", "));
		toggleVisibility(false, '.outside-extended-hours');
	}
}

/**
 * Saves the _Display Mode_ configuration for the user.
 *
 * @param {Boolean} isSimpleDisplayMode Whether it's in _Simple_ display mode or not.
 */
function _saveDisplayModeConfigurationInUserProfile(isSimpleDisplayMode) {
	var payload = {
		email: $(userEmailSelector).val(),
		displayMode: isSimpleDisplayMode ? DISPLAY_MODE_ENUM.SIMPLIFIED : DISPLAY_MODE_ENUM.EXTENDED
	};
	var successFunc = function () {
	}
	var failFunc = function () {
	}

	UserService.updateUserProfile(payload, successFunc, failFunc);
}

/**
 * Count the number of available timeslot for a sector.
 *
 * @param {Object} data sector appointment payload.
 */
function countAvailableTimeSlotsForSector(data) {
	return _.filter(_.flatMap(data, function (item) {
		return _.flatMap(item.rdvs, function (rdv) {
			return rdv.timeSlots;
		});
	}), function (item) {
		return item.status === 'available' || item.status === 'softLocked';
	}).length;
}

/**
 * Request scheduleBySector then render table.
 *
 * @param {string} sectorId.
 * @param {boolean} canDeleteRdv.
 */
function requestGetScheduleBySector(sectorId, canDeleteRdv) {
	var payload = (__selectedComplaint && __selectedComplaint.complaintId) ? { selectedComplaintId: __selectedComplaint.complaintId } : {};
	if(__suspectedCovid) {
		payload.useSupportPandemicClinics = __suspectedCovid;
	}
	var clinicIds = __sectors[sectorId].clinicIds;

	var sFunc = function (data) {
		var sectorHours = {
			start: getMinDate(data),
			stop: getMaxDate(data)
		};

		var hours = {
			start: moment().startOf('day'),
			stop: moment().endOf('day')
		};

		initTablesWithTimeSlotClosed(sectorId, hours, sectorHours, false, __isExtendedScheduleMode);
		renderAvailableTimeSlotsForSectorTab(sectorId, countAvailableTimeSlotsForSector(data));
		//rendering of table
		updateTablesWithScheduleForSectors(sectorId, data, true, canDeleteRdv);
		computeSimplifiedLinesIndicators(sectorId);
		displayExclusions(sectorId, data);
		setRandomCellForTest(sectorId);
	}

	var fFunc = function (xhr) {
		if (xhr.status === 403 || xhr.status === 500) {
			document.location.href = '/error';
		} else {
			if (xhr.status !== 401) {
				initTablesWithTimeSlotClosed(sectorId, {}, false);

				var response = xhr.responseJSON;

				if (response) {
					toastr.error(response.message, response.type);
				} else {
					toastr.error(__i18n.toastScheduleNoConnection, __i18n.toastTypeError);
				}
			}
		}
	}

	ScheduleService.scheduleByClinics(clinicIds, payload, sFunc, fFunc);
}



/**
 * Sets `data-qa` tags for a random cell for automated tests purposes.
 *
 * @param {String} sectorId ID of a sector.
 */
function setRandomCellForTest(sectorId) {
	var requestedTableToFill = getTableFromSectorId(sectorId);
	var table = requestedTableToFill.DataTable();
	var cells = table.cells('.takeRDV')[0];	// Array of cell with classe takeRDV, choose ramdom one.

	if (cells.length) {
		var cell = cells[Math.floor(Math.random() * cells.length)];

		if (cell !== undefined) { // Inject tags in testing cell.

			var testingCell = table.cell(cell.row, cell.column).node();

			$(testingCell).attr('data-qa', 'schedule-take-rdv-' + sectorId + '-' + (cell.row + 1) + '-' + (cell.column + 1));
			$(testingCell).attr('data-qa-clinic-description', requestedTableToFill.find('th').eq(cell.column).attr('data-clinic-description'));
			$(testingCell).attr('data-qa-date-time', moment(requestedTableToFill.find('tr').eq(cell.row + 1).children('td:first').children('.realDate-inCell').text()).format(dateFormat[__i18n.locale].longDateFormatWithTime));
			$(testingCell).attr('data-qa-date', moment(requestedTableToFill.find('tr').eq(cell.row + 1).children('td:first').children('.realDate-inCell').text()).format(dateFormat[__i18n.locale].longDateFormat));
		}
	}
}

/**
 * Displays the exclusions if any needs to be displayed.
 *
 * @param {String} sectorId ID of a sector.
 * @param {Object} schedule Schedule for a sector.
 */
function displayExclusions(sectorId, schedule) {
	for (var i = 0; i < schedule.length; i++) {
		var currentExclusionBlocs = schedule[i].exclusionBlocs;
		var currentClinicId = schedule[i].placeId;
		var clinicColSelector = '#rdv-clinic-' + sectorId + '-' + currentClinicId;

		if (currentExclusionBlocs.length >= 1) {
			var exclusionMessage = getExclusionMessage(currentExclusionBlocs);
			// Set indicator with proper values.
			$(clinicColSelector).children('.clinic-exclusion-content').attr('data-content', exclusionMessage);
			toggleVisibility(true, $(clinicColSelector).children('.clinic-exclusion-content'));
		} else {
			toggleVisibility(false, $(clinicColSelector).children('.clinic-exclusion-content'));
		}
	}
}

/**
 * Displays the clinic's exclusions.
 *
 * @param {[object]} schedule The current schedule being displayed.
 * @param {string} containerSelector Selector of the container of the exclusion icon.
 */
function displayClinicExclusions(schedule, containerSelector) {
	for (var i = 0; i < schedule.length; i++) {
		var currentExclusionBlocs = schedule[i].exclusionBlocs;
		var currentClinicId = schedule[i].placeId;
		var clinicColSelector = $(containerSelector).find('#rdv-clinic-' + currentClinicId);

		if (currentExclusionBlocs.length >= 1) {
			var exclusionMessage = getExclusionMessage(currentExclusionBlocs);

			$(clinicColSelector).children('.clinic-exclusion-content').attr('data-content', exclusionMessage);
			toggleVisibility(true, $(clinicColSelector).children('.clinic-exclusion-content'));
			$(containerSelector + ' .popovers').popover();
		} else {
			toggleVisibility(false, $(clinicColSelector).children('.clinic-exclusion-content'));
		}
	}
}

/**
 * Build the exclusion block message for a specified bloc
 *
 * @param {Object} currentExclusionBlocs the full exclusionBlocs content of the clinic
 */
function getExclusionMessage(currentExclusionBlocs) {
	// Gather all needed resources for all exclusion blocs related to the pathology.
	var neededResources = [];

	for (var j = 0; j < currentExclusionBlocs.length; j++) {
		if (currentExclusionBlocs[j].neededRessources != null) {
			for (var k = 0; k < currentExclusionBlocs[j].neededRessources.length; k++) {
				neededResources.push(currentExclusionBlocs[j].neededRessources[k]);
			}
		}
	}

	var exclusionMessage = "";

	if (neededResources.length !== 0) {
		exclusionMessage =
			__i18n.excludedPathoMessage + '<br />' +
			__i18n.missingResources + '<b>' + neededResources.join(', ') + '</b>';
	} else {
		exclusionMessage =
			__i18n.excludedPathoMessage + '<br /><b>' +
			__i18n.genericMissingResources + '</b>';
	}
	return exclusionMessage;
}

/**
 * Clear the tooltips on leave
 * @param {String} selector of schedule table.
 */
function handleMouseLeave(selector) {
	var appointmentClasses = '.goingRDV, .waitingRDV, .seenRDV, .absentRDV, .returnedRDV';
	// When user's mouse leaves cell.
	$(selector).on('mouseleave', appointmentClasses, function () {
		// Check for classes,in case tooltip stays attach to cell.
		$(".tooltip, .fade, .top,.in").tooltip('hide')
	});
}


/*
	Handle take appointment section.
*/


/**
 * Handles a click to take an appointment.
 */
function handleTakeRdvClick(customFailFunction) {
	$('table').on('click', '.takeRDV', function (e) {
		e.preventDefault();

		var clickedCell = this;
		var selectedDate = new Date($(clickedCell).closest('tr').children('td:first').children('.realDate-inCell').text().replace(/\s/g, ''));
		var selectedClinicId = $(clickedCell).attr('place-id')
		var isTimeSlotSoftLocked = $(clickedCell).children('i').hasClass('fa-unlock-alt');
		var isPhoneAppointment = $(clickedCell).children('i').hasClass('phoneAppointmentIcon');

		displayModalTakeRdv(clickedCell, selectedDate, selectedClinicId, isTimeSlotSoftLocked, isPhoneAppointment, customFailFunction, function () {});
	});
}


function displayModalTakeRdv(clickedCell, selectedDate, selectedClinicId, isTimeSlotSoftLocked, isPhoneAppointment, customFailFunction, customCancelTakeRdv) {
	var proceedButtonClasses = 'btn-success schedule-modal-appointment-button-proceed' + (isTimeSlotSoftLocked ? ' disabled' : '');
	var takeRDVDialog = bootbox.dialog({
		title: __i18n.modalTakeRDVTitle,
		message: _getTakeRdvModalBody(selectedDate, selectedClinicId, isTimeSlotSoftLocked, isPhoneAppointment),
		buttons: {
			cancel: {
				label: __i18n.cancelBtn,
				className: "btn-default",
				callback: function () {
					customCancelTakeRdv();
					return;
				}
			},
			proceed: {
				label: __i18n.takeRDVBtn,
				className: proceedButtonClasses,
				callback: function () {
					return true;
				}
			}
		}
	});

	if ($(takeRdvModalProceedBtnSelector).hasClass('disabled')) {
		_fixScheduleModalRdvButtonProceedTooltip(true);
	}

	$(takeRdvModalProceedBtnSelector).attr('data-qa', 'schedule-modal-appointment-button-proceed');
	$(takeRdvModalProceedBtnSelector).parent().parent().children('.modal-header').children('.modal-title').attr('data-qa', 'schedule-modal-appointment-title-label');

	//cleanup clipboard
	takeRDVDialog.init(function () {
		$('.bootbox .schedule-modal-appointment-button-proceed').on('click', function (e) {
			copytext(' ', this);
			_getTakeRdvModalProceedButton(clickedCell, selectedClinicId, selectedDate, customFailFunction);
		});
	});
}

/**
 * Builds and returns the take appointment modal's body.
 *
 * @param {Date} selectedDate The selected date for the appointment.
 * @param {String} selectedClinicId The selected clinic's ID.
 * @param {Boolean} isSoftLock Represents whether the clicked slot is soft locked or not.
 * @param {Boolean} isPhoneAppointment Represents whether the clicked slot is a phone appointment.
 */
function _getTakeRdvModalBody(selectedDate, selectedClinicId, isSoftLock, isPhoneAppointment) {
	var selectedClinic = __clinics[selectedClinicId];
	var modalBody = $(takeRdvModalBodySelector).clone();
	var isCsstOnly = selectedClinic != null && selectedClinic.sisterClinicType === sisterClinicTypes.cnesst;
	var personalizedSpec = selectedClinic ? selectedClinic.personalizedSpecification : null;

	if (personalizedSpec) {
		$(modalBody).find(takeRdvModalSelectedPersonalizedSpecRowSelector + ' > p > strong').text(personalizedSpec);
	}

	$(modalBody).find(takeRdvModalSelectedPersonalizedSpecRowSelector).toggleClass('hidden', !personalizedSpec);
	$(modalBody).find(takeRdvModalSelectedCsstOnlyRowSelector).toggleClass('hidden', !isCsstOnly);
	$(modalBody).find(takeRdvModalRdvClinicTextSelector).text(selectedClinic != null ? selectedClinic.description : '');
	$(modalBody).find(takeRdvModalRdvDateTimeTextSelector).text(moment(selectedDate).format(dateFormat[__i18n.locale].longDateFormatWithTime));
	$(modalBody).find(takeRdvModalRdvComplaintTextSelector).text(__selectedComplaint.longName);
	$(modalBody).find(takeRdvModalSuspectedCovidWarningRowSelector).toggleClass('hidden', !__suspectedCovid);
	$(modalBody).find(takeRdvModalIsPhoneAppointmentRowSelector).toggleClass('hidden', !isPhoneAppointment);

	if (isSoftLock) {
		$(modalBody).find(takeRdvModalKnowPatientOnlyWarningRowSelector).removeClass('hidden');
		$(modalBody).find(takeRdvModalConfirmKnowPatientInputSelector).closest('label').addClass('custom-clickable');
		$(modalBody).find(takeRdvModalConfirmKnowPatientInputSelector).closest('div').addClass('custom-clickable');
		$(modalBody).find(takeRdvModalConfirmKnowPatientInputSelector).iCheck({
			checkboxClass: 'icheckbox_square-grey',
			increaseArea: '20%'
		});
		$(modalBody).find(takeRdvModalConfirmKnowPatientInputSelector).on('ifClicked', function (event) {
			var checked = !event.target.checked;
			$(takeRdvModalProceedBtnSelector).toggleClass('disabled', !checked);
			_fixScheduleModalRdvButtonProceedTooltip(!checked);
		});
	}

	// Set the data-qa tags for the automated tests.
	$(modalBody).find(takeRdvModalRdvClinicTextSelector).attr('data-qa', 'schedule-modal-appointment-label-clinic-name');
	$(modalBody).find(takeRdvModalRdvComplaintTextSelector).attr('data-qa', 'schedule-modal-appointment-label-complaint');
	$(modalBody).find(takeRdvModalRdvSuspectedCovidMsgSelector).attr('data-qa', 'schedule-modal-appointment-label-suspected-covid');
	$(modalBody).find(takeRdvModalRdvDateTimeTextSelector).attr('data-qa', 'schedule-modal-appointment-label-date-time');

	return modalBody;
}

/**
 * Builds and returns the callback of the take appointment modal's proceed button.
 *
 * @param {Object} clickedCell The clicked cell object (jQuery).
 * @param {String} selectedClinicId The selected clinic's ID.
 * @param {Date} selectedDate The selected date of the appointment.
 * @param {Function} customFailFunction A function that will be executed when the call fails.
 * @returns A function which represents the callback of the proceed button.
 */
function _getTakeRdvModalProceedButton(clickedCell, selectedClinicId, selectedDate, customFailFunction) {
	if ($(takeRdvModalProceedBtnSelector).hasClass('disabled')) {
		return;
	}

	if (clickedCell) {
		$('table').off('click', '.takeRDV');
		$(clickedCell).removeClass('takeRDV');
		$(clickedCell).addClass('confirmIcon');
		$(clickedCell).children("i").removeClass('fa-plus-square fa-unlock-alt');
		$(clickedCell).children("i").addClass('fa-spinner fa-pulse font-white');
	}

	var payload = {
		idClinic: selectedClinicId,
		date: moment(selectedDate).toISOString(),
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

	RdvService.takeRdv(payload, sFunc, customFailFunction);
}

/**
 * Handles the proceed button tooltip depending on wether the button is disabled or not.
 *
 * @param {Boolean} disabled Wether the button is disabled or not.
 */
function _fixScheduleModalRdvButtonProceedTooltip(disabled) {
	if (disabled) {
		setTooltip(takeRdvModalProceedBtnSelector, __i18n.takeRdvModalDisabledProceedButtonTooltip);
		$(takeRdvModalProceedBtnSelector).addClass('default');
	} else {
		$(takeRdvModalProceedBtnSelector).tooltip('destroy').removeClass('default');
	}
}

/**
 * Clinic with the required field to build it's schedule header.
 * @typedef {{ placeId: string, personalizedSpecification: string, name: string, appointmentType: string, ownPatientOnly: boolean, sisterClinicType: string, supportPandemic: boolean, isHome: boolean }} ClinicForHeader
 */

/**
 * Schedule with the required field to build a clinic' schedule header.
 * @typedef {{ exclusionsBlocs: Array }} ScheduleForHeader
 */

/**
 * Builds and returns a clinic's header schedule template.
 *
 * @param {ClinicForHeader} clinicInfos The informations of a clinic.
 * @param {ScheduleForHeader} clinicSchedule The informations of the schedule.
 * @param {boolean} isSuspectedCovid Wether the patient is COVID suspected or not (__COVID track__). - Needed for the _schedule global_ page. Should default to the PANDEMIC_MODE environement variable value if on another page.
 * @param {boolean} [isPandemicComplaint] _(Optional)_ Wether the current pathology is a pandemic one or not. Refer to `pandemicPathologies` in the _pages.js_ file for the list of pandemic pathologies. - Needed for the _schedule global_ page.
 * @returns {string} HTML tempheader template as a string.
 */
function getClinicHeaderTagsHtmlTemplate(clinicInfos, clinicSchedule, isSuspectedCovid, isPandemicComplaint) {
	var hasExclusionBlocs = clinicSchedule && clinicSchedule.exclusionBlocs && clinicSchedule.exclusionBlocs.length > 0;
	var isPhoneAppointment = (clinicInfos.appointmentType === __rdvTypes.PHONE_AT_TIME_OF_APPOINTMENT || clinicInfos.appointmentType === __rdvTypes.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE);
	var isOwnPatientOnly = clinicInfos.ownPatientOnly;
	var personalizedSpecification = clinicInfos.personalizedSpecification;
	var isSisterClinicCnesst = clinicInfos.sisterClinicType === sisterClinicTypes.cnesst;
	var isSupportPandemic = clinicInfos.supportPandemic;
	var isHome = clinicInfos.isHome;
	var template = "<h4 id='rdv-clinic-" + clinicInfos.placeId + "' class='clinic-name-th' style='font-weight: bold'>" + clinicInfos.name;

	if (hasExclusionBlocs) {
		var exclusionTemplate =
			'<span class="clinic-exclusion-content popovers hidden" data-container="body" data-trigger="hover" data-placement="bottom" data-html="true" data-content="' + __i18n.excludedPathoMessage + '" title="' + __i18n.scheduleExcludedPathoLabel + '">' +
			'<i class="fa fa-info-circle exclusion-indicator"></i>' +
			'</span>';

		template += exclusionTemplate;
	}

	template += "</h4>";

	if (isPhoneAppointment) {
		var phoneAppointmentTemplate = '<span class="clinic-phone-appointment">' + __i18n.commonSchedulePhoneAppointmentOnlyLabel + '</span>';

		template += phoneAppointmentTemplate;

		if (isOwnPatientOnly || personalizedSpecification || isSisterClinicCnesst || isSupportPandemic || isHome) {
			template += '<br>';
		}
	}

	if (isOwnPatientOnly) {
		var ownPatientOnlyTemplate = '<span class="clinic-own-patient">' + __i18n.scheduleOwnPatientOnlyLabel + '</span>';

		template += ownPatientOnlyTemplate;

		if (personalizedSpecification || isSisterClinicCnesst || isSupportPandemic || isHome) {
			template += '<br>';
		}
	}

	if (personalizedSpecification) {
		var specializedSpecTemplate = '<span class="clinic-personalized-spec">' + personalizedSpecification + '</span>';

		template += specializedSpecTemplate;

		if (isSisterClinicCnesst || isSupportPandemic || isHome) {
			template += '<br>';
		}
	}

	if (isSisterClinicCnesst) {
		var cnesstTemplate = '<span class="label label-cnesst" data-toggle="tooltip" data-placement="bottom" title="' + __i18n.scheduleCnesstTooltip + '">' + __i18n.commonCnesst + '</span>';

		template += cnesstTemplate;

		if (isSupportPandemic || isHome) {
			template += '<br>';
		}
	}

	if ((isSuspectedCovid || isPandemicComplaint) && (isSupportPandemic || isHome)) {
		var pandemicTemplate = '<span class="label label-pandemic" data-toggle="tooltip" data-placement="bottom" title="' + __i18n.schedulePandemicTooltip + '">' + __i18n.commonPandemic + '</span>';

		template += pandemicTemplate;
	}

	return template;
}
