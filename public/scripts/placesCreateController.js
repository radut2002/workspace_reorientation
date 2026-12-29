/**
 * Client-side JavaScript for place create management page (Clinic's creation page).
 * Requires a `__i18n` object.
 */
var PlacesCreateController = function () {

	/** jQuery selector for the clinic create panel. */
	var placeCreatePanelSelector = '#place-create-panel';

	/** jQuery selector for the clinic pending panel. */
	var placeCreatePendingSelector = '#place-pending-panel';

	/** jQuery selector for the clinic create steps panel. */
	var placeCreateStepsSelector = '#place-create-steps-panel';

	/** jQuery selector for the clinic steps panel. */
	var placeStepsSelector = '#place-steps-panel';

	/** jQuery selector for the clinic create button. */
	var placeCreateBtnSelector = '#place-create-button';

	/** jQuery selector for the step title. */
	var stepTitleSelector = '#step-title';

	/** jQuery selector for the step-line step One. */
	var stepOneSelector = '#step-one';

	/** jQuery selector for the step-line step two. */
	var stepTwoSelector = '#step-two';

	/** jQuery selector for the step-line step three. */
	var stepThreeSelector = '#step-three';

	/** jQuery selector for the step-line step four. */
	var stepFourSelector = '#step-four';

	/** jQuery selector for the step-line step five. */
	var stepFiveSelector = '#step-five';

	/** jQuery selector for the panel step One. */
	var panelStepOneSelector = '#panel-step-one';

	/** jQuery selector for the panel step two. */
	var panelStepTwoSelector = '#panel-step-two';

	/** jQuery selector for the panel step three. */
	var panelStepThreeSelector = '#panel-step-three';

	/** jQuery selector for the panel step four. */
	var panelStepFourSelector = '#panel-step-four';

	/** jQuery selector for the panel step five. */
	var panelStepFiveSelector = '#panel-step-five';

	/** jQuery selector for the Pending Places table. */
	var placeMngmtPendingPlaceTableSelector = '#place-management-pending-table';
	
	/** jQuery selector for the `continue` button in the Pending Places table. */
	var pendingPlaceContinueButtonSelector = '.continueCreation';
	
	/** jQuery selector for the `delete` button in the Pending Places table. */
	var pendingPlaceDeleteButtonSelector = '.deleteCreation';

	/** jQuery selector for the `done-status` button in the Pending Places table. */
	var pendingPlaceDoneStatusButtonSelector = '.done-status';	

	/** jQuery selector for the `error-status` button in the Pending Places table. */
	var pendingPlaceErrorStatusButtonSelector = '.error-status';

	/** jQuery selector for the `empty-status` button in the Pending Places table. */
	var pendingPlaceEmptyStatusButtonSelector = '.empty-status';

	/** jQuery selector for the clinic name. */
	var clinicNameSelector = '#clinic-name';

	/** jQuery selector for the clinic name edition. */
	var editableClinicNameTriggerSelector = '#editable-clinic-name-trigger';

	/** jQuery selector for the clinic description. */
	var clinicDescriptionSelector = '#clinic-description';

	/** jQuery selector for the clinic description edition. */
	var editableClinicDescriptionTriggerSelector = '#editable-clinic-description-trigger';

	/** jQuery selector for the clinic hospital row. */
	var hospitalRowSelector = '#hospital-row';

	/** jQuery selector for the clinic hospital dropDown. */
	var hospitalDropDownSelector = '#hopital-dropdown';

	/** jQuery selector for the clinic create button row. */
	var createClinicButtonRowSelector = '#create-clinic-row';

	/** jQuery selector for the clinic create button. */
	var placeSaveButtonSelector = '#place-save-button';

	/** jQuery selector for the clinic activation status row. */
	var activationStatusRowSelector = '#activation-row';

	/** jQuery selector for the clinic create schedule button row. */
	var createScheduleButtonRowSelector = '#create-schedule-row';

	/** jQuery selector for the schedule create button. */
	var createScheduleSaveButtonSelector = '#create-schedule-save-button';

	/** jQuery selector for the schedule skip step button. */
	var createScheduleSkipStepButtonSelector = '#create-schedule-skip-step-button';

	/** JQuery selector for the personalized specification. */
	var clinicPersonalizedSpecSelector = '#clinic-personalized-spec';

	/** jQuery selector for the personalized specification edition. */
	var editableClinicPersonalizedSpecTriggerSelector = '#editable-clinic-personalized-spec-trigger';

	/** jQuery selector for the schedule create button. */
	var baseScheduleCurrentLabelSelector = '#base-schedule-current-label';

	/** jQuery selector for the schedule create button. */
	var baseScheduleSelectSelector = '#base-schedule-select';

	/** jQuery selector for the clinic create exclusion button row. */
	var createExclusionButtonRowSelector = '#create-exclusion-row';

	/** jQuery selector for the exclusion create button. */
	var createExclusionSaveButtonSelector = '#create-exclusion-save-button';

	/** jQuery selector for the exclusion skip step button. */
	var createExclusionSkipStepButtonSelector = '#create-exclusion-skip-step-button';

	/** jQuery class selector for the skip step buttons. */
	var skipStepButtonSelector = '.skip-step-button';
	
	/** jQuery class selector for reload pag button. */
	var placeReloadPageBtnSelector = '.place-reload-page-btn';

	var stepSelectors = [stepOneSelector, stepTwoSelector, stepThreeSelector, stepFiveSelector];

	var panelStepSelectors = [panelStepOneSelector, panelStepTwoSelector, panelStepThreeSelector, panelStepFiveSelector];

	var stepKeys = ['stepOne', 'stepTwo',  'stepThree', 'stepFive'];

	var stepButtonClasses = ['done', 'error', 'active'];

	var stepIds = ['step-one', 'step-two',  'step-three', 'step-five'];

	var currentStep;

	var _defaultNewClinic, isNewClinic;

	var clinicNameEditableOptions, clinicDescriptionEditableOptions, optionsPhoneEditable, optionsAddressEditable, personalizedSpecEditableOptions,
		ownPatientOnlyOptions, covidOptions, autClosuresOptions, rdvTypeOptions = {}, hospitalDropDownOptions, regionOptions;

	var _initDefaultClinicValue = function() {
		_defaultNewClinic  = {
			clinicName: '',
			clinicDescription: '',
			clinicAddress: '',
			clinicFormattedAddress: '',
			clinicPhone: '',
			clinicRegion: __regionList.length ? '' : null,
			clinicOwnPatientOnly: false,
			clinicParentPlaces: [],
			clinicPersonalizedSpecification: '',
			clinicSupportPandemic: false,
			clinicAppointmentType: __rdvTypes.REGULAR,
			clinicAutomaticClosureDelay: 120,
			clinicCreationStatuses: {stepOne: 'active', stepTwo: 'empty', stepThree: 'empty', stepFour: 'empty', stepFive: 'empty'}
		}
	}

	/** centralized settings of all widgets callback methods */
	var _setAllWidgetsCallback = function () {
		clinicNameEditableOptions.saveCallback = isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic;
		clinicDescriptionEditableOptions.saveCallback = isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic;
		optionsPhoneEditable.saveCallback = isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic;
		hospitalDropDownOptions.saveCallback = isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic;
		optionsAddressEditable.saveCallback = isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic;
		ownPatientOnlyOptions.saveCallback = isNewClinic ? savePropertyNewClinic : saveBooleanPropertyExistingClinic;
		personalizedSpecEditableOptions.saveCallback = isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic;
		covidOptions.saveCallback = isNewClinic ? savePropertyNewClinic : saveBooleanPropertyExistingClinic;
		autClosuresOptions.saveCallback = isNewClinic ? savePropertyNewClinic : saveAutClosurePropertyExistingClinic;
		rdvTypeOptions.saveCallback = isNewClinic ? saveRdvTypePropertyNewClinic : saveRdvTypePropertyExistingClinic;
		hospitalDropDownOptions.saveCallback = isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic;

		if (__regionList.length) {
			regionOptions.saveCallback = isNewClinic ? saveRegionPropertyNewClinic :saveRegionPropertyExistingClinic;
		}
	}

	/** Handle the visiblility of different panels */
	var _setClinicCreationPanels = function(isHome) {
		toggleVisibility(isHome,
			placeCreatePanelSelector,
			placeCreatePendingSelector,
			activationStatusRowSelector,
			PlacesSchedulesListController.schedulesListWholePortletSelector,
			PlacesConfigBaseScheduleController.approvePlannedHoursBtnSelector,
			PlacesConfigBaseScheduleController.saveScheduleButtonSelector,
			baseScheduleSelectSelector
		);
		toggleVisibility(!isHome,
			placeCreateStepsSelector,
			placeStepsSelector,
			createClinicButtonRowSelector,
			hospitalRowSelector,
			createScheduleButtonRowSelector,
			createExclusionButtonRowSelector,
			baseScheduleCurrentLabelSelector);
	}

	/** Handle place create button click panel */
	var _handlePlaceCreateButton = function () {
		$(placeCreateBtnSelector).on('click', function (e) {
			_setConfigurationPanelInfo();
			_setClinicCreationPanels(false);
			toggleVisibility(true, '.required');

			//case of a new clinic
			isNewClinic = true;
			_setAllWidgetsCallback();
			_setStepContent(PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses);
			_setStepsPanels(panelStepOneSelector);
		});
	};

	/** Handle save place button click */
	var _handlePlaceSaveButton = function () {
		PlacesCommonController.toggleButton(placeSaveButtonSelector, true);
		var sFunc = function (data) {
			toastr.success(__i18n.btnSavePlaceSuccessMessage, __i18n.btnSaveSuccessTitle);
			isNewClinic = false;
			_setAllWidgetsCallback();
			$(placeSaveButtonSelector).text(__i18n.nextStep);
			//for the moment only placeId and schedules is set (for future developement adjust items you may need)
			PlacesInstitutionController.setSelectedClinicInfos('clinicPlaceId', data.placeId);
			PlacesSchedulesListController.initSchedulesListTable(data.placeId);
			PlacesConfigExclusionsController.getExclusionBlocks();
			_setNextStepStatus('active');
		};
		var fFunc = function (xhr) {
			_setStepStatus('stepOne', 'error');
			if (xhr.status !== 401) {
				toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
			}
		};

		$(placeSaveButtonSelector).on('click', function (e) {
			if(isNewClinic){
				if(!isSomeFieldsInEditableMode() && isMandatoryFieldsCompleted()){
					_setStepStatus('stepOne', 'done');
					var payload = _preparePayloadFromClinic();
					_savePlace(payload, sFunc, fFunc);
				} else {
					_setStepStatus('stepOne', 'error');
				}
			} else {
				_setNextStepStatus('active');
			}
		});
	};

	// Different from default plannedHours (remove effective Date)
	var isDeepEqualToDefault = function() {
		var defaultPlannedHours = JSON.parse(JSON.stringify(getDefaultSchedule()));
		var currentPlannedHours = JSON.parse(JSON.stringify(PlacesConfigBaseScheduleController.getPlannedHours()));
		delete currentPlannedHours.effectiveDate;
		delete currentPlannedHours.schedule;
		return deepEqual(defaultPlannedHours, currentPlannedHours)
	}

	/** Handle save schedule button click */
	var _handleCreateScheduleSaveButton = function () {
		$(createScheduleSaveButtonSelector).on('click', function (e) {
			//check is there is modifications
			if (!$(createScheduleSaveButtonSelector).hasClass('disabled')) {
				var isDeepEqual = isDeepEqualToDefault();
				_setStepStatus('stepTwo', (isDeepEqual ? 'doneEmpty' : 'done'));
				if (!isDeepEqual){
					_savePlannedHoursDialog(savePlannedHoursPendingClinic);
				} else {
					var payload = {};
					var plannedHours = PlacesConfigBaseScheduleController.getPlannedHours();
					//date in the past
					plannedHours.effectiveDate = moment(new Date()).startOf('days').add(-1, 'days').toISOString();
					PlacesConfigBaseScheduleController.setPlannedHours(plannedHours);
					payload.plannedHours = PlacesConfigBaseScheduleController.getPlannedHours();
					savePlannedHoursPendingClinic(payload);
				}
			}
		});
	}

	/** Handle save schedule button click */
	var _handleCreateExclusionSaveButton = function () {
		$(createExclusionSaveButtonSelector).on('click', function (e) {
			//check is there is modifications
			if (!$(createExclusionSaveButtonSelector).hasClass('disabled')) {
				_setStepStatus('stepThree', (PlacesConfigExclusionsController.countExclusionBlocks(PlacesConfigExclusionsController.availableExclusionBlockSelector) === PlacesConfigExclusionsController.MAX_EXCLUSION_BLOCKS ? 'doneEmpty' : 'done'));
				var updates = { creationStatuses: PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses};
				savePropertyExistingClinic(updates, 'creationStatuses', __i18n.configurationCreationStatusesMessage);
			}
		});
	}

	/** Handle save schedule button click */
	var _handleCreateSkipStepButton = function () {
		$(skipStepButtonSelector).on('click', function (e) {
			if ($(this).is(createScheduleSkipStepButtonSelector)){
				_setStepStatus('stepTwo', 'error');
			}
			else if ($(this).is(createExclusionSkipStepButtonSelector)) {
				_setStepStatus('stepThree', 'error');
			}
			var updates = { creationStatuses: PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses};
			savePropertyExistingClinic(updates, 'creationStatuses', __i18n.configurationCreationStatusesMessage);
		});
	}

	/** set step status */
	var _setStepStatus = function (key, status){
		var clinicCreationStatuses = PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses;
		if (clinicCreationStatuses[key] === 'empty' || clinicCreationStatuses[key] === 'active') {
			clinicCreationStatuses[key] = status;
		} else if ((clinicCreationStatuses[key] === 'doneEmpty' || clinicCreationStatuses[key] === 'done' || clinicCreationStatuses[key] === 'error') && (status === 'doneEmpty' || status === 'done' || status === 'error') ){
			clinicCreationStatuses[key] = status;
		}
		PlacesInstitutionController.setSelectedClinicInfos('clinicCreationStatuses', clinicCreationStatuses);
		_setStepContent(PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses);
	}

	/** unset all steps set to active except the current key */
	var _unsetActiveStatus = function (currentKey) {
		var clinicCreationStatuses = PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses;
		Object.keys(clinicCreationStatuses).forEach(function(key) {
			if (clinicCreationStatuses[key] === 'active' && key !== currentKey){
				clinicCreationStatuses[key] = 'empty';
			}
		});
		PlacesInstitutionController.setSelectedClinicInfos('clinicCreationStatuses', clinicCreationStatuses);
		_setStepContent(PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses);
	}

	/** Handle step button click panel */
	var _handleStepsButton = function () {
		$("[id^='step-']").on('click', function (e) {
			if (!$(this).hasClass('disabled')) {
				if (PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId) {
					var classNames = $(this).attr("class").split(" ");
					var isEmptyStep = getArraysIntersection(classNames, stepButtonClasses).length === 0;

					var elementId = $(this).attr('id');
					var elementName = $(this).attr('name');

					if (isEmptyStep) {
						var index = stepKeys.indexOf(elementName)
						var firstEmptyStep = _getfirstEmptyStep(PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses);
						var activeStep = _getActiveStep(PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses);
						var firstActivOrEmptyStepKeyIndex = activeStep !== "" ? stepKeys.indexOf(activeStep) : stepKeys.indexOf(firstEmptyStep);
						if (firstActivOrEmptyStepKeyIndex <= index) {
							if (firstActivOrEmptyStepKeyIndex < index)
								toastr.warning(__i18n.toastNavigationWarningMessage, __i18n.toastNavigationWarningTitle);
							index = firstActivOrEmptyStepKeyIndex;
							elementId = stepIds[index];
							elementName = stepKeys[index];
						}
					}
					//TODO set other step button other than the current one
					_setStepsPanels('#panel-' + elementId);
					_unsetActiveStatus(elementName);
					_setStepStatus(elementName, 'active');

					if (elementId === 'step-five') {
						PlacesCreateApprovalController.updateMissingStepsMessage();
						PlacesCreateApprovalController.updatePlaceApprovalBtnStatus();
					}

				}
			}
		});
	}

	var isMandatoryFieldsCompleted = function(){
		var infos = PlacesInstitutionController.getSelectedClinicInfos();

		// We check if we have regions, if not we just set the verification to true.
		var regionVerification = true;
		if (__regionList.length) {
			regionVerification = infos.clinicRegion ? Object.keys(infos.clinicRegion).length > 0 : false;
		}

		return (!!infos.clinicName.length && !!infos.clinicDescription.length && !!infos.clinicAddress.length && !!infos.clinicFormattedAddress.length && !!infos.clinicParentPlaces.length && regionVerification);
	}

	var isSomeFieldsInEditableMode = function(){
		return !!$('h5 .editable-input').length;
	}

	var _handleEditableLink = function() {
		$("a[id^='editable-']").on('click', function (e) {
			PlacesCommonController.toggleButton(placeSaveButtonSelector, true);
		});
	};

	var _handleEditableLinkRemove = function() {
		$("h5").on('DOMNodeInserted', function(e) {
			PlacesCommonController.toggleButton(placeSaveButtonSelector, isSomeFieldsInEditableMode() || !isMandatoryFieldsCompleted());
		}).on('DOMNodeRemoved', function(e) {
			PlacesCommonController.toggleButton(placeSaveButtonSelector, isSomeFieldsInEditableMode() || !isMandatoryFieldsCompleted());
		});
	}

	var _setState = function(selector, state){
		switch (state) {
			case 'active':
				$(selector).removeClass('active done error').addClass(state);
				$(selector).find('.mt-step-content > i').removeClass('fa-check fa-pencil fa-times fa-share fa-minus').addClass('fa-pencil');
				break;
			case 'doneEmpty':
				$(selector).removeClass('active done error').addClass('done');
				$(selector).find('.mt-step-content > i').removeClass('fa-check fa-pencil fa-times fa-share fa-minus').addClass('fa-minus');
				break;
			case 'done':
				$(selector).removeClass('active done error').addClass(state);
				$(selector).find('.mt-step-content > i').removeClass('fa-check fa-pencil fa-times fa-share fa-minus').addClass('fa-check');
				break;
			case 'error':
				$(selector).removeClass('active done error').addClass(state);
				$(selector).find('.mt-step-content > i').removeClass('fa-check fa-pencil fa-times fa-share fa-minus').addClass('fa-share');
				break;
			default:
				$(selector).removeClass('active done error');
				$(selector).find('.mt-step-content > i').removeClass('fa-check fa-pencil fa-times fa-share fa-minus').addClass('fa-times');
		}
	}

	var _setStepContent = function (creationStatuses) {
		//loop throught all steps
		stepKeys.forEach(function(key, idx) {
			_setState(stepSelectors[idx], creationStatuses[key]);
		});
	}

	var _setStepsPanels = function (selector){
		switch (selector) {
			case panelStepOneSelector:
				toggleVisibility(true, panelStepOneSelector);
				toggleVisibility(false, panelStepTwoSelector, panelStepThreeSelector, panelStepFourSelector, panelStepFiveSelector);
				currentStep = stepKeys[0];
				break;
			case panelStepTwoSelector:
				toggleVisibility(true, panelStepTwoSelector);
				toggleVisibility(false, panelStepOneSelector, panelStepThreeSelector, panelStepFourSelector, panelStepFiveSelector);
				currentStep = stepKeys[1];
				break;
			case panelStepThreeSelector:
				toggleVisibility(true, panelStepThreeSelector);
				toggleVisibility(false, panelStepOneSelector, panelStepTwoSelector, panelStepFourSelector, panelStepFiveSelector);
				currentStep = stepKeys[2];
				break;
			case panelStepFourSelector:
				toggleVisibility(true, panelStepFourSelector);
				toggleVisibility(false, panelStepOneSelector, panelStepTwoSelector, panelStepThreeSelector, panelStepFiveSelector);
				break;
			case panelStepFiveSelector:
				toggleVisibility(true, panelStepFiveSelector);
				toggleVisibility(false, panelStepOneSelector, panelStepTwoSelector, panelStepThreeSelector, panelStepFourSelector);
				currentStep = stepKeys[3];
				break;
			default:
			// nothing
		}
	}

	var _getNextStep = function() {
		var creationStatuses = PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses;
		var nextIndex = stepKeys.indexOf(currentStep) + 1;
		for (var i = nextIndex; i < stepKeys.length; i++) {
			if (creationStatuses[stepKeys[i]] === 'empty' || creationStatuses[stepKeys[i]] === 'error') {
				return {key: stepKeys[i], index: i};
			}
		}
		return null;
	}

	var _setNextStepStatus = function(status){
		var nextStep = _getNextStep();
		if (nextStep) {
			_setStepsPanels(panelStepSelectors[nextStep.index]);
			_setStepStatus(nextStep.key, status);
			scrollToElement(placeCreateStepsSelector);
			if(nextStep.key === 'stepFive'){
				PlacesCreateApprovalController.updateMissingStepsMessage();
				PlacesCreateApprovalController.updatePlaceApprovalBtnStatus();
			}
		}
	}

	var _hasStepsInError = function() {
		var creationStatuses = PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses;
		for (var i = 0; i < stepKeys.length; i++) {
			if (creationStatuses[stepKeys[i]] === 'error') {
				return true
			}
		}
		return false;
	}

	var _stepsInError = function() {
		var stepsInError = [];
		var creationStatuses = PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses;
		for (var i = 0; i < stepKeys.length; i++) {
			if (creationStatuses[stepKeys[i]] === 'error') {
				stepsInError.push(stepKeys[i]);
			}
		}
		return stepsInError;
	}

	/* 
		================= Pending clinics creation section =================

	*/

	/**
	 * Loads the informations of a given cinic.
	 * 
	 * @param {String} clinicId  ID of the clinic we want to load.
	 * @param {Number} index  index of panelStepSelectors (optionnal).
	 */
	var _loadClinicInfos = function (clinicId, index) {
		/* Get the infos from the Places Table. */
		var failFunction = function (xhr, status, error) {
		};
		var successFunction = function (data) {
			//set the differents panels, user may navigate
			_setConfigurationPanelInfo();
			PlacesConfigExclusionsController.getExclusionBlocks();
			PlacesSchedulesListController.initSchedulesListTable(clinicId);

			isNewClinic = false;
			_setAllWidgetsCallback();
			toggleVisibility(false, placeCreatePanelSelector, placeCreatePendingSelector);
			toggleVisibility(true,
				placeCreateStepsSelector,
				placeStepsSelector,
				hospitalRowSelector,
				createClinicButtonRowSelector,
				createScheduleButtonRowSelector,
				createExclusionButtonRowSelector);

			if (index != undefined) {
				var requestedStatus = PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses[stepKeys[index]];
				if(requestedStatus === "empty"){
					var firstEmptyStep = _getfirstEmptyStep(PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses);
					var firstEmptyStepKeyIndex = stepKeys.indexOf(firstEmptyStep);
					if (firstEmptyStepKeyIndex < index){
						index = firstEmptyStepKeyIndex;						
						toastr.warning(__i18n.toastNavigationWarningMessage, __i18n.toastNavigationWarningTitle);
					}
				}
				_setStepsPanels(panelStepSelectors[index]);
				scrollToElement(placeCreateStepsSelector);
				_setStepContent(PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses);
				if (requestedStatus === "empty"){
					_setState(stepSelectors[index], 'active');
				}

				var selectedStep = stepKeys[index];
				if (selectedStep === 'stepFive') {
					PlacesCreateApprovalController.updateMissingStepsMessage();
					PlacesCreateApprovalController.updatePlaceApprovalBtnStatus();
				}
			} else {
				_setNextStepStatus('active');
			}

			$(placeSaveButtonSelector).text(__i18n.nextStep);
		};
		PlacesInstitutionController.retrieveSelectedClinicInfos(clinicId, successFunction, failFunction);
	};

	/**
	 * Builds the Pending Places datatable.
	 */
	function _buildPendingPlacesTable() {
		var pendingPlacesTable = $(placeMngmtPendingPlaceTableSelector);

		pendingPlacesTable.dataTable({
			"language": window.DataTablesLanguage,
			"ordering": true,
			"columnDefs": [{
					'orderable': false,
					'targets': 'no-sort'
				}],
			"order": [
				[0, "asc"]
			]
		});
	}

	function _getfirstEmptyStep(creationStatuses) {
        var firstEmptyStep = "";
		Object.keys(creationStatuses).forEach(function (key) {
            if (creationStatuses[key] === 'empty' && firstEmptyStep === "" && key !== "stepFour") {
                firstEmptyStep = key;
            }
		});
		return firstEmptyStep;
	}

	function _getActiveStep(creationStatuses) {
        var firstActiveStep = "";
		Object.keys(creationStatuses).forEach(function (key) {
            if (creationStatuses[key] === 'active' && firstActiveStep === "" && key !== "stepFour") {
                firstActiveStep = key;
            }
		});
		return firstActiveStep;
	}

	function _handlePendingStatusClick() {
		var pendingPlacesTable = $(placeMngmtPendingPlaceTableSelector);

		pendingPlacesTable.on('click', pendingPlaceDoneStatusButtonSelector + ", " + pendingPlaceErrorStatusButtonSelector + ", " + pendingPlaceEmptyStatusButtonSelector, function (e) {
			e.preventDefault();
			var clickedPlaceId = $(this).closest('tr').children('td').eq(0).text();
			var classNames = $(this).closest('a').attr("class").split(" ");
			var selectedStep = getArraysIntersection(classNames, stepKeys);
			var index = stepKeys.indexOf(selectedStep[0]);
			_loadClinicInfos(clickedPlaceId, index);		
		});

	}

	/**
	 * Handles a click on the `Continue` button for a pending place.
	 */
	function _handlePendingPlaceContinueClick() {
		toggleVisibility(false,
			activationStatusRowSelector,
			PlacesSchedulesListController.schedulesListWholePortletSelector,
			PlacesConfigBaseScheduleController.approvePlannedHoursBtnSelector,
			PlacesConfigBaseScheduleController.saveScheduleButtonSelector,
			baseScheduleSelectSelector
		);
		toggleVisibility(true,
			baseScheduleCurrentLabelSelector
		);

		var pendingPlacesTable = $(placeMngmtPendingPlaceTableSelector);

		pendingPlacesTable.on('click', pendingPlaceContinueButtonSelector, function (e) {
			e.preventDefault();
			var clickedPlaceId = $(this).closest('tr').children('td').eq(0).text();
			_loadClinicInfos(clickedPlaceId);
		});
	}

	/**
	 * Deletes a pending place configuration.
	 * 
	 * @param {String} placeId ID of the place that needs to be deleted.
	 * @param {String} placeName Name of the palce that needs to be deleted.
	 * @param {Object} rowToDelete jquery selector of row to delete
	 */
	function _requestDeletePendingPlace(placeId, placeName, rowToDelete) {
		var sFunc = function () {
			toastr.success(__i18n.toastDeletePendingPlaceSuccessMsg.replace('%clinicName', placeName), __i18n.modalDeletePendingPlaceConfirmationTitle);
			var table = $(placeMngmtPendingPlaceTableSelector).DataTable();
			table.row(rowToDelete).remove().draw();
		}
		var fFunc = function (xhr) { }

		PlaceService.deletePendingPlace(placeId, sFunc, fFunc);
	}

	/**
	 * Handles a click on the `Delete` button for a pending place.
	 */
	function _handlePendingPlaceDeleteClick() {
		var pendingPlacesTable = $(placeMngmtPendingPlaceTableSelector);

		pendingPlacesTable.on('click', pendingPlaceDeleteButtonSelector, function (e) {
			e.preventDefault();

			var rowToDelete = $(this).closest('tr');
			var clickedPlaceId = $(this).closest('tr').children('td').eq(0).text();
			var clickedPlaceName = $(this).closest('tr').children('td').eq(1).text();

			bootbox.dialog({
				title: __i18n.modalDeletePendingPlaceConfirmationTitle,
				message: __i18n.modalDeletePendingPlaceConfirmationMsg.replace('%clinicName', clickedPlaceName),
				buttons: {
					cancel: {
						label:  __i18n.cancelBtn,
						className: "btn-default pull-left",
						callback: function () {
							return;
						}
					},
					confirm: {
						label: __i18n.deleteBtn,
						className: "green-haze",
						callback: function (result) {
							_requestDeletePendingPlace(clickedPlaceId, clickedPlaceName, rowToDelete);
						}
					}
				}
			});
		});
	}

	/**
	 * Handles events of the Pending Places table.
	 */
	function _handlePendingPlacesTableEvents() {
		_handlePendingPlaceContinueClick();
		_handlePendingPlaceDeleteClick();
		_handlePendingStatusClick();
	}

	/* 
		================= End of the pending clinics creation section =================
	*/


	/* 
		================= Clinic creation section =================
	*/

	var _preparePayloadFromClinic = function(){
		var clinic = PlacesInstitutionController.getSelectedClinicInfos();
		var result = {};
		Object.keys(clinic).forEach(function(key) {
			var cleanKey = getCamelCaseKey(key, 'clinic');
			result[cleanKey] = clinic[key];
		});

		return result;
	}
	/**
	 * Generic function that makes an AJAX call to the 'addClinic' route.
	 * @param {object} payload, fields for place creation (key: value)
	 * @param {Function} successFunction Instructions that will be executed if the call succeeds
	 * @param {Function} failFunction Instructions that will be executed if the call fails
	 */
	function _savePlace(payload, successFunction, failFunction) {
		$.ajax({
			type: 'POST',
			url: '/addClinic' ,
			headers: {'x-csrf-token': $(CSRF_SELECTOR).attr('content')},
			dataType: "json",
			contentType: 'application/json',
			data: JSON.stringify(payload),
			xhrFields: {withCredentials: true}
		}).done(function (data) {
			successFunction(data);
		}).fail(function (xhr) {
			failFunction(xhr);
		});
	}

	var _setSelectedClinicToNewClinic = function(clinic) {
		for (var key in clinic) {
			PlacesInstitutionController.setSelectedClinicInfos(key, clinic[key]);
		}
	}

	var _setConfigurationPanelInfo = function() {
		PlacesConfigBasicInfoController.initAutomaticClosureDelaySlider();
		PlacesConfigBasicInfoController.setConfigurationPanelInfo();

		var clinicInfo = PlacesInstitutionController.getSelectedClinicInfos();

		handleAddressMapPopover(
			PlacesConfigBasicInfoController.addressMapsLinkSelector,
			function () {
				return clinicInfo.clinicName;
			},
			PlacesConfigBasicInfoController.getUpdateAddress());

		//set clinic name x-editable options
		clinicNameEditableOptions = {
			placeholder: __i18n.editableNamePlaceHolder,
			tooltip: __i18n.editableNameTooltip,
			inputClass: 'form-control input-large',
			validateRegEx: __max64RegEx,
			validateMsg: __i18n.editableNameTooLongValidation,
			toastMsg: __i18n.configurationBasicInfoNameSuccessUpdateMsg,
			property: 'clinicName',
			saveCallback: isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic
		}

		_initSimpleEditable(clinicNameSelector,
			editableClinicNameTriggerSelector,
			clinicInfo.clinicName,
			clinicNameEditableOptions
		);

		//set clinic description x-editable options
		clinicDescriptionEditableOptions = {
			placeholder: __i18n.editableDescriptionPlaceHolder,
			tooltip: __i18n.editableDescriptionTooltip,
			inputClass: 'form-control input-large',
			validateRegEx: __max256RegEx,
			validateMsg: __i18n.editableDescriptionTooLongValidation,
			toastMsg: __i18n.configurationBasicInfoDescriptionSuccessUpdateMsg,
			property: 'clinicDescription',
			saveCallback: isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic
		}

		_initSimpleEditable(clinicDescriptionSelector,
			editableClinicDescriptionTriggerSelector,
			clinicInfo.clinicDescription,
			clinicDescriptionEditableOptions
		);

		//set clinic phone x-editable options
		optionsPhoneEditable = {
			toastMsg: __i18n.configurationBasicInfoPhoneSuccessUpdateMsg,
			property: 'clinicPhone',
			saveCallback: isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic
		}
		initPhoneNumberEditable(
			PlacesConfigBasicInfoController.clinicPhoneSelector,
			PlacesConfigBasicInfoController.editablePhoneNumberTriggerSelector,
			clinicInfo.clinicPhone,
			optionsPhoneEditable
		);

		//set clinic address x-editable options
		optionsAddressEditable = {
			toastMsg: __i18n.configurationBasicInfoAddressSuccessUpdateMsg,
			property: 'clinicAddress',
			saveCallback: isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic,
			placeholder: __i18n.clinicAddressPlaceHolder,
			tooltip: __i18n.editableClinicAddressTooltip,
		}

		if (__regionList.length) {
			optionsAddressEditable.regionTriggerSelector = PlacesConfigBasicInfoController.editableClinicRegionTriggerSelector;
		}

		initAddressEditable(
			PlacesConfigBasicInfoController.clinicAddressSelector,
			PlacesConfigBasicInfoController.editableClinicAddressTriggerSelector,
			clinicInfo.clinicAddress,
			PlacesConfigBasicInfoController.getUpdateAddress(),
			function() {
				return clinicInfo.clinicAddress
			},
			optionsAddressEditable
		);

		// Set clinic region x-editable options
		if (__regionList && __regionList.length > 0) {
			regionOptions = {
					toastMsg: __i18n.configurationBasicInfoRegionSuccessMsg,
					selector: PlacesConfigBasicInfoController.clinicRegionSelector,
					isMultiSelect: false,
					property: 'clinicRegion',
					saveCallback: isNewClinic ? saveRegionPropertyNewClinic : saveRegionPropertyExistingClinic,
					source: __regionList.map(function (region) { return {value: region.regionCode, text: region.regionName};}),
					currentValue: null,
					inputClass: 'form-control input-medium',
					placeholder: __i18n.regionPlaceholder,
					tooltip: __i18n.editableDoctorHospitalSelectTooltip
			}

			initSelectEditable(
				PlacesConfigBasicInfoController.clinicRegionSelector,
				PlacesConfigBasicInfoController.editableClinicRegionTriggerSelector,
				clinicInfo.clinicRegion ? clinicInfo.clinicRegion.regionCode : null,
				regionOptions
			);
		}

		//set clinic ownPatientOnly options
		ownPatientOnlyOptions = {
			toastMsg: __i18n.configurationBasicInfoOwnPatientOnlyStatusMessage,
			property: 'ownPatientOnly',
			saveCallback: isNewClinic ? savePropertyNewClinic : saveBooleanPropertyExistingClinic
		}
		$(PlacesConfigBasicInfoController.clinicOwnPatientStatusSelector).off('ifClicked');
		PlacesConfigBasicInfoController.handleOwnPatientOnlyCheckboxClick(ownPatientOnlyOptions);

		//set clinic covid options
		covidOptions = {
			toastMsg: __i18n.configurationBasicInfoCovidStatusMessage,
			property: 'supportPandemic',
			saveCallback: isNewClinic ? savePropertyNewClinic : saveBooleanPropertyExistingClinic
		}
		$(PlacesConfigBasicInfoController.clinicSupportPandemicStatusSelector).off('ifClicked');
		PlacesConfigBasicInfoController.handleCovidCheckboxClick(covidOptions);

		//set clinic automatic closure options
		autClosuresOptions = {
			property: 'clinicAutomaticClosureDelay',
			selector: PlacesConfigBasicInfoController.clinicClosingTimeDelaySliderSelector,
			saveCallback: isNewClinic ? savePropertyNewClinic : saveAutClosurePropertyExistingClinic
		}
		var slider = $(autClosuresOptions.selector).data('ionRangeSlider');
		slider.update({
			onFinish: function (evt) {
				// update only if the value changed.
				if (evt.from_value !== clinicInfo.clinicAutomaticClosureDelay) {
					autClosuresOptions.saveCallback(evt.from_value, autClosuresOptions.property, autClosuresOptions.selector)
				}
			}
		});

		// Clinic personalized specification
		personalizedSpecEditableOptions = {
			placeholder: __i18n.editablePersonalizedSpecificationPlaceholder,
			tooltip: __i18n.editablePersonalizedSpecificationTooltip,
			inputClass: 'form-control input-large',
			validateRegEx: __max64RegEx,
			validateMsg: __i18n.editablePersonalizedSpecificationTooLongValidation,
			toastMsg: __i18n.configurationBasicInfoPersonalizedSpecificationSuccessUpdateMsg,
			property: 'clinicPersonalizedSpecification',
			saveCallback: isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic
		}

		_initSimpleEditable(clinicPersonalizedSpecSelector,
			editableClinicPersonalizedSpecTriggerSelector,
			clinicInfo.clinicPersonalizedSpecification ? clinicInfo.clinicPersonalizedSpecification : '',
			personalizedSpecEditableOptions
		);

		// Appointment type.
		rdvTypeOptions = {
			saveCallback: isNewClinic ? saveRdvTypePropertyNewClinic : saveRdvTypePropertyExistingClinic,
		}
		_initAppointmentTypeConfig();
		

		//set hospital dropdown
		var currentValue = clinicInfo.clinicParentPlaces.length ?
		clinicInfo.clinicParentPlaces[0] : '';
		$(hospitalDropDownSelector).val(currentValue);
		$(hospitalDropDownSelector).trigger('change');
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

		rdvTypeOptions.source = sourceEditable;
		rdvTypeOptions.isMultiSelect = false;
		rdvTypeOptions.property = 'clinicAppointmentType';
		rdvTypeOptions.currentValue = PlacesInstitutionController.getSelectedClinicInfos().clinicAppointmentType;
		rdvTypeOptions.inputClass = 'form-control input-large';
		rdvTypeOptions.placeholder = __i18n.hospitalPlaceholder;
		rdvTypeOptions.tooltip = __i18n.editableDoctorHospitalSelectTooltip;
		rdvTypeOptions.onSelectTrigger = function (selectedValue) { PlacesConfigBasicInfoController.setRdvTypePreviewText(selectedValue); };
		
		initSelectEditable(
			PlacesConfigBasicInfoController.apptTypeSelector,
			PlacesConfigBasicInfoController.editableApptTypeTriggerSelector,
			clinicAppointmentType,
			rdvTypeOptions
		);
	}

	/**
	 * Initializes the Select2 dropdown for the hospital selection.
	 */
	function _initHospitalDropdown() {
		hospitalDropDownOptions = {
			toastMsg: __i18n.configurationBasicInfoHospitalStatusMessage,
			selector: hospitalDropDownSelector,
			property: 'clinicParentPlaces',
			saveCallback:  isNewClinic ? savePropertyNewClinic : savePropertyExistingClinic
		}
		_handleHospitalDropdownChange(hospitalDropDownOptions);
		if(__userRole !== __roleTypes.GESTIONNAIREETABLISSEMENT) {
			PlacesInstitutionController.setSelectedClinicInfos('clinicParentPlaces',[__userLieuPratique]);
		}
	}

	/**
	 * Handling a hospital change.
	 */
	function _handleHospitalDropdownChange(options) {
		$(hospitalDropDownSelector).on('change', function(evt) {
			//manage single select only
			var currentValue = PlacesInstitutionController.getSelectedClinicInfos().clinicParentPlaces.length ?
				PlacesInstitutionController.getSelectedClinicInfos().clinicParentPlaces[0] : '';
			if (evt.target.value !== currentValue) {
				options.saveCallback({parentPlaces: [evt.target.value]}, options.property, options.toastMsg);
			}
			PlacesCommonController.toggleButton(placeSaveButtonSelector, isSomeFieldsInEditableMode() || !isMandatoryFieldsCompleted());
		});
	}

	/**
	 * Handles a click on the Go Back to the pending clinic list.
	 */
	function _handleGoBackToPendingClinicListBtnClick() {
		$(placeReloadPageBtnSelector).on('click', function (event) {
			location.reload();
		});
	}

	/* 
		================= End of the clinic creation section =================
	*/

	return {
		init: function () {
			_handlePlaceCreateButton();
			_initDefaultClinicValue();
			_setSelectedClinicToNewClinic(_defaultNewClinic);
			_initHospitalDropdown();
			_handlePlaceSaveButton();
			_handleCreateScheduleSaveButton();
			_handleCreateExclusionSaveButton();
			_handleCreateSkipStepButton();
			_handleStepsButton();
			_handleEditableLink();
			_handleEditableLinkRemove();
			_buildPendingPlacesTable();
			_handlePendingPlacesTableEvents();
			_handleGoBackToPendingClinicListBtnClick();
		},
		setStepStatus:_setStepStatus,
		setNextStepStatus: _setNextStepStatus,
		hasStepsInError: _hasStepsInError,
		stepsInError: _stepsInError,
		setClinicCreationPanels: _setClinicCreationPanels,
		placeMngmtPendingPlaceTableSelector: placeMngmtPendingPlaceTableSelector,
		editableClinicNameTriggerSelector : editableClinicNameTriggerSelector,
		editableClinicDescriptionTriggerSelector: editableClinicDescriptionTriggerSelector,
		createScheduleSaveButtonSelector: createScheduleSaveButtonSelector,
		createExclusionSkipStepButtonSelector: createExclusionSkipStepButtonSelector
	}
}();

$(document).ready(function () {
	PlacesCreateController.init();
	PlacesCreateApprovalController.init();
});
