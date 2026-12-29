/**
 * Client-side JavaScript for doctors management page (Doctors management page).
 * Requires a `__i18n` object.
 */
var DoctorsController = function () {

	/** jQuery selector for the Pending Places table. */
	var doctorMngmtTableSelector = '#doctor-management-table';

	/** jQuery selector for the Doctors Table Configuration Button. */
	var configurationButtonSelector = '.configuration-button';

	/** jQuery selector for the Doctors section toggle. */
	var doctorArrayToggleSelection = '#doctor-array-toggle';

	/** jQuery selector for the configuration panel. */
	var configurationPanelSelector = '#configuration-panel';

	/** jQuery selector for the doctor import panel. */
	var doctorImportPanelSelector = '#doctor-import-panel';

	/** jQuery selector for the Doctors Import Button. */
	var doctorImportButtonSelector = '#doctor-import-btn';

	/** jQuery selector for the Doctors Add Button. */
	var doctorAddButtonSelector = '#doctor-add-btn';

	/** jQuery selector for the doctor creation buttons display. */
	var createDoctorRowSelector = '#create-doctor-row';


	/**
	 * Global variable that contains the infos of the selected clinic.
	 */
	var _selectedDoctorInfos = {};
	var CHECK_ICON = '<i class="fa fa-check font-green-soft"></i>';

	var MINUS_ICON = '<i class="fa fa-ban font-red-soft"></i>';

	/**
	 * Builds the Pending Places datatable.
	 */
	function _buildDoctorsTable() {
		var doctorsTable = $(doctorMngmtTableSelector);

		doctorsTable.dataTable({
			language: window.DataTablesLanguage,
			ordering: true,
			autoWidth: false,
			lengthMenu: [
				[-1, 25, 50, 100],
				[__i18n.all, 25, 50, 100] // change per page values here
			],
			pageLength: 50,
			iDisplayLength: 50,
			columns: [
				{ data: "doctorId" },
				{ data: "name" },
				{ data: "address" },
				{ data: "phone" },
				{ data: "active" },
				{ data: "configuration" },
				{ data: "active" },
				{ data: "hospitalIds" }
			],
			columnDefs: [{
				createdCell: _renderActiveStatusCell,
				targets: 4
			},
			{
				createdCell: _renderConfigurationCell,
				targets: 5
			}],
			order: [
				[1, "asc"]
			],
			dom: "<'row'<'col-sm-6'l><'col-sm-3'B><'col-sm-3'f>>" +
				"<'row'<'col-sm-12't>>" +
				"<'row'<'col-sm-4'i><'col-sm-8'p>>",
			buttons: [{
				extend: 'excel',
				text: __i18n.commonExport,
				className: 'btn green-jungle btn-outline',
				exportOptions: {
					columns: [0, 1, 2, 3, 6, 7]
				},
				customize: customizeExport
			}],
		});
	}

	/**
	 * Customizes the Excel file.
	 * - Adds the _active_ property value for each doctor.
	 * - Replaces the _Configuration_ column for the _hospitalIds_ for each doctor.
	 *
	 * @param {Object} xlsx XML file.
	 */
	var customizeExport = function (xlsx) {
		var sheet = xlsx.xl.worksheets['sheet1.xml'];
		var rows = $('row', sheet);

		$(rows).each(function (index, elem) {
			if (index === 0) {// The first row is the table header one.
				var colsRow = $('c', elem);
				var nbColsRow = $(colsRow).length;
				var doctorActiveCol = $(colsRow)[nbColsRow - 2];	// The last col of the row is the active(hidden) one.
				var doctorHospitalIdsCol = $(colsRow)[nbColsRow - 1];	// The last col of the row is the hospitalIds one.
				$('t', doctorHospitalIdsCol).text(__i18n.hospitalLabelPlural);
				$('t', doctorActiveCol).text(__i18n.doctorStatus);
			}
		});
	}

	function _renderActiveStatusCell(td, cellData, rowData, row, col) {
		if (col === 4) {
			cellData = (typeof cellData === "boolean") ? cellData : stringToBoolean(cellData);
			$(td)
				.html(cellData ? CHECK_ICON : MINUS_ICON)
				.attr("data-sort", !cellData ? "0" : "1");
		}
	}

	function _renderConfigurationCell(td, cellData, rowData, row, col) {
		if (col === 5) {
			$(td).html(
				'<a class="configuration-button tooltips" href="javascript:;" data-qa="doctor-management-table-link-configure-doctor-' + rowData.doctorId + '"><i class="fa fa-cogs font-green-haze"></i></a>'
			);
			setTooltip('#doctor-row-'+ rowData.doctorId + ' .configuration-button', __i18n.configurationButtonTooltip, 'bottom');
		}
	}

	/**
	 * Handles a page change in the table by listening to the `draw.dt` DataTables event.
	 * Reference : https://datatables.net/reference/event/draw.
	 */
	function _handleTablePageChange() {
		$(doctorMngmtTableSelector).on('draw.dt', function () {
			// Remove previous event listeners regarding the click event.
			$(configurationButtonSelector).off('click');

			_handleDoctorConfigurationClick();
		});
	}

	/**
	 * Handles a click on a `Configuration` button in the `Doctors Table`.
	 * When a button is clicked, it gets the clicked doctor's info and it
	 * opens the Configuration portlet and calls the function that inits
	 * the info inside that portlet.
	 */
	var _handleDoctorConfigurationClick = function () {
		$(configurationButtonSelector).click(function () {
			var doctorId = $(this).closest('tr').children('td.doctor-table-id').text();

			toggleVisibility(true, configurationPanelSelector);
			toggleVisibility(false, createDoctorRowSelector);
			if ($(doctorArrayToggleSelection).hasClass('collapse')) {
				$(doctorArrayToggleSelection).click();
			}

			DoctorsConfigController.initConfigurationPanel(doctorId);
		});
	}

	/**
	 * Retreives the infos of the selected doctor and sets the global variable `_selectedDoctorInfos`.
	 * @param {string} doctorId
	 * @param {succesCallback} success - Function called when the ajax call succeeds
	 * @param {failCallback} fail - Function called when the ajax call fails.
	 */
	var _retrieveSelectedDoctorInfos = function (doctorId, success, fail) {
		$.ajax({
			type: 'GET',
			url: '/getDoctorInformations/' + parseInt(doctorId),
			headers: {'x-csrf-token': $(CSRF_SELECTOR).attr('content')},
			dataType: 'json',
			data: {},
			xhrFields: {withCredentials: true}
		}).done(function (data) {
			_selectedDoctorInfos = {
				isNewDoctor: false,
				doctorId: data.doctorId,
				name: data.name,
				address: data.address,
				formattedAddress: data.formattedAddress,
				phone: data.phone,
				active: data.active,
				hospitalIds: data.hospitalIds
			};
		}).done(function (data) {
			success(data);
		}).fail(function (xhr) {
			fail();
			if (xhr.status !== 401) {
				toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
			}
		});
	}

	/**
	 * Public function that shares the infos about the clicked doctor.
	 * @returns {Object} current selected doctor infos
	 */
	var _getSelectedDoctorInfos = function () {
		return _selectedDoctorInfos;
	}

	/**
	 * Public function to set modified infos about the clicked doctor.
	 * @param {object} value, value to set for the propertie
	 */
	var _setSelectedDoctor = function (value) {
		_selectedDoctorInfos = value;
	}

	/**
	 * Public function to set modified infos about the clicked doctor.
	 * @param {string} key, name of propertie
	 * @param {string} value, value to set for the propertie
	 */
	var _setSelectedDoctorInfos = function (key, value) {
		_selectedDoctorInfos[key] = value;
	}

	var _handleDoctorImportClick = function () {
		$(doctorImportButtonSelector).click(function () {

			toggleVisibility(true, doctorImportPanelSelector);
			if ($(doctorArrayToggleSelection).hasClass('collapse')) {
				$(doctorArrayToggleSelection).click();
			}

		});
	}

	var _handleDoctorAddClick = function () {
		$(doctorAddButtonSelector).click(function () {
			//case of a new doctor
			toggleVisibility(true, configurationPanelSelector, createDoctorRowSelector);
			if ($(doctorArrayToggleSelection).hasClass('collapse')) {
				$(doctorArrayToggleSelection).click();
			}

			DoctorsConfigController.initConfigurationPanel(null);
		});
	}

	return {
		init: function () {
			_buildDoctorsTable();
			_handleTablePageChange();
			_handleDoctorConfigurationClick();
			_handleDoctorImportClick();
			_handleDoctorAddClick();
			handleTogglePanel();
		},
		setSelectedDoctor: _setSelectedDoctor,
		getSelectedDoctorInfos: _getSelectedDoctorInfos,
		setSelectedDoctorInfos: _setSelectedDoctorInfos,
		retrieveSelectedDoctorInfos: _retrieveSelectedDoctorInfos,
		doctorMngmtTableSelector: doctorMngmtTableSelector,
		doctorArrayToggleSelection: doctorArrayToggleSelection,
		configurationPanelSelector: configurationPanelSelector,
		createDoctorRowSelector: createDoctorRowSelector,
		CHECK_ICON: CHECK_ICON,
		MINUS_ICON: MINUS_ICON
	}
}();

$(document).ready(function () {
	DoctorsController.init();
	DoctorsConfigController.init();
	DoctorsImportController.init();
});
