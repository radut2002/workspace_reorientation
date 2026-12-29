/**
 * Client-side JavaScript file for the resultats' management of the advanced statistics management page.
 *
 * Requires a `__i18n` object.
 * Requires a `__caseTypes` object.
 * Requires a `__apptDestination` object.
 * Requires a `__rdvTypes` object.
 * Requires a `__clinicsNameById` object.
 * Requires a `__userRole` object.
 * Requires a `__roleTypes` object.
 */
var AdvancedStatsResultController = function () {
	/** Threshold from which the appointment list button is disabled. */
	var APPT_LIST_THRESHOLD = 5000;

	var groupBy;

	var GROUP_BY = {
		DAY: 'day',
		WEEK: 'week',
		MONTH: 'month',
		APPOINTMENT_LIST: 'appointmentList'
	};

	var MOMENT_GROUP_BY_FORMATS = {
		'day': 'YYYY-MM-DD',
		'week': 'GGGG-WW',
		'month': 'YYYY-MM'
	};

	var AMENDMENT = {
		PUNCTUAL_OPENING: 'punctualOpening',
		PUNCTUAL_CLOSURE: 'punctualClosure',
		HOLIDAY: 'holiday',
		SERVICE: 'service',
		REOR_SERVICE: 'reor-service'
	};

	var BAD_SERVICE_OFFERING_RATIO_TRESHOLD = 0.5;
	var GOOD_SERVICE_OFFERING_RATIO_TRESHOLD = 0.8;

	var BAD_SERVICE_OFFERING_RATIO_CLASS = 'color-red';
	var OK_SERVICE_OFFERING_RATIO_CLASS = 'color-orange';
	var GOOD_SERVICE_OFFERING_RATIO_CLASS = 'color-green';


	/*
		Search button click based on the selected stats type.
	*/

	/**
	 * Handles a click on the _Search_ button for a _Redirection_ type.
	 * Descendent of the `_handleSearchButtonClick` function.
	 */
	function _handleAppointmentSearch() {
		_fetchStats(STATS_TYPES.REDIRECTION);
	}

	/**
	 * Handles a click on the _Search_ button for a _User_ type.
	 * Descendent of the `_handleSearchButtonClick` function.
	 */
	function _handleUserSearch() {
		_showDetailedResultsLoading();
		_showDetailedTablePanels();
		_fetchStats(STATS_TYPES.USER);
	}

	/**
	 * Handles a click on the _Search_ button for a _Complaint_ type.
	 * Descendent of the `_handleSearchButtonClick` function.
	 */
	function _handleComplaintSearch() {
		_showDetailedResultsLoading();
		_showDetailedTablePanels();
		_fetchStats(STATS_TYPES.COMPLAINT);
	}

	/**
	 * Handles a click on the _Search_ button for a _Schedule Modifications_ type.
	 * Descendent of the `_handleSearchButtonClick` function.
	 */
	function _handleScheduleModificationsSearch() {
		_fetchStats(STATS_TYPES.SCHEDULE_MODIFICATIONS);
	}

	/**
	 * Handles a click on the _Search_ button for a _Partner Health Professional_ type.
	 * Descendent of the `_handleSearchButtonClick` function.
	 */
	function _handleSchedulePartnerSearch() {
		_fetchStats(STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL);
	}

	/**
	 * Makes an AJAX call to the backend. It returns the good stats type results.
	 *
	 * @param {string} statsType Can take one of those three values : `redirection` , `user`, `complaint` or `scheduleModifications`.
	 */
	function _fetchStats(statsType) {
		var groupBy;

		switch (statsType.label) {
			case STATS_TYPES.REDIRECTION.label:
				groupBy = 'clinic';
				break;
			case STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label:
				groupBy = 'doctor';
				break;
			default:
				groupBy = '';
				break;
		}

		$.ajax({
			type: 'POST',
			url: statsType.url,
			headers: { 'x-csrf-token': $(CSRF_SELECTOR).attr('content') },
			data: JSON.stringify(_buildPayload(groupBy)),
			contentType: "application/json",
			dataType: 'json'
		}).done(function (data) {
			_handleFetchStatsData(statsType, data);
		}).fail(function (xhr) {
			$(searchButtonSelector).removeClass('disabled');
			AdvancedStatsCriteriaController.toggleSearchButtonSpinner();
			AdvancedStatsCriteriaController.handleSearchButtonClick();
			_resetResults();
			toggleVisibility(false, clinicResultRow);

			if (xhr.status !== 401) {
				var response = xhr.responseJSON;
				toastr.error(response.message, response.type);
			}
		});
	}

	/**
	 * Handles the data of the _Search_ AJAX call.
	 * It basically is the _success function_ of the AJAX call.
	 *
	 * @param {string} statsType Can take one of those three values : `redirection` , `user`, `complaint` or `scheduleModifications`.
	 * @param {Array} data The results by clinics.
	 */
	function _handleFetchStatsData(statsType, data) {
		toggleVisibility(true, bigResultPanel);
		// Enabling button since stats are fetched.
		$(searchButtonSelector).removeClass('disabled');
		AdvancedStatsCriteriaController.handleSearchButtonClick();

		_showDetailedResultsLoading(false);
		var resultType = "";
		var total = 0;

		switch (statsType.label) {
			case STATS_TYPES.REDIRECTION.label:
				total = _calculateSumRedirected(data);
				resultType = __i18n.redirections.toLowerCase();

				_displayRedirectionResults(data, total);
				_showRedirectionResultPanels();
				toggleVisibility(true, obtainAppointmentListButtonSelector);
				_computeGroupByButtonsStatus($(datePickerFromSelector).val(), $(datePickerToSelector).val());
				_setGroupByButtonsStatus(obtainAppointmentListButtonSelector, __i18n.appointmentListButtonDisabledTooltip, total > APPT_LIST_THRESHOLD);
				_handleGroupByButtons(statsType.label);
				break;
			case STATS_TYPES.USER.label:
				resultType = __i18n.usersLabel.toLowerCase();
				total = data.length;

				_buildDetailedTable(STATS_TYPES.USER.label, data, null, null);
				$('.portlet.light .dataTables_wrapper .dt-buttons').css('margin-top', '0px');	// Adjust «excel» button position.
				break;
			case STATS_TYPES.COMPLAINT.label:
				resultType = __i18n.tableHdrComplaint.toLowerCase();
				total = data.length;

				_buildDetailedTable(STATS_TYPES.COMPLAINT.label, data, null, null);
				$('.portlet.light .dataTables_wrapper .dt-buttons').css('margin-top', '0px');	// Adjust «excel» button position.
				break;
			case STATS_TYPES.SCHEDULE_MODIFICATIONS.label:
				var totalServiceOffering = _calculateSumServiceOffering(data);

				total = _calculateSumPunctuals(data);
				resultType = __i18n.punctualsLabel.toLowerCase();

				_displayScheduleModificationsResults(data, total, totalServiceOffering);
				_showScheduleModificationsResultPanels();
				toggleVisibility(false, obtainAppointmentListButtonSelector);
				_handleGroupByButtons(statsType.label, data);

				// For the toast display, combine the `total` and the `totalServiceOffering`.
				total += totalServiceOffering;
				break;
			case STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label:
				total = data.length ? data[0].count : 0;

				_displayPartnerResults(total);

				toggleVisibility(true, obtainAppointmentListButtonSelector);
				_setGroupByButtonsStatus(obtainAppointmentListButtonSelector, __i18n.appointmentListButtonDisabledTooltip, total > APPT_LIST_THRESHOLD);
				_computeGroupByButtonsStatus($(datePickerFromSelector).val(), $(datePickerToSelector).val());
				_handleGroupByButtons(statsType.label);

				break;
		}

		AdvancedStatsCriteriaController.toggleSearchButtonSpinner();

		if (total <= 1) {
			resultType = resultType.substring(0, resultType.length - 1);
		}

		toastr.success(__i18n.toastTotalResult + total + ' ' + resultType, __i18n.toastTypeSucces);
	}

	/**
	 * Shows the detailed table panel, clears its content and expands it.
	 */
	function _showDetailedTablePanels() {
		toggleVisibility(true, detailedTablesRowSelector);
		_clearDetailedResults();
		openPanels(detailedTablesPanelToggle);
	}

	/**
	 * Displays the appropriate pannels for the redirection results.
	 * Hides the detailed table panel, and expands the results panel.
	 */
	function _showRedirectionResultPanels() {
		toggleVisibility(true, redirectionsClinicResultContainerSelector);
		toggleVisibility(false, detailedTablesRowSelector, punctualsClinicResultContainerSelector);
		openPanels(resultsPanelToggle);
	}

	/**
	 * Displays the appropriate pannels for the schedule modifications results.
	 * Hides the detailed table panel, and expands the results panel.
	 */
	function _showScheduleModificationsResultPanels() {
		toggleVisibility(false, detailedTablesRowSelector, redirectionsClinicResultContainerSelector);
		toggleVisibility(true, punctualsClinicResultContainerSelector);
		openPanels(resultsPanelToggle);
	}

	/**
	 * Calculates the total amount of redirected patients.
	 *
	 * @param {Array} resultsByClinics Result that contains the id of the clinics and the
	 * amount of redirected patients for each of them. It is an array of `{ _id , count }`.
	 * @returns The total amout of redirected patients from all the given clinics.
	 */
	function _calculateSumRedirected(resultsByClinics) {
		var total = 0;

		for (var i = 0; i < resultsByClinics.length; i++) {
			total += resultsByClinics[i].count;
		}

		return total;
	}

	/**
	 * Calculates the total amount of schedule modifications (punctual openings, closures and holidays).
	 *
	 * @param {Array} resultsByClinic Result that contains the id of the clinics and the
	 * amount of schedule modifications.
	 * @returns The total amout of punctuals and holidays for all the given clinics.
	 */
	function _calculateSumPunctuals(resultsByClinic) {
		var total = 0;

		for (var i = 0; i < resultsByClinic.length; i++) {
			var clinic = resultsByClinic[i].detailedDaysForClinic;

			Object.keys(clinic).forEach(function (day) {
				total +=
					clinic[day].punctualClosures +
					clinic[day].punctualOpenings +
					(clinic[day].day === "holiday" ? 1 : 0);
			});
		}

		return total;
	}

	/**
	 * Calculates the total amount of service offering.
	 *
	 * @param {Array} resultsByClinic Result that contains the id of the clinics and the
	 * amount of schedule modifications.
	 * @returns The total amout of _Service Offering_ for all the given clinics.
	 */
	function _calculateSumServiceOffering(resultsByClinic) {
		var total = 0;

		for (var i = 0; i < resultsByClinic.length; i++) {
			var clinic = resultsByClinic[i].detailedDaysForClinic;

			Object.keys(clinic).forEach(function (day) {
				total += clinic[day].serviceOffering;
			});
		}

		return total;
	}


	/*
		Display simple results section.
	*/


	/**
	 * Displays the redirection results.
	 *
	 * @param {array} resultsByClinics Clinics' array containing the results.
	 * @param {number} total Total number of redirections.
	 */
	function _displayRedirectionResults(resultsByClinics, total) {
		for (var i = 0; i < resultsByClinics.length; i++) {
			$('#result_' + resultsByClinics[i]._id).text(resultsByClinics[i].count);
			$('#display-clinic-' + resultsByClinics[i]._id).show();
		}

		toggleVisibility(false, punctualTotalScheduleModsContainerSelector);
		toggleVisibility(true, punctualTotalPatientContainerSelector);

		$(resultTotalTextSelector).text(total);
		$(resultTotalLabelSelector).text(__i18n.patientsLabelSubTitle);

		$.each($(sectorSectionSelector), function (index, element) {
			var areAllDisplayNone = true;

			$(element).children('[id^=display-clinic-]').each(function (index, elem) {
				if ($(elem).css('display') !== 'none') {
					areAllDisplayNone = false;

					return false;
				}
			});

			if (areAllDisplayNone) {
				$(element).append('<h4 class="no-clinic-visible-label bold" style="width: 125px; text-align: center;"> &mdash; </h4>');
			}
		});

		_showGroupByButtons(total !== 0);
		_showDetailedResultsPanel(false);
	}

	/**
	 * Displays the results of the _Schedule Modifications_ stats.
	 *
	 * @param {Array} resultsByClinics Results by clinic.
	 * @param {Number} total The total amout of punctuals and holidays for all the given clinics.
	 * @param {Number} totalServiceOffering The total amout of _Service Offering_ for all the given clinics.
	 */
	function _displayScheduleModificationsResults(resultsByClinics, total, totalServiceOffering) {
		for (var i = 0; i < resultsByClinics.length; i++) {
			var punctualClosures = 0;
			var punctualOpenings = 0;
			var holidays = 0;
			var numberOfRdvs = 0;
			var serviceOffering = 0;
			var baseServiceOffering = 0;

			Object.keys(resultsByClinics[i].detailedDaysForClinic).forEach(function (idx) {
				var day = resultsByClinics[i].detailedDaysForClinic[idx];

				punctualClosures += day.punctualClosures;
				punctualOpenings += day.punctualOpenings;
				holidays += (day.day === "holiday" ? 1 : 0);
				serviceOffering += day.serviceOffering;
				baseServiceOffering += day.baseServiceOffering;
				numberOfRdvs += day.numberOfRdvs;
			});

			$('#result_' + resultsByClinics[i].clinicId + '-punctual-closures').text(punctualClosures);
			$('#result_' + resultsByClinics[i].clinicId + '-punctual-openings').text(punctualOpenings);
			$('#result_' + resultsByClinics[i].clinicId + '-holidays').text(holidays);
			$('#result_' + resultsByClinics[i].clinicId + '-service').text(serviceOffering + '/' + baseServiceOffering);
			$('#result_' + resultsByClinics[i].clinicId + '-reor-service').text(numberOfRdvs + '/' + serviceOffering);
			$('#display-clinic-' + resultsByClinics[i].clinicId + '-punctual-closures').show();
			$('#display-clinic-' + resultsByClinics[i].clinicId + '-punctual-openings').show();
			$('#display-clinic-' + resultsByClinics[i].clinicId + '-holidays').show();
			$('#display-clinic-' + resultsByClinics[i].clinicId + '-service').show();
			$('#display-clinic-' + resultsByClinics[i].clinicId + '-reor-service').show();
		}

		toggleVisibility(true, punctualTotalScheduleModsContainerSelector);
		toggleVisibility(false, punctualTotalPatientContainerSelector);

		$(resultTotalModsSelector).text(total);
		$(resultTotalSlotsSelector).text(totalServiceOffering)

		$.each($(sectorSectionSelector), function (index, element) {
			var areAllDisplayNone = true;

			$(element).children('[id^=display-clinic-]').each(function (index, elem) {
				if ($(elem).css('display') !== 'none') {
					areAllDisplayNone = false;

					return false;
				}
			});

			if (areAllDisplayNone) {
				$(element).append('<h4 class="no-clinic-visible-label bold" style="width: 125px; text-align: center;"> &mdash; </h4>');
			}
		});

		// Shows groupBy buttons if any results are higher than 0.
		var hasSomeResult = resultsByClinics.some(function (results) {
			return Object.keys(results).filter(function (result) { return result !== '_id' }).some(function (punctualType) {
				return results[punctualType] !== 0;
			});
		});

		// Display the "group by" buttons only if there are items in the result.
		_showGroupByButtons(hasSomeResult);
		// Hides the "detailed tables" section in case it was shown for a previous search.
		_showDetailedResultsPanel(false);
	}

	/**
	 * Displays the _partner health professional_ results.
	 *
	 * @param {number} total Total number of redirections.
	 */
	function _displayPartnerResults(total) {
		$(resultTotalTextSelector).text(total);
		$(resultTotalLabelSelector).text(__i18n.patientsLabelSubTitle);

		_showGroupByButtons(total !== 0);
		_showDetailedResultsPanel(false);

		toggleVisibility(false, punctualTotalScheduleModsContainerSelector);
		toggleVisibility(true, punctualTotalPatientContainerSelector);
	}


	/*
		Result clearing section.
	*/


	/**
	 * Clears the results' section.
	 * - Resets all the previous data (results and detailed results).
	 * - Hides the results panels.
	 * - Closes the results panel.
	 * - Resets and hides the group by buttons.
	 */
	function _clearResults() {
		_resetResults();
		_clearDetailedResults();
		toggleVisibility(false, bigResultPanel, deprecatedComplaintAdviceMsgRowSelector, userWarningMessageRowSelector);
		closePanels(wholeResultsPanelToggle);
		$(groupByButtonSelector).removeClass('active');
		_showGroupByButtons(false);
		$(groupByButtonSelector).off('click');
	}

	function _resetResults() {
		$.each($('[id^=result_]'), function (index, element) {
			$(element).text("-");
		});
		$.each($('[id^=display-clinic-]'), function (index, element) {
			$(element).hide();
		});
		$.each($('.no-clinic-visible-label'), function (index, element) {
			$(element).remove();
		});
		$(resultTotalTextSelector).text('-');
		$(resultTotalModsSelector).text('-');
		$(resultTotalSlotsSelector).text('-');
	}


	/*
		Group by buttons section.
	*/


	/**
	 * Handles a click on the _Group By_ buttons.
	 *
	 * @param {string} statsTypeLabel The currently selected stats type label.
	 * @param {array=} scheduleModificationsData (Optional) The schedule modifications list.
	 */
	function _handleGroupByButtons(statsTypeLabel, scheduleModificationsData) {
		$(groupByButtonSelector).on('click', function (evt) {
			// If a search is already happening, the `#detailed-tables-loading` has the class `hidden`.
			if ($(this).hasClass('disabled') || !$('#detailed-tables-loading').hasClass('hidden')) {
				return;
			}

			var dateFrom = $(datePickerFromSelector).val();
			var dateTo = $(datePickerToSelector).val();
			var isDetailedTablesRowHidden = $(detailedTablesRowSelector).hasClass('hidden');
			groupBy = $(this).data('groupBy');

			if (
				(groupBy === GROUP_BY.DAY && _isDateIntervalGreaterTo(dateFrom, dateTo, 'months', 3)) ||
				(groupBy === GROUP_BY.WEEK && _isDateIntervalGreaterTo(dateFrom, dateTo, 'months', 13)) ||
				(groupBy === GROUP_BY.APPOINTMENT_LIST && parseInt($(resultTotalTextSelector).text()) > APPT_LIST_THRESHOLD)
			) {
				return;
			}

			closePanels(resultsPanelToggle);
			_clearDetailedResults();
			_showDetailedResultsPanel();
			_setDetailedResultsPanelSubtitle(groupBy);

			if (statsTypeLabel === STATS_TYPES.SCHEDULE_MODIFICATIONS.label) {
				$(detailedPunctualNavTabsSelector).off();
				_fetchScheduleModificationsDetailedResults(groupBy, scheduleModificationsData);

				if (isDetailedTablesRowHidden) {
					var amendment = $('#detailed-scehdule-mods-result-nav-tabs li.active').children('a').attr('amendment');

					$(detailedPunctualNavTabsSelector + ' a[amendment="' + amendment + '"]').click();
				} else {
					$(detailedPunctualNavTabsSelector + '.active a').click();
				}
			} else {
				$(groupByButtonSelector).off('click');
				_showDetailedResultsLoading();
				_fetchDetailedResults(groupBy);
			}

			$(groupByButtonSelector).removeClass('active');
			$(this).blur();
			$(this).addClass('active');
		});
	}

	/**
	 * Shows (or hides) the "Group by" buttons row.
	 *
	 * @param {boolean} visibility A boolean indicating if the buttons should be visible. Optional, defaults to `true`.
	 */
	function _showGroupByButtons(visibility) {
		if (visibility == null) {
			visibility = true;
		}

		toggleVisibility(visibility, groupByButtonsRow);
		toggleVisibility(visibility, appointmentListButtonRowSelector);
	}

	/**
	 * Computes the state of the _from_ and _to_ dates.
	 *
	 * @param {string} dateFrom "From" date as a string.
	 * @param {string} dateTo "To" date as a string.
	 */
	function _computeGroupByButtonsStatus(dateFrom, dateTo) {
		var statsType = AdvancedStatsCriteriaController.getSelectedStatsType();
		var statsTypeLabel = statsType ? statsType.label : '';
		var groupByDayDuration = 0;
		var groupByDayTooltipeMsg = '';
		var groupByweeksDuration = 0;
		var groupByweeksMeasurement = '';
		var groupByWeeksTooltipMsg = '';

		if (statsTypeLabel === STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label) {
			groupByDayDuration = 1;
			groupByDayTooltipeMsg = __i18n.groupByDayButtonOverOneMonthTooltip;

			groupByweeksMeasurement = 'weeks';
			groupByweeksDuration = 12;
			groupByWeeksTooltipMsg = __i18n.groupByWeekButtonOver12WeeksTooltip;
		} else {
			groupByDayDuration = 3;
			groupByDayTooltipeMsg = __i18n.groupByDayButtonOverThreeMonthsTooltip;

			groupByweeksMeasurement = 'months';
			groupByweeksDuration = 13;
			groupByWeeksTooltipMsg = __i18n.groupByWeekButtonOver13MonthsTooltip;
		}

		_setGroupByButtonsStatus(groupByDayButtonSelector, groupByDayTooltipeMsg, _isDateIntervalGreaterTo(dateFrom, dateTo, 'months', groupByDayDuration));
		_setGroupByButtonsStatus(groupByWeekButtonSelector, groupByWeeksTooltipMsg, _isDateIntervalGreaterTo(dateFrom, dateTo, groupByweeksMeasurement, groupByweeksDuration));
	}

	/**
	 * Computes whether or not the _from_ and _to_ dates interval is greater or equal to a given duration.
	 *
	 * @param {string} dateFrom "From" date as a string.
	 * @param {string} dateTo "To" date as a string.
	 * @param {string} measurement Measurement of the duration.
	 * @param {number} duration Duration.
	 * @returns {boolean} Whether the condition is respected or not.
	 */
	function _isDateIntervalGreaterTo(dateFrom, dateTo, measurement, duration) {
		return moment(dateTo).endOf('day').diff(moment(dateFrom).startOf('day'), measurement, true) > duration;
	}

	/**
	 * Sets the status of the group by button.
	 *
	 * @param {string} selector A group by button.
	 * @param {string} message Message to be displayed in the tooltip.
	 * @param {boolean} isDisabled Whether the button should be disabled or not.
	 */
	function _setGroupByButtonsStatus(selector, message, isDisabled) {
		if (!isDisabled) {
			$(selector).tooltip('disable');
		} else {
			setTooltip(selector, message);
		}

		enableButtons(!isDisabled, selector);
	}


	/*
		Detailed result table section
	*/


	/**
	 * Removes the Detailed Results table from the DOM and hides the No Results row.
	 */
	function _clearDetailedResults() {
		$(detailedTablesContainer).empty();
		$(detailedPunctualClosuresTableContainerSelector).empty();
		$(detailedPunctualOpeningsTableContainerSelector).empty();
		$(detailedHolidaysTableContainerSelector).empty();
		$(detailedServiceTableContainer).empty();
		toggleVisibility(false, noResultsRowSelector);
	}

	/**
	 * Fetches detailed results (grouped data) from the back-end.
	 *
	 * @param {string} groupBy Grouping strategy.
	 */
	function _fetchDetailedResults(groupBy) {
		toggleVisibility(false, detailedPunctualTablesContainer, detailedTablesContainer);

		var statsType = AdvancedStatsCriteriaController.getSelectedStatsType();
		var statsTypeLabel = statsType.label;
		var url = ''

		if (groupBy === GROUP_BY.APPOINTMENT_LIST) {
			url = '/getAppointmentsList';
		} else {
			url = statsType.url;
		}

		var payload = _buildPayload(groupBy);

		$.ajax({
			type: 'POST',
			url: url,
			headers: { 'x-csrf-token': $(CSRF_SELECTOR).attr('content') },
			data: JSON.stringify(payload),
			contentType: "application/json",
			dataType: 'json'
		}).done(function (data) {
			_handleGroupByButtons(statsTypeLabel);
			_showDetailedResultsLoading(false);

			if (groupBy === GROUP_BY.APPOINTMENT_LIST) {
				_setAppointmentsListDetailedResult(data, payload.appointmentDestination);
				$('.detailed-table td').css('text-align', 'left');
			} else {
				_buildDetailedTable(statsTypeLabel, data, groupBy, null);
			}

			toggleVisibility(true, detailedTablesContainer);
			$('.portlet.light .dataTables_wrapper .dt-buttons').css('margin-top', '0px');	// Adjust «excel» button position.
		}).fail(function (xhr) {
			_handleGroupByButtons();

			if (xhr.status !== 401) {
				_showDetailedResultsLoading(false);
				_showDetailedResultsPanel(false);
				var response = xhr.responseJSON;
				toastr.error(response.message, response.type);
			}
		});
	}

	/**
	 * Fetches schedule modifications detailed results (grouped data) from the back-end.
	 *
	 * @param {String} groupBy Grouping strategy.
	 */
	function _fetchScheduleModificationsDetailedResults(groupBy, data) {
		$(detailedPunctualNavTabsSelector).on('click', function (e) {
			_clearDetailedResults();

			var amendment = $(e.target).attr('amendment');
			var resultGroupedBy = [];

			for (var day in data[0].detailedDaysForClinic) {
				var totalForPeriod = 0;
				var group = {
					"_id": day,
					totalBase: 0,
					totalService: 0
				};

				// Iterate through each clinic and retrieve the amendment for the `day`.
				for (var j = 0; j < data.length; j++) {
					switch (amendment) {
						case AMENDMENT.PUNCTUAL_OPENING:
							group[data[j].clinicId] = data[j].detailedDaysForClinic[day].punctualOpenings;
							totalForPeriod += data[j].detailedDaysForClinic[day].punctualOpenings;
							break;
						case AMENDMENT.PUNCTUAL_CLOSURE:
							group[data[j].clinicId] = data[j].detailedDaysForClinic[day].punctualClosures;
							totalForPeriod += data[j].detailedDaysForClinic[day].punctualClosures;
							break;
						case AMENDMENT.HOLIDAY:
							group[data[j].clinicId] = (data[j].detailedDaysForClinic[day].day === "holiday" ? 1 : 0);
							totalForPeriod += (data[j].detailedDaysForClinic[day].day === "holiday" ? 1 : 0);
							break;
						case AMENDMENT.SERVICE:
							group[data[j].clinicId] = {
								serviceOffering: data[j].detailedDaysForClinic[day].serviceOffering,
								base: data[j].detailedDaysForClinic[day].baseServiceOffering
							};
							totalForPeriod += data[j].detailedDaysForClinic[day].serviceOffering;
							group["totalBase"] += data[j].detailedDaysForClinic[day].baseServiceOffering;
							break;
						case AMENDMENT.REOR_SERVICE:
							group[data[j].clinicId] = {
								serviceOffering: data[j].detailedDaysForClinic[day].serviceOffering,
								numberOfRdvs: data[j].detailedDaysForClinic[day].numberOfRdvs
							};
							totalForPeriod += data[j].detailedDaysForClinic[day].numberOfRdvs;
							group["totalService"] += data[j].detailedDaysForClinic[day].serviceOffering;
							break;
					}
				}

				group["total"] = totalForPeriod;

				var periodId = moment(day).format(MOMENT_GROUP_BY_FORMATS[groupBy]);
				var period = resultGroupedBy.filter(function (p) { return p._id === periodId; })[0];

				if (period) {
					for (var key in period) {
						if (key !== "_id") {
							if (amendment === AMENDMENT.SERVICE) {
								if (key === 'total' || key === 'totalBase') {
									period[key] += group[key];
								} else {
									period[key].serviceOffering += group[key].serviceOffering;
									period[key].base += group[key].base;
								}
							} else if (amendment === AMENDMENT.REOR_SERVICE) {
								if (key === 'total' || key === 'totalService') {
									period[key] += group[key];
								} else {
									period[key].serviceOffering += group[key].serviceOffering;
									period[key].numberOfRdvs += group[key].numberOfRdvs;
								}
							} else {
								period[key] += group[key];
							}
						}
					}
				} else {
					delete group._id;

					var newPeriod = {
						_id: periodId
					};

					for (var key in group) {
						newPeriod[key] = group[key];
					}

					resultGroupedBy.push(newPeriod);
				}
			}

			_buildDetailedTable(STATS_TYPES.SCHEDULE_MODIFICATIONS.label, resultGroupedBy, groupBy, amendment);
			toggleVisibility(true, detailedPunctualTablesContainer);
			$('.portlet.light .dataTables_wrapper .dt-buttons').css('margin-top', '0px');	// Adjust "excel" button position.
		});
	}

	/**
	 * Returns the localized appointment type value of the given key.
	 *
	 * @param {String} key A key from the rdvType enum.
	 */
	function _getLocalizedRdvTypeLabelFromKey(key) {
		switch (key) {
			case __rdvTypes.REGULAR:
				return __i18n.detailedStatsAppointmentTypeRegularLabel;
			case __rdvTypes.REGULAR_POSSIBLE_PHONE:
				return __i18n.detailedStatsAppointmentTypeRegularPossiblePhoneLabel;
			case __rdvTypes.REGULAR_PERSONALIZED_INSTRUCTIONS:
				return __i18n.detailedStatsAppointmentTypeRegularPersonalizedInstructionsLabel;
			case __rdvTypes.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE:
				return __i18n.detailedStatsAppointmentTypePhoneFollowingLabel;
			case __rdvTypes.PHONE_PERSONALIZED_INSTRUCTIONS:
				return __i18n.detailedStatsAppointmentTypePhonePersonalizedInstructionsLabel;
			case __rdvTypes.PHONE_AT_TIME_OF_APPOINTMENT:
				return __i18n.detailedStatsAppointmentTypePhoneScheduledLabel;
			case __rdvTypes.OTHERS:
				return __i18n.detailedStatsAppointmentTypeOtherDirectivesLabel;
			default:
				return '-';
		}
	}

	/**
	 * Displays the __appointments list__ detailed results.
	 *
	 * @param {array} data Results from the BE.
	 * @param {string} appointmentDestination Appointment's destination (external or not).
	 */
	function _setAppointmentsListDetailedResult(data, appointmentDestination) {
		if (data == null || data.length === 0) return;

		// Dynamically build the table HTML markup.
		// First, the header row...
		var tableMarkup = [
			'<table class="detailed-table table table-striped table-hover table-bordered" style="width:100%;" id="appt-list-detailed-result">',
			'<thead><tr>',
			'<th>', __i18n.detailedStatsReferenceNumberLabel, '</th>',
			'<th>', __i18n.detailedStatsComplaintNameLabel, '</th>',
			'<th>', __i18n.detailedStatsAppointmentTimeTakenLabel, '</th>',
			'<th>', __i18n.detailedStatsAppointmentTimeLabel, '</th>',
			'<th>', __i18n.detailedStatsAppointmentStatusLabel, '</th>',
			'<th>', (appointmentDestination === 'partnerProfessionnal') ? __i18n.detailedStatsDoctorNameLabel : __i18n.detailedStatsClinicNameLabel, '</th>',
			'<th>', __i18n.detailedStatsSuspectedCovidLabel, '</th>',
			'<th>', __i18n.detailedStatsAppointmentTypeLabel, '</th>'
		];

		if (data.some(function (d) { return d.idCreator; })) {
			tableMarkup.push('<th>', __i18n.detailedStatsAppointmentCreatorLabel, '</th>');
		}

		tableMarkup.push('<th>', __i18n.detailedStatsAppointmentPlaceCreatorLabel, '</th>');
		tableMarkup.push('</tr></thead><tbody>');

		// Then the table body.
		for (var i = 0; i < data.length; i++) {
			var dataRow = data[i];
			tableMarkup.push('<tr><th>', dataRow.idPatient, '</th>');
			tableMarkup.push('<td>', dataRow.complaintName, '</td>');
			tableMarkup.push('<td>', moment(dataRow.timeTaken).format(dateFormat[__i18n.locale].shortDateTimeFormat).toString(), '</td>');

			if ((appointmentDestination === 'externalSystem' || appointmentDestination === 'partnerProfessionnal') && !dataRow.hasExternalAppointmentDateTime) {
				tableMarkup.push('<td>', __i18n.commonUndetermined, '</td>');
			} else {
				tableMarkup.push('<td>', moment(dataRow.rdvTime).format(dateFormat[__i18n.locale].shortDateTimeFormat).toString(), '</td>');
			}

			tableMarkup.push('<td>', __i18n.shortStatuses[dataRow.rdvStatus], '</td>');
			if (appointmentDestination !== 'partnerClinic') {
				if (appointmentDestination !== 'partnerProfessionnal') {
					tableMarkup.push('<td>', __i18n.commonUndetermined, '</td>');
				} else {
					tableMarkup.push('<td>', dataRow.doctorName, '</td>');
				}
			} else {
				tableMarkup.push('<td>', dataRow.clinicName, '</td>');
			}

			tableMarkup.push('<td>', __i18n[stringToLocalizedBoolean(dataRow.suspectedCovid)], '</td>');
			tableMarkup.push('<td>', _getLocalizedRdvTypeLabelFromKey(dataRow.appointmentType), '</td>');

			if (dataRow.idCreator) {
				tableMarkup.push('<td>', dataRow.idCreator, '</td>');
			}

			tableMarkup.push('<td>', dataRow.placeCreatorName, '</td>');
			tableMarkup.push('</tr>');
		}
		tableMarkup.push('</tbody></table>');

		var tableElement = $(tableMarkup.join(''));

		$(detailedTablesContainer).append(tableElement);

		var tableLanguage = {};
		if (__i18n.locale !== 'en') {
			tableLanguage = Object.create(window.DataTablesLanguage);
		}

		$(detailedTablesContainer + ' .detailed-table').DataTable({
			ordering: true,
			order: [[0, 'asc']],
			paging: true,
			lengthMenu: [25, 50, 100],
			searching: false,
			language: tableLanguage,
			dom: "<'row'<'col-sm-6'l><'col-sm-6'B>>" +
				"<'row'<'col-sm-12't>>" +
				"<'row'<'col-sm-4'i><'col-sm-8'p>>",
			buttons: [{
				extend: 'excel',
				text: __i18n.commonExport,
				className: 'btn green-jungle btn-outline',
				title: __i18n.groupType.appointmentList,
				exportOptions: {
					columns: ':visible'
				},
				customize: _customizeExport
			}],
			columnDefs: [],
			pagingType: "full_numbers"
		});
	}

	/**
	 * Add tooltips in the header of the table.
	 */
	function _addDatableHeaderTooltips() {
		setTooltip('#table-header-status-left', __i18n.leftStatusTooltip);
		setTooltip('#table-header-status-removed', __i18n.removedStatusTooltip);
		setTooltip('#table-header-redirected', __i18n.redirectedColumnHeader);
	}

	/**
	 * Computes the color class for a cell based on the ratio between the service
	 * offering and the base slots.
	 *
	 * @param {Number} serviceOffering The number of service offering for a cell.
	 * @param {Number} base The number of base schedule slots for a cell.
	 * @returns  {String} CSS class representing the color of the text for that cell.
	 */
	function _computeServiceOfferingCellDataColor(serviceOffering, base) {
		var ratio = serviceOffering / base;

		if (ratio < BAD_SERVICE_OFFERING_RATIO_TRESHOLD) {
			return BAD_SERVICE_OFFERING_RATIO_CLASS;
		} else if (ratio < GOOD_SERVICE_OFFERING_RATIO_TRESHOLD) {
			return OK_SERVICE_OFFERING_RATIO_CLASS;
		} else {
			return GOOD_SERVICE_OFFERING_RATIO_CLASS;
		}
	}

	/**
	 * Formats the date accordingly to the grouping.
	 * It adds the formatted date to the table markup, and also adds a sortable formatted date.
	 *
	 * @param {string} groupedBy Grouping.
	 * @param {string} nonFormattedDate Non formatted date.
	 * @param {array} tableMarkup Markup of the table.
	 */
	function _formatAndAddGroupedByAndSortableDate(groupedBy, nonFormattedDate, tableMarkup) {
		var localizedDateFormat = dateFormat[__i18n.locale], date;

		if (groupedBy === 'day') {
			date = moment(nonFormattedDate, 'YYYY-MM-DD')
			tableMarkup.push('<th>',
				date.format(localizedDateFormat.groupedByDaySortable), '</th><th>',
				date.format(localizedDateFormat.groupedByDay), '</th>'
			);
		} else if (groupedBy === 'week') {
			date = moment(nonFormattedDate, 'YYYY-WW');
			tableMarkup.push('<th>',
				date.format(localizedDateFormat.groupedByWeekSortable), '</th><th>',
				date.format(localizedDateFormat.groupedByWeek), '</th>'
			);
		} else {
			date = moment(nonFormattedDate, 'YYYY-MM');
			tableMarkup.push('<th>',
				date.format(localizedDateFormat.groupedByMonthSortable), '</th><th>',
				date.format(localizedDateFormat.groupedByMonth), '</th>'
			);
		}
	}

	/**
	 * Formats the date accordingly to the grouping and adds it to the table markup.
	 *
	 * @param {string} groupedBy Grouping.
	 * @param {string} nonFormattedDate Non formatted date.
	 * @param {array} tableMarkup Markup of the table.
	 */
	function _formatAndAddGroupedByDate(groupedBy, nonFormattedDate, tableMarkup) {
		var localizedDateFormat = dateFormat[__i18n.locale], date;

		if (groupedBy === 'day') {
			date = moment(nonFormattedDate, 'YYYY-MM-DD')
			tableMarkup.push('<th>', date.format(localizedDateFormat.groupedByDay), '</th>');
		} else if (groupedBy === 'week') {
			date = moment(nonFormattedDate, 'YYYY-WW');
			tableMarkup.push('<th>', date.format(localizedDateFormat.groupedByWeek), '</th>');
		} else {
			date = moment(nonFormattedDate, 'YYYY-MM');
			tableMarkup.push('<th>', date.format(localizedDateFormat.groupedByMonth), '</th>');
		}
	}

	/**
	 * Dynamically builds the detailed result table from grouped data.
	 *
	 * Amendment only in the case of schedule modifications.
	 * groupedBy only in the case of redirections and schedule modifications.
	 * 
	 * @param {string} statTypeLabel Type of stats to display.
	 * @param {array} data Data for the table.
	 * @param {string} [groupedBy] Grouping startegy used when `data` was generated.
	 * @param {string} [amendment] Amendment for schedule modifications.
	 */
	function _buildDetailedTable(statTypeLabel, data, groupedBy, amendment) {
		var isRedirectionStat = statTypeLabel === STATS_TYPES.REDIRECTION.label,
			isUserStat = statTypeLabel === STATS_TYPES.USER.label,
			isComplaintStat = statTypeLabel === STATS_TYPES.COMPLAINT.label,
			isScheduleModStat = statTypeLabel === STATS_TYPES.SCHEDULE_MODIFICATIONS.label,
			isPartnerProfessionalStat = statTypeLabel === STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label,
			tableMarkup = [],
			groupType = "";

		/* Data validation */

		if (data == null || data.length === 0) {
			toggleVisibility(true, noResultsRowSelector);

			return;
		}

		/* table header */

		var dataRow = data[0];
		var columns = [];

		if (groupedBy) {	// In the case of user and schedule modifications stats.
			groupType = __i18n.groupType[groupedBy];
			groupType = groupType.charAt(0).toUpperCase() + groupType.slice(1);
		}

		tableMarkup = ['<table class="detailed-table table table-striped table-hover table-bordered"><thead><tr>'];

		if (isRedirectionStat || isComplaintStat || isUserStat) {
			if (isRedirectionStat) {
				tableMarkup.push('<th>', __i18n.date, '</th><th>', groupType, '</th>');
			} else {
				tableMarkup.push(
					isUserStat ? '' : '<th> ID </th>',
					'<th>', isUserStat ? __i18n.tableHdrNormalizedName : __i18n.tableHdrComplaintNormalized, '</th>',
					'<th>', isUserStat ? __i18n.tableHdrName : __i18n.tableHdrComplaint, '</th>'
				);
			}

			for (var key in dataRow) {
				if (dataRow.hasOwnProperty(key) && key !== 'total' && key !== '_id' && !(isComplaintStat && key === 'complaint') && !(isComplaintStat && key === 'complaintId') && !(isUserStat && key === 'user')) {
					columns.push(key);
					var id;
					switch (key) {
						case rdvStatus.REMOVED:
							id = ' id="table-header-status-removed"';
							break;
						default:
							id = '';
							break;
					}
					tableMarkup.push('<th' + id + '>', __i18n.shortStatuses[key], '</th>');
				}
			}

			tableMarkup.push('<th id="table-header-redirected"><b>', __i18n.redirected, '</b></th>');
		} else if (isScheduleModStat) {
			tableMarkup.push(
				'<th>', __i18n.date, '</th>',
				'<th>', groupType, '</th>'
			);

			switch (amendment) {
				case AMENDMENT.PUNCTUAL_CLOSURE:
					tableMarkup.push('<th>', __i18n.punctualClosuresLabel, '</th>');
					break;
				case AMENDMENT.PUNCTUAL_OPENING:
					tableMarkup.push('<th>', __i18n.punctualOpeningsLabel, '</th>');
					break;
				case AMENDMENT.HOLIDAY:
					tableMarkup.push('<th>', __i18n.holidaysLabel, '</th>');
					break;
				case AMENDMENT.SERVICE:
					tableMarkup.push('<th>', __i18n.serviceOfferingLabel, '</th>');
					break;
				case AMENDMENT.REOR_SERVICE:
					tableMarkup.push('<th>', __i18n.redirections, '</th>');
					tableMarkup.push('<th>', __i18n.serviceOfferingLabel, '</th>');
					break;
			}

			for (var key in dataRow) {
				if (dataRow.hasOwnProperty(key) && key !== '_id' && key !== 'total' && key !== 'totalBase' && key !== 'totalService') {
					var clinicName = __clinicsNameById[key];
					columns.push(key);

					if (amendment === AMENDMENT.REOR_SERVICE) {
						tableMarkup.push('<th>' + clinicName + ' &#8211; ' + __i18n.redirections + '</th>')
						tableMarkup.push('<th>' + clinicName + ' &#8211; ' + __i18n.serviceOfferingLabel + '</th>')
						tableMarkup.push('<th>' + clinicName + ' &#8211; ' + __i18n.percentageLabel + '</th>')
					} else {
						tableMarkup.push('<th>', clinicName, '</th>');
					}
				}
			}
		} else if (isPartnerProfessionalStat) {
			tableMarkup.push(
				'<th>', __i18n.detailedStatsDoctorNameLabel, '</th>',
				'<th><b>', __i18n.sum, '</b></th>',
				'<th><b>', __i18n.average, '</b></th>'
			);

			columns = Object.keys(dataRow)
				.filter(function (key) { return key !== '_id' && key !== 'total'; })
				.sort(function (a, b) { return a === b ? 0 : a < b ? -1 : 1; });

			for (var index in columns) {
				_formatAndAddGroupedByDate(groupBy, columns[index], tableMarkup);
			}
		}

		tableMarkup.push('</tr></thead>');

		var sums = [],
			// Partner prof. is the only type having average and sum columns.
			columnOffset = (isPartnerProfessionalStat || isScheduleModStat && amendment === AMENDMENT.REOR_SERVICE) ? 1 : 0,
			columnsLength = (isScheduleModStat && amendment === AMENDMENT.REOR_SERVICE) ? columns.length * 3 : columns.length;

		for (var i = 0; i <= columnsLength + columnOffset; i++) {	// <= because of the total/average column that isn't in the columns variable.
			sums[i] = 0;
		}

		/* table body */

		tableMarkup.push('<tbody>');

		for (i = 0; i < data.length; i++) {
			dataRow = data[i];

			if (isRedirectionStat) {
				tableMarkup.push('<tr>');

				_formatAndAddGroupedByAndSortableDate(groupedBy, dataRow._id, tableMarkup);
			} else if (isUserStat) {
				var userName = dataRow.user.lastName + ', ' + dataRow.user.firstName;
				var userNameNormalized = normalize(userName);

				tableMarkup.push('<tr>');
				tableMarkup.push('<td>', userNameNormalized, '</td>');
				tableMarkup.push('<th>', dataRow.user.lastName, ', ', dataRow.user.firstName, '</th>');
			} else if (isComplaintStat) {
				var complaintName = dataRow.complaint;
				var complaintNameNormalized = normalize(complaintName);

				tableMarkup.push('<tr>');
				tableMarkup.push('<th>', dataRow.complaintId, '</th>');
				tableMarkup.push('<th>', complaintNameNormalized, '</th>');
				tableMarkup.push('<th', dataRow.complaintId === 1000 ? ' class="italic"' : '', '>', complaintName, '</th>');
			} else if (isScheduleModStat) {
				tableMarkup.push('<tr>');

				_formatAndAddGroupedByAndSortableDate(groupedBy, dataRow._id, tableMarkup);

				if (amendment === AMENDMENT.SERVICE) {
					tableMarkup.push('<td>', dataRow.total, '/', dataRow.totalBase, '</td>');
				} else if (amendment === AMENDMENT.REOR_SERVICE) {
					tableMarkup.push('<td>', dataRow.total, '</td>');	// The `total` field here represents the sum of appointment for the clinic.
					tableMarkup.push('<td>', dataRow.totalService, '</td>');
				} else {
					tableMarkup.push('<td>', dataRow.total, '</td>');
				}

				if (amendment === AMENDMENT.REOR_SERVICE) {
					sums[0] += dataRow.total;
					sums[1] += dataRow.totalService;
				} else {
					sums[0] += dataRow.total;
				}

				columns.forEach(function (c, ci) {
					if (amendment === AMENDMENT.REOR_SERVICE) {
						var numberOfRdvs = dataRow[c].numberOfRdvs;
						var serviceOffering = dataRow[c].serviceOffering;
						var percentage = serviceOffering > 0 ?
							((dataRow[c].numberOfRdvs / dataRow[c].serviceOffering) * 100).toFixed(1) : 0;

						tableMarkup.push('<td>' + numberOfRdvs + '</td>');
						tableMarkup.push('<td>' + serviceOffering + '</td>');
						tableMarkup.push('<td>' + percentage + '%</td>');

						sums[ci * 3 + 2] += numberOfRdvs;
						sums[ci * 3 + 3] += serviceOffering;
						sums[ci * 3 + 4] += percentage;
					} else if (amendment === AMENDMENT.SERVICE) {
						var colorClass = _computeServiceOfferingCellDataColor(dataRow[c].serviceOffering, dataRow[c].base);

						sums[ci + 1] += dataRow[c].serviceOffering;
						tableMarkup.push('<td class="', colorClass, '">', dataRow[c].serviceOffering, '/', dataRow[c].base, '</td>');
					} else {
						sums[ci + 1] += dataRow[c];
						tableMarkup.push('<td>', dataRow[c], '</td>');
					}
				});
				tableMarkup.push('</tr>');
			} else if (isPartnerProfessionalStat) {
				var average = Math.round(dataRow.total / columns.length * 100) / 100;
				sums[0] += dataRow.total;
				sums[1] += average;

				tableMarkup.push('<tr><th>', dataRow._id, '</th>');
				tableMarkup.push('<td>', dataRow.total, '</td>');
				tableMarkup.push('<td>', average.toFixed(2), '</td>');

				columns.forEach(function (date, index) {
					sums[index + 2] += dataRow[date];
					tableMarkup.push('<td>', dataRow[date], '</td>');
				});

				tableMarkup.push('</tr>');
			}

			if (isRedirectionStat || isUserStat || isComplaintStat) {
				sums[columns.length] += dataRow.total;
				columns.forEach(function (c, ci) {
					sums[ci] += dataRow[c];
					tableMarkup.push('<td>', dataRow[c], '</td>');
				});
				tableMarkup.push('<td>', dataRow.total, '</td>');
				tableMarkup.push('</tr>');
			}
		}

		tableMarkup.push('</tbody>');

		/* table footer */

		if (isComplaintStat) {
			tableMarkup.push('<tfoot><tr><th>&nbsp;</th><th>&nbsp;</th><th>', __i18n.sum, '</th>');
		} else if (isPartnerProfessionalStat) {
			tableMarkup.push('<tfoot><tr><th>', __i18n.sum, '</th>');
		} else {
			tableMarkup.push('<tfoot><tr><th>&nbsp;</th><th>', __i18n.sum, '</th>');
		}

		for (var i = 0; i < sums.length; i++) {
			if (i === 1 && isPartnerProfessionalStat) {
				tableMarkup.push('<th>', sums[i].toFixed(2), '</th>');
			} else if (isScheduleModStat && amendment === AMENDMENT.REOR_SERVICE && ((i - 2) % 3) === 2) {
				tableMarkup.push('<th>', '&#8212;', '</th>');
			} else {
				tableMarkup.push('<th>', sums[i], '</th>');
			}
		}

		if (isComplaintStat) {
			tableMarkup.push('</tr><tr><th>&nbsp;</th><th>&nbsp;</th><th>', __i18n.average, '</th>');
		} else if (isPartnerProfessionalStat) {
			tableMarkup.push('</tr><tr><th>', __i18n.average, '</th>');
		} else {
			tableMarkup.push('</tr><tr><th>&nbsp;</th><th>', __i18n.average, '</th>');
		}

		for (var i in sums) {
			if (isScheduleModStat && amendment === AMENDMENT.REOR_SERVICE && ((i - 2) % 3) === 2) {
				tableMarkup.push('<th>', '&#8212;', '</th>');
			} else {
				tableMarkup.push('<th>', (Math.round((sums[i] / data.length) * 100) / 100).toFixed(2), '</th>');
			}
		}

		tableMarkup.push('</tr></tfoot></table>');

		/* table building */

		var tableElement = $(tableMarkup.join(''));

		$(detailedTablesContainer).append(tableElement);

		var tableLanguage = __i18n.locale !== 'en' ? Object.create(window.DataTablesLanguage) : {};
		var columnDefs = [];
		var order = [];

		if (isComplaintStat) {
			columnDefs = [{
				targets: 0,
				visible: false
			}, {
				targets: 1,
				visible: false
			}, {
				targets: 2,
				orderData: [1]
			}];
		} else if (isPartnerProfessionalStat) {
			columnDefs = [];
		} else {
			columnDefs = [{
				targets: 0,
				visible: false
			}, {
				targets: 1,
				orderData: [0]
			}];
		}

		if (isComplaintStat || isPartnerProfessionalStat) {
			order = [[0, 'asc']];
		} else {
			order = [[1, 'asc']];
		}

		var dataTableOptions = {
			ordering: true,
			order: order,
			paging: true,
			lengthMenu: [25, 50, 100],
			pageLength: 100,
			searching: false,
			language: tableLanguage,
			dom: "<'row'<'col-sm-6'l><'col-sm-6'B>>" +
				"<'row'<'col-sm-12 overflow-detailed-table't>>" +
				"<'row'<'col-sm-4'i><'col-sm-8'p>>",
			buttons: [{
				extend: 'excel',
				text: __i18n.commonExport,
				className: 'btn green-jungle btn-outline',
				exportOptions: {
					columns: ':visible'
				},
				customize: _customizeExport
			}],
			columnDefs: columnDefs,
			pagingType: "full_numbers"
		};

		/* other */

		if (isScheduleModStat) {
			switch (amendment) {
				case AMENDMENT.PUNCTUAL_CLOSURE:
					$(detailedPunctualClosuresTableContainerSelector).empty();
					$(detailedPunctualClosuresTableContainerSelector).append($(tableMarkup.join('')));
					$(detailedPunctualClosuresTableContainerSelector + ' ' + detailedTableSelector).DataTable(dataTableOptions);
					break;
				case AMENDMENT.PUNCTUAL_OPENING:
					$(detailedPunctualOpeningsTableContainerSelector).empty();
					$(detailedPunctualOpeningsTableContainerSelector).append($(tableMarkup.join('')));
					$(detailedPunctualOpeningsTableContainerSelector + ' ' + detailedTableSelector).DataTable(dataTableOptions);
					break;
				case AMENDMENT.HOLIDAY:
					$(detailedHolidaysTableContainerSelector).empty();
					$(detailedHolidaysTableContainerSelector).append($(tableMarkup.join('')));
					$(detailedHolidaysTableContainerSelector + ' ' + detailedTableSelector).DataTable(dataTableOptions);
					break;
				case AMENDMENT.SERVICE:
					$(detailedServiceTableContainer).empty();
					$(detailedServiceTableContainer).append($(tableMarkup.join('')));
					$(detailedServiceTableContainer + ' ' + detailedTableSelector).DataTable(dataTableOptions);
					break;
				case AMENDMENT.REOR_SERVICE:
					$(detailedReorServiceTableContainer).empty();
					$(detailedReorServiceTableContainer).append($(tableMarkup.join('')));
					$(detailedReorServiceTableContainer + ' ' + detailedTableSelector).DataTable(dataTableOptions);
					break;
			}
		} else {
			$(detailedTablesContainer + ' .detailed-table').DataTable(dataTableOptions);
			_addDatableHeaderTooltips();
		}
	}

	/**
	 * Shows (or hides) the "Detailed results" panel. If it is shown, also expand it.
	 *
	 * @param {boolean} visibility A boolean indicating if the panel should be visible. Optional, defaults to `true`.
	 */
	function _showDetailedResultsPanel(visibility) {
		if (visibility == null) {
			visibility = true;
		}
		toggleVisibility(visibility, detailedTablesRowSelector);

		if (visibility) {
			openPanels(detailedTablesPanelToggle);
		}
	}

	/**
	 * Sets the "Detailed results" panel's sub-title according to the specified grouping strategy.
	 *
	 * @param {String} groupedBy Grouping strategy.
	 */
	function _setDetailedResultsPanelSubtitle(groupedBy) {
		$('#detailed-tables-row .caption-subject .group-type').siblings('.title').toggleClass('hidden', groupedBy === GROUP_BY.APPOINTMENT_LIST);
		$('#detailed-tables-row .caption-subject .group-type').text(__i18n.groupType[groupedBy]);
	}

	/**
	 * Shows (or hides) the "Detailed results" loading indicator.
	 *
	 * @param {boolean} visibility A boolean indicating if the indicator should be visible. Optional, defaults to `true`.
	 */
	function _showDetailedResultsLoading(visibility) {
		if (visibility == null) {
			visibility = true;
		}
		$('#detailed-tables-loading').toggleClass('hidden', !visibility);
	}

	/**
	 * Builds the payload that will be sent to `/getStatBySearch` using the specified grouping strategy.
	 *
	 * @param {String} groupBy Result grouping strategy.
	 */
	function _buildPayload(groupBy) {
		// Set as form array(will convert date to ISOString)
		var formArray = AdvancedStatsCriteriaController.getFormArray();

		// Prepare places and status arrays.
		var selectedCHs = [],
			selectedClinics = [],
			selectedStatus = [],
			currentValues = [];

		// For each element checked in array,
		$.each(formArray, function (elem, value) {
			// split, check elem prefix ex: "place_", keep the # or status
			currentValues = elem.split("_");
			if (value == "on") {
				switch (currentValues[0]) {
					case "ch":
						selectedCHs.push(currentValues[1]);
						break;
					case "clinic":
						selectedClinics.push(currentValues[1]);
						break;
					case "status":
						selectedStatus.push(currentValues[1]);
						break;
					default:
						break;
				}
			}
		});

		if (formArray['appointmentDestinationStats'] === __apptDestination.EXTERNAL_SYSTEM) {
			selectedClinics = [];
		}

		if (__userRole === __roleTypes.GESTIONNAIRECLINIC) {
			formArray['appointmentDestinationStats'] = __apptDestination.PARTNER_CLINICS;
		}

		if (AdvancedStatsCriteriaController.getSelectedStatsType().label === STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label) {
			formArray['appointmentDestinationStats'] = __apptDestination.PARTNER_PROFESSIONAL;
			selectedClinics = [];
		}

		return {
			dates: {
				dateFrom: formArray['dateFrom'],
				dateTo: formArray['dateTo']
			},
			places: {
				chs: selectedCHs,
				clinics: selectedClinics
			},
			status: selectedStatus,
			groupBy: groupBy,
			caseType: formArray['caseTypeStats'],
			appointmentDestination: formArray['appointmentDestinationStats'],
		};
	}


	/*
		Table export section.
	*/


	/**
	 * Formats the selected criterias.
	 *
	 * @param {array} criteria Criterias from the form.
	 */
	function _formatCriteria(criteria) {
		var groupByDescription = '';
		var formArray = AdvancedStatsCriteriaController.getFormArray();
		var statsType = AdvancedStatsCriteriaController.getSelectedStatsType().label;
		var statsTypeLabel = '';
		var caseType = AdvancedStatsCriteriaController.getSpecificCriteriaBadgeText();
		var appointmentDestination = AdvancedStatsCriteriaController.getAppointementDestinationBadgeText();
		//Institutions and clinics list, cleanup for uncompatible characters in Excel cell
		var filterExcelCellsRegExp = /[!@#$%?&*()\'\"\\\/:\[\]]/g;
		var institutions = AdvancedStatsCriteriaController.getLabelCheckboxesChecked(hospitalCheckBoxPrefix).join(", ").replace(filterExcelCellsRegExp, '_');
		var clinics = AdvancedStatsCriteriaController.getLabelCheckboxesChecked(clinicCheckBoxPrefix).join(", ")
			.replace(filterExcelCellsRegExp, '_')
			.replace(/[\n\r]/g, '')
			.replace(/ +(?= )/g, '');

		switch (statsType) {
			case STATS_TYPES.REDIRECTION.label:
				statsTypeLabel = __i18n.redirections;
				groupByDescription = __i18n.groupType[groupBy];
				if (AdvancedStatsCriteriaController.isAppointmentDestinationExternal()) {
					clinics = '';
				}
				break;
			case STATS_TYPES.USER.label:
				institutions = '';
				clinics = '';
				statsTypeLabel = __i18n.usersLabel;
				break;
			case STATS_TYPES.COMPLAINT.label:
				statsTypeLabel = __i18n.tableHdrComplaint;

				if (AdvancedStatsCriteriaController.isAppointmentDestinationExternal()) {
					clinics = '';
				}
				break;
			case STATS_TYPES.SCHEDULE_MODIFICATIONS.label:
				statsTypeLabel = __i18n.punctualsLabel;
				groupByDescription = __i18n.groupType[groupBy];
				caseType = "";
				appointmentDestination = "";
				institutions = '';
				clinics = '';
				break;
			default:
				break;
		}
		// Header
		criteria.push({ key: 'title', value: __i18n.commonAppName + ' - ' + statsTypeLabel + ' - ' + moment().format(dateFormat[__i18n.locale].shortDateFormat).toString() });
		// Dates
		criteria.push({ key: 'date_interval', value: __i18n.from + moment(formArray['dateFrom']).format(dateFormat[__i18n.locale].shortDateFormat).toString() + ' ' + __i18n.to + moment(formArray['dateTo']).format(dateFormat[__i18n.locale].shortDateFormat).toString() });
		// Grouped By
		if (groupByDescription !== '' && groupBy !== GROUP_BY.APPOINTMENT_LIST) {
			criteria.push({ key: 'group_by', value: __i18n.groupedByLabel.replace('%s', groupByDescription) });
		}
		// caseType
		if (caseType !== '') {
			criteria.push({ key: 'case_type', value: caseType });
		}
		// AppointmentDestination
		if (appointmentDestination !== '' && __userRole !== __roleTypes.GESTIONNAIRECLINIC) {
			criteria.push({ key: 'appointment_destination', value: appointmentDestination });
		}
		// Institutions
		if (institutions !== '') {
			criteria.push({ key: 'institutions', value: ((institutions.indexOf(',') === -1) ? __i18n.hospitalLabel : __i18n.hospitalsLabel) + ': ' + institutions });
		}
		// Clinics
		if (clinics !== '') {
			criteria.push({ key: 'clinics', value: ((clinics.indexOf(',') === -1) ? __i18n.clinicLabel : __i18n.clinicsLabel) + ': ' + clinics });
		}
	}

	/**
	 * Renders the Excel file (Datatable's export).
	 *
	 * @param {object} xlsx Datatable's excel export object.
	 */
	function _customizeExport(xlsx) {
		var searchCriteria = [];

		_formatCriteria(searchCriteria);

		var sheet = xlsx.xl.worksheets['sheet1.xml'];
		var downrows = searchCriteria.length; // Number of rows for header.
		var clRow = $('row', sheet);

		clRow.each(function () { // Update row.
			var attr = $(this).attr('r');
			var ind = parseInt(attr);

			ind = ind + downrows;
			$(this).attr("r", ind);
		});

		// Update row > c
		$('row c ', sheet).each(function () {
			var attr = $(this).attr('r');
			var pre = attr.substring(0, 1);
			var ind = parseInt(attr.substring(1, attr.length));

			ind = ind + downrows;
			$(this).attr("r", pre + ind);
		});

		function addRow(index, data) {
			var msg = '<row r="' + index + '">'

			for (i = 0; i < data.length; i++) {
				var key = data[i].k;
				var value = data[i].v;

				msg += '<c t="inlineStr" r="' + key + index + '" s="0">';
				msg += '<is>';
				msg += '<t>' + value + '</t>';
				msg += '</is>';
				msg += '</c>';
			}

			msg += '</row>';

			return msg;
		}

		var newline = '';

		for (var j = 0; j < searchCriteria.length; j++) {
			newline += addRow(j + 1, [{ k: 'A', v: searchCriteria[j].value }]);
		}

		sheet.childNodes[0].childNodes[1].innerHTML = newline + sheet.childNodes[0].childNodes[1].innerHTML;
	}

	return {
		init: function () {
			_handleGroupByButtons();
		},
		/* Search by stats types */
		handleAppointmentSearch: _handleAppointmentSearch,
		handleUserSearch: _handleUserSearch,
		handleComplaintSearch: _handleComplaintSearch,
		handleScheduleModificationsSearch: _handleScheduleModificationsSearch,
		handleSchedulePartnerSearch: _handleSchedulePartnerSearch,
		/* Results cleaning */
		clearResults: _clearResults,
		/* Dates */
		computeGroupByButtonsStatus: _computeGroupByButtonsStatus
	};
}();
