/**
 * Place Management - Institution Table Controller
 * Requires a `__i18n` object.
*/
var PlacesInstitutionController = function () {

    /** jQuery selector for the Places Table. */
	var placesTableSelector = '#places-table';

	/** jQuery selector for the Places Table Configuration Button. */
	var configurationButtonSelector = '.configuration-button';

	/** jQuery selector for the Places section toggle. */
	var placeArrayToggleSelection = '#place-array-toggle';

	/** jQuery selector for the configuration panel. */
	var configurationPanelSelector = '#configuration-panel';

	/** jQuery selector for the configuration hospital panel. */
	var configurationHospitalPanelSelector = '#configuration-hospital-panel';

	/** jQuery selector for the schedule modifications' results portlet. */
	var scheduleModificationsResultsPortletSelector = '#amendments-whole-portlet';


	/**
	 * Global variable that contains the infos of the selected clinic.
	 */
	var _selectedClinicInfos = {};

    //places table
    function _initInsitutionTable() {
        $(placesTableSelector).dataTable({
			language: window.DataTablesLanguage,
			autoWidth: false,
			lengthMenu: [
				[-1, 25, 50, 100],
				[__i18n.all, 25, 50, 100] // change per page values here
			],
			pageLength: -1,
			dom: "<'row'<'col-sm-6'l><'col-sm-6'f>>" +
				"<'row'<'col-sm-12't>>" +
				"<'row'<'col-sm-4'i><'col-sm-8'p>>",
			columnDefs: [
				{
					'orderable': false,
					'targets': [4, 5]
				}
			],
			order: [                
				[3, "desc"],
				[1, "asc"]
			]
        });
    }

    function _handleTableEvents() {
		_handlePlaceConfigurationClick();
		_handlePlacePreviewClick();
	};

	/**
	 * Handles a click on a `Configuration` button in the `Places Table`.
	 * When a button is clicked, it gets the clicked clinic's info and it
	 * opens the Configuration portlet and calls the function that inits
	 * the info inside that portlet.
	 */
	function _handlePlaceConfigurationClick() {
		$(configurationButtonSelector).click(function () {
			var placeId = $(this).closest('tr').children('td.placeId').text();
			var placeType = $(this).closest('tr').children('td.place-type').text();

			var sFunc = function(data) {
				if (placeType === 'clinic') {
					PlacesConfigBasicInfoController.initConfigurationPanel();
					PlacesConfigExclusionsController.getExclusionBlocks();
					PlacesSchedulesListController.initSchedulesListTable(placeId);
				} else if (placeType === 'hospital') {
					PlacesHospitalConfigController.setConfigurationPanelInfo();
				}

				toggleVisibility(placeType === 'hospital', configurationHospitalPanelSelector);
				toggleVisibility(placeType === 'clinic', configurationPanelSelector);
				toggleVisibility(false, PlacesPreviewController.previewSchedulePanelSelector, PlacesPreviewController.currentHolidaysAndPunctualsPanelSelector);

				if ($(placeArrayToggleSelection).hasClass('collapse')) {
					$(placeArrayToggleSelection).click();
				}
			}
			var fFunc = function (xhr) { }

			_retrieveSelectedClinicInfos(placeId, sFunc, fFunc);
		});
	}

	/**
	 * Handles a click on the __Preview__ button in the institution's table.
	 */
	function _handlePlacePreviewClick() {
		$('.view-holidays').click(function () {
			var clinicId = $(this).closest('tr').children('td.placeId').text();
			var sFunc = function (data) {
				PlacesPreviewController.loadClinicInfos();

				toggleVisibility(false, 
					configurationPanelSelector, 
					PlacesPreviewController.scheduleListBackButtonSelector, 
					configurationHospitalPanelSelector,
					scheduleModificationsResultsPortletSelector);

				// Collapse section
				if ($(placeArrayToggleSelection).hasClass('collapse')) {
					$(placeArrayToggleSelection).click();
				}
			}
			var fFunc = function (xhr) { }

			_retrieveSelectedClinicInfos(clinicId, sFunc, fFunc);
		});
	}

	/**
	 * Retreives the infos of the selected clinic and sets the global variable `_selectedClinicInfos`.
	 * @param {String} clinicId.
	 * @param {Function} successFunction Function called when the ajax call succeeds
	 * @param {Function} failFunction Function called when the ajax call fails.
	 */
	var _retrieveSelectedClinicInfos = function (clinicId, successFunction, failFunction) {
		var sFunc = function (data) {
			_selectedClinicInfos = {
				clinicPlaceId: data.placeId,
				clinicName: data.name,
				clinicDescription:data.description,
				clinicAddress: data.address,
				clinicFormattedAddress: data.formattedAddress,
				clinicPhone: data.phone,
				clinicLocale: (data.locale || null),
				clinicActivationStatus: data.active,
				clinicPersonalizedSpecification: data.personalizedSpecification,
				clinicOwnPatientStatus: data.ownPatientOnly,
				clinicCsstPatientStatus: (data.sisterClinicType === __sisterClinicTypes.cnesst),
				clinicSupportPandemicStatus: data.supportPandemic,
				clinicAppointmentType: data.appointmentType,
				clinicAppointmentTypeInstructions: data.appointmentTypeInstructions,
				clinicAutomaticClosureDelay: data.automaticClosureDelay,
				clinicParentPlaces: data.parentPlaces,
				clinicCreationStatuses: data.creationStatuses,
				hospitalSectorIds: data.sectorIds,
				placeType: data.placeType,
				doctorRedirection: (data.doctorRedirection || null),
				useExternalSystems: data.useExternalSystems,
				clinicRegion: data.region
			};
			successFunction(data);
		}

		PlaceService.getBasicInformations(clinicId, sFunc, failFunction);
	}

	/**
	 * Public function that shares the infos about the clicked clinic.
	 * @returns {Object}
	 */
	var _getSelectedClinicInfos = function () {
		return _selectedClinicInfos;
	}

	/**
	 * Public function to set modified infos about the clicked clinic.
	 * @param {String} key, name of propertie
	 * @param {Object} value, value to set for the propertie
	 */
	var _setSelectedClinicInfos = function (key, value) {
		_selectedClinicInfos[key] = value;
	}

	return {
		init: function () {
			_initInsitutionTable();
			_handleTableEvents();
		},
		getSelectedClinicInfos: _getSelectedClinicInfos,
		setSelectedClinicInfos: _setSelectedClinicInfos,
		retrieveSelectedClinicInfos: _retrieveSelectedClinicInfos,
		configurationPanelSelector: configurationPanelSelector
    }
}();

$(document).ready(function () {
	PlacesInstitutionController.init();
	PlacesCommonController.init();
	PlacesPreviewController.init();
	PlacesConfigBasicInfoController.init();
	PlacesConfigBaseScheduleController.init();
	PlacesConfigExclusionsController.init();
	PlacesHolidaysPunctualsController.init();
	PlacesSchedulesListController.init();
	PlacesHospitalConfigAssSectorsController.init();
});
