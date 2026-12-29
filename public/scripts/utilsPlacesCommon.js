
/**
 * Get camel case of key after removing the specified prefix from the name.
 *
 * @param {String} key, key value.
 * @param {String} prefixToRemove, prefix to remove
 * @param {String} @returns Camel case key without specified prefix.
 */
var getCamelCaseKey = function(key, prefixToRemove){
	var camelCaseKey = key.replace(prefixToRemove, '');
	return camelCaseKey.charAt(0).toLowerCase() + camelCaseKey.substring(1);
}

/**
 * Saves (in the selected clinic infos) a desired property of a given new clinic.
 *
 * @param {Object} newValue New clinic object.
 * @param {String} key Specifies the field of the new clinic object to be save.
 */
var savePropertyNewClinic = function (newValue, key) {
	if (typeof newValue === 'object' && newValue !== null) {
		//use (key,value) in newValue object
		Object.keys(newValue).forEach(function (key) {
			var cleanKey = 'clinic' + key.charAt(0).toUpperCase() + key.substring(1);

			PlacesInstitutionController.setSelectedClinicInfos(cleanKey, newValue[key]);
		});
	} else {
		PlacesInstitutionController.setSelectedClinicInfos(key, newValue);
	}
}

/**
 * Saves the selected region in a new clinic.
 *
 * @param {Object} newValue New clinic object.
 * @param {String} key Specifies the field of the new clinic object to be saved.
 */
var saveRegionPropertyNewClinic = function (newValue, key) {
	var regionObject = { countryCode: __regionList[0].countryCode, regionCode: newValue.clinicRegion }
	PlacesInstitutionController.setSelectedClinicInfos(key, regionObject);
}

/**
 * Saves (in the selected clinic infos) a desired property of a given clinic.
 *
 * @param {Object} newValue New clinic object.
 * @param {String} key Specifies the field of the new clinic object to be save.
 * @param {String} toastMsg Toast msg for success display.
 */
var savePropertyExistingClinic = function(newValue, key, toastMsg) {
	var camelCaseKey = getCamelCaseKey(key, 'clinic');
	var update = {};

	// case of newValue as updateObject (keys already set)
	if (typeof newValue === 'object' && newValue !== null) {
		update = newValue;
	} else {
		update[camelCaseKey] = newValue;
	}

	var sFunc = function () {
		var oldvalue = PlacesInstitutionController.getSelectedClinicInfos()[key];
		if (!oldvalue) {
			oldvalue = ' ';
		}

		if(typeof newValue === 'object' && newValue !== null) {
			//use (key,value) in newValue object
			Object.keys(newValue).forEach(function(key) {
				var cleanKey = 'clinic' + key.charAt(0).toUpperCase() + key.substring(1);
				PlacesInstitutionController.setSelectedClinicInfos(cleanKey, newValue[key]);
			});
		} else {
			PlacesInstitutionController.setSelectedClinicInfos(key, newValue);
		}
		var msg = toastMsg;	// Getting the generic message.
		msg = msg.replace('%r', oldvalue); // Putting the old value in the generic message.
		msg = msg.replace('%s', PlacesInstitutionController.getSelectedClinicInfos()[key]); // Putting the new value in the generic message.
		toastr.success(msg, __i18n.configurationBasicInfoUpdatedNotificationTitle);		// Displaying the message.
		//creationStatuses fit with next step
		if (key === 'creationStatuses'){
			PlacesCreateController.setNextStepStatus('active');
		}
	};
	var fFunc = function () {
		if (camelCaseKey === 'name') {
			$(PlacesCreateController.editableClinicNameTriggerSelector).editable('option', 'value', PlacesInstitutionController.getSelectedClinicInfos().clinicName);
		}
	};

	PlacesConfigBasicInfoController.updateBasicInformations(update, sFunc, fFunc);
}

