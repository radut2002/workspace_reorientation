var MapsOpenSlotsController = function () {
	/*
		Constants and variables section.
	*/


	/** maximun of quick rdv button **/
	var MAX_QUICK_RDV_BUTTON_DISPLAYED = 6;

	/** current clinics and schedules for selected clinic **/
	var _currentResult = null;

	/**
	 * Get the clinics based on the schedules.
	 *
	 * @returns {{ clinics: [], schedules: [] }} The clinics informations and its schedule.
	 */
	function _getSchedulesBasedOnClinicsLogic() {
		var scheduleData = MapsSchedulePanelController.getScheduleData();
		var clinicIds = scheduleData.map(function (schedule) { return schedule.placeId });

		//get clinics in schedules, order to have great sister first (null first)
		var clinics = MapsController.getClinicsAndInstitutions().filter(function (place) {
			return clinicIds.indexOf(place.placeId) !== -1;
		}).sort(function (a, b) {
			return clinicIds.indexOf(a.placeId) - clinicIds.indexOf(b.placeId);
		});

		return { clinics: clinics, schedules: scheduleData };
	}

	/**
	 * Builds the accordions.
	 *
	 * @param {object} result Object containing the clinics and the schedules to build from.
	 * @param {object} result.clinics Clinics for which accordions must be built.
	 * @param {object} result.schedules Clinics' schedule for which accordions must be built.
	 */
	function _buildAccordion(result) {
		// First empty from previous display.
		$(accordionContentSelector).empty();

		var scheduleData = MapsSchedulePanelController.getScheduleData();

		// Prepare clinics panels.
		result.clinics.forEach(function (clinic) {
			var accordionTemplate = $(accordionTemplateSelector).clone(false).children();

			/*
				Header of the accordion.
			*/
			accordionTemplate.find('a').attr({
				id: 'clinic-' + clinic.placeId,
				href: '#accordion-body-' + clinic.placeId
			});

			accordionTemplate.attr('id', 'clinic-panel-' + clinic.placeId)
			accordionTemplate.find('.panel-collapse').attr('id', 'accordion-body-' + clinic.placeId);

			var clinicSchedule = _.find(scheduleData, { placeId: clinic.placeId });
			var clinicHtmlHeaderTemplate = getClinicHeaderTagsHtmlTemplate(clinic, clinicSchedule, __suspectedCovid, __isPandemicComplaint);

			$(clinicHtmlHeaderTemplate).appendTo(accordionTemplate.find('a'));

			/*
				Body of the accordion.
			*/
			for (var i = 0; i < MAX_QUICK_RDV_BUTTON_DISPLAYED; i++) {
				accordionTemplate.find('button[name="available-slot-' + i + '"]')
					.attr('id', 'available-slot-' + i + '-' + clinic.placeId)
					.addClass('capitalize');
			}

			accordionTemplate.find('[name="more-slots-section"').attr('id', 'more-slots-section-' + clinic.placeId);
			accordionTemplate.find('[name="more-slots-button"').attr('id', 'more-slots-button-' + clinic.placeId);
			$(accordionContentSelector).append(accordionTemplate);
		});

		// Prepare schedules quick button.
		result.schedules.forEach(function (schedule) {
			// Display first page of buttons.
			var suffix = '-' + schedule.placeId;
			var pagingResult = _setPagingForButtons(suffix, [schedule], 0, 3);
			var totalTimeSlots = pagingResult.totalTimeSlots;

			var badgeSelector = $('#clinic-panel-' + schedule.placeId).find('.badge');

			badgeSelector.text(totalTimeSlots)
			badgeSelector.toggleClass(badgeGreenClassSelector, totalTimeSlots > 0);
			badgeSelector.toggleClass(badgeRedClassSelector, totalTimeSlots <= 0);
			toggleVisibility(totalTimeSlots <= 0, $('#clinic-panel-' + schedule.placeId).find(noApptAvailableLabelSelector));

			var totalTimes = pagingResult.totalTimes;

			toggleVisibility((totalTimes > 3), moreSlotsSectionSelector + suffix, moreSlotsButtonSelector + suffix);
		});

		toggleVisibility(true, clinicAccordionSelector);
		// Remove existing handlers.
		_removeHandleMoreSlotsButton();
		_removeHandleAccordionCollapse();
		_removeHandleQuickRdvButton();
		// Install new handlers.
		_handleMoreSlotsButton();
		_handleAccordionCollapse();
		_handleQuickRdvButton();
		displayClinicExclusions(scheduleData, clinicAccordionSelector);

		// Trigger first panel.
		$(accordionContentSelector + " a:first").trigger("click");
	}

	/**
	 * Display the next 3 available slots for the specified clinic.
	 */
	function _displayOpenSlots() {
		_currentResult = _getSchedulesBasedOnClinicsLogic();

		_buildAccordion(_currentResult);
	}

	/**
	 * Sets pagination for buttons based on rdv collection, ordered by timeslot.
	 *
	 * @param {string} suffix Selector suffix having the clinic's ID (`-<CLINIC-ID>`).
	 * @param {Array} schedules Clinics' schedule.
	 * @param {number} pageNumber The desired number of page.
	 * @param {number} pageSize The desired number of item per page.
	 */
	function _setPagingForButtons(suffix, schedules, pageNumber, pageSize) {
		var openTimeslots = _getOpenTimeslotItems(schedules, pageNumber, pageSize);
		var totalTimes = openTimeslots.totalTimes;
		var totalTimeSlots = openTimeslots.totalTimeSlots;
		var items = openTimeslots.items;
		var clinicId = schedules[0].placeId;

		items.forEach(function (item, i) {
			$(availableSlotsIdSelector + (i + (pageNumber * pageSize)) + suffix)
				.html(moment(item.time)
					.format(dateFormat[__i18n.locale].compactDateFormatWithTime))
				.attr('data-date-time', item.time)
				.attr('data-clinic-id', clinicId)
				.attr('data-soft-locked', item.status === 'softLocked')
				.removeClass('hidden');
		});

		return { totalTimes: totalTimes, totalTimeSlots: totalTimeSlots };
	}

	/**
	 * Gets open timeslots based on paging informations.
	 * Timeslots will be unique and sorted by time.
	 *
	 * @param {array} schedules Clinics' schedule.
	 * @param {number} pageNumber The desired number of page.
	 * @param {number} pageSize The desired number of item per page.
	 */
	function _getOpenTimeslotItems(schedules, pageNumber, pageSize) {
		var timeslots = _.flatMap(schedules, function (schedule) {
			return _.flatMap(schedule.rdvs, function (rdv) {
				return _.flatMap(rdv.timeSlots, function (timeslot) {
					return (timeslot.status === 'available' || timeslot.status === 'softLocked') ? { time: rdv.time, status: timeslot.status } : [];
				});
			});
		});
		var times = _.uniqBy(_.sortBy(timeslots, 'time'), 'time');	// All unique times for schedules.

		return { totalTimes: times.length, totalTimeSlots: timeslots.length, items: times.slice(pageNumber * pageSize, (pageNumber + 1) * pageSize) };
	}

	/**
	 * Handles the collapse event of the accordions.
	 * - When clicking an accordion, it closes the others. Only one accordion should be opened at a time.
	 */
	function _handleAccordionCollapse() {
		$(accordionContentSelector).on('show.bs.collapse', '.collapse', function () {
			$(accordionContentSelector).find('.collapse.in').collapse('hide');
		});
	}

	/**
	 * Clears the handle on the collapse event of the accordions.
	 */
	function _removeHandleAccordionCollapse() {
		$(accordionContentSelector).off('show.bs.collapse', '.collapse');
	}

	/**
	 * Handles a click on the __More slots...__ button.
	 */
	function _handleMoreSlotsButton() {
		$('button[class^="more-slots-button"]').on('click', function (e) {
			if (!$(this).hasClass('disabled')) {
				var schedule, suffix = '';
				var selector = $(this).attr('id');
				var clinicId = selector.split('-')[3];

				suffix = '-' + clinicId;
				schedule = _currentResult.schedules.filter(function (schedule) {
					return schedule.placeId === clinicId;
				});

				// Display the second page of buttons.
				_setPagingForButtons(suffix, schedule, 1, 3);
				toggleVisibility(false, $(this));
			}
		});
	}

	/**
	 * Clears the _click_ event on the __More slots...__ button.
	 */
	function _removeHandleMoreSlotsButton() {
		$(moreSlotsButtonClassSelector).off('click');
	}

	/**
	 * Handles a click on a quick appointment button.
	 */
	function _handleQuickRdvButton() {
		$(availableSlotButtonsSelector).on('click', function (e) {
			var clickedButton = $(this);

			if (clickedButton.hasClass('disabled')) {
				return;
			}

			var clinicId = clickedButton.attr('data-clinic-id');
			var datetime = clickedButton.attr('data-date-time');
			var isTimeSlotSoftLocked = stringToBoolean(clickedButton.attr('data-soft-locked'));

			// Get hasPhoneAppointment from clinic's schedule.
			var schedule = _currentResult.schedules.filter(function (schedule) {
				return schedule.placeId === clinicId;
			});
			var isPhoneAppointment = schedule[0].hasPhoneAppointment;
			// Take rdv callbacks.
			var customCancelTakeRdv = function () {
				clickedButton.find('i').remove();
				clickedButton.prop('disabled', false);
			}
			var customfailFunction = function () {
				clickedButton.remove();
				google.maps.event.trigger(MapsController.getCurrentSelectedClinicMarker(), 'click');
			}

			clickedButton.prepend('<i class="fa fa-spinner fa-spin capitalize"></i>').prop('disabled', true);
			displayModalTakeRdv(null, datetime, clinicId, isTimeSlotSoftLocked, isPhoneAppointment, customfailFunction, customCancelTakeRdv);
		});
	}

	/**
	 * Clears the _click_ event on the __Available slot__ buttons.
	 */
	function _removeHandleQuickRdvButton() {
		$(availableSlotButtonsSelector).off('click');
	}

	return {
		/**
		 * Initializes the __Open Slots__ component.
		 */
		init: function () {
			_handleMoreSlotsButton();
			_handleQuickRdvButton();
		},
		displayOpenSlots: _displayOpenSlots
	}
}();
