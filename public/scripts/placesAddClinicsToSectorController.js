/**
 * Client-side JavaScript for __Add Clinics__ section in the hospital's configuration page.
 * Requires a `__i18n` object.
 * Requires the `utils` file.
 */
var PlacesAddClinicsToSectorController = function () {
    /** jQuery selector for the _Add Clinics_ button. */
    var addClinicsBtnSelector = '.add-clinics-to-sector-add-btn';
    
    /** jQuery selector for the _Cancel_ button. */
    var cancelBtnSelector = '.add-clinics-to-sector-cancel-btn';
	
    /** jQuery selector for the selected sector name. */
    var selectedSectorNameSelector = '.add-clinics-to-sector-selected-sector-name';

    /** jQuery selector for the multiselect component in the hospital configuration section (not the template). */
	var clinicsMultiselectSelector = '#contents-associated-sectors .clinics-multiselect';

    /** jQuery selector for the label about the number of clinics that can be added to the sector. */
	var nbClinicsToAddSelector = '.add-clinics-to-sector-nb-clinics-to-add';

    /** jQuery selector for the non floating clinic selection error. */
	var nonFloatingClinicsErrorSelector = '.add-clinics-to-sector-non-floating-clinic-error';

    /** 
	 * The list of clinics that can be added to the sector.
	*/
	var addableClinics = [];

	/**
	 * Sets the status of the _Add Clinics_ button based on the value of the dropdown.
	 * 
	 * @param {boolean} enability Whether the button has to be enabled or not.
	 */
	function _setSaveBtnStatus(enability) {
		enableButtons(enability, addClinicsBtnSelector);
		if (!enability) {
			setTooltip(addClinicsBtnSelector, __i18n.hospitalConfigAddClinicNoClinicSelectedDisabledBtnTooltipMsg, 'bottom');
		} else {
			$(addClinicsBtnSelector).tooltip('destroy');
		}
	}

	/**
	 * Clears all the event observers created in this controller.
	 * Is executed when the _Add Clinics_ section is closing.
	 */
	function _clearAllControllerEvents() {
		$(cancelBtnSelector).off('click');
		$(addClinicsBtnSelector).off('click');
		toggleVisibility(false, nonFloatingClinicsErrorSelector);
		$(nbClinicsToAddSelector).text(__i18n.hospitalConfigAddClinicNbClinicsToAddLabelTemplate);
	}

	/**
	 * Handles the events of the Select2 component (multiselect).
	 * - On _Selecting_, prevents and closes the dropdown if the max number of clinics is already reached.
	 * - On _Select_, displays the warning message if any non-floating clinics are selected. Also closes
	 * the dropdown if the max number of clinics is already reached.
	 * - On _Unselect_, hides the warning message if no clinics that are non-floating are selected.
	 * - On _Change_, sets the status of the __Add clinics__ button.
	 * 
	 * @param {Object} s2 Select2 object.
	 * @param {Number} nbClinicToBeAdded The number of clinics that can be added (number of selectables in the multiselect).
	 */
	function _handleSelect2Events(s2, nbClinicToBeAdded) {
		s2.on('select2:selecting', function (e) {
			var nbSelectedClinics = s2.val().length;

			if (nbSelectedClinics >= nbClinicToBeAdded) {
				e.preventDefault();
				s2.select2('close');
			}
		});

		s2.on('select2:select', function (e) {
			var selectedIds = s2.val();
			var selectedClinics = addableClinics.filter(function (clinic) {
				return selectedIds.includes(clinic.id);
			});

			if (selectedClinics.some(function (clinic) { return !clinic.lonely; })) {
				toggleVisibility(true, nonFloatingClinicsErrorSelector);
			}
			
			if (selectedIds.length >= nbClinicToBeAdded) {
				s2.select2('close');
			}
		});

		s2.on('select2:unselect', function (e) {
			var selectedIds = s2.val();
			var selectedClinics = addableClinics.filter(function (clinic) {
				return selectedIds.includes(clinic.id);
			});

			if (selectedClinics.length === 0 || selectedClinics.every(function (clinic) { return clinic.lonely; })) {
				toggleVisibility(false, nonFloatingClinicsErrorSelector);
			}
		});

		s2.on('change', function (e) {
			var nbSelectedClinics = s2.val().length;
			_setSaveBtnStatus(nbSelectedClinics > 0);
		});
	}


	/*
		Init functions.
	*/

	/**
	 * Displays the name of the currently selected sector (the one for which we are adding clinics).
	 * 
	 * @param {String} sectorName Name of the current sector.
	 */
	function _setSelectedSectorName(sectorName, nbClinicToBeAdded) {
		$(selectedSectorNameSelector).text(sectorName);
		var txt = $($(nbClinicsToAddSelector)[0]).text().replace('%s', MAX_NB_CLINIC_PER_SECTOR - nbClinicToBeAdded);
		$(nbClinicsToAddSelector).text(txt)
	}

	/**
	 * Initializes the Select2 component. To do so, it retrieves the addable clinics & then sets the
	 * component with the appropriate options.
	 * 
	 * @param {[Object]} clinicsInCurrentSector List of the clinics in the current sector.
	 */
	function _initDropdown(clinicsInCurrentSector) {
		_setSaveBtnStatus(false);

		/**
		 * Sets the Select2 component with the appropriate options & the addable clinics from the BE.
		 * - Removes the clinics of the current sector from the addable clinics (we don<t wnat them in the dropdown).
		 * - Calls the Select2 events handle function.
		 * 
		 * @param {[Object]} clinics List of the addable clinics from the BE.
		 */
		var sFunc = function (clinics) {
			var nbSelectableClinics = MAX_NB_CLINIC_PER_SECTOR - clinicsInCurrentSector.length;

			addableClinics = clinics.filter(function (clinic) {
				return !clinicsInCurrentSector.some(function (c) { return c.placeId === clinic.id; });
			});

			function formatClinic (clinic) {
				return $('<span' + (clinic.lonely ? ' class="bold"' : '') + '>' + clinic.text + '</span>');
			}
			
			var s2 = $(clinicsMultiselectSelector).select2({
				data: addableClinics,
				multiple: true,
				theme: 'bootstrap',
				placeholder: __i18n.hospitalConfigAddClinicSelect2PlaceHolder,
				maximumSelectionLength: nbSelectableClinics,
				width: '100%',
				templateResult: formatClinic,
				templateSelection: formatClinic,
				closeOnSelect: false,
				scrollAfterSelect: true,
				language: {
					noResults: function () {
						return __i18n.hospitalConfigAddClinicSelect2NoClinicWarningMsg;
					},
					maximumSelected: function () {
						return __i18n.hospitalConfigAddClinicSelect2MaxSelectedWarningMsg.replace('%s', nbSelectableClinics);
					}
				}
			});

			_handleSelect2Events(s2, nbSelectableClinics);
		}
		var fFunc = function (xhr) { }
		var sectorIds = PlacesInstitutionController.getSelectedClinicInfos().hospitalSectorIds.join(',');

		PlaceService.getAddableClinics(sectorIds, sFunc, fFunc);
	}

	/**
	 * Handles a click on the _Add Clinics_ button.
	 * 
	 * @param {Function} saveNewClinicsCallback Function to go back to the hospital's sectors configuration.
	 */
	function _handleAddClinicsBtnClick(saveNewClinicsCallback) {
		$(addClinicsBtnSelector).click(function (event) {
			if (!$(addClinicsBtnSelector).hasClass('disabled')) {
				var newClinicIds = $(clinicsMultiselectSelector).val();

				_clearAllControllerEvents();
				saveNewClinicsCallback(newClinicIds);
			}
		});
	}

	/**
	 * Handles a click on the _Cancel_ button.
	 * - Clears all generated events in this controller
	 * - Goes back to the hospital's sectors configuration page.
	 * 
	 * @param {Function} cancelAddClinicsCallback Executed function to go back to the hospital's sectors configuration.
	 */
	function _handleCancelBtnClick(cancelAddClinicsCallback) {
		$(cancelBtnSelector).on('click', function (e) {
			_clearAllControllerEvents();
			cancelAddClinicsCallback();
		});
	}

	return {
		init: function (cancelAddClinicsCallback, saveNewClinicsCallback, clinicsInCurrentSector, sectorName) {
			// Setting things for default display.
			_setSelectedSectorName(sectorName, clinicsInCurrentSector.length);
            _initDropdown(clinicsInCurrentSector);

			// Buttons handling.
			_handleCancelBtnClick(cancelAddClinicsCallback);
			_handleAddClinicsBtnClick(saveNewClinicsCallback);
		},
	}
}();
