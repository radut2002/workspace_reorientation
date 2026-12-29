'use strict';

/**
 * Script for the About App page.
 */
var AboutAppController = function () {
	/* jQuery selector for the `Show Licenses` button. */
	var showLicensesButtonSelector = '#show-licenses-button';

	/* jQuery selector for the licenses table. */
	var licensesTableSelector = '#licenses-table';

	/* jQuery selector for the licenses table container. */
	var licensesTableContainerSelector = '#licenses-table-container';

	/**
	 * Builds a DataTable with given data.
	 * 
	 * @param {Array} licensesResult List of the licenses.
	 */
	function _buildLicensesTable(licensesResult) {
		$(licensesTableSelector).DataTable({
			"data": licensesResult,
			"pageLength": 50,
			"columns": [
				{ "data": "component" },
				{ "data": "version" },
				{ "data": "url" },
				{ "data": "licenseName" }
			],
			"columnDefs":[
				{
					createdCell: renderLicenseNameCell,
					targets: 3
				}
			],
			"order": [
				[1, "asc"]
			],
			"language": window.DataTablesLanguage,
		});
	}

	function renderLicenseNameCell(td, cellData, rowData, row, col) {
		if (rowData.licenseUrl) {
			$(td).html(
				'<a href="' + rowData.licenseUrl + '" target="_blank">' + rowData.licenseName + '</a>'
			);
		}
	}

	/**
	 * Retreives the infos of the foss report.
	 */
	var _displayLicensesTable = function _displayLicensesTable() {
		$.ajax({
			type: 'GET',
			url: '/getFossReport',
			dataType: 'json',
			xhrFields: { withCredentials: true }
		}).done(function (data) {
			toggleVisibility(true, licensesTableContainerSelector);
			_buildLicensesTable(data);
		}).fail(function (xhr) {
			toggleVisibility(false, licensesTableContainerSelector);
			if (xhr.status !== 401) {
				if (xhr.responseJSON) {
					toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
				} else {
					toastr.warning(__i18n.toastReportServiceUnavailable, __i18n.toastTypeUnavailable);
				}
			}
		});
	}

	/**
	 * Resets the licenses table by hidding it and calling the destroy function of DataTable.
	 */
	function _resetLicensesTable() {
		toggleVisibility(false, licensesTableContainerSelector);
		$(licensesTableSelector).DataTable().destroy();
	}

	/**
	 * Handles a click on the `Show Licenses` button.
	 */
	function _handleShowLicencesButtonClick() {
		$(showLicensesButtonSelector).on('click', function (event) {
			_resetLicensesTable();
			_displayLicensesTable();
		});
	}

	return {
		init: function () {
			_handleShowLicencesButtonClick();
		}
	}
}();

$(document).ready(function () {
	AboutAppController.init();
});