/**
 * Saves (in the selected clinic infos) a desired property of a given clinic.
 *
 * @param {Object} newValue New clinic object.
 * @param {String} key Specifies the field of the new clinic object to be save.
 * @param {String} toastMsg Toast msg for success display.
 * @param {String} selector checkbox selector.
 */
var saveBooleanPropertyExistingClinic = function(newValue, key, toastMsg, selector) {
	var camelCaseKey = getCamelCaseKey(key, 'clinic');
	var update = {};
	update[camelCaseKey] = newValue;

	var sFunc = function () {
		PlacesInstitutionController.setSelectedClinicInfos(key, newValue);
		var checkedLabel = newValue ? __i18n.configurationBasicInfoActiveStateMsg : __i18n.configurationBasicInfoInactiveStateMsg;
		toastr.success(toastMsg.replace('%s', checkedLabel.toLowerCase()), __i18n.configurationBasicInfoUpdatedNotificationTitle);
	}
	var fFunc = function () {
		PlacesInstitutionController.setSelectedClinicInfos(key, !newValue);
		$(selector).iCheck('toggle');
	}

	PlacesConfigBasicInfoController.updateBasicInformations(update, sFunc, fFunc);
}

/**
 * Saves (in the selected clinic infos) a desired property of a given clinic.
 *
 * @param {Object} newValue New clinic object.
 * @param {String} key Specifies the field of the new clinic object to be save.
 * @param {String} selector ionRangeSlider selector.
 */
var saveAutClosurePropertyExistingClinic = function(newValue, key, selector) {
	var camelCaseKey = getCamelCaseKey(key, 'clinic');
	var update = {};
	update[camelCaseKey] = newValue;

	var sFunc = function () {
		PlacesInstitutionController.setSelectedClinicInfos(key, newValue);
		toastr.success(__i18n.configurationBasicInfoClosureDelayMessage + PlacesConfigBasicInfoController.formatAsAutomaticClosureDelayValue(newValue), __i18n.configurationBasicInfoUpdatedNotificationTitle);
	}
	var fFunc = function () {
		var slider = $(selector).data('ionRangeSlider');
		slider.update({from: PlacesInstitutionController.getSelectedClinicInfos().clinicAutomaticClosureDelay}); 	// Bring the slider back to the previous state.
	}
	PlacesConfigBasicInfoController.updateBasicInformations(update, sFunc, fFunc);
}

/**
 * Saves (in the selected clinic infos) a desired property of a given new clinic.
 *
 * @param {Object} newValue New clinic object.
 * @param {String} key Specifies the field of the new clinic object to be save.
 */
function saveRdvTypePropertyNewClinic(newValue, key) {
	PlacesInstitutionController.setSelectedClinicInfos(key, newValue);
	PlacesConfigBasicInfoController.setRdvTypePreviewText(newValue);
}

/**
 * Saves (in the selected clinic info) a desired property of a given clinic.
 *
 * @param {Object} newValue New clinic object.
 * @param {String} key Specifies the field of the new clinic object to be save.
 * @param {String} selector Editable widget selector.
 */
var saveRdvTypePropertyExistingClinic = function (newValue, key, selector) {
	var camelCaseKey = getCamelCaseKey(key, 'clinic');
	var update = {};
	update[camelCaseKey] = newValue;

	var sFunc = function () {
		var oldRdvType = getRdvTypeInfoFromKey(PlacesInstitutionController.getSelectedClinicInfos()[key]).localizedLabel;		// Keeping the old value of rdvType to display it in toast notification.
		PlacesInstitutionController.setSelectedClinicInfos(key, newValue);
		var newRdvType = getRdvTypeInfoFromKey(PlacesInstitutionController.getSelectedClinicInfos()[key]).localizedLabel;
		var msg = __i18n.configurationBasicInfoReorTypeSuccessUpdateMsg;	// Getting the generic message.
		msg = msg.replace('%r', oldRdvType);		// Putting the old value in the generic message.
		msg = msg.replace('%s', newRdvType);	// Putting the new value in the generic message.
		toastr.success(msg, __i18n.configurationBasicInfoUpdatedNotificationTitle);		// Displaying the message.
	};
	var fFunc = function () {
		var previousValue = PlacesInstitutionController.getSelectedClinicInfos()[key];

		$(selector).editable('setValue', previousValue, true);
		PlacesConfigBasicInfoController.setRdvTypePreviewText(previousValue);
	};

	PlacesConfigBasicInfoController.updateBasicInformations(update, sFunc, fFunc);
}

