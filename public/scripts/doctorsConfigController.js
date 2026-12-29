/**
 * Client-side JavaScript for doctor management page (Doctor's configuration section).
 * Requires a `__i18n` object.
 */

var DoctorsConfigController = function() {

	/** jQuery selector for the Configuration portlet title. */
	var configurationNewDoctorName = '#configuration-new-doctor-name';

	/** jQuery selector for the Configuration portlet title. */
	var configurationSelectedDoctorName = '#configuration-selected-doctor-name';

	/** jQuery selector for the configuration-new-doctor panel Informations section. */
	var configurationNewDoctorSelector = '#configuration-new-doctor';

	/** jQuery selector for the configuration-selected-doctor panel Informations section. */
	var configurationSelectedDoctorSelector = '#configuration-selected-doctor';

	/** jQuery selector for the doctor name in the Informations section. */
	var doctorNameSelector = '#doctor-name';

	/** jQuery selector for the doctor name edition. */
	var editableDoctorNameTriggerSelector = '#editable-doctor-name-trigger';

	/** jQuery selector for the doctor address in the Informations section. */
	var doctorAddressSelector = '#doctor-address';

	/** jQuery selector for the address edition. */
	var editableClinicAddressTriggerSelector = '#editable-clinic-address-trigger';

	/** jQuery selector and id  for the address map link. */
	var addressMapsLinkSelector = '#address-maps-link';

	/** jQuery selector for the doctor phone in the Informations section. */
	var doctorPhoneSelector = '#doctor-phone';

	/** jQuery selector for the doctor phone edition. */
	var editablePhoneNumberTriggerSelector = '#editable-phone-number-trigger';

	/** jQuery selector for the hospitals selection. */
	var doctorHospitalSelector = "#doctor-hospital";

	/** jQuery selector for the doctor hospital edition. */
	var editableMultiSelectTriggerSelector = "#editable-multi-select-trigger";

	/** jQuery selector for the doctor status in the Informations section. */
	var doctorActiveStatusSelector = '#active-status';

	/** jQuery selector for the doctor save button. */
	var doctorSaveButtonSelector = '#doctor-save-button';

	/** jQuery selector for the doctor cancel button. */
	var doctorCancelButtonSelector = '#doctor-cancel-button';

	/** jQuery selector for the doctor name warning. */
	var doctorNameWarningSelector = '#doctor-name-warning';

	var _updateAddress = {
		address:"",
		formattedAddress: "",
		location: null
	};

	var _initDefaultDoctorValue = function() {
		return {
			name: '',
			address: '',
			formattedAddress: '',
			phone: '',
			active: false,
			hospitalIds: (__hospitals.length === 1) ? [__hospitals[0].placeId] :[]
		}
	}

	/**
	 * Saves new doctor.
	 */
	var _saveNewDoctor = function() {
		var payload = DoctorsController.getSelectedDoctorInfos();

		var sFunc = function (data) {
			toastr.success(__i18n.btnSaveDoctorSuccessMessage, __i18n.btnSaveSuccessTitle);
			_insertRowInTable(data);
		};

		var fFunc = function () {};

		DoctorService.addDoctor(payload, sFunc, fFunc);

	}

	var _checkForDoctorDuplicate = function(name){
		var hospitalIds = __hospitals.map(function (hospital) { return hospital.placeId});

		var sFunc = function (data) {
			toggleVisibility(data.exist, doctorNameWarningSelector);
		};

		var fFunc = function () {};

		DoctorService.doesDoctorExist(name, hospitalIds, sFunc, fFunc);

	}

	/**
	 * Saves (in the selected doctor infos) a desired property of a given new doctor.
	 *
	 * @param {string} newValue - New value for doctor object.
	 * @param {string} key - Specifies the field of the new doctor object to be save.
	 */
	var savePropertyNewDoctor = function (newValue, key) {
		if (!Array.isArray(newValue) && typeof newValue === 'object' && newValue !== null) {
			//use (key,value) in newValue object
			Object.keys(newValue).forEach(function (key) {
				DoctorsController.setSelectedDoctorInfos(key, newValue[key]);
			});
		} else {
			DoctorsController.setSelectedDoctorInfos(key, newValue);
		}
		_setConfigurationPortletTitle();
		if (key === 'name') {
			_checkForDoctorDuplicate(newValue);
		}

	}

	/**
	 * Saves (in the selected doctor infos) a desired property of a given doctor.
	 *
	 * @param {Object} newValue doctor object.
	 * @param {String} key Specifies the field of the new doctor object to be save.
	 * @param {String} toastMsg Toast msg for success display.
	 */
	var savePropertyExistingDoctor = function(newValue, key, toastMsg) {
		var update = {};
		// case of newValue as updateObject (keys already set)
		if (!Array.isArray(newValue) && typeof newValue === 'object' && newValue !== null) {
			update = newValue;
		} else {
			update[key] = newValue;
		}

		var sFunc = function () {
			var oldvalue = DoctorsController.getSelectedDoctorInfos()[key];

			if(!Array.isArray(newValue) && typeof newValue === 'object' && newValue !== null) {
				//use (key,value) in newValue object
				Object.keys(newValue).forEach(function(key) {
					DoctorsController.setSelectedDoctorInfos(key, newValue[key]);
				});
			} else {
				DoctorsController.setSelectedDoctorInfos(key, newValue);
			}

			var msg = '';	// Getting the generic message.

			switch (key) {
				case 'name':
					msg = __i18n.configurationBasicInfoNameSuccessUpdateMsg;
					break;
				case 'address':
					msg = __i18n.configurationBasicInfoAddressSuccessUpdateMsg;
					break;
				case 'phone':
					msg = __i18n.configurationBasicInfoPhoneSuccessUpdateMsg;
					break;
				case 'hospitalIds':
					msg = __i18n.configurationBasicInfoHospitalStatusMessage;
					break;
				case 'active':
					msg = __i18n.configurationBasicInfoActiveStatusMessage;
					break;
			}
			
			msg = msg.replace('%r', oldvalue); // Putting the old value in the generic message.
			msg = msg.replace('%s', DoctorsController.getSelectedDoctorInfos()[key]); // Putting the new value in the generic message.
			toastr.success(msg, __i18n.configurationBasicInfoUpdatedNotificationTitle); // Displaying the message.
			_setConfigurationPortletTitle();
			_updateTableColumn( DoctorsController.getSelectedDoctorInfos().doctorId, key);
		};

		var fFunc = function () {
			if (key === 'name') {
				$(editableDoctorNameTriggerSelector).editable('option', 'value', DoctorsController.getSelectedDoctorInfos().name);
				_setConfigurationPortletTitle();
			}
		};

		DoctorService.updateBasicInformations(DoctorsController.getSelectedDoctorInfos().doctorId, update, sFunc, fFunc);

	}

	/**
	 * Saves (in the selected clinic infos) a desired property of a given clinic.
	 *
	 * @param {Object} newValue - New clinic object.
	 * @param {String} key - Specifies the field of the new clinic object to be save.
	 * @param {String} toastMsg - Toast msg for success display.
	 * @param {String} selector - Checkbox selector.
	 */
	var saveBooleanPropertyExistingDoctor = function(newValue, key, toastMsg, selector) {
		var update = {};
		update[key] = newValue;

		var sFunc = function () {
			DoctorsController.setSelectedDoctorInfos(key, newValue);
			var checkedLabel = newValue ? __i18n.configurationBasicInfoActiveStateMsg : __i18n.configurationBasicInfoInactiveStateMsg;
			toastr.success(toastMsg.replace('%s', checkedLabel.toLowerCase()), __i18n.configurationBasicInfoUpdatedNotificationTitle);
			_updateTableColumn( DoctorsController.getSelectedDoctorInfos().doctorId, key);
		}
		var fFunc = function () {
			DoctorsController.setSelectedDoctorInfos(key, !newValue);
			$(selector).iCheck('toggle');
		}

		DoctorService.updateBasicInformations(DoctorsController.getSelectedDoctorInfos().doctorId, update, sFunc, fFunc);
	}

	/**
	 * Generic function that sets Portlet Tille with name property of Doctor.
	 */
	var _setConfigurationPortletTitle = function () {
		$(configurationNewDoctorName).text(DoctorsController.getSelectedDoctorInfos().name);
		$(configurationSelectedDoctorName).text(DoctorsController.getSelectedDoctorInfos().name);
	}

	/**
	 * Generic function that insert a record in the Doctor table.
	 * @param {Object} data - doctor data for row to insert.
	 */
	var _insertRowInTable = function (data) {
		var table = $(DoctorsController.doctorMngmtTableSelector).DataTable();
		var rowNode = table.row.add({
			doctorId: data.doctorId,
			name: data.name,
			address: data.address,
			phone: data.phone,
			active: data.active,
			hospitalIds: data.hospitalIds,
			configuration: null
		}).draw().node();

		$( rowNode ).attr('id', 'doctor-row-'+ data.doctorId);
		$( rowNode ).find('td').eq(0).addClass('doctor-table-id');
		$( rowNode ).find('td').eq(1).addClass('doctor-table-name');
		$( rowNode ).find('td').eq(2).addClass('doctor-table-address');
		$( rowNode ).find('td').eq(3).addClass('doctor-table-phone');
		$( rowNode ).find('td').eq(4).addClass('doctor-table-active center-text');
		$( rowNode ).find('td').eq(5).addClass('center-text');
		$( rowNode ).find('td').eq(6).addClass('doctor-table-active-bool hidden');
		$( rowNode ).find('td').eq(7).addClass('doctor-hospital-ids hidden');

		//reorder based on doctorId
		table.order([0, 'desc']).draw();
		//set tooltip once row is draw
		setTimeout(function() {
			setTooltip('#doctor-row-'+ data.doctorId + ' .configuration-button', __i18n.configurationButtonTooltip, 'bottom');
		}, 1000);

	}
	/**
	 * Generic function that update the Doctor table column with the new value.
	 * @param {string} doctorId - DoctorId to identify the row to update.
	 * @param {string} key - Key that identify the field to update.
	 */
	var _updateTableColumn = function (doctorId, key) {
		var table = $(DoctorsController.doctorMngmtTableSelector).DataTable();
		var rowSelector = '#doctor-row-'+ doctorId;
		var colSelector = 'td.doctor-table-' + key;

		var value = DoctorsController.getSelectedDoctorInfos()[key];
		var cell = table.cell($(rowSelector + ' ' + colSelector));
		cell.data(value).draw();

		//special case for active column
		if(key === 'active'){
			$(cell.node())
				.html(value ? DoctorsController.CHECK_ICON : DoctorsController.MINUS_ICON)
				.attr("data-sort", !value ? "0" : "1");
		}

	}

	/**
	 * Generic function that initial the doctor config info panel.
	 * @param {string} doctorId - Unique identifier to get doctor Infos.
	 */
	var _initConfigurationPanel = function(doctorId){
		toggleVisibility(false, doctorNameWarningSelector);
		if(doctorId){
			var failFunction = function (xhr, status, error) {};
			var successFunction = function (data) {
				_setConfigurationPanelInfo(DoctorsController.getSelectedDoctorInfos());
				DoctorsConfigController.setConfigurationPortletTitle();
			};
			DoctorsController.retrieveSelectedDoctorInfos(doctorId, successFunction, failFunction);
		} else {
			DoctorsController.setSelectedDoctor(_initDefaultDoctorValue());
			_setConfigurationPanelInfo(DoctorsController.getSelectedDoctorInfos());
			DoctorsConfigController.setConfigurationPortletTitle();
		}


	}

	/**
	 * Generic function that set the doctor config info panel once ajax call completed.
	 * @param {object} selectedDoctorInfos - The doctor Infos object.
	 */
	var _setConfigurationPanelInfo = function(selectedDoctorInfos) {
		_resetBasicInformationHandlers();

		var isNewDoctor = selectedDoctorInfos.doctorId == null;

		toggleVisibility(isNewDoctor, configurationNewDoctorSelector, '.required');
		toggleVisibility(!isNewDoctor, configurationSelectedDoctorSelector);

		_updateAddress.address = selectedDoctorInfos.address;
		_updateAddress.formattedAddress = selectedDoctorInfos.formattedAddress;

		handleAddressMapPopover(
			addressMapsLinkSelector,
			function () {
				return DoctorsController.getSelectedDoctorInfos().name
			},
			_updateAddress);

		/*
		Set the infos in the Basic Informations portlet.
		*/

		//set doctor name x-editable options
		var doctorNameEditableOptions = {
			placeholder: __i18n.editableNamePlaceHolder,
			tooltip: __i18n.editableNameTooltip,
			inputClass: 'form-control input-large',
			validateRegEx: __max100RegEx,
			validateMsg: __i18n.editableNameTooLongValidation,
			toastMsg: __i18n.configurationBasicInfoNameSuccessUpdateMsg,
			property: 'name',
			saveCallback: isNewDoctor ? savePropertyNewDoctor : savePropertyExistingDoctor
		}

		_initSimpleEditable(doctorNameSelector,
			editableDoctorNameTriggerSelector,
			selectedDoctorInfos.name,
			doctorNameEditableOptions
		);

		//set clinic phone x-editable options
		var optionsPhoneEditable = {
			toastMsg: __i18n.configurationBasicInfoPhoneSuccessUpdateMsg,
			property: 'phone',
			saveCallback: isNewDoctor ? savePropertyNewDoctor : savePropertyExistingDoctor
		}
		initPhoneNumberEditable(
			doctorPhoneSelector,
			editablePhoneNumberTriggerSelector,
			selectedDoctorInfos.phone,
			optionsPhoneEditable
		);

		// Address
		var optionsAddressEditable = {
			toastMsg: __i18n.configurationBasicInfoAddressSuccessUpdateMsg,
			property: 'address',
			saveCallback:  isNewDoctor ? savePropertyNewDoctor : savePropertyExistingDoctor,
			placeholder: __i18n.doctorAddressPlaceHolder,
			tooltip: __i18n.editableDoctorAddressTooltip,
		}
		initAddressEditable(
			doctorAddressSelector,
			editableClinicAddressTriggerSelector,
			selectedDoctorInfos.address,
			_updateAddress,
			function() {
				return DoctorsController.getSelectedDoctorInfos().address
			},
			optionsAddressEditable
		);

		var hasAuthorityForActiveStatus = (__userRole === roleTypes.ADMIN || __userRole === roleTypes.GESTIONNAIREETABLISSEMENT);
		//hospitlals
		if (hasAuthorityForActiveStatus){
			var optionsSelectHospitalEditable = {
				toastMsg: __i18n.configurationBasicInfoHospitalStatusMessage,
				selector: doctorHospitalSelector,
				isMultiSelect: true,
				property: 'hospitalIds',
				saveCallback: isNewDoctor ? savePropertyNewDoctor : savePropertyExistingDoctor,
				source: __hospitals.map(function (hospital) { return {value: hospital.placeId, text: hospital.name};}),
				currentValue: function() { return DoctorsController.getSelectedDoctorInfos()['hospitalIds'];},
				inputClass: 'form-control input-large',
				placeholder: __i18n.editableHospitalPlaceholder,
				tooltip: __i18n.editableDoctorHospitalSelectTooltip
			}
			initSelectEditable(
				doctorHospitalSelector,
				editableMultiSelectTriggerSelector,
				selectedDoctorInfos.hospitalIds,
				optionsSelectHospitalEditable
			);
		}

		// Activation Status
		setCheckBoxStatus(doctorActiveStatusSelector, selectedDoctorInfos.active, hasAuthorityForActiveStatus);
		if (hasAuthorityForActiveStatus) {
			var optionsActiveCheckBox = {
				toastMsg: __i18n.configurationBasicInfoActiveStatusMessage,
				property: 'active',
				saveCallback:  isNewDoctor ? savePropertyNewDoctor : saveBooleanPropertyExistingDoctor
			}
			_handleActiveStatusCheckboxClick(optionsActiveCheckBox);
		}
	}

	/**
	 * Reset handler on the input (checkbox).
	 */
	function _resetBasicInformationHandlers(){
		$(doctorActiveStatusSelector).off('ifClicked');
	}

	/**
	 * Handles the click on the Own Patients Only checkbox.
	 @param {object} options - Options to set the checkedBox widget.
	 */
	function _handleActiveStatusCheckboxClick(options) {
		$(doctorActiveStatusSelector).on('ifClicked', function (event) {
			var checked = !event.target.checked;
			options.saveCallback(checked, options.property, options.toastMsg, doctorActiveStatusSelector);
		});
	}

	/**
	 * Handles the click on the save button.
	 */
	function _handleSaveButtonClick() {
		var saveButton = $(doctorSaveButtonSelector);
		saveButton.click(function (event) {
			if (!saveButton.hasClass('disabled') ) {
				openPanels(DoctorsController.doctorArrayToggleSelection);
				toggleVisibility(false, DoctorsController.configurationPanelSelector, DoctorsController.createDoctorRowSelector, doctorNameWarningSelector);

				_saveNewDoctor();
			}
		});
	}

	/**
	 * Handles the click on the cancel button.
	 */
	function _handleCancelButtonClick() {
		$(doctorCancelButtonSelector).click(function() {
			openPanels(DoctorsController.doctorArrayToggleSelection);
			toggleVisibility(false, DoctorsController.configurationPanelSelector);
			toggleVisibility(false, DoctorsController.createDoctorRowSelector);
		});
	}

	var isMandatoryFieldsCompleted = function(){
		var infos = DoctorsController.getSelectedDoctorInfos();
		return (!!infos.name.length && !!infos.address.length && !!infos.formattedAddress.length && !!infos.hospitalIds.length);
	}

	var isSomeFieldsInEditableMode = function(){
		return !!$('h5 .editable-input').length;
	}

	var _handleEditableLink = function() {
		$("a[id^='editable-']").on('click', function (e) {
			PlacesCommonController.toggleButton(doctorSaveButtonSelector, true);
		});
	};

	var _handleEditableLinkRemove = function() {
		$("h5").on('DOMNodeInserted', function(e) {
			PlacesCommonController.toggleButton(doctorSaveButtonSelector, isSomeFieldsInEditableMode() || !isMandatoryFieldsCompleted());
		}).on('DOMNodeRemoved', function(e) {
			PlacesCommonController.toggleButton(doctorSaveButtonSelector, isSomeFieldsInEditableMode() || !isMandatoryFieldsCompleted());
		});
	}

	return {
		init: function () {
			_handleActiveStatusCheckboxClick();
			_handleCancelButtonClick();
			_handleSaveButtonClick();
			_handleEditableLinkRemove();
			_handleEditableLink();
		},
		setConfigurationPortletTitle: _setConfigurationPortletTitle,
		initConfigurationPanel: _initConfigurationPanel
	}
}();


