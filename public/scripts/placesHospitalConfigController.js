/**
 * Client-side JavaScript for place management page (Hospital's basic information configuration section).
 * Requires a `__i18n` object.
 */

var PlacesHospitalConfigController = function () {
	/** jQuery selector for the Configuration portlet title. */
	var configurationSelectedHospitalName = "#configuration-selected-hospital-name";

	/** JQuery selector for the 'enable doctor redirections' checkbox. */
	var externalProfsComponentSelector = '#external-profs-component';

	/** jQuery selector for the clinic own patient status in the Basic Informations section. */
	var hospitalDoctorRedirectionStatusSelector = '#doctor-redirection-status';

	/** JQuery selector for the 'allow redirections using external systems' checkbox.   */
	var useExternalSystemsStatusSelector = '#allow-external-rdv-status';

	/**
	 * Reset handler on the input (checkbox).
	 */
	function _resetBasicInformationHandlers() {
		$(useExternalSystemsStatusSelector).off('ifClicked');
		$(hospitalDoctorRedirectionStatusSelector).off('ifClicked');
		PlacesHospitalConfigAssSectorsController.resetBasicInformationHandlers();
	}

	function _setConfigurationPanelInfo() {
		var selectedHospitalInfos = PlacesInstitutionController.getSelectedClinicInfos();

		_resetBasicInformationHandlers();

		var doctorRedirectionStatus = selectedHospitalInfos.doctorRedirection;
		var useExternalSystemsStatus = selectedHospitalInfos.useExternalSystems;

		// Resets the Modify/Add sector section.
		PlacesHospitalManageSectorController.cancel();

		/* External Systems use Status */
		setCheckBoxStatus(useExternalSystemsStatusSelector, useExternalSystemsStatus, true);

		toggleVisibility(useExternalSystemsStatus, externalProfsComponentSelector);

		setCheckBoxStatus(hospitalDoctorRedirectionStatusSelector, doctorRedirectionStatus, true);
		_handleCheckboxClick({
			selector: hospitalDoctorRedirectionStatusSelector,
			toastMsg: __i18n.configurationBasicInfoDoctorRedirectionStatusMessage,
			property: 'doctorRedirection',
			saveCallback: saveBooleanPropertyExistingClinic
		});

		// Toggling the externalProfsComponent on and off when the useExternalSystems checkbox is clicked.
		_handleCheckboxClick({
			selector: useExternalSystemsStatusSelector,
			toastMsg: __i18n.configurationBasicInfoAllowExternalSystemsStatusMessage,
			property: 'useExternalSystems',
			saveCallback: function (newValue, key, toastMsg, selector) {
				toggleVisibility(newValue, externalProfsComponentSelector);
				saveBooleanPropertyExistingClinic(newValue, key, toastMsg, selector);
			}
		});

		/* Associated Sectors */
		PlacesHospitalConfigAssSectorsController.initAssociatedSectors(selectedHospitalInfos);

		_setConfigurationPortletTitle(selectedHospitalInfos.clinicName)
	}

	/**
	 * Sets the name of the hospital in the portlet's title.
	 * 
	 * @param {String} hospitalName Name of the hospital.
	 */
	function _setConfigurationPortletTitle(hospitalName) {
		$(configurationSelectedHospitalName).text(hospitalName);
	}

	/**
	 * Handles the click events of the checkboxes.
	 */
	function _handleCheckboxClick(options) {
		$(options.selector).on('ifClicked', function (event) {
			var checked = !event.target.checked;
			options.saveCallback(checked, options.property, options.toastMsg, options.selector);
		});
	}


	return {
		init: function () { },
		setConfigurationPanelInfo: _setConfigurationPanelInfo,
	}
}();