/**
 * Saves (in the selected clinic info) a desired property of a given clinic.
 *
 * @param {Object} newRegion The new region object to be saved in the clinic.
 * @param {String} key Specifies the field of the new clinic object to be saved.
 * @param {String} selector Clinic region dropdown menu selector.
 */
var saveRegionPropertyExistingClinic = function(newVal, key, selector) {
	var regionToSave = getRegionFromCode(newVal);
	var update = {region:{regionCode: regionToSave.regionCode, countryCode: regionToSave.countryCode }};

	var sFunc = function() {
		var oldRegionName = getRegionFromCode(PlacesInstitutionController.getSelectedClinicInfos()[key].regionCode).regionName;
		var newRegionName = getRegionFromCode(newVal).regionName;
		PlacesInstitutionController.setSelectedClinicInfos(key, update.region);
		var message = __i18n.configurationBasicInfoRegionSuccessMsg;
		message = message.replace('%r', oldRegionName);
		message = message.replace('%s', newRegionName);
		toastr.success(message, __i18n.configurationBasicInfoUpdatedNotificationTitle);
	};

	var fFunc = function() {
		$(selector).val(PlacesInstitutionController.getSelectedClinicInfos()[key]);
		$(selector).trigger('change');
	};

	PlacesConfigBasicInfoController.updateBasicInformations(update, sFunc, fFunc);
}

/**
 * Save the plannedHours of a given clinic.
 *
 * @param {Object} payload plannedHours object.
 */
function savePlannedHoursExistingClinic(payload) {
	var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
	var sFunc = function () {
		//update table item with saved schedule
		PlacesConfigBaseScheduleController.setOriginalPlannedHours(JSON.parse(JSON.stringify(PlacesConfigBaseScheduleController.getPlannedHours())));
		PlacesConfigBaseScheduleController.initModifiedTimeSlotsChangedCount();
		PlacesCommonController.toggleButton(PlacesConfigBaseScheduleController.saveScheduleButtonSelector, true);
		PlacesConfigBaseScheduleController.updateSavePlannedHoursBtnStatus();
		PlacesConfigBaseScheduleController.updateApprovePlannedHoursBtnStatus();
		PlacesSchedulesListController.initSchedulesListTable(PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId);
		toastr.success(__i18n.savePlannedHoursSuccessMessage, __i18n.savePlannedHoursSuccessTitle);
	}
	var fFunc = function () { }

	PlaceService.savePlannedHoursForClinic(clinicId, payload, sFunc, fFunc);
}

/**
 * Save the plannedHours of a given clinic.
 *
 * @param {Object} payload New clinic object.
 * @returns {String} regionName Name of the region.
 */
function savePlannedHoursPendingClinic(payload) {
	var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
	var sFunc = function () {
		//update table item with saved schedule
		PlacesConfigBaseScheduleController.setOriginalPlannedHours(JSON.parse(JSON.stringify(PlacesConfigBaseScheduleController.getPlannedHours())));
		PlacesConfigBaseScheduleController.initModifiedTimeSlotsChangedCount();
		toastr.success(__i18n.savePlannedHoursSuccessMessage, __i18n.savePlannedHoursSuccessTitle);
		PlacesCreateController.setNextStepStatus('active');
		PlacesCreateApprovalController.setDateEffective(PlacesConfigBaseScheduleController.getPlannedHours().effectiveDate);
	}
	var fFunc = function () {
		PlacesCreateController.setStepStatus('stepTwo', 'error');
	}

	payload['creationStatuses'] = PlacesInstitutionController.getSelectedClinicInfos().clinicCreationStatuses;
	PlaceService.savePlannedHoursForClinic(clinicId, payload, sFunc, fFunc);
}

