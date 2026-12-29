/**
 * Client-side JavaScript for place management page (Clinic's basic information configuration section).
 * Requires a `__i18n` object.
 * Requires `__automaticClosureDelayValues`.
 */

var PlacesConfigBasicInfoController = function() {

	/** jQuery selector to get the name of the selected clinic in the places table. */
	var placeTableNameSelector = '.place-table-name';

	/** jQuery selector to get the planned hours of the selected clinic in the places table. */
	var placeTablePlannedHoursSelector = '.place-table-planned-hours';

	/** jQuery selector for the clinic name in the Basic Informations section. */
	var clinicNameSelector = '#clinic-name';

	/** jQuery selector for the clinic name in the Basic Informations section. */
	var clinicDescriptionSelector = '#clinic-description';

	/** JQuery selector for the personalized specification. */
	var clinicPersonalizedSpecSelector = '#clinic-personalized-spec';

	/** jQuery selector for the personalized specification edition. */
	var editableClinicPersonalizedSpecTriggerSelector = '#editable-clinic-personalized-spec-trigger';

	/** jQuery selector for the clinic address in the Basic Informations section. */
	var clinicAddressSelector = '#clinic-address';

	/** jQuery selector for the address edition. */
	var editableClinicAddressTriggerSelector = '#editable-clinic-address-trigger';

	/** jQuery selector and id  for the address map link. */
	var addressMapsLinkSelector = '#address-maps-link';

	/** jQuery selector for the clinic phone in the Basic Informations section. */
	var clinicPhoneSelector = '#clinic-phone';

	/** jQuery selector for the clinic phone edition. */
	var editablePhoneNumberTriggerSelector = '#editable-phone-number-trigger';

	/** jQuery selector for the clinic region in the Basic Informations section. */
	var clinicRegionSelector = '#clinic-region';

	/** jQuery selector for the clinic region edition in the Basic Informations section. */
	var editableClinicRegionTriggerSelector = '#editable-clinic-region-trigger';

	/** jQuery selector for the clinic locale in the Basic Informations section. */
	var clinicLocaleSelector = '#clinic-locale';

	/** jQuery selector for the clinic locale row in the Basic Informations section. */
	var clinicLocaleRowSelector = '#clinic-locale-row';

	/** jQuery selector for the clinic support pandemic status in the Basic Informations section. */
	var clinicActivationStatusSelector = '#activation-status';

	/** jQuery selector for the clinic own patient status in the Basic Informations section. */
	var clinicOwnPatientStatusSelector = '#own-patient-status';

	/** jQuery selector for the clinic csst patient status in the Basic Informations section. */
	var clinicCsstPatientStatusSelector = '#csst-patient-status';

	/** jQuery selector for the clinic support pandemic status in the Basic Informations section. */
	var clinicSupportPandemicStatusSelector = '#support-pandemic-status';

	/** jQuery selector for the row of clinic Csst Patient Only. */
	var clinicCsstPatientRowSelector = '#clinic-csst-patient-row';

	/** jQuery selector for the Configuration portlet title. */
	var configurationSelectedClinicName = '#configuration-selected-clinic-name';

	/** jQuery selector for the Closing Time Delay Slider. */
	var clinicClosingTimeDelaySliderSelector = '#clinic-closing-time-delay-slider';

	/** jQuery selector for the appointment type. */
	var apptTypeSelector = '#appt-type';

	/** jQuery selector for the aditable appointment type trigger. */
	var editableApptTypeTriggerSelector = '#editable-appt-type-trigger';

	/** jQuery selector for the confirmation ticket preview for the Rdv Type Regular. */
	var rdvTypeConfTicketPreviewTextRegularSelector = '#rdv-type-regular-conf-ticket-preview-text';

	/** jQuery selector for the confirmation ticket preview for the Rdv Type Regular. */
	var rdvTypeConfTicketPreviewTextRegularPossiblePhoneSelector = '#rdv-type-regular-possible-phone-conf-ticket-preview-text';

	/** jQuery selector for the confirmation ticket preview for the Rdv Type Phone After Scheduling. */
	var rdvTypeConfTicketPreviewTextPhoneAfterSelector = '#rdv-type-phone-after-scheduling-conf-ticket-preview-text';

	/** jQuery selector for the confirmation ticket preview for the Rdv Type Phone At Scheduled. */
	var rdvTypeConfTicketPreviewTextPhoneAtSelector = '#rdv-type-phone-at-scheduled-conf-ticket-preview-text';

	/** jQuery selector for the confirmation ticket preview for the Rdv Type Other Directives. */
	var rdvTypeConfTicketPreviewTextOtherDirectivesSelector = '#rdv-type-other-directives-conf-ticket-preview-text';

	/** jQuery selector for the confirmation ticket preview row. */
	var rdvTypeConfTicketPreviewRowSelector = '#rdv-type-confirmation-ticket-preview-row';

	/** jQuery selector for the confirmation ticket preview row for the _Regular Personalized Instructions_ appointment type. */
	var rdvTypeConfTicketPreviewTextRegularPersonalizedInstructionsSelector = '#rdv-type-regular-personalized-instructions-conf-ticket-preview-text';

	/** jQuery selector for the confirmation ticket preview row for the Phone Personalized Instructions_ appointment type. */
	var rdvTypeConfTicketPreviewTextPhonePersonalizedInstructionsSelector = '#rdv-type-phone-personalized-instructions-conf-ticket-preview-text';

	/** jQuery selector for the confirmation ticket preview display button. */
	var rdvTypePreviewTextButtonSelector = '#rdv-type-eye-button';

	/** jQuery selector for the _Regular Personalized Instructions_ appointment type option in the dropdown selector. */
	var rdvTypeRegularPersonalizedInstructionsOptionSelector = '#rdv-type-regular-personalized-instructions';

	/** jQuery selector for the _Phone Personalized Instructions_ appointment type option in the dropdown selector. */
	var rdvTypePhonePersonalizedInstructionsOptionSelector = '#rdv-type-phone-personalized-instructions';

	var _updateAddress = {
		address:"",
		formattedAddress: "",
		region: null,
		location: null
	};

	/**
	 * Sets the Configuration Portlet Header. It gets the clinic name from the clicked elem in the Places Table
	 * and drops it in the header.
	 */
	function _setConfigurationPortletTitle() {
		var clinicName = PlacesInstitutionController.getSelectedClinicInfos().clinicName;
		$(configurationSelectedClinicName).text(clinicName);
	}

	/**
	 * Gets the info of the selected clinic and drops the infos in the Basic Informations portlet.
	 * Also initialises the Base Schedule tab and the Exclusions tab.
	 */
	function _initConfigurationPanel() {
		handleAddressMapPopover(
			addressMapsLinkSelector,
			function () {
				return PlacesInstitutionController.getSelectedClinicInfos().clinicName;
			},
			_updateAddress
		);

		_initAutomaticClosureDelaySlider({
			property: 'clinicAutomaticClosureDelay',
			saveCallback: saveAutClosurePropertyExistingClinic,
			selector: clinicClosingTimeDelaySliderSelector
		});

		_setConfigurationPortletTitle();
		_setConfigurationPanelInfo();
	}

	function _setConfigurationPanelInfo() {
		_resetBasicInformationHandlers();

		var selectedClinicInfos = PlacesInstitutionController.getSelectedClinicInfos();
		var clinicName = selectedClinicInfos.clinicName;
		var clinicDescription = selectedClinicInfos.clinicDescription;
		var clinicActivationStatus = selectedClinicInfos.clinicActivationStatus;
		var clinicOwnPatientStatus = selectedClinicInfos.clinicOwnPatientStatus;
		var clinicCsstPatientStatus = selectedClinicInfos.clinicCsstPatientStatus;
		var clinicSupportPandemicStatus = selectedClinicInfos.clinicSupportPandemicStatus;


		_updateAddress.address = selectedClinicInfos.clinicAddress;
		_updateAddress.formattedAddress = selectedClinicInfos.clinicFormattedAddress;

		if (selectedClinicInfos.clinicLocale) {
			// Locale exist, let set it and display ('fr' or 'en')
			var language = selectedClinicInfos.clinicLocale.toLowerCase().slice(0, 2) === 'fr' ? __i18n.commonFrench: __i18n.commonEnglish;
			$(clinicLocaleSelector).text(language);
			$(clinicLocaleRowSelector).show();
		} else {
			$(clinicLocaleRowSelector).hide();
		}

		/*
			Set the infos in the Basic Informations portlet.
		*/
		// Name
		$(clinicNameSelector).text(clinicName);

		// Description
		$(clinicDescriptionSelector).text(clinicDescription);

		// Address
		//set clinic address x-editable options
		var optionsAddressEditable = {
			toastMsg: __i18n.configurationBasicInfoAddressSuccessUpdateMsg,
			property: 'clinicAddress',
			saveCallback:  savePropertyExistingClinic,
			placeholder: __i18n.clinicAddressPlaceHolder,
			tooltip: __i18n.editableClinicAddressTooltip
		}

		if (__regionList.length) {
			optionsAddressEditable.regionTriggerSelector = PlacesConfigBasicInfoController.editableClinicRegionTriggerSelector;
		}

		initAddressEditable(
			clinicAddressSelector,
			editableClinicAddressTriggerSelector,
			selectedClinicInfos.clinicAddress,
			_updateAddress,
			function() {
				return PlacesInstitutionController.getSelectedClinicInfos().clinicAddress
			},
			optionsAddressEditable
		);

		// Phone
		initPhoneNumberEditable(
			clinicPhoneSelector,
			editablePhoneNumberTriggerSelector,
			selectedClinicInfos.clinicPhone,
			{
				toastMsg: __i18n.configurationBasicInfoPhoneSuccessUpdateMsg,
				property: 'clinicPhone',
				saveCallback:  savePropertyExistingClinic
			});

		// Init regions dropdown
		if (__regionList && __regionList.length > 0 && PlacesInstitutionController.getSelectedClinicInfos().clinicRegion) {
			initSelectEditable(
				clinicRegionSelector,
				editableClinicRegionTriggerSelector,
				selectedClinicInfos.clinicRegion.regionCode,
				{
					isMultiSelect: false,
					property: 'clinicRegion',
					saveCallback: saveRegionPropertyExistingClinic,
					source: __regionList.map(function (region) { return {value: region.regionCode, text: region.regionName};}),
					currentValue: PlacesInstitutionController.getSelectedClinicInfos().clinicRegion.regionCode,
					inputClass: 'form-control input-medium',
					placeholder: __i18n.hospitalPlaceholder,
					tooltip: __i18n.editableDoctorHospitalSelectTooltip
				}
			);
		}

		// Activation Status
		setCheckBoxStatus(clinicActivationStatusSelector, clinicActivationStatus, false);

		// Own Patient Status
		var hasAuthorityForOwnPatientStatus = (__userRole === roleTypes.ADMIN || __userRole === roleTypes.GESTIONNAIREETABLISSEMENT);
		setCheckBoxStatus(clinicOwnPatientStatusSelector, clinicOwnPatientStatus, hasAuthorityForOwnPatientStatus);
		if (hasAuthorityForOwnPatientStatus) {
			_handleOwnPatientOnlyCheckboxClick({
				toastMsg: __i18n.configurationBasicInfoOwnPatientOnlyStatusMessage,
				property: 'ownPatientOnly',
				saveCallback:  saveBooleanPropertyExistingClinic
			});
		}

		// CSST Patient status
		setCheckBoxStatus(clinicCsstPatientStatusSelector, clinicCsstPatientStatus, false);
		if (clinicCsstPatientStatus) {
			$(clinicCsstPatientRowSelector).show();
		} else {
			$(clinicCsstPatientRowSelector).hide();
		}

		// Support Pandemic Status
		var hasAuthorityForCovidStatus = (__userRole === roleTypes.ADMIN || __userRole === roleTypes.GESTIONNAIREETABLISSEMENT);
		var tooltipMessage = __reorPandemicMode ? null : __i18n.configurationBasicInfoCovidNotActiveTooltip;

		setCheckBoxStatus(clinicSupportPandemicStatusSelector, clinicSupportPandemicStatus, hasAuthorityForCovidStatus && __reorPandemicMode, tooltipMessage);
		if (hasAuthorityForOwnPatientStatus && __reorPandemicMode) {
			_handleCovidCheckboxClick({
				toastMsg: __i18n.configurationBasicInfoCovidStatusMessage,
				property: 'supportPandemic',
				saveCallback:  saveBooleanPropertyExistingClinic
			});
		}

		// Init personalized specification
			
		var personalizedSpecEditableOptions = {
			placeholder: __i18n.editablePersonalizedSpecificationPlaceholder,
			tooltip: __i18n.editablePersonalizedSpecificationTooltip,
			inputClass: 'form-control input-large',
			validateRegEx: __max64RegEx,
			validateMsg: __i18n.editablePersonalizedSpecificationTooLongValidation,
			toastMsg: __i18n.configurationBasicInfoPersonalizedSpecificationSuccessUpdateMsg,
			property: 'clinicPersonalizedSpecification',
			saveCallback: savePropertyExistingClinic
		}

		_initSimpleEditable(clinicPersonalizedSpecSelector,
			editableClinicPersonalizedSpecTriggerSelector,
			PlacesInstitutionController.getSelectedClinicInfos().clinicPersonalizedSpecification ? PlacesInstitutionController.getSelectedClinicInfos().clinicPersonalizedSpecification : '',
			personalizedSpecEditableOptions
		);

		// Automatic Closure Delay
		_updateAutomaticClosureDelaySlider(clinicClosingTimeDelaySliderSelector);

		// Appointment Type
		_initAppointmentTypeConfig();
	}

	/**
	 * Initializes all the stuff for the configuration of the _appointment type_ of the clinic.
	 */
	function _initAppointmentTypeConfig() {
		var selectedClinicInfos = PlacesInstitutionController.getSelectedClinicInfos();
		var clinicAppointmentType = selectedClinicInfos.clinicAppointmentType;
		var clinicAppointmentTypeInstructions = selectedClinicInfos.clinicAppointmentTypeInstructions;
		var hasRegularPersonalizedInstructions = clinicAppointmentTypeInstructions && clinicAppointmentTypeInstructions.some(function (instr) { return instr.appointmentType === __rdvTypes.REGULAR_PERSONALIZED_INSTRUCTIONS; });
		var hasPhonePersonalizedInstructions = clinicAppointmentTypeInstructions && clinicAppointmentTypeInstructions.some(function (instr) { return instr.appointmentType === __rdvTypes.PHONE_PERSONALIZED_INSTRUCTIONS; });

		_setRdvTypePreviewText(clinicAppointmentType);
		_handleRdvTypePreviewButton();

		/*
			Data preparation for the editable widget.
		*/
		var sourceEditable = [
			{
				text: __i18n.configurationBasicInfoReorTypeRegularOptionGroupLabel,
				children: [
					{
						text: getRdvTypeInfoFromKey(__rdvTypes.REGULAR).localizedLabel,
						id: __rdvTypes.REGULAR
					},
					{
						text: getRdvTypeInfoFromKey(__rdvTypes.REGULAR_POSSIBLE_PHONE).localizedLabel,
						id: __rdvTypes.REGULAR_POSSIBLE_PHONE
					}
				]
			},
			{
				text: __i18n.configurationBasicInfoReorTypePhoneOptionGroupLabel,
				children: [
					{
						text: getRdvTypeInfoFromKey(__rdvTypes.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE).localizedLabel,
						id: __rdvTypes.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE
					},
					{
						text: getRdvTypeInfoFromKey(__rdvTypes.PHONE_AT_TIME_OF_APPOINTMENT).localizedLabel,
						id: __rdvTypes.PHONE_AT_TIME_OF_APPOINTMENT
					}
				]
			},
			{
				text: __i18n.configurationBasicInfoReorTypeOtherOptionGroupLabel,
				children: [
					{
						text: getRdvTypeInfoFromKey(__rdvTypes.OTHERS).localizedLabel,
						id: __rdvTypes.OTHERS
					}
				]
			},
		];

		if (hasRegularPersonalizedInstructions) {
			sourceEditable[0].children.push({
				text: getRdvTypeInfoFromKey(__rdvTypes.REGULAR_PERSONALIZED_INSTRUCTIONS).localizedLabel,
				id: __rdvTypes.REGULAR_PERSONALIZED_INSTRUCTIONS
			});
		}

		if (hasPhonePersonalizedInstructions) {
			sourceEditable[1].children.push({
				text: getRdvTypeInfoFromKey(__rdvTypes.PHONE_PERSONALIZED_INSTRUCTIONS).localizedLabel,
				id: __rdvTypes.PHONE_PERSONALIZED_INSTRUCTIONS
			});
		}

		/*
			Special case when we have personnalized instructions.
		*/
		toggleVisibility(hasRegularPersonalizedInstructions, rdvTypeRegularPersonalizedInstructionsOptionSelector);
		toggleVisibility(hasPhonePersonalizedInstructions, rdvTypePhonePersonalizedInstructionsOptionSelector);

		if (hasRegularPersonalizedInstructions) {
			var regularPersonalizedInstructions = clinicAppointmentTypeInstructions.filter(function (instr) { return instr.appointmentType === __rdvTypes.REGULAR_PERSONALIZED_INSTRUCTIONS; })[0].instructions[__i18n.locale];
			$(rdvTypeConfTicketPreviewTextRegularPersonalizedInstructionsSelector).html(regularPersonalizedInstructions);
		}

		if (hasPhonePersonalizedInstructions) {
			var phonePersonalizedInstructions = clinicAppointmentTypeInstructions.filter(function (instr) { return instr.appointmentType === __rdvTypes.PHONE_PERSONALIZED_INSTRUCTIONS; })[0].instructions[__i18n.locale];
			$(rdvTypeConfTicketPreviewTextPhonePersonalizedInstructionsSelector).html(phonePersonalizedInstructions);
		}

		initSelectEditable(
			apptTypeSelector,
			editableApptTypeTriggerSelector,
			clinicAppointmentType,
			{
				isMultiSelect: false,
				property: 'clinicAppointmentType',
				saveCallback: saveRdvTypePropertyExistingClinic,
				source: sourceEditable,
				currentValue: PlacesInstitutionController.getSelectedClinicInfos().clinicAppointmentType,
				inputClass: 'form-control input-large',
				placeholder: __i18n.hospitalPlaceholder,
				tooltip: __i18n.editableDoctorHospitalSelectTooltip,
				onSelectTrigger: function (selectedValue) { _setRdvTypePreviewText(selectedValue); }
			}
		);
	}

	function _setRdvTypePreviewText(value) {
		// display-none to all the types.
		$('#rdv-type-conf-ticket-preview-text').children().each(function (index, element) {
			toggleVisibility(false, element);
		});

		// Remove the display-none only for the current rdv type.
		var selector = getRdvTypeInfoFromKey(value).confTicketPreviewTextSelector;
		toggleVisibility(true, selector);
	}

	function _handleRdvTypePreviewButton () {
		$(rdvTypePreviewTextButtonSelector).on('click', function (evt) {
			$(rdvTypeConfTicketPreviewRowSelector).toggleClass('display-none');
		});
	}

	/**
	 * Reset handler on the input (checkbox).
	 */
	function _resetBasicInformationHandlers() {
		$(clinicSupportPandemicStatusSelector).off('ifClicked');
		$(clinicOwnPatientStatusSelector).off('ifClicked');

		// Close the preview if it was open, and remove the `click event` from the button.
		$(rdvTypeConfTicketPreviewRowSelector).addClass('display-none');
		$(rdvTypePreviewTextButtonSelector).off('click');
	}

	/**
	 * Handles the click on the Own Patients Only checkbox.
	 */
	function _handleOwnPatientOnlyCheckboxClick(options) {
		$(clinicOwnPatientStatusSelector).on('ifClicked', function (event) {
			var checked = !event.target.checked;
			options.saveCallback(checked, options.property, options.toastMsg, clinicOwnPatientStatusSelector);
		});
	}

	/**
	 * Handles the click on the COVID checkbox.
	 */
	function _handleCovidCheckboxClick(options) {
		$(clinicSupportPandemicStatusSelector).on('ifClicked', function (event) {
			var checked = !event.target.checked;
			options.saveCallback(checked, options.property, options.toastMsg, clinicSupportPandemicStatusSelector);
		});
	}

	/**
	 * Generic function that makes an AJAX call to the 'updateBasicInformations' route.
	 * @param {object} body All the fields to update and their value
	 * @param {Function} successFunction Instructions that will be executed if the call succeeds
	 * @param {Function} failFunction Instructions that will be executed if the call fails
	 */
	function _updateBasicInformations(body, successFunction, failFunction) {
		$.ajax({
			type: 'PATCH',
			url: '/updateBasicInformations/' + PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId,
			headers: {'x-csrf-token': $(CSRF_SELECTOR).attr('content')},
			dataType: "json",
			contentType: 'application/json',
			data: JSON.stringify(body),
			xhrFields: {withCredentials: true}
		}).done(function () {
			successFunction();
		}).fail(function (xhr) {
			failFunction();
			if (xhr.status !== 401) {
				toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
			}
		});
	}

	/**
	 * Makes the Ajax call to get the Exclusion Blocs of a specific clinic.
	 */
	var _getExclusionBlocsForClinic = function () {
		$.ajax({
			type: 'GET',
			url: '/getExclusionBlocsForClinic/' + PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId,
			headers: {'x-csrf-token': $(CSRF_SELECTOR).attr('content')},
			dataType: "json",
			data: { },
			xhrFields: {withCredentials: true}
		}).done(function (data) {
			_buildExclusionBlocsTable(data);
		}).fail(function (xhr) {
			if (xhr.status !== 401) {
				toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
			}
		});
	}

	/**
	 * Builds the UI with the blocs id/name and complaints name.
	 * @param {Object} exclusionBlocs Array of the exclusion blocs of a clinic.
	 */
	var _buildExclusionBlocsTable = function (exclusionBlocs) {
		$(exclusionBlocsTableSelector).html('');										// Remove old HTML in the selector.

		if (exclusionBlocs.length === 0) {												// If there's no excluded blocs for the clinic, show a significant message.
			$(exclusionBlocsTableSelector).append('<h4>' + __i18n.exclusionBlocksEmpty + '</h4>');
		}

		exclusionBlocs.forEach(function (bloc) {										// Looping along the blocs.
			var blocId = bloc.blocId;
			var blocName = bloc.blocName;
			$(exclusionBlocsTableSelector).append('<h4>' + blocId + ' - ' + blocName + '</h4>');	// Rendering the bloc's id and bloc's name.

			bloc.pathologies.forEach(function (complaint) {								// Looping on the excluded complaints of a bloc.
				var template = $('#exclusion-blocs-template').clone();

				template.find('#pathology-name').text(complaint.pathologyName);
				template.find('#pathology-id').text(complaint.pathologyId);
				template.removeClass('display-none');

				$(exclusionBlocsTableSelector).append(template);
			});
		});
	};



	/**
	 * Updates the slider with the current value of the place's automatic closure delay parameter.
	 */
	var _updateAutomaticClosureDelaySlider = function (selector) {
		var slider = $(selector).data('ionRangeSlider');

		slider.update({from: __automaticClosureDelayValues.indexOf(PlacesInstitutionController.getSelectedClinicInfos().clinicAutomaticClosureDelay)});
	}

	var _formatAsAutomaticClosureDelayValue = function (value) {
		return value < 60 ? value + 'min.' : value / 60 + 'h.';
	}

	/**
	 * Initializes the slider for the automatic closure delay param of the clinic.
	 */
	var _initAutomaticClosureDelaySlider = function (options) {
		$(clinicClosingTimeDelaySliderSelector).ionRangeSlider({
			grid: true,
			from: 0,
			to: __automaticClosureDelayValues.length,
			values: __automaticClosureDelayValues,
			prettify: function (val) {
				return PlacesConfigBasicInfoController.formatAsAutomaticClosureDelayValue(val);
			},
			onFinish: function (evt) {
				// update only if the value changed.
				if (evt.from_value !== PlacesInstitutionController.getSelectedClinicInfos().clinicAutomaticClosureDelay) {
					options.saveCallback(evt.from_value, options.property, options.property.selector)
				}
			}
		});
	}

	/**
	 * Public function that shares the infos about the _updateAddress.
	 * @returns {Object}
	 */
	var _getUpdateAddress = function () {
		return _updateAddress;
	}

	return {
		init: function() { },
		initAppointmentTypeConfig: _initAppointmentTypeConfig,
		initConfigurationPanel: _initConfigurationPanel,
		initAutomaticClosureDelaySlider: _initAutomaticClosureDelaySlider,
		setConfigurationPanelInfo: _setConfigurationPanelInfo,
		getExclusionBlocsForClinic: _getExclusionBlocsForClinic,
		updateBasicInformations: _updateBasicInformations,
		handleOwnPatientOnlyCheckboxClick: _handleOwnPatientOnlyCheckboxClick,
		handleCovidCheckboxClick:_handleCovidCheckboxClick,
		formatAsAutomaticClosureDelayValue: _formatAsAutomaticClosureDelayValue,
		setRdvTypePreviewText: _setRdvTypePreviewText,
		getUpdateAddress: _getUpdateAddress,
		placeTablePlannedHoursSelector: placeTablePlannedHoursSelector,
		clinicClosingTimeDelaySliderSelector: clinicClosingTimeDelaySliderSelector,
		clinicPhoneSelector: clinicPhoneSelector,
		editablePhoneNumberTriggerSelector: editablePhoneNumberTriggerSelector,
		clinicAddressSelector: clinicAddressSelector,
		editableClinicAddressTriggerSelector: editableClinicAddressTriggerSelector,
		clinicOwnPatientStatusSelector: clinicOwnPatientStatusSelector,
		clinicSupportPandemicStatusSelector: clinicSupportPandemicStatusSelector,
		rdvTypeConfTicketPreviewTextRegularSelector: rdvTypeConfTicketPreviewTextRegularSelector,
		rdvTypeConfTicketPreviewTextRegularPossiblePhoneSelector: rdvTypeConfTicketPreviewTextRegularPossiblePhoneSelector,
		rdvTypeConfTicketPreviewTextPhoneAfterSelector: rdvTypeConfTicketPreviewTextPhoneAfterSelector,
		rdvTypeConfTicketPreviewTextPhoneAtSelector: rdvTypeConfTicketPreviewTextPhoneAtSelector,
		rdvTypeConfTicketPreviewTextOtherDirectivesSelector: rdvTypeConfTicketPreviewTextOtherDirectivesSelector,
		rdvTypeConfTicketPreviewTextRegularPersonalizedInstructionsSelector: rdvTypeConfTicketPreviewTextRegularPersonalizedInstructionsSelector,
		rdvTypeConfTicketPreviewTextPhonePersonalizedInstructionsSelector: rdvTypeConfTicketPreviewTextPhonePersonalizedInstructionsSelector,
		apptTypeSelector: apptTypeSelector,
		editableApptTypeTriggerSelector: editableApptTypeTriggerSelector,
		clinicRegionSelector: clinicRegionSelector,
		editableClinicRegionTriggerSelector: editableClinicRegionTriggerSelector,
		addressMapsLinkSelector: addressMapsLinkSelector
	}
}();
