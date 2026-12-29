var MapsSchedulePanelController = function () {
	/*
		Constants and variables section.
	*/

	/**
	 * Datatable object of the current table.
	 */
	var _datatable = null;

	/**
	 * Data of the schedule currently drawn.
	 */
	var _scheduleData = null;

	/**
	 * The ID of the interval used for the schedule's auto-refresh.
	 */
	var _scheduleTableTimeIntervalId = null;

	/** 
	 * The currently selected place infos. Usefull for the table reload in case of errors.
	 */
	var _selectedPlace = null;


	/*
		Selected clinic's infos section.
	*/


	/**
	 * Builds the result details panel of selected clinic based on the place's information.
	 *
	 * @param {object} selectedPlace Object containing the place information.
	 */
	function _setSelectedClinicDetails(selectedPlace) {
		_selectedPlace = selectedPlace;

		// Set basic clinic informations.
		$(selectedClinicNameFieldSelector).text(selectedPlace.description);
		$(selectedClinicAddressFieldSelector).text(selectedPlace.address);
		$(selectedClinicPhoneFieldSelector).text(selectedPlace.phone);

		toggleVisibility(true, selectedClinicPanel);
	}

	/**
	 * Clears the result panel section of all previous/hidden data.
	 */
	function _clearMapsSchedulePanel() {
		toggleVisibility(false, selectedClinicPanel, selectedClinicFullSchedulePortletSelector);
	}


	/*
		Access clinics' schedule button section.
	*/


	/**
	 * Handles a click on the __Full Schedule__ button.
	 */
	function _handleAccessFullSchedule() {
		$(accessButtonScheduleButtonSelector).on('click', function (e) {
			toggleVisibility(true, selectedClinicFullSchedulePortletSelector);
			_refreshTableWithNewData();

			var allPlaces = MapsController.getClinicsAndInstitutions();
			var mainClinic = _.find(allPlaces, { placeId: _scheduleData[0].placeId });

			$(schedulePortletTitleClinicNameSelector).text(mainClinic.description);
			scrollToElement(selectedClinicFullSchedulePortletSelector);
			openPanels(toggleCollapseMapFullScheduleSelector);
		});
	}


	/*
		Table section.
	*/


	/**
	 * Initializes the datatable.
	 */
	function _initTable() {
		var $table = $('#map-table');
		var columns = buildColumnOptionsArray(_scheduleData.length, $table);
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

		_datatable = $table.DataTable({
			destroy: true,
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
	 * Refreshes the table with the new data.
	 * - Destroys and empties the old table.
	 * - Builds the header with the new clinics.
	 * - Initializes the table.
	 * - Fills the table with the new clinics' schedules.
	 */
	function _refreshTableWithNewData() {
		// If a table is already initialized, destroy it to build a new one.
		if (_datatable) {
			_datatable.destroy(false);
			$(mapTableSelector + ' tbody').empty();
			_datatable = null;
		}

		// Draw the schedule table from call result.
		_buildTableHeader();
		displayClinicExclusions(_scheduleData, mapTableSelector);
		_initTable();

		var clinicIds = _scheduleData.map(function (c) {
			return c.placeId;
		});
		var clinicsHours = {
			start: getMinDate(_scheduleData),
			stop: getMaxDate(_scheduleData)
		};
		var tableData = initEmptyScheduleForClinics(clinicIds, {
			start: clinicsHours.start,
			stop: clinicsHours.stop,
			nbDays: 2
		}, null, null, __i18n.locale, __i18n.specificLocale, true, false);

		_datatable.clear().rows.add(tableData, true).draw();
		updateTablesWithScheduleForAppointments(mapTableSelector, _scheduleData, true, false);
	}

	/**
	 * Builds the header of the table.
	 */
	function _buildTableHeader() {
		var allPlaces = MapsController.getClinicsAndInstitutions();
		var mapTableHeaderClinicNamesSelector = '#map-table-header .clinic-name-th';
		var mapTableHeaderRowSelector = '#map-table-header tr';
		// Remove old header, except the hour column.
		$(mapTableHeaderClinicNamesSelector).parent('th').remove();

		_scheduleData.forEach(function (clinicSchedule) {
			var clinicInfos = _.find(allPlaces, { placeId: clinicSchedule.placeId });
			var template = "<th>";
			template += getClinicHeaderTagsHtmlTemplate(clinicInfos, clinicSchedule, __suspectedCovid, __isPandemicComplaint);
			template += "</th>";

			$(mapTableHeaderRowSelector).append(template);
		});
	}

	/**
	 *
	 * Fetches the clinic' schedule from the backend and stores it in a global variable for later use.
	 *
	 * @param {object} place Object containing the selected clinic's info.
	 * @param {Function} [customSuccessFunc] (_Optional_) Function executed when the call succeeds.
	 */
	function _fetchScheduleData(place, customSuccessFunc) {
		var mainClinicId = place.placeId;
		var sisterClinicsIds = place.sisterClinics;
		var clinicIds = mainClinicId + (sisterClinicsIds && sisterClinicsIds.length > 0 ? ',' + sisterClinicsIds.join(",") : '');
		var payload = {
			previewDate: moment().format(dateFormat[__i18n.locale].shortDateFormat).toString(),
			nbrDays: 2,
			selectedComplaintId: __selectedComplaint.complaintId,
			useSupportPandemicClinics: __suspectedCovid
		}
		var sFunc = function (data) {
			_scheduleData = data;

			MapsOpenSlotsController.displayOpenSlots();

			if (customSuccessFunc) {
				customSuccessFunc(data);
			}
		}
		var fFunc = function (xhr) { }

		ScheduleService.scheduleByClinics(clinicIds, payload, sFunc, fFunc);
	}

	/**
	 * Getter for schedule data.
	 */
	function _getScheduleData() {
		return _scheduleData;
	}


	/*
		Table events section.
	*/


	function _handleTakeRdvClick() {
		var customFailFunction = function (xhr) {
			if (xhr.status !== 401) {
				_fetchScheduleData(_selectedPlace, _refreshTableWithNewData);
				_handleTakeRdvClick();
			}
		}

		handleTakeRdvClick(customFailFunction);
	}


	/*
		Interval section.
	*/


	/**
	 * Sets an interval to automatically refresh the schedule display.
	 */
	function _setScheduleTableAutoRefresh() {
		_scheduleTableTimeIntervalId = setInterval(function () {

		}, 30000);
	}

	/**
	 * Clears the time interval (schedule's auto-refresh).
	 */
	function _clearScheduleTableAutoRefresh() {
		clearAutoRefresh(_scheduleTableTimeIntervalId);
	}


	/*
		Controller exports section.
	*/


	return {
		/**
		 * Initializes the __Schedule Panel__ component.
		 */
		init: function () {
			_clearMapsSchedulePanel();
			_handleAccessFullSchedule();
		},
		clearMapsSchedulePanel: _clearMapsSchedulePanel,
		clearScheduleTableAutoRefresh: _clearScheduleTableAutoRefresh,
		getScheduleData: _getScheduleData,
		setSelectedClinicDetails: _setSelectedClinicDetails,
		setScheduleTableAutoRefresh: _setScheduleTableAutoRefresh,
		fetchScheduleData: _fetchScheduleData,
		handleTakeRdvClick: _handleTakeRdvClick
	}
}();