/**
 * Retrieves the name of a region based on its code.
 *
 * @param {String} regionCode Short code of a region
 * @returns {String} The name associated to the region code if found.
 */
var getRegionFromCode = function (regionCode) {
	var items;

	items = __regionList.filter(function (region) {
		return region.regionCode === regionCode;
	});

	return items.length ? items[0] : null;
}

/**
 * Retrieves the code of a region based on its name.
 *
 * @param {String} regionName Name of a specific region.
 * @returns {String} The code associated to the region name if found.
 */
var getRegionFromName = function(regionName) {
	var items;
	items = __regionList.filter(function(region) {
		return region.regionName === regionName;
	});
	return items.length ? items[0]: null;
}

/**
 * Generic function that display the save plannedHours dialog (required to get the effective date).
 */
var _savePlannedHoursDialog = function (saveCallback) {
	var messageContent = $('#save-planned-hours-help-content').clone(true);
	messageContent = messageContent.html().replace('__plannedHours', PlacesConfigBaseScheduleController.formatModificationsContent(false));

	var saveBaseScheduleChangesDialog = bootbox.dialog({
		data: JSON.stringify(PlacesConfigBaseScheduleController.getPlannedHours()),
		title: '<span><b>' + __i18n.modalSavePlannedHours_Title + ' </b></span> ',
		message: messageContent,
		buttons: {
			cancel: {
				label: __i18n.commonCancel,
				className: "btn-default",
				callback: function () {
					return;
				}
			},
			proceed: {
				label: __i18n.commonSubmit,
				className: 'green-haze place-modal-planned-hours-button-proceed',
				callback: function (event) {
					if ($(event.target).hasClass('disabled')) {
						return false;
					} else {
						var payload = {};
						var plannedHours = PlacesConfigBaseScheduleController.getPlannedHours();
						plannedHours.effectiveDate = moment($('.bootbox .date-picker-effective-date').val(), dateFormat[__i18n.locale].shortDateFormat).toISOString();
						PlacesConfigBaseScheduleController.setPlannedHours(plannedHours);
						payload.plannedHours = PlacesConfigBaseScheduleController.getPlannedHours();
						saveCallback(payload);
					}
				}
			}
		},
		size: 'medium'
	});

	$('.bootbox .date-picker-effective-date-group').datepicker({
		autoclose: true,
		rtl: false,
		language: __i18n.locale,
		orientation: "left",
		format: datePickerShortDateFormat,
		startDate: moment(PlacesConfigBaseScheduleController.getSoonestPossibleEffectiveDate()).toDate()
	}).on('changeDate', function (event) {
		enableButtons(true, '.bootbox .place-modal-planned-hours-button-proceed');
	});

	//Set initial dates
	if (PlacesConfigBaseScheduleController.getPlannedHours().effectiveDate) {
		$(".bootbox .date-picker-effective-date-group").datepicker("update", moment(PlacesConfigBaseScheduleController.getPlannedHours().effectiveDate).toDate());
	}
	//Display warning if needed
	if (PlacesConfigBaseScheduleController.getPlannedHours().effectiveDate != null) {
		$('.bootbox .save-planned-modal-warning').removeClass('hidden');
	}

	saveBaseScheduleChangesDialog.init(function () {
		var hasNoPlannedHours = !PlacesConfigBaseScheduleController.getPlannedHours();
		var effectiveDate = PlacesConfigBaseScheduleController.getPlannedHours().effectiveDate;
		var effectiveDateIsBeforeStartOfDay = moment(effectiveDate).isBefore(moment().startOf('day'));
		var isEffectiveDateValid = effectiveDate != null && !effectiveDateIsBeforeStartOfDay;

		if (hasNoPlannedHours || !isEffectiveDateValid) {
			enableButtons(false, '.bootbox .place-modal-planned-hours-button-proceed');
		}
	});
}

