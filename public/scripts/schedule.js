/**
 * Client-side JS for schedule page
 * Requires:
 * - a `__useSupportPandemicClinics` variable (boolean).
 * - a `__isAddingDropDown` variable (boolean).
 * - a `__selectedComplaint` object.
 * - a `__clinics` object (map) keyed by placeId and having `description` and `sisterClinicTypes` properties.
 * - an `__i18n` object.
 */
var Schedule = function () {
	/** jQuery selector for the Location Warning modal title. */
	var locationWarningModalTitleSelector = '#location-warning-modal-title';

	/** jQuery selector for the Location Warning modal body. */
	var locationWarningModalBodySelector = '#location-warning-modal-body';

	/** jQuery selector for the Schedule Warning dialog button. */
	var scheduleWarningDialogButtonOkSelector = '.schedule-warning-dialog-button-ok';

	/** jQuery selector for the IE Warning dialog. */
	var scheduleIEwarningAlert = '#ie-warning';

	/*
		Controller variables.
	*/


	/**
	 * The ID of the interval used for the schedule's auto-refresh.
	 */
	var _currentDateTimeIntervalId = null;
	var _scheduleTableTimeIntervalId = null;

	/*
		Utils section.
	*/


	/**
	 * Sets display for the current date.
	 */
	function _setCurrentDate() {
		$('.currentDate').text(' ' + __i18n.currentDate + ': ' + GetCurrentDate(dateFormat[__i18n.locale].longDateFormat, __i18n.specificLocale));
	}

	/**
	 * Displays clinic warning dialog.
	 */
	function _handleWarningModal() {
		bootbox.dialog({
			title: $(locationWarningModalTitleSelector).html(),
			message: $(locationWarningModalBodySelector).html(),
			buttons: {
				cancel: {
					label: __i18n.okBtn,
					className: 'btn-success schedule-warning-dialog-button-ok'
				}
			},
			size: 'large'
		});

		$(scheduleWarningDialogButtonOkSelector).attr('data-qa', 'schedule-warning-dialog-button-ok');
	};


	/*
		Global schedule table section.
	*/

	/**
	 * Init the table for every sectors.
	 */
	function _initPreviewTable() {
		var sectors = getAllSectors();
		for (var i = 0; i < sectors.length; i++) {
			(function () {
				var tableConfigs = getTableConfigFromSectorId(sectors[i]);
				var table = $(tableConfigs.tableId);
				var amountOfClinics = tableConfigs.amountOfClinics;

				var width = tableConfigs.width;
				var targets = tableConfigs.targets;

				if (!$.fn.DataTable.isDataTable(table)) {
					var columnDefinitions = [{
						orderable: false,
						width: TIME_COLUMN_WIDTH + '%',
						createdCell: renderCell,
						targets: [0]
					}, {
						orderable: false,
						width: width,
						createdCell: renderCell,
						targets: targets
					}];

					table.dataTable({
						bFilter: false,
						bInfo: false,
						bPaginate: false,
						bSortable: false,
						ordering: false,
						language: {
							emptyTable: __i18n.dataLoading,
							loadingRecords: __i18n.dataLoading,
						},
						columns: buildColumnOptionsArray(amountOfClinics, table),
						columnDefs: columnDefinitions,
						createdRow: renderCreatedRow,
						autoWidth: false,
						headerCallback: _headerCallback
					});
				}
			})();
		}
	}
		
	function _initScheduleForVisibleSectorTab() {
		var sectors = getAllSectors();

		var n = (sectors.length > MAXTABS_INDEX + 1) ? MAXTABS_INDEX : sectors.length;
		for (var i = 0; i < n; i++) {
			//call with delay, avoid stacking calls at server
			setTimeout(requestGetScheduleBySector, (350 * i), sectors[i], false);
		}
	}

	


	/*
		Table appointment click events section.
	*/


	/**
	 * Handles the global schedule table events.
	 */
	function _handleTableEvents() {
		_handleTakeRdvClick();
		handleMouseLeave('table');
	}

	/**
	 * Handes a click on an appointment cell of the table.
	 */
	function _handleTakeRdvClick() {
		var customFailFunction = function (xhr) { 
			if (xhr.status !== 401) {
				requestGetScheduleBySector(getActiveSectorId(), false);
			}
		}

		handleTakeRdvClick(customFailFunction);
	}


	/*
		Auto-refresh section.
	*/


	/**
	 * Sets up automatic table reload every 30 seconds.
	 * Only reloads the currently displayed table.
	 * @param {boolean} canDeleteRdv.
	 */
	var _setScheduleTableAutoRefresh = function (canDeleteRdv) {
		_scheduleTableTimeIntervalId = setInterval(function () {
			requestGetScheduleBySector(getActiveSectorId(), canDeleteRdv);
		}, 30000);
	};

	/**
	 * Setup an update for currentDate
	 */
	function _setCurrentDateAutoRefresh() {
		_currentDateTimeIntervalId = setInterval(function () {
			_setCurrentDate();
		}, SET_CURRENT_DATE_TIME_INTERVAL);
	};

	/**
	 * Clears the time interval (current date auto-refresh).
	 */
	function _clearCurrentDateAutoRefresh() {
		clearAutoRefresh(_currentDateTimeIntervalId);
	}

	/**
	 * Clears the time interval (schedule's auto-refresh).
	 */

	function _clearScheduleTableAutoRefresh() {
		clearAutoRefresh(_scheduleTableTimeIntervalId);
	}

	return {
		init: function () {
			_handleScheduleButton();
			_initScheduleButton();
			_handleTableEvents();
			handleSectorChange(false);
			_setCurrentDateAutoRefresh();
			_setCurrentDate();
			handleHelpModal();
			_initPreviewTable();
			_initScheduleForVisibleSectorTab();
			_handleWarningModal();
			setupTooltips();

			toggleVisibility(isIE(), scheduleIEwarningAlert);
		},
		clearCurrentDateAutoRefresh: _clearCurrentDateAutoRefresh,
		clearScheduleTableAutoRefresh: _clearScheduleTableAutoRefresh,
		setCurrentDateAutoRefresh: _setCurrentDateAutoRefresh,
		handleTakeRdvClick: _handleTakeRdvClick,
		setScheduleTableAutoRefresh: _setScheduleTableAutoRefresh,
	};
}();

$(document).ready(function () {
	Schedule.init();
});
