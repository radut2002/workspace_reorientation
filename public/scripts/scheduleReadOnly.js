/**
 * Client-side JS for schedule page.
 *
 * Requires a `__isAddingDropDown` variable.
 * Requires a `__i18n` object.
 */
var ScheduleReadOnly = function () {
	/*
		Utils section.
	*/

	/** jQuery selector for the IE Warning dialog. */
	var scheduleIEwarningAlert = '#ie-warning';

	/**
	 * Sets display for the current date.
	 */
	function _setCurrentDate() {
		$('.currentDate').text(' ' + __i18n.currentDate + ': ' + GetCurrentDate(dateFormat[__i18n.locale].longDateFormat, __i18n.specificLocale));
	}


	/*
		Readonly table section.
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
				var sectorId = tableConfigs.sectorId;
				var width = tableConfigs.width;
				var targets = tableConfigs.targets;

				if (!$.fn.DataTable.isDataTable(table)) {
					var columns = buildColumnOptionsArray(amountOfClinics, table);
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
							loadingRecords: __i18n.dataLoading
						},
						columns: columns,
						columnDefs: columnDefinitions,
						createdRow: renderCreatedRow,
						autoWidth: false,
						headerCallback: _headerCallback
					});
				}
			})();
		}
	}

	function _initScheduleForVisibleSectorTab(){
		var sectors = getAllSectors();

		var n = (sectors.length > MAXTABS_INDEX + 1) ? MAXTABS_INDEX : sectors.length;
		for (var i = 0; i < n; i++) {
			//call with delay , avoid stacking calls at server
			setTimeout(requestGetScheduleBySector, (350 * i), sectors[i], true);
		}
	}

	/*
		Table appointment click events section.
	*/

	/**
	 * Handles the global schedule table events.
	 */
	function _handleTableEvents() {
		_handleGoingRdvClick();
		handleMouseLeave('table');
	}

	/**
	 * Handles the click on a time slot that is a GoingRdv style.
	 */
	function _handleGoingRdvClick() {
		$('table').on('click', '.goingRDV', function (e) {
			e.preventDefault();
			goingRdvClick(this);
		});
	}


	/*
		Auto-refresh section.
	*/


	/**
	 * Sets an interval to automatically refresh the display of the current date.
	 */
	function _setCurrentDateAutoRefresh() {
		setInterval(function () {
			_setCurrentDate();
		}, SET_CURRENT_DATE_TIME_INTERVAL);
	}


	return {
		init: function () {
			_handleScheduleButton();
			_initScheduleButton();
			_handleTableEvents();
			handleSectorChange(true);
			_setCurrentDateAutoRefresh();
			_setCurrentDate();
			handleHelpModal();
			_initPreviewTable();
			_initScheduleForVisibleSectorTab();
			autoRefresh(true);
			setupTooltips();

			toggleVisibility(isIE(), scheduleIEwarningAlert);

		}
	};
}();

$(document).ready(function () {
	ScheduleReadOnly.init();
});