/**
 * Returns the localized rdv type value of the given key.
 * @param {String} value A value from the rdvType enum.
 */
function getRdvTypeInfoFromKey(value) {
	switch(value) {
		case __rdvTypes.REGULAR:
			return {
				localizedLabel: __i18n.configurationBasicInfoReorTypeRegularLabel,
				confTicketPreviewTextSelector: 	PlacesConfigBasicInfoController.rdvTypeConfTicketPreviewTextRegularSelector
			};
		case __rdvTypes.REGULAR_POSSIBLE_PHONE:
			return {
				localizedLabel: __i18n.configurationBasicInfoReorTypeRegularPossiblePhoneLabel,
				confTicketPreviewTextSelector: 	PlacesConfigBasicInfoController.rdvTypeConfTicketPreviewTextRegularPossiblePhoneSelector
			};
		case __rdvTypes.REGULAR_PERSONALIZED_INSTRUCTIONS:
			return {
				localizedLabel: __i18n.configurationBasicInfoReorTypeRegularPersonalizedInstructions,
				confTicketPreviewTextSelector: 	PlacesConfigBasicInfoController.rdvTypeConfTicketPreviewTextRegularPersonalizedInstructionsSelector
			};
		case __rdvTypes.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE:
			return {
				localizedLabel: __i18n.configurationBasicInfoReorTypePhoneFollowingLabel,
				confTicketPreviewTextSelector: PlacesConfigBasicInfoController.rdvTypeConfTicketPreviewTextPhoneAfterSelector
			};
		case __rdvTypes.PHONE_PERSONALIZED_INSTRUCTIONS:
			return {
				localizedLabel: __i18n.configurationBasicInfoReorTypePhonePersonalizedInstructionsLabel,
				confTicketPreviewTextSelector: PlacesConfigBasicInfoController.rdvTypeConfTicketPreviewTextPhonePersonalizedInstructionsSelector
			};
		case __rdvTypes.PHONE_AT_TIME_OF_APPOINTMENT:
			return {
				localizedLabel: __i18n.configurationBasicInfoReorTypePhoneScheduledLabel,
				confTicketPreviewTextSelector: PlacesConfigBasicInfoController.rdvTypeConfTicketPreviewTextPhoneAtSelector
			};
		case __rdvTypes.OTHERS:
			return {
				localizedLabel: __i18n.configurationBasicInfoReorTypeOtherDirectivesLabel,
				confTicketPreviewTextSelector: PlacesConfigBasicInfoController.rdvTypeConfTicketPreviewTextOtherDirectivesSelector
			};
	}
}

/**
 * Set a simple x-editable to text element (selector).
 *
 * @param {String} selector, jQuery selector of the property to edit.
 * @param {String} editableSelector, jQuery selector of the injected x-editable link.
 * @param {String} value, value to edit.
 * @param {Object} options, misc options for generic component.
 */
var _initSimpleEditable = function(selector, editableSelector, value, options) {
	$(selector).html('<a id="' + editableSelector.replace('#', '') + '" style="color:black; font-weight:300;"><span>' + (value || options.placeholder) + '</span> &nbsp;' + '<i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>');
	setTooltip(editableSelector, options.tooltip, 'bottom');
	$(editableSelector).editable({
		value: value,
		toggle: 'manual',
		placeholder: options.placeholder,
		mode: 'inline',
		onblur: 'ignore',
		inputclass: options.inputClass || 'form-control input-medium',
		display: function (value) {
			$(editableSelector).html('<a id="' + editableSelector.replace('#', '') + '" style="color:black; font-weight:300;"><span>' + (value || options.placeholder) + '</span> &nbsp;' + '<i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>');
		},
		validate:function(value) {
			if(options.validateRegEx && !options.validateRegEx.test(value)) {
				return (value.length) ? options.validateMsg : __i18n.editableMandatoryValidation;
			} else if (__xssPreventionRegEx && __xssPreventionRegEx.test(value)){ // prevent xss
				return  __i18n.commonXssValidation;
			}
		}
	}).on('save', function(e, params) {
		options.saveCallback(params.newValue, options.property, options.toastMsg);
	}).click(function (e) {
		e.stopPropagation();
		$(editableSelector).tooltip('hide');
		$(editableSelector).editable('toggle');
		$(editableSelector).removeAttr('tabindex');
	});
}

