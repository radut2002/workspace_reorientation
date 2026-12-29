/**
 * Client-side JavaScript file for the criterias' management of the advanced statistics management page.
 * 
 * Requires a `__i18n` object.
 * Requires a `__caseTypes` object.
 * Requires a `__apptDestination` object.
 * Requires a `__rdvTypes` object.
 * Requires a `__clinicsNameById` object.
 * Requires a `__userRole` object.
 * Requires a `__roleTypes` object.
 */
var AdvancedStatsCriteriaController = function () {
	/** Max nbr of clinics length in case of «Service offers» */
	var MAX_NBR_CLINICS = 100;

	/** Max Period length in case of «Service offers» */
	var MAX_NBR_DAYS = 396;

	/** Available quick date filters */
	var availableDateFilters = {
		"currentWeek": {
			dateFrom: moment().startOf('day').subtract(5, 'day').format(dateFormat[__i18n.locale].shortDateFormat).toString(),
			dateTo: moment().startOf('day').add(1, 'day').format(dateFormat[__i18n.locale].shortDateFormat).toString()
		},
		"currentMonth": {
			dateFrom: moment().startOf('month').format(dateFormat[__i18n.locale].shortDateFormat).toString(),
			dateTo: moment().endOf('month').format(dateFormat[__i18n.locale].shortDateFormat).toString()
		},
		"lastMonth": {
			dateFrom: moment().subtract(1, 'month').startOf('month').format(dateFormat[__i18n.locale].shortDateFormat).toString(),
			dateTo: moment().subtract(1, 'month').endOf('month').format(dateFormat[__i18n.locale].shortDateFormat).toString()
		},
		"lastYear": {
			dateFrom: moment().subtract(1, 'year').startOf('month').format(dateFormat[__i18n.locale].shortDateFormat).toString(),
			dateTo: moment().format(dateFormat[__i18n.locale].shortDateFormat).toString()
		}
	};


	/* 
		Utils section.
	*/


	/**
	 * Toggles the spinner icon in the search button.
	 */
	function _toggleSearchButtonSpinner() {
		var $searchButton = $(searchButtonSelector);

		if ($searchButton.find('i').hasClass('fa-search')) {
			$searchButton.find('i').removeClass('fa-search').addClass('fa-spinner fa-spin');
		} else {
			$searchButton.find('i').removeClass('fa-spinner fa-spin').addClass('fa-search');
		}
	}


	/*
		Stats type selection section.
	*/


	/**
	 * Handles a click on the __stats type__ buttons.
	 * 
	 * If clicking the User Stats button, the Etablissement panel won't show up. It stays closed.
	 * If clicking the any other button, all panels will show up.
	 */
	function _handleStatsTypesButtons() {
		$(statTypeButtonSelector).click(function () {
			toggleVisibility(true,
				/* Specific criterias panel */
				specificCriteriaWholePortletSelector,
				specificCriteriaDestinationRowSelector,
				appointmentDestinationBadgeSelector,
				/* Dates panel */
				dateWholePortletSelector,
				/* Establishements panel */
				etablissementsPanelSelector,
				installationsColumnSelector,
				clinicsColumnSelector,
				hospitalsBadgeSelector,
				clinicsBadgeSelector,
				/* Statuses panel */
				statusPanelSelector,
				/* Search button */
				searchButtonSelector
			);
			toggleVisibility(false, 
				/* Date warnings */
				dataRangeWarningScheduleModificationsMessageSelector,
				dataRangeWarningPartnerProfessionalMessageSelector,
				/* Clinic's number warnings */
				nbrClinicsWarningScheduleModificationsMessageSelector
			);

			$(statTypeButtonSelector).removeClass(selectedStatTypeClass);
			$(this).addClass(selectedStatTypeClass).blur();

			var statTypeLabel = _getSelectedStatsType().label;

			/* Panels' visibility and set badges. */
			switch (statTypeLabel) {
				case STATS_TYPES.REDIRECTION.label:
					_setBadgeStatTypePanel(STATS_TYPES.REDIRECTION.label);
					$('#appt-destination-external-system-option-label').text(__i18n.apptDestinationExternalSystemSelectLabel);
					break;
				case STATS_TYPES.USER.label:
					_setBadgeStatTypePanel(STATS_TYPES.USER.label);
					toggleVisibility(false, etablissementsPanelSelector);
					$('#appt-destination-external-system-option-label').text(__isInPartnerMode ? __i18n.apptDestinationExternalSystemProfPartnerSelectLabel : __i18n.apptDestinationExternalSystemSelectLabel);
					break;
				case STATS_TYPES.COMPLAINT.label:
					_setBadgeStatTypePanel(STATS_TYPES.COMPLAINT.label);
					$('#appt-destination-external-system-option-label').text(__isInPartnerMode ? __i18n.apptDestinationExternalSystemProfPartnerSelectLabel : __i18n.apptDestinationExternalSystemSelectLabel);
					break;
				case STATS_TYPES.SCHEDULE_MODIFICATIONS.label:
					_setBadgeStatTypePanel(STATS_TYPES.SCHEDULE_MODIFICATIONS.label);
					toggleVisibility(false, installationsColumnSelector, hospitalsBadgeSelector, specificCriteriaWholePortletSelector, statusPanelSelector);
					toggleVisibility(true, dataRangeWarningScheduleModificationsMessageSelector, nbrClinicsWarningScheduleModificationsMessageSelector);
					_updateSearchButtonStatus();
					break;
				case STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label:
					_setBadgeStatTypePanel(STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label);
					toggleVisibility(false, specificCriteriaDestinationRowSelector, appointmentDestinationBadgeSelector, clinicsColumnSelector, clinicsBadgeSelector, statusPanelSelector);
					toggleVisibility(true, dataRangeWarningPartnerProfessionalMessageSelector);
					_updateSearchButtonStatus();
					break;
				default:
					break;
			}

			/* Next buttons and pannels' opening stuff. */
			if (statTypeLabel === STATS_TYPES.SCHEDULE_MODIFICATIONS.label) {
				openPanels(datesPanelToggle);
				toggleVisibility(true, datesPanelNextButton);
			} else {
				openPanels(specificCriteriaPanelToggle);
				toggleVisibility(true, specificCriteriaPanelNextButton);
				closePanels(datesPanelToggle);
			}

			// No clinics are shown for the partner type. For the others, trigger a change on the select widget to set the appropriate badges.
			if (statTypeLabel !== STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label) {
				_resetSpecificCriteriaSelect();
			}

			closePanels(statsTypesPanelToggle, etablissementsPanelToggle, statusPanelToggle, resultsPanelToggle, detailedTablesPanelToggle);
			AdvancedStatsResultController.clearResults();
			_checkDefaultCheckboxes();
			
			toggleVisibility(false, institutionsPanelNextButton);
		});
	}

	/** 
	 * Sets the badge, depending on the current stats type selected.
	 */
	function _setBadgeStatTypePanel(statsType) {
		$(statTypeBadge).removeClass('hidden');

		switch (statsType) {
			case STATS_TYPES.REDIRECTION.label:
				$(statTypeBadge + ' span').text(__i18n.redirections);
				$(statTypeBadge + ' i').removeClass('fa-group fa-stethoscope fa-calendar-minus-o fa-user-md').addClass('fa-hand-o-right');
				break;
			case STATS_TYPES.USER.label:
				$(statTypeBadge + ' span').text(__i18n.usersLabel);
				$(statTypeBadge + ' i').removeClass('fa-hand-o-right fa-stethoscope fa-calendar-minus-o fa-user-md').addClass('fa-group');
				break;
			case STATS_TYPES.COMPLAINT.label:
				$(statTypeBadge + ' span').text(__i18n.tableHdrComplaint);
				$(statTypeBadge + ' i').removeClass('fa-group fa-hand-o-right fa-calendar-minus-o fa-user-md').addClass('fa-stethoscope');
				break;
			case STATS_TYPES.SCHEDULE_MODIFICATIONS.label:
				$(statTypeBadge + ' span').text(__i18n.punctualsLabel);
				$(statTypeBadge + ' i').removeClass('fa-group fa-hand-o-right fa-stethoscope fa-user-md').addClass('fa-calendar-minus-o');
				break;
			case STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label:
				$(statTypeBadge + ' span').text(__i18n.partnerProfLabel);
				$(statTypeBadge + ' i').removeClass('fa-group fa-hand-o-right fa-stethoscope fa-calendar-minus-o').addClass('fa-user-md');
				break;
			default:
				break;
		}
	}

	/**
	 * Returns the currently selected statistics type. It uses the `statTypes` constant
	 * to assure that the return types will always be right.
	 *     Redirection            : `statTypes.REDIRECTION`
	 *     User                   : `statTypes.USER`
	 *     Complaint              : `statTypes.COMPLAINT`
	 *     Schedule Modifications : `statTypes.SCHEDULE_MODIFICATIONS`
	 *     Partner Health Prof.   : `statTypes.PARTNER_HEALTH_PROFESSIONAL`
	 * 
	 * @returns {string} The currently selected statistics type.
	 */
	function _getSelectedStatsType() {
		if ($(statTypeButtonRedirection).hasClass(selectedStatTypeClass)) {
			return STATS_TYPES.REDIRECTION;
		} else if ($(statTypeButtonUserSelector).hasClass(selectedStatTypeClass)) {
			return STATS_TYPES.USER;
		} else if ($(statTypeButtonComplaintSelector).hasClass(selectedStatTypeClass)) {
			return STATS_TYPES.COMPLAINT;
		} else if ($(statTypeButtonPunctualsSelector).hasClass(selectedStatTypeClass)) {
			return STATS_TYPES.SCHEDULE_MODIFICATIONS;
		} else if ($(statTypeButtonPartnerHealthProfessionalSelector).hasClass(selectedStatTypeClass)) {
			return STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL;
		}
	}


	/*
		Specific criteria selection section.
	*/


	/**
	 * Gets the specific criterias' badge text based on the currently selected case type.
	 * 
	 * @returns {string} Specific criteria badge text.
	 */
	 function _getSpecificCriteriaBadgeText() {
		var $option = $(caseTypeStatsSelectSelector).find('option:selected');

		switch ($option.val()) {
			case __caseTypes.ALL:
				return __i18n.caseTypeAllBadgeLabel;
			case __caseTypes.REGULAR:
				return __i18n.caseTypeRegularBadgeLabel;
			case __caseTypes.COVID19:
				return __i18n.caseTypeCovidBadgeLabel;
			default:
				return "";
		}
	}

	/**
	 * Handles a selection change on the __case type__ select widget.
	 * On a new selection:
	 * - Changes the portlet's badge text.
	 * - Clears results.
	 */
	function _handleCaseTypeSelectChange() {
		$(caseTypeStatsSelectSelector).on('change', function (e) {
			$(specificCriteriaBadgeSelector).text(_getSpecificCriteriaBadgeText());
			AdvancedStatsResultController.clearResults();
		});
	}

	/**
	 * Gets whether or not the currently selected appointment destination is __external__ or not.
	 * 
	 * @returns {boolean} Whether __external appointment__ destination is selected or not.
	 */
	function _isAppointmentDestinationExternal() {
		var $option = $(appointementDestinationStatsSelectSelector).find('option:selected');

		return $option.val() === __apptDestination.EXTERNAL_SYSTEM;
	}

	/**
	 * Gets the badge's text of the specific criterias' portlet based on the currently selected appointment destination.
	 * 
	 * @returns {string} Badge's text of the appointment destination.
	 */
	function _getAppointementDestinationBadgeText() {
		var isExternalSystem = _isAppointmentDestinationExternal();

		return isExternalSystem ? __i18n.externalSystemBadge : __i18n.partnerClinicBadge;
	}

	/**
	 * Handles a selection change on the __appointment destination__ select widget.
	 * - Changes the portlet's badge text.
	 * - Toggles visibility on clinics' selection.
	 * - Clears results.
	 */
	function _handleAppointementDestinationSelectChange() {
		if (__userRole === __roleTypes.GESTIONNAIRECLINIC) {
			return;
		}

		$(appointementDestinationStatsSelectSelector).on('change', function (e) {
			var $option = $(this).find('option:selected');
			var isExternalSystem = $option.val() === __apptDestination.EXTERNAL_SYSTEM;

			$(appointmentDestinationBadgeSelector).text(_getAppointementDestinationBadgeText());
			toggleVisibility(!isExternalSystem, clinicsColumnSelector);
			toggleVisibility(!isExternalSystem, clinicsBadgeSelector);
			AdvancedStatsResultController.clearResults();
		});
	}

	/**
	 * Resets the appointment's __Case Type__ to its default value, which is `all`.
	 */
	function _resetAppointmentCaseTypeSelectValue() {
		$(caseTypeStatsSelectSelector).val('all');
		$(caseTypeStatsSelectSelector).trigger('change');
	}

	/**
	 * Resets the appointment's __Destination Type__ to its default value, which is `partnerClinic`.
	 */
	function _resetAppointmentDestinationSelectValue() {
		$(appointementDestinationStatsSelectSelector).val('partnerClinic');
		$(appointementDestinationStatsSelectSelector).trigger('change');
	}

	/**
	 * Resets the __select__ widgets in specific criteria panel to their default values.
	 */
	function _resetSpecificCriteriaSelect() {
		_resetAppointmentCaseTypeSelectValue();
		_resetAppointmentDestinationSelectValue();
	}


	/*
		Date panel section.
	*/


	/**
	 * Sets dates panel badges state (appearance and text).
	 * @param {String} from "Date from" picker input value.
	 * @param {String} to "Date to" picker input value.
	 */
	function _setDatesPanelBadges(from, to) {
		var daysDiff = moment(to).endOf('day').diff(moment(from).startOf('day'), 'days', true);

		$(dateFromBadgeSelector).toggleClass('hidden', from == null || from === '')
			.toggleClass('invalid', daysDiff < 0)
			.children('span').text(__i18n.from + ' ' + from);

		$(dateToBadgeSelector).toggleClass('hidden', to == null || to === '')
			.toggleClass('invalid', daysDiff < 0)
			.children('span').text(__i18n.to + ' ' + to);
	}

	/**
	 * Handles changes on the datepickers in the advanced statistics.
	 */
	function _handleDatePicker() {
		var foreverStartDate = moment('2015-06-15').format(dateFormat[__i18n.locale].shortDateFormat).toString();
		var initialStartingDate = availableDateFilters.currentWeek.dateFrom;
		var initialEndingDate = availableDateFilters.currentWeek.dateTo;

		if ($().datepicker) {
			$(datePickerSelector).datepicker({
				autoclose: true,
				rtl: false,
				language: __i18n.locale,
				orientation: "left",
				format: datePickerShortDateFormat,
				startDate: foreverStartDate,
				todayBtn: 'linked',
				todayHighlight: 'true'
			});

			// handle input group button click
			$(datePickerSelector).parent('.input-group').on('click', '.input-group-btn', function (e) {
				e.preventDefault();
				$(this).parent('.input-group').find('.timepicker').timepicker('showWidget');
			});

			//handle events when calendar closes
			$(datePickerFromSelector + ', ' + datePickerToSelector).closest(datePickerSelector).datepicker().on('changeDate', function () {
				var from = $(datePickerFromSelector).val();
				var to = $(datePickerToSelector).val();

				AdvancedStatsResultController.clearResults();
				_checkIfDatesMatchAFilter(from, to);
				AdvancedStatsResultController.computeGroupByButtonsStatus(from, to);
				_setDatesPanelBadges(from, to);
				_updateSearchButtonStatus();
				_setNextButtonsState(datesPanelNextButton);
			});

			// Set initial dates.
			$(datePickerFromSelector).val(initialStartingDate);
			$(datePickerToSelector).val(initialEndingDate);
			$(dateWrapperFromSelector).datepicker("update");
			$(dateWrapperToSelector).datepicker("update");
			$(datePickerSelector).trigger('changeDate');
		}
	}

	/**
	 * Checks if the combination of the "from" and "to" dates matches a quick filter.
	 * If so, adds the active class to the corresponding filter.
	 * 
	 * @param {string} dateFrom The "from" date as a string.
	 * @param {string} dateTo The "to" date as a string.
	 */
	 function _checkIfDatesMatchAFilter(dateFrom, dateTo) {
		$(dateQuickFilterSelector).removeClass('active');	// Remove active quickfilter options.

		//Check if dateFrom AND dateTo match a combination of available filters
		for (var key in availableDateFilters) {
			if (availableDateFilters[key].dateFrom === dateFrom && availableDateFilters[key].dateTo === dateTo) {
				var filterValue = key;
				$('.date-quick-filter[value=' + filterValue + ']').addClass('active');
			}
		}
	}

	/**
	 * Handles a click on a quick filter.
	 */
	function _handleDateQuickFilters() {
		//Initialize tooltip with fix for dancing buttons
		$('[data-toggle="tooltip"]').tooltip({ container: 'body', trigger: 'hover' });

		//Click handlers for each quick filters
		$(dateQuickFilterSelector).click(function () {
			var clickedDateFilter = $(this);
			var clickedDateFilterValue = clickedDateFilter.val();
			var dateFrom = availableDateFilters[clickedDateFilterValue].dateFrom;
			var dateTo = availableDateFilters[clickedDateFilterValue].dateTo;

			$(clickedDateFilter).blur();

			//Set date in widget
			$(datePickerFromSelector).val(dateFrom);
			$(datePickerToSelector).val(dateTo);
			$(dateWrapperFromSelector + ', ' + dateWrapperToSelector).datepicker("update");
			$(datePickerSelector).trigger('changeDate');

			//Pulsate to indicate date injection
			$('#date-wrapper-from, #date-wrapper-to').pulsate({
				color: "#67809F",
				repeat: false,
				speed: 500,
				glow: false
			});
		});
	}


	/*
		Institution panel section.
	*/


	/** 
	 * Sets the badge of the __Institutions__ panel depending on the current number of selected institutions and clinics.
	 */
	function _setBadgeInstitutionsPanel() {
		var nbHospitalsChecked = _countCheckboxesChecked(hospitalCheckBoxPrefix);
		var nbrClinicsChecked = _countCheckboxesChecked(clinicCheckBoxPrefix);

		$(hospitalsBadgeSelector).text(nbHospitalsChecked + ' ' +
			(nbHospitalsChecked > 1 ? __i18n.hospitalsLabel : __i18n.hospitalLabel))
			.toggleClass('invalid', nbHospitalsChecked === 0);

		$(clinicsBadgeSelector).text(nbrClinicsChecked + ' ' +
			(nbrClinicsChecked > 1 ? __i18n.clinicsLabel : __i18n.clinicLabel))
			.toggleClass('invalid', nbrClinicsChecked === 0);
	}

	/**
	 * Handles a change in the selected institution' checkbox.
	 */
	function _handleInstitutionsCheckBoxesChange() {
		_setBadgeInstitutionsPanel();	// Or else, badges don't show up when app first starts.

		$('input[name^=' + hospitalCheckBoxPrefix + ']')
			.add('input[name^=' + clinicCheckBoxPrefix + ']')
			.on('ifChecked ifUnchecked', function () {
				_updateSearchButtonStatus();
				AdvancedStatsResultController.clearResults();
				_setBadgeInstitutionsPanel();
				_setNextButtonsState(institutionsPanelNextButton);
			});
	}


	/*
		Statuses panel section.
	*/


	/** 
	 * Sets the badge of the __Statuses__ panel depending on the current number of selected statuses.
	 */
	function _setBadgeStatusesPanel() {
		var nbrSelected = _countCheckboxesChecked(statusCheckBoxPrefix);

		$(statusBadge).text(nbrSelected + ' ' + (nbrSelected > 1 ? __i18n.statuses : __i18n.status))
			.toggleClass('invalid', nbrSelected === 0);
	}

	/**
	 * Handles a change in the selected statuses' checkbox.
	 */
	function _handleStatusesCheckBoxesChange() {
		$('input[name^=' + statusCheckBoxPrefix + ']')
			.on('ifChecked ifUnchecked', function () {
				_updateSearchButtonStatus();
				AdvancedStatsResultController.clearResults();
				_setBadgeStatusesPanel();
			});
	}

	/** 
	 * Sets the default statuses checkbox.
	 */
	function _checkDefaultStatusCheckboxes() {
		_ensureCheckoxIsChecked(
			'#status-taken-label',
			'#status-arrived-label',
			'#status-seen-label',
			'#status-returned-label',
			'#status-cancelled-label',
			'#status-left-label'
		);
		_ensureCheckboxIsUnchecked('#status-removed-label');
	}


	/* 
		Utils functions for the checkboxes.
	*/


	/**
	 * Verifies if at least one checkbox having the specified name prefix is checked.
	 * 
	 * @param {string} namePrefix All checkboxes whose name starts with that prefix will be verified.
	 * @return {boolean} Whether a checkbox is checked or not.
	 */
	function _hasCheck(namePrefix) {
		return $('input[name^=' + namePrefix + ']').is(':checked');
	}

	/**
	 * Ensures that the right checboxes are checked/unchecked depending on which stats type is selected.
	 * Institutions' checkboxes are always all checked. Statuses' vary with the stats type.
	 */
	function _checkDefaultCheckboxes() {
		_checkAllEtablissementsCheckboxes();
		_checkDefaultStatusCheckboxes();
	}

	/**
	 * Ensures that all the establishement' checkboxex are checked. If not, they are checked.
	 */
	function _checkAllEtablissementsCheckboxes() {
		$(etablissementPanelBodySelector).find(checkboxesClassSelector).each(function (index, checkbox) {
			if (!$(checkbox).hasClass('checked')) {
				checkbox.click();
			}
		});
	}

	/** 
	 * Counts the number of checkboxes that are checked.
	 * 
	 * @returns {number} Number of checked checkboxes.
	 */
	function _countCheckboxesChecked(selector) {
		var count = 0;

		$('input[name^=' + selector + ']').each(function (index, checkbox) {
			if ($(checkbox).is(':checked')) {
				count++;
			}
		});

		return count;
	}

	/**
	 * Gets the label of the checked checkboxes.
	 * _Used for tables' data exports._
	 * 
	 * @param {string} selector All checkboxes whose name starts with that prefix will be verified.
	 * @returns {[string]} List of the labels of the checked checkboxes.
	 */
	function _getLabelCheckboxesChecked(selector) {
		var labels = [];

		$('input[name^=' + selector + ']').each(function (index, checkbox) {
			if ($(checkbox).is(':checked')) {
				labels.push($("label[for='" + checkbox.name + "']").text().trim());
			}
		});

		return labels;
	}

	/**
	 * Ensures that the checkboxes passed in arguments are checked.
	 */
	function _ensureCheckoxIsChecked() {
		for (var i = 0; i < arguments.length; i++) {
			var checkBox = $(arguments[i])[0].children[0];

			if (!$(checkBox).hasClass('checked')) {
				$(checkBox).click();
			}
		}
	}

	/** 
	 * Ensures that the checkboxes passed in arguments are unchecked.
	 */
	function _ensureCheckboxIsUnchecked() {
		for (var i = 0; i < arguments.length; i++) {
			var checkBox = $(arguments[i])[0].children[0];

			if ($(checkBox).hasClass('checked')) {
				$(checkBox).click();
			}
		}
	}


	/* 
		Search button handle function
	*/


	/** 
	 * Updates the search button state (enabled/disabled and tooltip) from the current form state. 
	 */
	function _updateSearchButtonStatus() {
		var enabled = false;
		var message = '';
		var dateFrom = $(datePickerFromSelector).val();
		var dateTo = $(datePickerToSelector).val();
		var daysDiff = moment(dateTo).endOf('day').diff(moment(dateFrom).startOf('day'), 'days', true);
		var statsType = _getSelectedStatsType();
		var statsTypeLabel = statsType ? statsType.label : '';
		var isUserStats = statsTypeLabel === STATS_TYPES.USER.label,
			isScheduleModificationsStats = statsTypeLabel === STATS_TYPES.SCHEDULE_MODIFICATIONS.label,
			isPartnerProfessionalStats = statsTypeLabel === STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label;

		if (daysDiff < 0) {
			message = __i18n.searchButtonInvalidDateInterval;
		} else if (!_hasCheck(hospitalCheckBoxPrefix) && !isUserStats && !isScheduleModificationsStats) {	// There are no hospitals for the user and the schedule mods types.
			message = __i18n.searchButtonMissingHospitalTooltip;
		} else if (!_hasCheck(clinicCheckBoxPrefix) && !isPartnerProfessionalStats && !isUserStats) {	// There are no clinics for the user and the PP types.
			message = __i18n.searchButtonMissingClinicTooltip;
		} else if (!_hasCheck(statusCheckBoxPrefix) && !isPartnerProfessionalStats && !isScheduleModificationsStats) {	// There are no status for the schedule mods and the PP types.
			message = __i18n.searchButtonMissingStatusTooltip;
		} else if (isScheduleModificationsStats && (daysDiff > MAX_NBR_DAYS || _countCheckboxesChecked(clinicCheckBoxPrefix) > MAX_NBR_CLINICS)) {
			message = __i18n.searchButtonPuntualCriteriasTooLargeTooltip;
		} else if (isPartnerProfessionalStats && daysDiff > MAX_NBR_DAYS) {
			message = __i18n.searchButtonDateIntervalTooLargeTooltip;
		} else {
			enabled = true;
		}

		if (enabled) {
			$(searchButtonSelector).tooltip('disable');
			enableButtons(true, searchButtonSelector);
		} else {
			setTooltip(searchButtonSelector, message);
			enableButtons(false, searchButtonSelector);
		}
	}

	/**
	 * Handles a click on the _Search_ button.
	 */
	function _handleSearchButtonClick() {
		$(searchButtonSelector).click(function () {
			if ($(this).hasClass('disabled')) {
				return;
			}

			_toggleSearchButtonSpinner();

			// Disabling the button while fetching stats.
			$(this).addClass('disabled');
			$(this).off('click');
			$(this).blur();

			AdvancedStatsResultController.clearResults();
			closePanels(statsTypesPanelToggle, specificCriteriaPanelToggle, datesPanelToggle, etablissementsPanelToggle, statusPanelToggle);
			openPanels(wholeResultsPanelToggle);

			switch (_getSelectedStatsType().label) {
				case STATS_TYPES.REDIRECTION.label:
					var formArray = _getFormArray();
					var isExternalAppointment = (formArray['appointmentDestinationStats'] === __apptDestination.EXTERNAL_SYSTEM);

					$('#detailed-tables-row .caption-subject .title').text(__i18n.detailedTableTitle);
					toggleVisibility(false, detailedTablesRowSelector);
					toggleVisibility(true, patientResultRow);
					toggleVisibility(!isExternalAppointment, clinicResultRow);

					AdvancedStatsResultController.handleAppointmentSearch();
					break;
				case STATS_TYPES.USER.label:
					$('#detailed-tables-row .caption-subject .title').text(__i18n.detailedTableTitleUser);
					$('#detailed-tables-row .caption-subject .group-type').text(" ");
					toggleVisibility(true, detailedTablesRowSelector, detailedTablesContainer, userWarningMessageRowSelector);
					toggleVisibility(false, detailedPunctualTablesContainer, patientResultRow, clinicResultRow);

					AdvancedStatsResultController.handleUserSearch();
					break;
				case STATS_TYPES.COMPLAINT.label:
					$('#detailed-tables-row .caption-subject .title').text(__i18n.detailedTableTitleComplaint);
					$('#detailed-tables-row .caption-subject .group-type').text(" ");
					toggleVisibility(true, deprecatedComplaintAdviceMsgRowSelector, detailedTablesRowSelector, detailedTablesContainer);
					toggleVisibility(false, detailedPunctualTablesContainer, patientResultRow, clinicResultRow);

					AdvancedStatsResultController.handleComplaintSearch();
					break;
				case STATS_TYPES.SCHEDULE_MODIFICATIONS.label:
					$('#detailed-tables-row .caption-subject .title').text(__i18n.detailedTableScheduleModificationsTitle);
					toggleVisibility(false, detailedTablesRowSelector, detailedTablesContainer);
					toggleVisibility(true, detailedPunctualTablesContainer, patientResultRow, clinicResultRow);

					AdvancedStatsResultController.handleScheduleModificationsSearch();
					break;
				case STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label:
					$('#detailed-tables-row .caption-subject .title').text(__i18n.detailedTableTitle);
					toggleVisibility(false, detailedTablesRowSelector, detailedTablesContainer, clinicResultRow, patientResultRow);
					toggleVisibility(true, patientResultRow);

					AdvancedStatsResultController.handleSchedulePartnerSearch();
					break;
			}
		});
	}


	/*
		Data from criteria section.
	*/

	/**
	 * Gets all the "form" (criterias) informations in an array.
	 * _Will convert date to ISOString._
	 * 
	 * @returns {array} Informations about the selected criterias.
	 */
	function _getFormArray() {
		return setFormData($(searchFormSelector), dateFormat[__i18n.locale].shortDateFormat);
	}


	/* 
		Next Button section
	*/

	/**
	 * Handles a click on a __Next__ button.
	 */
	function _handleNextButtonsClick() {
		$(specificCriteriaPanelNextButton).on('click', function (e) {
			if (!$(this).hasClass('disabled')) {
				switch (_getSelectedStatsType().label) {
					case STATS_TYPES.USER.label:
					case STATS_TYPES.REDIRECTION.label:
					case STATS_TYPES.COMPLAINT.label:
					case STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label:
						closePanels(specificCriteriaPanelToggle);
						openPanels(datesPanelToggle);
						$(datesPanelNextButton).removeClass('hidden');
						break;
					default:
						break;
				}

				$(this).addClass('hidden');
			}
		});

		$(datesPanelNextButton).on('click', function (e) {
			if (!$(this).hasClass('disabled')) {
				switch (_getSelectedStatsType().label) {
					case STATS_TYPES.USER.label:
						closePanels(statsTypesPanelToggle, datesPanelToggle);
						openPanels(statusPanelToggle);
						break;
					case STATS_TYPES.REDIRECTION.label:
					case STATS_TYPES.COMPLAINT.label:
						$(institutionsPanelNextButton).removeClass('hidden');
					case STATS_TYPES.PARTNER_HEALTH_PROFESSIONAL.label:
					case STATS_TYPES.SCHEDULE_MODIFICATIONS.label:
						closePanels(statsTypesPanelToggle, datesPanelToggle, statusPanelToggle);
						openPanels(etablissementsPanelToggle);
						break;
					default:
						break;
				}
				$(this).addClass('hidden');
			}
		});

		$(institutionsPanelNextButton).on('click', function (e) {
			if (!$(this).hasClass('disabled')) {
				closePanels(statsTypesPanelToggle, datesPanelToggle, etablissementsPanelToggle, specificCriteriaPanelToggle);
				openPanels(statusPanelToggle);
				$(this).addClass('hidden');
			}
		});
	}

	/**
	 * Sets the state of the given __Next__ button.
	 * 
	 * @param {string} selector The __Next__ button selector to set state.
	 */
	function _setNextButtonsState(selector) {
		var message;
		var enabled = true;

		if (selector === datesPanelNextButton) {
			var from = $(datePickerFromSelector).val();
			var to = $(datePickerToSelector).val();
			var daysDiff = moment(to).endOf('day').diff(moment(from).startOf('day'), 'days', true);

			enabled = daysDiff >= 0;
			message = (enabled) ? __i18n.tooltipNext : __i18n.tooltipErrorDates;
		} else if (selector === institutionsPanelNextButton) {
			enabled = (_countCheckboxesChecked(hospitalCheckBoxPrefix) !== 0 && _countCheckboxesChecked(clinicCheckBoxPrefix) !== 0);
			message = (enabled) ? __i18n.tooltipNext : __i18n.tooltipErrorInstallations;
		}

		setTooltip(selector, message);
		enableButtons(enabled, selector);
	}

	function _handleCheckUncheckButtons() {
		$(checkUncheckSelector).on('click', function (e) {
			switch (this.name) {
				case 'checkAllInstallations':
					$('input[name^=' + hospitalCheckBoxPrefix + ']').iCheck('check');
					break;
				case 'uncheckAllInstallations':
					$('input[name^=' + hospitalCheckBoxPrefix + ']').iCheck('uncheck');
					break;
				case 'checkAllClinics':
					$('input[name^=' + clinicCheckBoxPrefix + ']').iCheck('check');
					break;
				case 'uncheckAllClinics':
					$('input[name^=' + clinicCheckBoxPrefix + ']').iCheck('uncheck');
					break;
				default:
					break;
			}
		});
	}

	return {
		init: function () {
			_handleDatePicker();
			_handleSearchButtonClick();
			_handleDateQuickFilters();
			_handleCaseTypeSelectChange();
			_handleInstitutionsCheckBoxesChange();
			_handleStatusesCheckBoxesChange();
			_handleNextButtonsClick();
			_handleStatsTypesButtons();
			_handleCheckUncheckButtons();
			_handleAppointementDestinationSelectChange();
			handleTogglePanel();
		},
		/* Search button */
		toggleSearchButtonSpinner: _toggleSearchButtonSpinner,
		handleSearchButtonClick: _handleSearchButtonClick,
		/* Criterias getter */
		getFormArray: _getFormArray,
		getSelectedStatsType: _getSelectedStatsType,
		isAppointmentDestinationExternal: _isAppointmentDestinationExternal,
		/* Badges getter */
		getSpecificCriteriaBadgeText: _getSpecificCriteriaBadgeText,
		getAppointementDestinationBadgeText: _getAppointementDestinationBadgeText,
		/* Checkboxes */
		getLabelCheckboxesChecked: _getLabelCheckboxesChecked,
	};
}();

$(document).ready(function () {
	AdvancedStatsCriteriaController.init();
	AdvancedStatsResultController.init();
});
