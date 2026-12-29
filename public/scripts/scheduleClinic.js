/**
 * Client-side JavaScript for schedule page of a specific clinic.
 *
 * Requires a `__clinicIds` variable (string of clinicIds).
 */
var ScheduleClinic = function () {
	var MAX_DAYS_BEHIND = 3;

	/** jQuery selector for the schedule table. */
	var scheduleTableSelector = '#schedule-table';

	/** jQuery selector for the revert rdv status icon in the readonly schedule. */
	var readonlyTableRevertIconSelector = '.readonly-table-revert-icon';

	/** jQuery selector for the body of the change status modal. */
	var modalChangeStatusBodySelector = '#modal-change-status-body';

	/** jQuery selector for the appointment's reference number rdv of the change status modal. */
	var modalChangeStatusPatientIdSelector = '#modal-change-status-patient-id';

	/** jQuery selector for the appointment's date of the change status modal. */
	var modalChangeStatusDateSelector = '#modal-change-status-date';

	/** jQuery selector for the appointment's place creator label of the change status modal. */
	var modalChangeStatusPlaceCreatorSelector = '#modal-change-status-place-creator';

	/** jQuery selector for the appointment's complaint label of the change status modal. */
	var modalChangeStatusComplaintSelector = '#modal-change-status-complaint';

	/** jQuery selector for the appointment's suspected COVID label of the change status modal. */
	var modalChangeStatusCovidSelector = '#modal-change-status-covid';

	/** jQuery selector for the __Non final status appointments__ modal body template. */
	var nonFinalStatusApptBodyTemplateModalSelector = '#modal-end-day-appt-status-warning';

	/** jQuery selector for the appointment's table in the __Non final status appointments__ modal. */
	var modalBootboxApptTableSelector = '.bootbox table#modal-appt-table';

	/** jQuery selector for the date-picker group class. */
	var datePickerPreviewGroupSelector = '.date-picker-preview-date-group';

	/** jQuery selector for the date-picker-preview. */
	var datePickerPreviewSelector = '.date-picker-preview';

	/** Moment format string for rendez-vous' date. Used in status change dialog. */
	var RDV_DATE_FORMAT = dateFormat[__i18n.locale].longDateFormatWithTime;

	var _nonFinalStatusApptModalShownCount = 0;


	/*
		Utils section.
	*/

	/**
	 * Sets display for the current date.
	 *
	 * */
	function _setCurrentDate(previewDate) {
			$('.currentDate').text(' ' + __i18n.currentDate + moment(previewDate).locale(__i18n.specificLocale).format(dateFormat[__i18n.locale].longDateFormat));
		}

	/*
		Clinic table section.
	*/


	/**
	 * Builds the schedule table.
	 */
	function _initializeTable() {
		var amountOfClinics = __clinicIds.length;
		var table = $(scheduleTableSelector);
		var width = Math.floor((100 - TIME_COLUMN_WIDTH) / amountOfClinics).toString() + '%';
		var columns = buildColumnOptionsArray(amountOfClinics, table, true);
		var columnDefinitions = [{
			orderable: false,
			width: TIME_COLUMN_WIDTH + '%',
			createdCell: renderCell,
			targets: [0]
		}, {
			orderable: false,
			width: width,
			createdCell: renderCell,
			targets: '_all'
		}];

		table.dataTable({
			bFilter: false,
			bInfo: false,
			bPaginate: false,
			bSortable: false,
			ordering: false,
			language: {
				emptyTable: __i18n.dataLoading
			},
			columns: columns,
			columnDefs: columnDefinitions,
			autoWidth: false,
			headerCallback: _headerCallback
		});
	}

	/**
	 * Fetches the schedule and reloads the table on reception.
	 *
	 * @param {Boolean} hasSimpleDisplayControl Do injection for simple display.
	 * @param {Date} preview date.
	 */
	function _fillTable(hasSimpleDisplayControl, previewDate) {
		var payload = { nbrDays: 2 };
		if (previewDate){
			payload.previewDate = previewDate
		}
		var sFunc = function (data) {
			var clinicsHours = {
				start: getMinDate(data),
				stop: getMaxDate(data)
			};
			initTableWithTimeSlotClosed(clinicsHours, previewDate, hasSimpleDisplayControl);
			updateTablesWithScheduleForClinics(scheduleByClinicTableSelector, data, false, false);
			handleRevertAppointmentStatusIconClick();
			setRevertApptStatusIconTooltip();

			var currentDayData = data.map(function (clinic) {
				clinic.rdvs = clinic.rdvs.filter(function (slot) {
					return moment(slot.time).isSame(moment(), 'day');
				});

				return clinic;
			});
			var currentDayClosingHour = getMaxDate(currentDayData);

			_computeApptStatusWarningModalDisplay(currentDayClosingHour);
		};
		var fFunc = function (xhr) {
			if (xhr.status === 401) {
				return;
			}

			var clinicsHours = {
				start: getMinDate(data),
				stop: getMaxDate(data)
			};

			initTableWithTimeSlotClosed(clinicsHours, previewDate, hasSimpleDisplayControl);

			var response = xhr.responseJSON;

			if (!response) {
				toastr.error(__i18n.toastScheduleNoConnection, __i18n.toastTypeError);
			}
		};

		ScheduleService.scheduleByClinics(__clinicIds, payload, sFunc, fFunc);
	}

	/**
	 * Inits the clinics' table with closed time slots.
	 *
	 * @param {{ start: Number, stop: Number}} [hours] (Optional) Desired schedule start and stop hours.
	 * @param {String} previewDate, date from date picker
	 * @param {Boolean} hasSimpleDisplayControl, do injection for simple display
	 */
	function initTableWithTimeSlotClosed(hours, previewDate, hasSimpleDisplayControl) {
		var table = $(scheduleTableSelector).DataTable();
		var data = initEmptyScheduleForClinics(__clinicIds, { start: hours.start, stop: hours.stop, nbDays: 2 }, null, previewDate, __i18n.locale, __i18n.specificLocale, true, hasSimpleDisplayControl);

		table.clear().rows.add(data, true).draw();
	}

	/*
		Table appointment click events section.
	*/


	/**
	 * Sets up table event handling.
	 */
	function _handleTableApptClickEvents() {
		_handleGoingRdvClickEvent();
		_handleWaitingRdvClickEvent();
		_handleSeenRdvClickEvent();
		handleMouseLeave(scheduleTableSelector);
		_handleAppointmentHoverEvent();
	}

	/**
	 * Request getRdvById then render popover.
	 *
	 * @param {string} patientId.
	 * @param {selector} cell, cell on which we display the popover.
	 */
	function _displayAppointmentPopover(patientId, cell) {
		// Do not display if mouse already left.
		if (!$(cell).is(':hover')) {
			return;
		}

		var sFunc = function (data) {
			// Create popover menu.
			$(cell).popover({
				animation: true,
				trigger: 'manual',
				container: 'body',
				html: true,
				placement: 'top',
				title: __i18n.appointmentInfoTitle,
				content: function () {
					return (data.suspectedCovid ? '<p class="margin-top-0 label label-pandemic">' + __i18n.commonPandemic + '</p>' : '') +
						(data.suspectedCovid ? '<p class="margin-bottom-10"><strong>' : '<p class="margin-top-0 margin-bottom-10"><strong>') + __i18n.refNumber + '</strong> ' + patientId + '</p>' +
						'<p class="margin-bottom-10"><strong>' + __i18n.placeCreator + '</strong> ' + data.placeCreatorDescription + '</p>' +
						'<p class="margin-bottom-10"><strong>' + __i18n.complaint + '</strong> ' + ((__i18n.specificLocale === "en-ca" || __i18n.specificLocale === "fr-ca") ? data.complaintNames[__i18n.locale] : data.complaintNames[__i18n.specificLocale]) + '</p>';
				}
			});

			$(cell).popover('show');
		}

		// Error handling.
		var fFunc = function (xhr) {
			var response = xhr.responseJSON;
			if (!response) {
				toastr.error(response.message, response.type);
			}
		}

		RdvService.getRdvById(patientId, sFunc, fFunc);
	}

	/**
	 * Handles the hover events on the _Going RDV_ appointment cells.
	 */
	function _handleAppointmentHoverEvent() {
		var appointmentClasses = '.goingRDV, .waitingRDV, .seenRDV, .absentRDV, .returnedRDV';

		$(scheduleTableSelector).on('mouseenter', appointmentClasses, function () {

			// Making shallow copy of function's context to be used in timeout.
			var cell = this;

			var patientId = $(cell).closest('td').find('.div-wrapper > .idPatient-inCell').text();

			// Only execute after 0.5 second as to not query the backend too many times in a row without the user really wanting it.
			setTimeout(_displayAppointmentPopover, 500, patientId, cell);
		});

		// When user's mouse leaves cell.
		$(scheduleTableSelector).on('mouseleave', appointmentClasses, function () {
			// Check for classes,in case popover stays attach to cell.
			$(".popover, .fade, .top,.in").popover('hide')
		});
	}

	/**
	 * Handles a click on a _Going RDV_ appointment cell. Possible appointment status change :
	 * - _going_ to _arrived_
	 * - _going_ to _cancelled_
	 */
	function _handleGoingRdvClickEvent() {
		$(scheduleTableSelector).on('click', '.goingRDV', function (e) {
			e.preventDefault();

			var patientId = $(this).closest('td').find('.div-wrapper > .idPatient-inCell').text();
			var date = moment(
				$(this).closest('tr').children('td:first').children('.realDate-inCell').text()
			).format(RDV_DATE_FORMAT);
			var availableButtons = {
				absentRdv: {
					label: __i18n.statusCanceled,
					className: 'red',
					callback: function () {
						_changeRdvStatus(patientId, 'cancelled');
					}
				},
				waitingRdv: {
					label: __i18n.statusArrived,
					className: 'yellow-saffron',
					callback: function () {
						_changeRdvStatus(patientId, 'arrived');
					}
				}
			};

			displayStatusChangeDialog(patientId, date, availableButtons);
		});
	}

	/**
	 * Handles a click on a _Waiting RDV_ appointment cell. Possible appointment status change :
	 * - _waiting_ to _seen_
	 * - _waiting_ to _left_
	 */
	function _handleWaitingRdvClickEvent() {
		$(scheduleTableSelector).on('click', '.waitingRDV', function (e) {
			e.preventDefault();

			var patientId = $(this).closest('td').find('.div-wrapper > .idPatient-inCell').text();
			var date = moment(
				$(this).closest('tr').children('td:first').children('.realDate-inCell').text()
			).format(RDV_DATE_FORMAT);
			var availableButtons = {
				leftRdv: {
					label: __i18n.statusLeft,
					className: 'red',
					callback: function () {
						_changeRdvStatus(patientId, 'left');
					}
				},
				seenRdv: {
					label: __i18n.statusSeen,
					className: 'blue-hoki',
					callback: function () {
						_changeRdvStatus(patientId, 'seen');
					}
				}
			};

			displayStatusChangeDialog(patientId, date, availableButtons);
		});
	}

	/**
	 * Handles a click on a _Seen RDV_ appointment cell. Possible appointment status change :
	 * - _waiting_ to _returned_
	 */
	function _handleSeenRdvClickEvent() {
		$(scheduleTableSelector).on('click', '.seenRDV', function (e) {
			e.preventDefault();

			var patiendId = $(this).closest('td').find('.div-wrapper > .idPatient-inCell').text();
			var date = moment(
				$(this).closest('tr').children('td:first').children('.realDate-inCell').text()
			).format(RDV_DATE_FORMAT);
			var availableButtons = {
				returnedRdv: {
					label: __i18n.statusReturned,
					className: 'custom-colorReturned',
					callback: function () {
						_changeRdvStatus(patiendId, 'returned');
					}
				}
			};

			displayStatusChangeDialog(patiendId, date, availableButtons);
		});
	}

	/**
	 * Displays a status update dialog to the user for the specified appointment.
	 *
	 * @param {String} patientId Patient ID.
	 * @param {String} date Appointment date (for display purposes).
	 * @param {Array} options Button definitions. Passed to _bootbox_. You don't have to specify
	 * `cancel` (but you can overwrite it).
	 */
	function displayStatusChangeDialog(patientId, date, options) {
		var sFunc = function (data) {
			var buttons = {
				cancel: {
					label: __i18n.cancelBtn,
					className: 'btn-default pull-left',
					callback: function () {
						return;
					}
				}
			};

			for (var key in options) {
				if (options.hasOwnProperty(key)) {
					buttons[key] = options[key];
				}
			}

			var message = $(modalChangeStatusBodySelector).clone();

			message.find(modalChangeStatusPatientIdSelector).text(patientId);
			message.find(modalChangeStatusDateSelector).text(date);
			message.find(modalChangeStatusPlaceCreatorSelector).text(data.placeCreatorDescription);
			message.find(modalChangeStatusComplaintSelector).text((__i18n.specificLocale === "en-ca" || __i18n.specificLocale === "fr-ca") ? data.complaintNames[__i18n.locale] : data.complaintNames[__i18n.specificLocale]);
			message.find(modalChangeStatusCovidSelector).toggleClass('display-none', !data.suspectedCovid);

			bootbox.dialog({
				title: __i18n.changeStatusTitle,
				message: message,
				buttons: buttons,
				size: 'medium'
			});
		}
		var fFunc = function (xhr, status, error) { }

		RdvService.getRdvById(patientId, sFunc, fFunc);
	}

	/**
	 * Updates an appointment status.
	 *
	 * @param {String} patientId Patient ID.
	 * @param {String} newStatus New appointment status.
	 */
	function _changeRdvStatus(patientId, newStatus) {
		var payload = {
			idPatient: patientId,
			newStatus: newStatus
		};
		var sFunc = function (data) {
			var message = data.message;
			var type = data.type;

			toastr.success(message, type);
			_fillTable(false, $(datePickerPreviewSelector).val())
		}
		var fFunc = function (xhr) {
			if (xhr.status !== 401) {
				_fillTable(false, $(datePickerPreviewSelector).val())
			}
		}

		RdvService.changeRdvStatus(payload, sFunc, fFunc);
	}


	/*
		Revert appointment section.
	*/


	/**
	 * Handles the clicks on the revert appointment status icon.
	 * Upon clicking, it shows a modal asking if the action is definitive.
	 */
	function handleRevertAppointmentStatusIconClick() {
		$(readonlyTableRevertIconSelector).on('click', function (e) {
			e.stopPropagation();

			var idPatient = $(this).siblings('.div-wrapper').children('.idPatient-inCell').text();

			showRevertApptStatusModal(idPatient);
		});
	}

	/**
	 * Sets a tooltip for the revert appointment status icon in the schedule.
	 */
	function setRevertApptStatusIconTooltip() {
		setTooltip(readonlyTableRevertIconSelector, __i18n.revertRdvStatusTooltip, 'left');
	}

	/**
	 * Shows a modal which asks the user if he really wants to revert the rdv's status.
	 *
	 * @param {String} idPatient Reference number of the appointment.
	 */
	function showRevertApptStatusModal(idPatient) {
		var sFunc = function (data) {
			var message = __i18n.confirmationRevertRdvStatus;

			message = message.replace('%current', data.currentStatus);
			message = message.replace('%previous', data.revertedStatus);

			var buttons = {
				yes: {
					label: __i18n.yesLabelBtn,
					className: 'btn green-haze pull-right',
					callback: function () {
						revertRdvStatus(idPatient);
						return;
					}
				},
				no: {
					label: __i18n.noLabelBtn,
					className: 'btn-default pull-left',
					callback: function () {
						return;
					}
				}
			};

			bootbox.dialog({
				title: __i18n.changeStatusTitle,
				message: message,
				buttons: buttons
			});
		}
		var fFunc = function (xhr) { }

		RdvService.getRevertRdvStatus(idPatient, "", sFunc, fFunc);
	}

	/**
	 * Calls the BE to revert an appointment' status.
	 *
	 * @param {String} idPatient Appointment's reference number.
	 */
	function revertRdvStatus(idPatient) {
		var payload = { idPatient: idPatient };
		var sFunc = function (data) {
			var msg = __i18n.toastrMsgRdvStatusReverted;

			msg = msg.replace('%s', data.oldStatus);
			msg = msg.replace('%t', data.revertedStatus);
			toastr.success(msg, __i18n.toastrTitleLabel);
			_fillTable(false, $(datePickerPreviewSelector).val())
		}
		var fFunc = function () { }

		RdvService.revertRdvStatus(payload, sFunc, fFunc);
	}


	/*
		Non final status appointments modal section.
	*/


	/**
	 * Non final status (`taken` or `arrived`) appointments to be displayed.
	 * @typedef {[{ displayTime: string, patientId: string, status: string }]} NonFinalStatusAppointments
	 */

	/**
	 * Computes whether or not to show the __Non final status appointments_ modal.
	 *
	 * @param {Moment} closingHour Time of the last slot before the last closing hour of the clinics.
	 */
	function _computeApptStatusWarningModalDisplay(closingHour) {
		var currentTime = moment();
		var diff = currentTime.diff(closingHour, 'minutes', true);

		if (diff < 0 || diff >= 30) {
			return;
		}

		var appointments = _getNonFinalStatusAppointments();

		if (appointments.length === 0 || _nonFinalStatusApptModalShownCount > 0) {
			return;
		}

		_nonFinalStatusApptModalShownCount++;
		_showApptStatusWarningModal(appointments);
	}

	/**
	 * Builds and shows the __Non final status appointments_ modal.
	 *
	 * @param {NonFinalStatusAppointments} appointments List of appointments.
	 */
	function _showApptStatusWarningModal(appointments) {
		var modalBody = $(nonFinalStatusApptBodyTemplateModalSelector).clone(false).html();
		var formattedCurrentDate = moment().format(dateFormat[__i18n.locale].longDateFormatWithoutArticle);
		var modalTitle = __i18n.modalScheduleClinicApptStatusTitle + formattedCurrentDate;

		var b = bootbox.dialog({
			title: modalTitle,
			message: modalBody,
			buttons: {
				ok: {
					label: __i18n.commonOk,
					className: "btn-default btn-success",
					callback: function () {
						return;
					}
				}
			},
			size: 'large'
		});

		b.init(function () {
			_buildNonFinalStatusAppointmentsTable(appointments);
		});
	}

	/**
	 * Builds the table that is inside the __Non Final Status Appointments__ modal.
	 *
	 * @param {NonFinalStatusAppointments} appointments List of appointments.
	 */
	function _buildNonFinalStatusAppointmentsTable(appointments) {
		var $table = $(modalBootboxApptTableSelector);

		/**
		 * Renders the status of the appointment in the table.
		 * It is the function passed to the `createdCell` option of the `status` column.
		 *
		 * @param {node} td The `TD` node that has been created.
		 * @param {string} cellData The appointment' status.
		 * @param {NonFinalStatusAppointments} rowData Data of the whole row.
		 * @param {number} row Index of the row.
		 * @param {number} col Index of the column.
		 */
		function _renderStatusCell(td, cellData, rowData, row, col) {
			if (cellData === rdvStatus.TAKEN) {
				$(td).html('<i class="fa fa-cab" />');
				$(td).addClass('goingRDV');
			} else if (cellData === rdvStatus.ARRIVED) {
				$(td).html('<i class="fa fa-history" />');
				$(td).addClass('waitingRDV');
			}
		}

		var table = $table.DataTable({
			searching: false,
			lengthChange: false,
			ordering: false,
			language: __i18n.locale !== 'en' ? Object.create(window.DataTablesLanguage) : {},
			autoWidth: false,
			order: [
				[1, "desc"]
			],
			columns: [
				{ data: 'patientId' },
				{ data: 'displayTime' },
				{ data: 'status' }
			],
			columnDefs: [
				{
					createdCell: _renderStatusCell,
					targets: 2
				}
			]
		});

		table.clear().rows.add(appointments, true).draw();
	}

	/**
	 * Gets the appointments that have a _non-final_ status (`taken` or `arrived`).
	 *
	 * @returns {NonFinalStatusAppointments} List of appointments.
	 */
	function _getNonFinalStatusAppointments() {
		var table = $(scheduleTableSelector).DataTable();
		var currentDayDate = new Date().getDate();
		var appointments = [];

		table.rows().every(function (rowIdx, tableLoop, rowLoop) {
			var node = table.cell(rowIdx, 1).node();
			var rowData = this.data();

			// Only iterate through the rows of the current day.
			if (new Date(rowData.Time.date).getDate() !== currentDayDate) {
				return;
			}

			var displayTime = rowData.Time.displayTime;

			do {
				if ($(node).find('.idPatient-inCell').length > 0 && $(node).hasClass('goingRDV') || $(node).hasClass('waitingRDV')) {
					var patientId = $(node).find('.idPatient-inCell').text();

					appointments.push({
						displayTime: displayTime,
						patientId: patientId,
						status: $(node).hasClass('goingRDV') ? rdvStatus.TAKEN : rdvStatus.ARRIVED
					});
				}

				node = $(node).next();
			} while ($(node).length > 0);
		});

		return appointments;
	}


	/*
		Auto-refresh section.
	*/


	/**
	 * Sets an interval to automatically refresh the schedule display.
	 */
	function _setScheduleAutoRefresh() {
		setInterval(function () {
			_fillTable(false, $(datePickerPreviewSelector).val());
		}, SCHEDULE_REFRESH_INTERVAL);
	}


	/**
	 * Init handler for UI time pickers.
	 */
	var _handleDatePicker = function () {
		var minDate = moment().subtract(MAX_DAYS_BEHIND, 'days').format(dateFormat[__i18n.locale].shortDateFormat);
		var maxDate = moment().format(dateFormat[__i18n.locale].shortDateFormat);
		if ($(datePickerPreviewGroupSelector).datepicker){
			$(datePickerPreviewGroupSelector).datepicker({
				autoclose: true,
				rtl: false,
				language: __i18n.locale,
				orientation: "left",
				format: datePickerShortDateFormat,
				startDate: minDate,
				endDate:  maxDate
			}).on('changeDate', function(event) {
				_setCurrentDate($(datePickerPreviewSelector).val());
				_fillTable(false, $(datePickerPreviewSelector).val());
			});
			//init to maxdate, this will trigger a request to fill the current schedule
			$(datePickerPreviewSelector).val(maxDate);
			$(datePickerPreviewSelector).trigger('changeDate');
		}
	};

	return {
		init: function () {
			handleHelpModal();
			_initializeTable();
			_handleTableApptClickEvents();
			_setScheduleAutoRefresh();
			//fill request set through datepicker
			_handleDatePicker();
		}
	};
}();

$(document).ready(function () {
	ScheduleClinic.init();
});