/**
 * Set a simple x-editable to text element (selector).
 * @param {String} selector jQuery selector of the property to edit.
 * @param {String} editableSelector jQuery x-editable selector of the property to edit.
 * @param {String} clinicPhone Value to edit.
 * @param {Object} options Misc options for generic component.
 */
var initPhoneNumberEditable = function(selector, editableSelector, clinicPhone, options) {
	$(selector).html('<a id="editable-phone-number-trigger" style="color:black; font-weight:300;"><span>' + (clinicPhone || __i18n.editablePhoneNumberPlaceHolder) + '</span> &nbsp;' + '<i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>');
	$(editableSelector)
		.attr({'data-original-title': __i18n.editablePhoneNumberTooltip})
		.tooltip({'html': true, 'container': 'body', 'placement': 'bottom'})
		.tooltip('enable');
	$(editableSelector).editable({
		value: clinicPhone,
		toggle: 'manual',
		mode: 'inline',
		onblur: 'ignore',
		display: function (value) {
			$(editableSelector).html('<a id="editable-phone-number-trigger" style="color:black; font-weight:300;"><span>' + (value || __i18n.editablePhoneNumberPlaceHolder) + '</span> &nbsp;' + '<i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>');
		},
		validate:function(value){
			if(value.length && !__phoneNumberRegex.test(value)) {
				return  __i18n.authPhoneNumberValidation;
			}
		}
	}).on('shown', function(e, editable){
		editable.input.$input.inputmask('mask', {
			mask: __phoneNumberMask
		});
	}).on('save', function(e, params) {
		options.saveCallback(params.newValue, options.property, options.toastMsg);
	}).click(function (e) {
		e.stopPropagation();
		$(editableSelector).tooltip('hide');
		$(editableSelector).editable('toggle');
		$(editableSelector).removeAttr('tabindex');
	});
}

/**
 * Set a simple x-editable to text element (selector).
 *
 * @param {String} selector jQuery selector of the property to edit.
 * @param {String} editableSelector jQuery x-editable selector of the property to edit.
 * @param {String} clinicAddress, value to edit.
 * @param {Object} updateAddress, payload to save updatedAddress {address, formattedAddress}.
 * @param {getCurrentAddressCallback} getCurrentAddress, function return current address value.
 * @param {Object} options, misc options for generic component.
 */

