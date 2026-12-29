/**
 * Client-side JavaScript for place create sector panel (Hospital's configuration page).
 * Requires a `__i18n` object.
 */
var PlacesHospitalManageSectorController = function () {
	/** jQuery selector for the user profile form. */
	var sectorFormSelector = '.sector-form';

	/** jQuery selector for _Cancel_ button. */
	var sectorCancelBtnSelector = '#sector-cancel-btn';

	/** jQuery selector for _Submit_ button. */
	var sectorSubmitButtonSelector = '#sector-submit-btn';

	/** jQuery selector for the language header in the sector section. */
	var languageHeaderRowSelector = '.language-header';

	/** jQuery selector for the language en in the sector section. */
	var languageFrRowSelector = '.language-french';

	/** jQuery selector for the language en in the sector section. */
	var languageEnRowSelector = '.language-english';

	/** jQuery selector for the sector input in the sector section. */
	var sectorInputSelector = '.sector-input';

	/** jQuery selector for the  sector's FR name input. */
	var sectorNameFrSelector = '#sector-name-fr';

	/** jQuery selector for the  sector's FR description input. */
	var sectorDescriptionFrSelector = '#sector-description-fr';

	/** jQuery selector for the  sector's EN name input. */
	var sectorNameEnSelector = '#sector-name-en';

	/** jQuery selector for the  sector's EN description input. */
	var sectorDescriptionEnSelector = '#sector-description-en';

	/** jQuery selector for the title's icon of the manage sector section. */
	var manageSectorSectionTitleIconSelector = '#manage-sector-section-title-icon';

	/** jQuery selector for the title of the manage sector section. */
	var manageSectorSectionTitleSelector = '#manage-sector-section-title';

	/** jQuery selector for the sector configuration panel (this whole configuration panel). */
	var sectorConfigurationPanelSelector = '#sector-configuration-panel';

	/* Global variables. */
	var _isFrench;
	var _isEnglish;
	var _currentSectorId;
	var _manageType = "";
	var MANAGE_TYPES = {
		ADD: 'add',
		MODIFY: 'modify'
	};
	var _sectorInitialInformations = {};

	/**
	 * Empties all the input of the __Sector__ form.
	 */
	function _emptyInputValue() {
		$(sectorInputSelector).val("");
	}

	/**
	 * Fills the inputs with the informations of the sector.
	 * 
	 * @param {{ sectorId: String, language: Map<String, { name: String, description: String }>}} data Given data from the BE.
	 */
	function _fillInputValuesWithInitialData() {
		if (_isFrench) {
			$(sectorNameFrSelector).val(_sectorInitialInformations.language['fr'].name);
			$(sectorDescriptionFrSelector).val(_sectorInitialInformations.language['fr'].description);
		}

		if (_isEnglish) {
			$(sectorNameEnSelector).val(_sectorInitialInformations.language['en'].name);
			$(sectorDescriptionEnSelector).val(_sectorInitialInformations.language['en'].description);
		}
	}

	/**
	 * Predicate. Returns whether all the input of the __Sector__ form are filled or not.
	 * 
	 * @returns {Boolean} Returns _true_ if all the required inputs are filled, _false_ if not.
	 */
	function _isEveryInputFilled() {
		var allFilled = true;

		$(sectorInputSelector + ':visible').each(function () {
			if ($(this).val() === '') {
				allFilled = false;

				return false;
			}
		});

		return allFilled;
	}

	/**
	 * Sets the status of the _Submit_ and _Cancel_ button based on the value of the required fields.
	 * 
	 * For the _Submit_ button, the input fields must be filled. If not, it is disabled. Special case when
	 * in 'modifying' state: The field must also be different from what they were before.
	 * 
	 * For the _Cancel_ button, in 'adding' state, the button is always enable. In 'modifying' state, the button
	 * is disabled when the information is the same as the original.
	 */
	function _setButtonsStatus() {
		var isSaveButtonEnable = _isEveryInputFilled();
		var isCancelButtonEnable = true;

		if (_manageType === MANAGE_TYPES.MODIFY) {
			var currentLang = {};

			if (_isFrench) {
				currentLang['fr'] = {
					name: $(sectorNameFrSelector).val(),
					description: $(sectorDescriptionFrSelector).val()
				};
			}

			if (_isEnglish) {
				currentLang['en'] = {
					name: $(sectorNameEnSelector).val(),
					description: $(sectorDescriptionEnSelector).val()
				};
			}

			var initialLang = _sectorInitialInformations.language;
			var isInformationsDifferent = JSON.stringify(currentLang) !== JSON.stringify(initialLang);

			isSaveButtonEnable = isSaveButtonEnable && isInformationsDifferent;
			isCancelButtonEnable = isInformationsDifferent;
		}

		enableButtons(isSaveButtonEnable, sectorSubmitButtonSelector);
		$(sectorCancelBtnSelector).toggleClass('disabled', !isCancelButtonEnable);
	}

	/**
	 * Builds the payload for the _addSector_ AJAX call.
	 * 
	 * @returns {Object} Payload for the call.
	 * @example <caption>Returned object</caption>
	 * { language { 'some_lang' : { name: 'some_name', description: 'some_description' } } }
	 */
	function _buildAddSectorPayload() {
		var payload = {
			language: {}
		};

		$(sectorInputSelector + ':visible').each(function () {
			var nameSplit = $(this).attr('name').split('-');
			var field = nameSplit[0];
			var lang = nameSplit[1];
			var value = $(this).val();

			if (!payload.language[lang]) {
				payload.language[lang] = {};
			}

			payload.language[lang][field] = value;
		});

		return payload;
	}

	/**
	 * Removes the displayed errors in the forms.
	 */
	function _resetHasError() {
		$('.form-group').each(function (index, obj) {
			$(this).removeClass('has-error');
		});
	}

	/**
	 * Clears all the event observers created in this controller.
	 */
	function _clearAllControllerEvents() {
		$(sectorFormSelector).validate().destroy();
		_resetHasError();
		$(sectorCancelBtnSelector).off('click');
		$(sectorSubmitButtonSelector).off('click');
	}


	/*
		Init functions.
	*/
	function _setCurrentSupportedLanguages() {
		_isFrench = __i18n.supportedLocales.filter(function (x) { return x.code.toLowerCase().substring(0, 2) === 'fr' })[0];
		_isEnglish = __i18n.supportedLocales.filter(function (x) { return x.code.toLowerCase().substring(0, 2) === 'en' })[0];
	}

	/**
	 * Adds validation on the inputs of the __Sector__ form.
	 * There is one validation method for the _name_ and one for the _description_.
	 */
	function _addValidationMethods() {
		var sectorNameRegex = __sectorNameRegEx;
		var xssPreventionRegex = __xssPreventionRegEx;

		$.validator.addMethod(
			'sectorNameValidator',
			function (value, element) {
				return this.optional(element) || sectorNameRegex.test(value);
			}, __i18n.sectorNameValidation
		);

		var sectorDescriptionRegex = __sectorDescriptionRegEx;

		$.validator.addMethod(
			"sectorDescriptionValidator",
			function (value, element) {
				return this.optional(element) || sectorDescriptionRegex.test(value);
			}, __i18n.sectorDescriptionValidation
		);

		$.validator.addMethod(
			"xssValidator",
			function (value, element) {
				return this.optional(element) || !xssPreventionRegex.test(value);
			}, __i18n.commonXssValidation
		);
	}

	/**
	 * Inits the _Validate_ widget. Fixes the rules of the input fields.
	 */
	function _handleValidation() {
		$(sectorFormSelector).validate({
			errorElement: 'span', // Default input error message container.
			errorClass: 'help-block', // Default input error message class.
			focusInvalid: false, // Do not focus the last invalid input.
			ignore: "",
			rules: {
				"name-fr": {
					required: _isFrench,
					sectorNameValidator: __sectorNameRegEx !== undefined,
					xssValidator: __xssPreventionRegEx !== undefined
				},
				"description-fr": {
					required: _isFrench,
					sectorDescriptionValidator: __sectorDescriptionRegEx !== undefined,
					xssValidator: __xssPreventionRegEx !== undefined
				},
				"name-en": {
					required: _isEnglish,
					sectorNameValidator: __sectorNameRegEx !== undefined,
					xssValidator: __xssPreventionRegEx !== undefined
				},
				"description-en": {
					required: _isEnglish,
					sectorDescriptionValidator: __sectorDescriptionRegEx !== undefined,
					xssValidator: __xssPreventionRegEx !== undefined
				}
			},
			invalidHandler: function (event, validator) {
				// Display error alert on form submit.
			},
			highlight: function (element) {
				// Hightlight error inputs.
				$(element).closest('.form-group').addClass('has-error');
			},
			success: function (label) {
				label.closest('.form-group').removeClass('has-error');
				label.remove();
			},
			errorPlacement: function (error, element) {
				error.insertAfter(element);
			},
			submitHandler: function (form) {
				form.submit();
			}
		});
	}

	/**
	 * Sets the default values for the __Sector__ form.
	 * - Empties the inputs.
	 * - Disables the submit button.
	 */
	function _setPanelInfo() {
		if (_manageType === MANAGE_TYPES.ADD) {
			$(manageSectorSectionTitleIconSelector).addClass('fa-plus').removeClass('fa-cogs');
			$(manageSectorSectionTitleSelector).text(__i18n.hospitalConfigAddSectorTitleLabel);
			_emptyInputValue();
			_setButtonsStatus();
		} else if (_manageType === MANAGE_TYPES.MODIFY) {
			$(manageSectorSectionTitleIconSelector).removeClass('fa-plus').addClass('fa-cogs');
			$(manageSectorSectionTitleSelector).text(__i18n.hospitalConfigModifySectorTitleLabel);

			var sFunc = function (data) {
				_sectorInitialInformations = data;
				_fillInputValuesWithInitialData();
				_setButtonsStatus();
			}
			var fFunc = function (xhr) { }

			if (!!_currentSectorId) {
				PlaceService.getSector(_currentSectorId, sFunc, fFunc);
			} else {
				_emptyInputValue();
				_setButtonsStatus();
			}
		}
	}

	/**
	 * Displays the inputs based on the application' supported locales.
	 */
	function _displayFieldsBasedOnsupportedLocales() {
		toggleVisibility(_isFrench, languageFrRowSelector);
		toggleVisibility(_isEnglish, languageEnRowSelector);
		toggleVisibility(_isFrench && _isEnglish, languageHeaderRowSelector);
	}

	/**
	 * Handles a change on the inputs of the __Sector__ form.
	 */
	function _handleInputChange() {
		$(sectorInputSelector).on("change paste keyup", function () {
			_setButtonsStatus();

			$(sectorInputSelector).each(function (elem) {
				$(this).valid();
			});
		});
	}

	/**
	 * Handles a click on the _Save_ button.
	 * - AJAX call to save the new sector.
	 * - If success, clears the controller and goes back to the hospital's sectors configuration page.
	 * 
	 * @param {Function} saveNewSectorCallback Function to go back to the hospital's sectors configuration.
	 */
	function _handleSaveBtnClick(saveNewSectorCallback) {
		$(sectorSubmitButtonSelector).click(function (event) {
			if (!$(sectorSubmitButtonSelector).hasClass('disabled') && $(sectorFormSelector).valid()) {
				if (_manageType === MANAGE_TYPES.ADD) {
					var placeId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
					var payload = _buildAddSectorPayload();
					var sFunc = function (data) {
						var sectorName = data.language[__i18n.locale].description;

						toastr.success(__i18n.sectorNewToastrMsg.replace('%s', sectorName), __i18n.sectorNewToastrTitle);
						saveNewSectorCallback(data.sectorId);
					}
					var fFunc = function (xhr) { }

					PlaceService.addSector(placeId, payload, sFunc, fFunc);
				} else if (_manageType === MANAGE_TYPES.MODIFY) {
					var payload = _buildAddSectorPayload();

					var sFunc = function (data) {
						var sectorName = data.language[__i18n.locale].description;

						toastr.success(__i18n.hospitalConfigModifySectorSuccessSaveMessage.replace('%s', sectorName), __i18n.hospitalConfigModifySectorSuccessSaveTitle);
						saveNewSectorCallback();
					}
					var fFunc = function (xhr) { }

					PlaceService.updateSector(_currentSectorId, payload, sFunc, fFunc);
				}
			}
		});
	}

	/**
	 * Handles a click on the _Cancel_ button.
	 * - Clears all generated events in this controller
	 * - Goes back to the hospital's sectors configuration page.
	 * 
	 * @param {Function} cancelNewSectorCallback Executed function to go back to the hospital's sectors configuration.
	 */
	function _handleCancelBtnClick(cancelNewSectorCallback) {
		$(sectorCancelBtnSelector).on('click', function (e) {
			if ($(this).hasClass('disabled')) {
				return;
			}

			if (_manageType === MANAGE_TYPES.MODIFY) {
				_fillInputValuesWithInitialData();
				$(sectorInputSelector).valid();
				_setButtonsStatus();
			}

			cancelNewSectorCallback();
		});
	}

	/**
	 * Triggers a click on the _Cancel_ button.
	 */
	function _cancel() {
		$(sectorCancelBtnSelector).click();
	}

	return {
		/**
		 * Initializes the controller.
		 * 
		 * @function init
		 * @param {String} type The type of changes that the controller has to be : `add` or `modify`.
		 * @param {Function} saveNewSectorCallback Executed function when the save succeeds.
		 * @param {Function} cancelNewSectorCallback Executed function when the cancel button is clicked.
		 * @param {String} [currentSectorId] The current sector for which managing is made. __Mandatory for the `modify` type only__.
		 */
		init: function (type, saveNewSectorCallback, cancelNewSectorCallback, currentSectorId) {
			// Clearing previous events (clicks, validation, etc.).
			_clearAllControllerEvents();

			// Setting global variables for the controller.
			_manageType = type;
			_currentSectorId = currentSectorId;

			// The visibility of this controller based on the type and the sector given.
			toggleVisibility(!(_manageType === MANAGE_TYPES.MODIFY && _currentSectorId == null), sectorConfigurationPanelSelector);

			// Setting things for default display.
			_setCurrentSupportedLanguages();
			_addValidationMethods();
			_handleValidation();
			_displayFieldsBasedOnsupportedLocales();
			_setPanelInfo();

			// Handling fields change.
			_handleInputChange();

			// Buttons handling.
			_handleCancelBtnClick(cancelNewSectorCallback);
			_handleSaveBtnClick(saveNewSectorCallback);
		},
		cancel: _cancel
	}
}();