var initAddressEditable = function(selector, editableSelector, clinicAddress, updateAddress, getCurrentAddress, options){
	//set adresspicker
	var addressPickerOptions = { autocompleteService: { componentRestrictions: { country: __countryRestrictions } } };
	var addressPicker = new AddressPicker(addressPickerOptions);

	$(selector).html('<a id="editable-clinic-address-trigger" style="color:black; font-weight:300;"><span>' + (clinicAddress || options.placeholder) + '</span> &nbsp;' + '<i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>');
	$(editableSelector)
		.attr({'data-original-title': options.tooltip})
		.tooltip({'html': true, 'container': 'body', 'placement': 'bottom'})
		.tooltip('enable');
	$(editableSelector).editable({
		value: clinicAddress,
		placeholder: options.placeholder,
		toggle: 'manual',
		mode: 'inline',
		onblur: 'ignore',
		inputclass: 'form-control input-large',
		display: function (value) {
			$(editableSelector).html('<a id="editable-clinic-address-trigger" style="color:black; font-weight:300;"><span>' + (value || options.placeholder) + '</span> &nbsp;' + '<i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>');
		},
		validate:function(value){
			if(!value.length || !updateAddress.formattedAddress) {
				return  __i18n.addressValidation;
			} else if (__xssPreventionRegEx && __xssPreventionRegEx.test(value)){ // prevent xss
				return  __i18n.commonXssValidation;
			}
		}
	}).on('shown', function(e, editable){
		addressPicker.bindDefaultTypeaheadEvent(editable.input.$input);
		editable.input.$input.typeahead({
			highlight: true,
			minLength: 1
		}, {
			displayKey: function(item) {
				//display address without country(last item)
				var words = item.description.split(', ');
				words.pop();
				return words.join(', ');
			},
			source: addressPicker.ttAdapter()
		});
		$(editable.input.$input[0]).on('keyup', editable, function() {
			var new_value = editable.input.$input[0].value;
			//reset formatted address (compare old anf new value)
			if(new_value && LevenshteinDistance(new_value, getCurrentAddress()) < 0.5){
				updateAddress.formattedAddress = '';
			};
		});
	}).on('save', function(e, params) {
		updateAddress.address = params.newValue;
		if (updateAddress.formattedAddress !== ''){
			options.saveCallback(updateAddress, options.property, options.toastMsg);
		}

		// If we passed a region in the options, update the x-editable.
		if (updateAddress.region && updateAddress.region.regionCode !== '') {
			$(options.regionTriggerSelector).editable('setValue', updateAddress.region.regionCode);
		}
	}).click(function (e) {
		e.stopPropagation();
		$(editableSelector).tooltip('hide');
		$(editableSelector).editable('toggle');
		$(editableSelector).removeAttr('tabindex');
	});

	// Listen for selected places result, we need to pick google formatted address
	$(addressPicker).on('addresspicker:selected', function (event, result) {
		updateAddress.formattedAddress = result.placeResult.formatted_address;
		// Check for lng et lat.
		if (result.placeResult && result.placeResult.geometry) {
			updateAddress.location = { type: 'Point', coordinates: [result.placeResult.geometry.location.lng(), result.placeResult.geometry.location.lat()] };
		}
		// Check if we want to update the region from the address.
		if (__regionList && __regionList.length) {
			var regionFromAddress = getRegionFromName(getInfoFromAddress(result.placeResult,'administrative_area_level_1').long_name);
			if (regionFromAddress && regionFromAddress.regionCode && regionFromAddress.countryCode){
				updateAddress.region = {regionCode: regionFromAddress.regionCode, countryCode: regionFromAddress.countryCode };
			}
		}
	});
}

/**
 *
 * @param {Object} placeResult Object containing address info from Maps api.
 * @param {*} property The property we want to extract from the placeResult.
 * @returns {Object} The object matching with the property being searched for.
 */
var getInfoFromAddress = function(placeResult, property) {
	var item;
	for (var i = 0; i < placeResult.address_components.length; i++) {
		for (var j = 0; j < placeResult.address_components[i].types.length; j++) {
			if (placeResult.address_components[i].types[j] === property) {
				item = placeResult.address_components[i];
				return item;
			}
		}
	}
}

/**
 * Set a  x-editable to select2 (selector).
 *
 * @param {String} selector jQuery selector of the property to edit.
 * @param {String} editableSelector jQuery selector of the injected x-editable link.
 * @param {String} value Value of the currently selected item.
 * @param {[{ id: String | children: [], text: String }]} options.source Data for the editable and the _Select2_ input.
 * @param {String} options.tooltip Tooltiup message.
 * @param {String} options.placeholder Placeholder message of the editable and the input.
 * @param {String} options.property Property name of the editable's value.
 * @param {String} options.currentValue The current value.
 * @param {Boolean} options.isMultiSelect Whether the _Select2_ input is multi or not.
 * @param {Function} options.saveCallback Function called when saving the editable.
 * @param {String} [options.inputClass] Classes for the input of the editable.
 * @param {Function} [options.onSelectTrigger] Function called when an option of the _Select2_ input is selected.
 */
function initSelectEditable(selector, editableSelector, value, options) {
	$(selector).html('<a id="' + editableSelector.replace('#', '') + '" style="color:black; font-weight:300;"><span>' + (value || options.placeholder) + '</span> &nbsp;' + '<i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>');
	setTooltip(editableSelector, options.tooltip);

	$(editableSelector).editable({
		value: value,
		source: options.source,
		type: 'select2',
		toggle: 'manual',
		mode: 'inline',
		onblur: 'ignore',
		tpl: '<select></select>',
		inputclass: options.inputClass || 'form-control input-medium',
		select2: {
			theme: 'bootstrap',
			width: '100%',
			containerCssClass: options.inputClass,
			multiple: options.isMultiSelect,
			placeholder: options.placeholder,
			language: {
				noResults: function () {
					return __i18n.noResultsFound;
				}
			}
		},
		display: function (value, sourceData) {
			var html = [];
			var selected = $.fn.editableutils.itemsByValue(value, options.source, 'id');  // it was needed to send 'id' as idKey otherwise it was fetching with value

			if (selected.length) {
				$.each(selected, function (i, v) { html.push($.fn.editableutils.escape(v.text)); });
			}
			$(editableSelector).html('<a id="' + editableSelector.replace('#', '') + '" style="color:black; font-weight:300;"><span>' + (html.length ? html.join(', ') : options.placeholder) + '</span> &nbsp;' + '<i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>');
		},
		validate: function (value) {
			if (value.length === 0) {
				return __i18n.editableMandatoryValidation;
			}
		}
	}).on('hidden', function (evt, reason) {
		if (reason === 'cancel' && options.onSelectTrigger) {
			var previousValue = $(editableSelector).editable('getValue', true);
			
			options.onSelectTrigger(previousValue);
		}
	}).on('save', function (evt, params) {
		options.saveCallback(params.newValue, options.property, editableSelector);
	}).on('shown', function (e, editable) {
		if (options.onSelectTrigger) {
			$(editable.input.$input).on('select2:select', function (event) {
				options.onSelectTrigger($(editable.input.$input).val());
			});
		}
	}).click(function (e) {
		e.stopPropagation();

		$(editableSelector).tooltip('hide');
		$(editableSelector).editable('toggle');
		$(editableSelector).removeAttr('tabindex');
	})
}

/**
 * When clicking on the map icon in address header it shows a popover with the place address map.
 * @param {String} selector, jQuery selector of the property to edit.
 * @param {getPrefixTitleCallback} getPrefixTitle, callback to set prefix for title.
 * @param {Object} options, misc options for generic component.
 */
var handleAddressMapPopover = function (selector, getPrefixTitle, updateAddress) {
	$(selector).popover({
		animation: true,
		trigger: 'click',
		container: 'body',
		html: true,
		placement: 'right',
		title: getPrefixTitle() + ', ' + updateAddress.address,
		content: function () {
			var address = encodeURIComponent(updateAddress.formattedAddress.replace(',','').replace(' ', '+')) ;
			var markers = encodeURIComponent('icon:' + CLINIC_URL + '|') + address;
			var imageSrc = 'https://maps.googleapis.com/maps/api/staticmap?center=' + address + "&zoom=14&scale=1&size=450x250&maptype=roadmap&format=png&visual_refresh=true&markers=" + markers + "&key=" + __gmapsApiKey;

			return '<img src="'+ imageSrc + '"/>';
		}
	});

	$(selector).on("show.bs.popover", function(e){
		$(selector).data('bs.popover').options.title = getPrefixTitle() + ', ' + updateAddress.address;
	});

	$(selector).on("shown.bs.popover", function(e){
		$(selector).data("bs.popover").tip().css({"max-width": "500px"});
		$(selector).data("bs.popover").tip().addClass("arrow-map-address");
	});

	$('body').on('click', function (e) {
		$(selector).each(function () {
			if (!$(this).is(e.target) && $(this).has(e.target).length === 0 && $('.popover').has(e.target).length === 0) {
				$(this).popover('hide').data('bs.popover').inState.click = false;
			}
		});
	});
}
