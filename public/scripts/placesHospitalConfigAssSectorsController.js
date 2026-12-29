/**
 * Client-side JavaScript for place management page (Hospital's associated sectors configuration section).
 * Requires a `__i18n` object.
 */
var PlacesHospitalConfigAssSectorsController = function () {
	/** The Width (in percent) of the time column. */
	var TIME_COLUMN_WIDTH = 20;

	/** jQuery selector for the template to add a Sector tab in the associated sectors' tab table. */
	var addTabSectorTemplateSelector = '#add-tab-sector-template';

	/** jQuery selector for the template to add a Sector content in the associated sectors' tab table. */
	var addContentSectorTemplateSelector = '#add-content-sector-template';

	/** jQuery selector for the template to add a Sector content dropdown in the associated sectors' tab table. */
	var addTabSectorDropdownTemplateSelector = '#add-tab-sector-dropdown-template';

	/** jQuery selector for sector contents in the associated sectors' tab table. */
	var contentsAssociatedSectorsSelector = '#contents-associated-sectors';

	/** jQuery selector for the covid cell visibility. */
	var associatedSectorsCovidCellSelector = '#associated-sectors-covid-cell';

	/** jQuery selector for associated sectords covid filer checkbox. */
	var associatedSectorsCovidFilterCheckboxSelector = '#associated-sectors-covid-filter';

	/** jQuery selector for associated sectords language select box. */
	var associatedSectorsLanguageSelector = '#language-selector-associated-sectors';

	/** jQuery selector for the dropwdown menu sectors. */
	var dropdownMenuSectorsSelector = '#dropdown-menu-sectors';

	/** jQuery selector for tabs associated sectors. */
	var tabsAssociatedSectorsSelector = '#tabs-associated-sectors';

	/** jQuery selector for each of the tabs associated sectors. */
	var eachTabsAssociatedSectorsSelector = '#tabs-associated-sectors li';

	/** jQuery selector for the tabs sector's row. */
	var noSectorLabelRowSelector = '#no-sector-label-row';

	/** jQuery selector for the Cancel button. */
	var cancelReorderButtonSelector = '#associated-sectors-cancel-reorder';

	/** jQuery selector for the Configure button. */
	var configureButtonSelector = '#associated-sectors-configure-reorder';

	/** jQuery selector for the Save button. */
	var saveButtonSelector = '#associated-sectors-save-reorder';

	/** jQuery selector for the container of the COVID checkbox filter. */
	var covidCellContainerSelector = '#associated-sectors-covid-cell-container';

	/** jQuery selector to get all the tables of the clinics' sector (one table per sector). */
	var clinicsTableSelector = '#contents-associated-sectors table[id^=table-sector-]';

	/** jQuery selector to get drag-info-row. */
	var dragInfoRowSelector = '#drag-info-row';

	/** jQuery selector to get associatedSectorsPanelSelector. */
	var associatedSectorsPanelSelector = '#associated-sectors-panel';

	/** jQuery selector to get sectorConfigurationPanelSelector. */
	var sectorConfigurationPanelSelector = '#sector-configuration-panel';

	/** jQuery selector for the _Add a sector_ button in the tabs. */
	var addSectorButtonSelector = '#change-to-sector-0';
	
	/** jQuery selector for the portlet containig the table of clinics inside a sector. */
	var tableClinicsPortletSelector = '.table-clinics-portlet';

	/** jQuery selector to get the _Add Clinics_ panel. */
	var addClinicsToSectorPanelSelector = '.add-clinics-to-sector-panel';

	/** jQuery selector to get the _Add Clinics_ button. */
	var addClinicsToSectorBtnSelector = '.add-clinics-to-sector-button';
	
	/** jQuery selector to get the _Add Clinics_ section template. */
	var addClinicsSectionTemplateSelector = '#add-clinics-section-template';

	var labels = {
		'fr': {
			phoneAppointmentOnly: 'Rendez-vous téléphonique',
			ownPatientOnly: 'Patients de la clinique seulement',
			cnesstLabel: 'CNESST',
			pandemicLabel: 'COVID-19',
			otherSectors: 'Autres secteurs',
			time: 'Heure'
		},
		'en': {
			phoneAppointmentOnly: 'Phone appointment',
			ownPatientOnly: 'Only patients of the clinic',
			cnesstLabel: 'CNESST',
			pandemicLabel: 'COVID-19',
			otherSectors: 'Other sectors',
			time: 'Time'
		}
	}

	var hospitalSectors = [];

	var covidSectorsFilterState = false;

	var MAX_TABS_NB = 5;

	var inVisualizationMode = true;

	/**
	 * Reset handler on the input (checkbox).
	 */
	function _resetBasicInformationHandlers() {
		covidSectorsFilterState = false;
		$(associatedSectorsCovidFilterCheckboxSelector).off('ifClicked');
		$(cancelReorderButtonSelector).off('click');
		$(configureButtonSelector).off('click');
		$(saveButtonSelector).off('click');
	}

	/**
	 * Handles a change on the language select object of the associated sectors..
	 */
	function _handleAssociatedSectorsLanguageChange() {
		$(associatedSectorsLanguageSelector).on('change', function (event) {
			_buildAssociatedSectorsTabTable();
		});
	}

	/**
	 * Handles the click on the COVID filter checkbox of the associated sectors.
	 */
	function _handleAssociatedSectorsCovidFilterCheckboxClick() {
		$(associatedSectorsCovidFilterCheckboxSelector).on('ifClicked', function (event) {
			covidSectorsFilterState = !event.target.checked;
			_buildAssociatedSectorsTabTable(_getCurrentActiveSectorId());
		});
	}

	/**
	 * Retrieves the sectors informations based on the hospital's references.
	 * It is the __entry point__ of this controller.
	 *
	 * @param {Object} selectedClinicInfos Selected hospital's informations.
	 * @param {Number=} sectorIdToFocus Optionnal. Will focus on that sector.
	 */
	function _initAssociatedSectors(selectedClinicInfos, sectorIdToFocus) {
		inVisualizationMode = true;
		toggleVisibility(true, configureButtonSelector, covidCellContainerSelector, addClinicsToSectorBtnSelector);
		toggleVisibility(false, saveButtonSelector, cancelReorderButtonSelector, dragInfoRowSelector);
		setCheckBoxStatus(associatedSectorsCovidFilterCheckboxSelector, covidSectorsFilterState, true);
		_handleAssociatedSectorsCovidFilterCheckboxClick();
		_handleAssociatedSectorsLanguageChange();
		_handleSaveReorderBtnClick();
		_handleCancelBtnClick();
		_handleConfigureBtnClick();
		
		var sectorIds = selectedClinicInfos.hospitalSectorIds;
		/**
		 * Function that will be call to build the table and it's component.
		 * 
		 * @function successFunction
		 * @param {Array<Object>} data List of the sectors of the hospital.
		 */
		var successFunction = function (data) {
			hospitalSectors = data;
			_displayCovidCheckBox();
			_buildAssociatedSectorsTabTable(sectorIdToFocus);
			_handleSectorsReorder();
			_enableSectorsSortable();
		}
		var failFunction = function (xhr) { }
		
		if (sectorIds.length) {
			PlaceService.getSectorsWithClinics(sectorIds.toString(), successFunction, failFunction);
		} else {
			successFunction([]);
		}
	}

	/**
	 * Builds the associated sectors tab table.
	 * @param {string=} activeSectorId optional activeSectorId.
	 */
	function _buildAssociatedSectorsTabTable(activeSectorId) {
		_clearAssociatedSectorsTabTable();

		var filteredSectors = _getFilteredAssociatedSectors();
		var defaultSectorIndex = -1;
		
		for (var i = 0; i < filteredSectors.length; ++i) {
			if (filteredSectors[i].sectorId == parseInt(activeSectorId)) {
				defaultSectorIndex = i;
				break;
			}
		}
		
		defaultSectorIndex = defaultSectorIndex !== -1 ? defaultSectorIndex : 0;

		filteredSectors.forEach(function (sector, index) {
			/* table tab section */
			_addSectorTabFromTemplate(sector, index, filteredSectors.length, defaultSectorIndex);

			/* table content section */
			_addSectorContentFromTemplate(sector, index, defaultSectorIndex);

			/* build data table for sector */
			_buildClinicsTable(sector);
		});

		// If the hospital does not have any sector, we still need to display the + icon.
		if (filteredSectors.length === 0) {
			_addAddSectorTab();

			// Add message in the content section of the _Add Sector_ tab.
			$(contentsAssociatedSectorsSelector).append('<div class="tab-pane fade in active" id="sector-0" style="margin: 10px;"></div>');
			$(contentsAssociatedSectorsSelector + ' #sector-0').append($(noSectorLabelRowSelector).clone().html());
		}
		
		_setConfigureButtonState(filteredSectors.length);
		$(contentsAssociatedSectorsSelector).append($(addClinicsSectionTemplateSelector).clone().html());
		_buildModifySectorSection();
		_handleSectorsChange();
		_handleAddClinicsToSectorBtnClick();
	}

	/**
	 * Returns the list of sectors filtered by `supportPandemic` state.
	 * Depends on the state of the COVID filter checkbox.
	 */
	function _getFilteredAssociatedSectors() {
		var filteredSectors = JSON.parse(JSON.stringify(hospitalSectors)).filter(function (sector) {
			return covidSectorsFilterState ? sector.supportPandemic : true;
		});
		//special case
		if(covidSectorsFilterState) {
			filteredSectors.forEach(function (sector) {
				sector.clinics = sector.clinics.filter(function (clinic) {
					return clinic.supportPandemic;
				});
			});
		}

		var filteredSectorsAndClinics = covidSectorsFilterState ? JSON.parse(JSON.stringify(hospitalSectors)) : [];
		filteredSectorsAndClinics.forEach(function (sector) {
			sector.clinics = sector.clinics.filter(function (clinic) {
				return covidSectorsFilterState ? clinic.supportPandemic : true;
			});
		});

		//sector.supportPandemic already present in filteredSectors
		filteredSectorsAndClinics = filteredSectorsAndClinics.filter(function (sector) {
			return sector.clinics.length && !sector.supportPandemic;
		});

		return filteredSectors.concat(filteredSectorsAndClinics);
	}

	/**
	 * Returns _hasSupportPandemic (true|false).
	 */
	function _hasSupportPandemic() {
		return hospitalSectors.some(function (sector) {
			return sector.supportPandemic || sector.clinics.some(function (clinic) {
				return clinic.supportPandemic;
			});
		})
	}

	/**
	 * display covid checkbox base on sector field supportPandemic.
	 */
	function _displayCovidCheckBox() {
		toggleVisibility(_hasSupportPandemic(), associatedSectorsCovidCellSelector);
	}

	function _getlocale() {
		return $(associatedSectorsLanguageSelector).length ? $(associatedSectorsLanguageSelector)[0].value.slice(0, 2) : __i18n.locale;
	}

	/**
	 * Builds and returns a Tab's sector from the template.
	 *
	 * @param {Object} sector Sector object.
	 * @param {Number} index Current table index.
	 * @param {Number} filteredSectorsLength The length of the number of sectors to display.
	 * @param {Number} defaultSectorIndex index of default tabs.
	 */
	function _addSectorTabFromTemplate(sector, index, filteredSectorsLength, defaultSectorIndex) {
		var tabTemplate = $(addTabSectorTemplateSelector).clone(false).children();
		var locale = _getlocale();

		$(tabTemplate).addClass(index === defaultSectorIndex ? 'active' : '');
		$(tabTemplate).children().attr('href', $(tabTemplate).children().attr('href') + sector.sectorId);
		$(tabTemplate).children().attr('id', $(tabTemplate).children().attr('id') + sector.sectorId);
		$(tabTemplate).children().attr('name', $(tabTemplate).children().attr('name'));
		$(tabTemplate).children().text(sector.language[locale].name);

		if (inVisualizationMode) {
			if (index < MAX_TABS_NB || filteredSectorsLength <= MAX_TABS_NB + 1) {
				$(tabsAssociatedSectorsSelector).append(tabTemplate);
			} else {
				var dropDownTemplate = $(addTabSectorDropdownTemplateSelector).clone(false).children();
				if (index === MAX_TABS_NB) {
					dropDownTemplate.find('#dropdown-toggle-sectors').html(labels[locale].otherSectors + '<b class="caret"></b>');
					$(tabsAssociatedSectorsSelector).append(dropDownTemplate);
				} else if( index === defaultSectorIndex  && defaultSectorIndex > MAX_TABS_NB + 1){
					$(tabsAssociatedSectorsSelector).find('#dropdown-toggle-sectors').html(sector.language[locale].name + '<b class="caret"></b>').parent().addClass('active');
				}
				$(dropdownMenuSectorsSelector).append(tabTemplate);
			}
			// add sector tab
			if (index == filteredSectorsLength - 1 || filteredSectorsLength === 0) {
				_addAddSectorTab(tabTemplate);
			}
		} else {
			if (index !== 0 && index % MAX_TABS_NB === 0 && filteredSectorsLength > MAX_TABS_NB + 1) {
				$(tabTemplate).addClass('clear');
			}

			$(tabsAssociatedSectorsSelector).append(tabTemplate);
		}
	}

	function _addAddSectorTab(tabTemplate) {
		tabTemplate = $(addTabSectorTemplateSelector).clone(false).children();
		$(tabTemplate).children().attr('href', $(tabTemplate).children().attr('href') + '0');
		$(tabTemplate).children().attr('id', $(tabTemplate).children().attr('id') + '0');
		$(tabTemplate).children().attr('name', $(tabTemplate).children().attr('name'));
		$(tabTemplate).children().html('<i class="fa fa-plus-circle add-sector-tab"></i>');
		$(tabsAssociatedSectorsSelector).append(tabTemplate);
	}

	/**
	 * Builds and returns a content's sector from the template.
	 *
	 * @param {Object} sector Sector object.
	 * @param {Number} index Current tabindex.
	 * @param {Number} defaultSectorIndex index of default tabs.
	 */
	function _addSectorContentFromTemplate(sector, index , defaultSectorIndex) {
		var contentTemplate = $(addContentSectorTemplateSelector).clone(false).children();
		var locale = _getlocale();
		//add column for each clinics
		var previousCellId = '';
		var isDefaultSectorIndex = index === defaultSectorIndex;

		$(contentTemplate).addClass(isDefaultSectorIndex ? 'in active' : '');
		$(contentTemplate).attr('id', $(contentTemplate).attr('id') + sector.sectorId);
		$('.table', contentTemplate).attr('id', $('.table', contentTemplate).attr('id') + sector.sectorId);

		sector.clinics.forEach(function (clinic, idx) {
			var hasPhoneAppointment = (clinic.appointmentType === __rdvTypes.PHONE_AT_TIME_OF_APPOINTMENT || clinic.appointmentType === __rdvTypes.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE);

			var cellContent = (!inVisualizationMode) ?
				'<th id="clinic-' + clinic.placeId + '" class="moving">' + '<i class="fa fa-arrow-left move-handle-icon-arrows"></i><i class="fa fa-bars move-handle-icon"></i><i class="fa fa-arrow-right move-handle-icon-arrows"></i>':
				'<th id="clinic-' + clinic.placeId + '">';
			cellContent += '<h4 class="clinic-name-th headerClasses">' + clinic.name + '</h4>';
			cellContent += hasPhoneAppointment ? '<span class="clinic-phone-appointment">' + labels[locale].phoneAppointmentOnly + '</span>' : '';
			cellContent += hasPhoneAppointment && (clinic.ownPatientOnly || clinic.supportPandemic || clinic.home) ? '<br>' : '';
			cellContent += clinic.ownPatientOnly ? '<span class="clinic-own-patient">' + labels[locale].ownPatientOnly + '</span>' : '';
			cellContent += clinic.ownPatientOnly && (clinic.supportPandemic || clinic.home) ? '<br>' : '';
			cellContent += __reorPandemicMode && clinic.supportPandemic || clinic.home ? '<span class="label label-pandemic">' + labels[locale].pandemicLabel + '</span>' : '';
			cellContent += clinic.sisterClinicType === sisterClinicTypes.cnesst && (hasPhoneAppointment || clinic.ownPatientOnly || clinic.supportPandemic || clinic.home) ? '<br>' : '';
			cellContent += clinic.sisterClinicType === __sisterClinicTypes.cnesst ? '<span class="label label-cnesst">' + labels[locale].cnesstLabel + '</span>' : '';
			cellContent += '</th>';
			if (idx === 0) {
				$('.rdvHour', contentTemplate).find('h4').text(labels[locale].time);
				$('.rdvHour', contentTemplate).after(cellContent);
			} else {
				$(previousCellId, contentTemplate).after(cellContent);
			}
			previousCellId = '#clinic-' + clinic.placeId;
		});

		$(contentsAssociatedSectorsSelector).append(contentTemplate);

		if (isDefaultSectorIndex) {
			var nbClinicsInSector = hospitalSectors.filter(function (s) { return s.sectorId === sector.sectorId; })[0].clinics.length;

			_setAddClinicsButtonState(nbClinicsInSector < MAX_NB_CLINIC_PER_SECTOR);
		}
	}


	/**
	 * Builds the clinic's datatable (per sector).
	 * 
	 * @param {Object} sector Sector to build.
	 * @param {Boolean} [enableColumnReorder=false] Whether we enable reorder action or not in the table.
	 */
	function _buildClinicsTable(sector) {
		var tableClinicSelector = "#table-sector-" + sector.sectorId;
		var clinicsTable = $(tableClinicSelector);
		var nbrClinic = sector.clinics.length;
		var targets = sector.clinics.map(function (item, index) {
			return index + 1;
		});
		var width = Math.floor((100 - TIME_COLUMN_WIDTH) / nbrClinic).toString() + '%';
		var table = clinicsTable.DataTable({
			paging: false,
			ordering: false,
			info: false,
			searching: false,
			oLanguage: {sZeroRecords: "", sEmptyTable: ""},
			bAutoWidth: false,
			columnDefs: [{
				orderable: false,
				width: TIME_COLUMN_WIDTH + '%',
				targets: [0]
			}, {
				orderable: false,
				width: width,
				targets: targets,
				className: 'no-select'
			}]
		});

		new $.fn.dataTable.ColReorder(table, {
			fixedColumnsLeft: 1,// First column (hours) will be fix.
			realtime: false,	// Will update only when user releases mouse click.
			enable: !inVisualizationMode
		});
	}

	/**
	 * Handles a clinic reorder in the table.
	 * If the order hasn't change from the initial one, the button is disabled.
	 *
	 * @param {Object} clinicsTable The DataTable object of the table.
	 */
	function _handleColumnReorder(clinicsTable) {
		$(clinicsTable).DataTable().on('column-reorder', function (event, settings, details) {
			_setSaveButtonState();
		});
	}

	/**
	 * Gets the ID of the clinics in their initial order for all sectors.
	 *
	 * @function _getInitialClinicIdsOrderForAllSectors
	 * @returns {Object} ID of the clinics that have been reordered for each sector.
	 * @example <caption>Returned object (`{ sectorId: [clinicIds] }`)</caption>
	 * { 1: ['01', '02'], 2: ['03', '04'] }
	 */
	function _getInitialClinicIdsOrderForAllSectors() {
		var sectorMap = {};

		hospitalSectors.forEach(function (sector) {
			var sectorId = sector.sectorId;
			var clinicIds = sector.clinics.map(function (clinic) {
				return clinic.placeId;
			});

			sectorMap[sectorId] = clinicIds;
		});

		return sectorMap;
	}

	/**
	 * Gets the ID of the clinics in order for all sectors of which they are in the table.
	 *
	 * @function _getNewClinicIdsOrderForAllSectors
	 * @returns {Object} ID of the clinics that have been reordered for each sector.
	 * @example <caption>Returned object (`{ sectorId: [clinicIds] }`)</caption>
	 * { 1: ['01', '02'], 2: ['03', '04'] }
	 */
	function _getNewClinicIdsOrderForAllSectors() {
		var sectorsTab = $('#tabs-associated-sectors a[id^=change-to-sector-]').toArray();
		var sectorMap = {};

		sectorsTab.forEach(function (elem) {
			var htmlElemId = $(elem).attr('id');

			if (htmlElemId) {
				var sectorSplit = htmlElemId.split('-');
				var sectorId = sectorSplit[sectorSplit.length - 1];
				var clinicIds = _getNewClinicIdsOrderForSector(sectorId)
				sectorMap[sectorId] = clinicIds;
			}
		});

		return sectorMap;
	}

	/**
	 * Gets the ID of the clinics in order for a sector of which they are in the table.
	 *
	 * @function _getNewClinicIdsOrderForSector
	 * @param {String} sectorId ID of a sector.
	 * @returns {[String]} ID of the clinics of a sector.
	 */
	function _getNewClinicIdsOrderForSector(sectorId) {
		var tableColumnsHeader = $('#table-sector-' + sectorId + ' th[id^=clinic-]').toArray();
		var res = [];

		tableColumnsHeader.forEach(function (elem) {
			var htmlElemId = $(elem).attr('id');

			if (htmlElemId) {
				var htmlElemSplit = htmlElemId.split('-');
				res.push(htmlElemSplit[htmlElemSplit.length - 1]);
			}
		});

		return res;
	}

	/**
	 * Gets the ID of the clinics that has been reordered for each sector.
	 *
	 * @function _getClinicIdsDiffOrderForAllSectors
	 * @returns {Object} ID of the clinics that have been reordered for each sector.
	 * @example <caption>Returned object (`{ sectorId: [clinicIds] }`)</caption>
	 * { 1: ['01', '02'], 2: ['03', '04'] }
	 */
	function _getClinicIdsDiffOrderForAllSectors() {
		var newOrder = _getNewClinicIdsOrderForAllSectors();
		var initialOrder = _getInitialClinicIdsOrderForAllSectors();
		var diffOrder = {};

		Object.keys(initialOrder).forEach(function (sectorId) {
			if (JSON.stringify(initialOrder[sectorId]) !== JSON.stringify(newOrder[sectorId])) {
				diffOrder[sectorId] = newOrder[sectorId];
			}
		});

		return diffOrder;
	}

	/**
	 * Handles a click on the _Save_ button.
	 * - Toggles the visibility of the _Cancel_ and _Configure_ buttons and the COVID checkbox.
	 * - Makes the AJAX call to save the new order.
	 *
	 * @function _handleSaveButtonStatus
	 */
	function _handleSaveReorderBtnClick() {
		$(saveButtonSelector).on('click', function (event) {
			if (!$(saveButtonSelector).hasClass('disabled')) {
				var payload = {};
				var selectedHospitalInfos = PlacesInstitutionController.getSelectedClinicInfos();
				toggleVisibility(true, configureButtonSelector, covidCellContainerSelector, addClinicsToSectorBtnSelector);
				toggleVisibility(false, saveButtonSelector, cancelReorderButtonSelector, dragInfoRowSelector);

				// Disable the sector reorder.
				inVisualizationMode = true;
				_enableSectorsSortable();
				//Sectors
				var newSectorIdsOrder = JSON.stringify(_getNewSectorIdsOrder());
				var initialSectorIdsOrder = JSON.stringify(_getInitialSectorIds());
				if (initialSectorIdsOrder !== newSectorIdsOrder) {
					payload.placeSectorIdsOrder = newSectorIdsOrder;
				}
				//clinics
				_disableAllClinicsReorderAction();
				var diff = _getClinicIdsDiffOrderForAllSectors();

				if (Object.keys(diff).length > 0) {
					payload.sectorsClinicIdsOrder = JSON.stringify(diff);
				}

				var sFunc = function () {
					//clinics
					Object.keys(diff).forEach(function (sectorId) {
						var sector = hospitalSectors.filter(function (sector) {
							if (sector.sectorId == sectorId) {
								return sector;
							}
						})[0];
						var newClinicIdsOrder = _getNewClinicIdsOrderForSector(sectorId);
						_sortByIds(sector.clinics, newClinicIdsOrder, 'placeId');
					});

					//sectors
					_sortByIds(hospitalSectors, _getNewSectorIdsOrder(), 'sectorId');
					_buildAssociatedSectorsTabTable(_getCurrentActiveSectorId());
					toastr.success(__i18n.hospitalConfigClinicOrderSuccessSaveMsg, __i18n.hospitalConfigSectorsUpdatedToastrTitle);
				}

				_requestUpdateSectorsClinicIdsOrder(selectedHospitalInfos.clinicPlaceId, payload, sFunc);
			}
		});
	}

	/**
	 * Call the BE to save the new clinic/sector order.
	 * 
	 * @param {String} hospitalId ID of the hospital to modify.
	 * @param {Object} payload The payload for the call.
	 * @param {Function} successFunction Function to be executed when the call succeeds.
	 */
	function _requestUpdateSectorsClinicIdsOrder(hospitalId, payload, successFunction) {
		var fFunc = function (xhr) { }

		PlaceService.updateSectorsClinicIdsOrder(hospitalId, payload, successFunction, fFunc);
	}

	/**
	 * Handles a click on the _Configure_ button.
	 * - Shows the _Cancel_ and the _Save_ button.
	 * - Hides the _Configure_ button and the COVID checkbox.
	 * - Unchecks the COVID checkbox to show all the clinics while the user reorders them.
	 * - Enables the _reorder_ action for the clinics.
	 * - Enables the _reorder_ action for the sectors.
	 *
	 * @function _handleConfigureBtnClick
	 */
	var _handleConfigureBtnClick = function () {
		$(configureButtonSelector).on('click', function (event) {
			if ($(configureButtonSelector).hasClass('disabled')) {
				return;
			}

			toggleVisibility(false, configureButtonSelector, covidCellContainerSelector, addClinicsToSectorBtnSelector);
			toggleVisibility(true, saveButtonSelector, cancelReorderButtonSelector, dragInfoRowSelector);

			if (covidSectorsFilterState) {
				$(associatedSectorsCovidFilterCheckboxSelector).trigger('ifClicked');
			}
			setCheckBoxStatus(associatedSectorsCovidFilterCheckboxSelector, false, true);

			inVisualizationMode = false;
			_buildAssociatedSectorsTabTable(_getCurrentActiveSectorId());
			_enableSectorsSortable();
			_enableAllClinicsReorderAction();
			_setSaveButtonState();
		});
	}

	/**
	 * Handles a click on the _Cancel_ button.
	 * - Hides the _Cancel_ and the _Save_ button.
	 * - Shows the _Configure_ button and the COVID checkbox.
	 * - Disables the _reorder_ action in the table and resets the order of all the clinics to their inital position.
	 *
	 * @function _handleCancelBtnClick
	 */
	var _handleCancelBtnClick = function () {
		$(cancelReorderButtonSelector).on('click', function (event) {
			toggleVisibility(true, configureButtonSelector, covidCellContainerSelector, addClinicsToSectorBtnSelector);
			toggleVisibility(false, saveButtonSelector, cancelReorderButtonSelector, dragInfoRowSelector);

			_disableAllClinicsReorderAction();
			_resetAllClinicsOrder();

			inVisualizationMode = true;
			_buildAssociatedSectorsTabTable(_getCurrentActiveSectorId());
			_enableSectorsSortable();
		});
	}

	/**
	 * Enables the reorder action of the clinics in every sector.
	 * - Adds the `move-cursor` class to each clinic's header.
	 * - Adds event listner (`column-reorder`) on each sector table.
	 *
	 * @function _enableAllClinicsReorderAction
	 */
	function _enableAllClinicsReorderAction() {
		var tables = $(clinicsTableSelector);

		for (var i=0; i<tables.length; i++) {
			$(tables[i]).DataTable().colReorder.enable();
			$(tables[i]).find('.no-select').addClass('move-cursor');
			_handleColumnReorder('#' + $(tables[i]).attr('id'));
		}
	}

	/**
	 * Disables the reorder action of the clinics in every sector.
	 *
	 * @function _disableAllClinicsReorderAction
	 */
	function _disableAllClinicsReorderAction() {
		var tables = $(clinicsTableSelector);

		for (var i=0; i<tables.length; i++) {
			$(tables[i]).DataTable().colReorder.disable();
			$(tables[i]).find('.no-select').removeClass('move-cursor');
			$('#' + $(tables[i]).attr('id')).off('column-reorder');
		}
	}

	/**
	 * Resets the order of the clinics in every sector.
	 *
	 * @function _resetAllClinicsOrder
	 */
	function _resetAllClinicsOrder() {
		var tables = $(clinicsTableSelector);

		for (var i=0; i<tables.length; i++) {
			$(tables[i]).DataTable().colReorder.reset();
		}
	}

	/**
	 * Sets the status of the _Save_ button. The state of the button depends on
	 * the clinics and sectors diff. If there is some diffs between the initial and
	 * the current orders, the button is enabled. If there is not diffs, the button is
	 * disabled and a tooltip is shown.
	 *
	 * @function _setSaveButtonState
	 */
	function _setSaveButtonState() {
		var isSameOrder = JSON.stringify(_getInitialClinicIdsOrderForAllSectors()) === JSON.stringify(_getNewClinicIdsOrderForAllSectors()) &&
			JSON.stringify(_getInitialSectorIds()) === JSON.stringify(_getNewSectorIdsOrder());
		enableButtons(!isSameOrder, saveButtonSelector);

		if (isSameOrder) {
			setTooltip(saveButtonSelector, __i18n.hospitalConfigSectorDisabledSaveBtnTooltip, 'bottom');
		} else {
			$(saveButtonSelector).tooltip('destroy');
		}
	}

	/**
	 * Sets the status of the _Add Clinics_ button. When disabled, the button has a tooltip.
	 * 
	 * @param {Boolean} enabled Whether the button should be enabled or not.
	 */
	function _setAddClinicsButtonState(enabled) {
		if (!enabled) {
			$(addClinicsToSectorBtnSelector).addClass('default disabled');
			setTooltip(addClinicsToSectorBtnSelector, __i18n.hospitalConfigAddClinicDisabledBtnTooltipMsg, 'bottom');
		} else {
			$(addClinicsToSectorBtnSelector).removeClass('default disabled');
			$(addClinicsToSectorBtnSelector).tooltip('destroy');
		}
	}

	/**
	 * Sets the status of the _Configure_ button. When disabled, the button has a tooltip.
	 * 
	 * @param {Boolean} enabled Whether the button should be enabled or not.
	 */
	function _setConfigureButtonState(enabled) {
		if (!enabled) {
			$(configureButtonSelector).addClass('default disabled');
			setTooltip(configureButtonSelector, __i18n.hospitalConfigNoSectorLabel, 'bottom');
		} else {
			$(configureButtonSelector).removeClass('default disabled');
			$(configureButtonSelector).tooltip('destroy');
		}
	}

	/**
	 * Handling of tabs events
	 */
	function _handleSectorsChange() {
		$('a[name="change-to-sector"]').on('click', function (e) {
			var locale = _getlocale();
			var sectorSplit = $(e.currentTarget).attr('id').split('-');
			var sectorId = sectorSplit[sectorSplit.length - 1];
			
			if (sectorId !== '0') {
				//Handle DropDown menu, if present
				var filteredSectors = $(tabsAssociatedSectorsSelector + ' li');
				if (filteredSectors.length > MAX_TABS_NB + 1) {
					var index = $(this).closest(dropdownMenuSectorsSelector).find('> li > a').index(this);
					var value = $(this).closest(dropdownMenuSectorsSelector).find('> li > a').eq(index).text();
					HandleDropDown(index, value, labels[locale].otherSectors, null);
				}

				var nbClinicInCurrentSector = _getNewClinicIdsOrderForSector(sectorId).length;

				_setAddClinicsButtonState(nbClinicInCurrentSector < MAX_NB_CLINIC_PER_SECTOR);

				_buildModifySectorSection(sectorId);
			} else {
				_addSector(_getCurrentActiveSectorId());
			}
		});
	}

	/**
	 * Builds the __Manage Sector__ section in the `modify` state.
	 * 
	 * @param {String} sectorId ID of the sector.
	 */
	function _buildModifySectorSection(sectorId) {
		if (!sectorId) {
			sectorId = _getCurrentActiveSectorId();
		}

		var saveFunction = function () {
			_resetBasicInformationHandlers();
			_initAssociatedSectors(PlacesInstitutionController.getSelectedClinicInfos(), sectorId);
		}
		var cancelFunction = function () { }

		PlacesHospitalManageSectorController.init('modify', saveFunction, cancelFunction, sectorId);
	}

	/**
	 * Handles addSector tab click.
	 * 
	 * @param {String} sectorId ID of the sector to go back to after adding sector.
	 */
	function _addSector(sectorId) {
		/**
		 * Returns to the hospital configuration page after a click on the _Cancel_ button of the _Add Sector_ section.
		 * @function cancelNewSectorCallback
		 */
		var cancelNewSectorCallback = function () {
			_buildAssociatedSectorsTabTable(sectorId);
			toggleVisibility(true, associatedSectorsPanelSelector);
		}
		/**
		 * Returns to the hospital configuration page after a click on the _Save_ button of the _Add Sector_ section.
		 * @function saveNewSectorCallback
		 */
		var saveNewSectorCallback = function (sectorIdToFocus) {	
			var sFunc = function () {
				_resetBasicInformationHandlers();
				_initAssociatedSectors(PlacesInstitutionController.getSelectedClinicInfos(), sectorIdToFocus);
				toggleVisibility(true, associatedSectorsPanelSelector);
			}
			var fFunc = function () { }

			PlacesInstitutionController.retrieveSelectedClinicInfos(PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId, sFunc, fFunc);
		}
		
		PlacesHospitalManageSectorController.init('add', saveNewSectorCallback, cancelNewSectorCallback, null);
		toggleVisibility(false, associatedSectorsPanelSelector);
	}

	/**
	 * Gets the data of the currently active sector.
	 * 
	 * @returns {{ clinics: [Object], language: Map<String, Object>, sectorId: String, supportPandemic: Boolean }} Sector data. 
	 */
	function _getCurrentSector() {
		var currentSectorId = _getCurrentActiveSectorId();
		
		return hospitalSectors.filter(function (sector) {
			return sector.sectorId == currentSectorId;
		})[0];
	}

	/**
	 * Handles a click on the _Add Clinics_ button.
	 * Will call the __PlacesAddClinicsToSectorController__ init function to handle the new displayed section to add clinics.
	 */
	function _handleAddClinicsToSectorBtnClick() {
		$(addClinicsToSectorBtnSelector).on('click', function (event) {
			if ($(addClinicsToSectorBtnSelector).hasClass('disabled')) {
				return;
			}

			var currentSectorId = _getCurrentActiveSectorId();
			/**
			 * Callback function of the _Cancel_ button in the __Add Clinics__ section.
			 * 
			 * @function cancelAddClinicsNewSectorCallback
			 */
			var cancelAddClinicsNewSectorCallback = function () {
				inVisualizationMode = true;
				_buildAssociatedSectorsTabTable(currentSectorId);
				toggleVisibility(false, addClinicsToSectorPanelSelector);
				toggleVisibility(true, tableClinicsPortletSelector, addClinicsToSectorBtnSelector, configureButtonSelector, addSectorButtonSelector, covidCellContainerSelector, sectorConfigurationPanelSelector);
			}
			/**
			 * Callback function of the _Add Clinics_ button in the __Add Clinics__ section.
			 * - Updates the `clinicsIds` field of the currently active sector.
			 * 
			 * @function addClinicsCallback
			 * @param {[String]} newClinicIds ID of the clinics added to the sector.
			 */
			var addClinicsCallback = function (newClinicIds) {
				/**
				 * Callback function called when the new clinics have been added to the sector.
				 * - Retrieves the updated infos of the currently selected hospital.
				 * 
				 * @function updateSectorSuccessFunc
				 */
				var updateSectorSuccessFunc = function () {
					if (newClinicIds.length > 1) {
						toastr.success(__i18n.hospitalConfigAddClinicsSuccessMessage, __i18n.hospitalConfigSectorUpdatedToastrTitle);
					} else {
						toastr.success(__i18n.hospitalConfigAddClinicSuccessMessage, __i18n.hospitalConfigSectorUpdatedToastrTitle);
					}
					
					/**
					 * Callback function called when the infos of the hospital has been retrieved.
					 * - Rebuilds the data & the tables of the associated sectors.
					 * - Displays the appropriate items.
					 * 
					 * @function retrieveHospitalInfoSuccessFunc
					 */
					var retrieveHospitalInfoSuccessFunc = function () {
						_resetBasicInformationHandlers();
						_initAssociatedSectors(PlacesInstitutionController.getSelectedClinicInfos(), currentSectorId);
						enableButtons(true, eachTabsAssociatedSectorsSelector);
						toggleVisibility(false, addClinicsToSectorPanelSelector);
						toggleVisibility(true, tableClinicsPortletSelector, addClinicsToSectorBtnSelector, configureButtonSelector, addSectorButtonSelector, covidCellContainerSelector, sectorConfigurationPanelSelector);
					}
					var fFunc = function () { }
		
					PlacesInstitutionController.retrieveSelectedClinicInfos(PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId, retrieveHospitalInfoSuccessFunc, fFunc);
				}

				var hospitalId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
				var c = _getNewClinicIdsOrderForSector(currentSectorId);
				var clinicIdsPayload = c.concat(newClinicIds);
				var payload = { sectorsClinicIdsOrder: {} };
				payload.sectorsClinicIdsOrder[currentSectorId] = clinicIdsPayload;
				payload.sectorsClinicIdsOrder = JSON.stringify(payload.sectorsClinicIdsOrder);
				
				_requestUpdateSectorsClinicIdsOrder(hospitalId, payload, updateSectorSuccessFunc);
			}
			var currentSector = _getCurrentSector();
			var clinicsInCurrentSector = currentSector.clinics;
			var currentSectorName = currentSector.language[__i18n.locale].name;

			PlacesAddClinicsToSectorController.init(cancelAddClinicsNewSectorCallback, addClinicsCallback, clinicsInCurrentSector, currentSectorName);
			enableButtons(false, eachTabsAssociatedSectorsSelector);
			toggleVisibility(false, tableClinicsPortletSelector, addClinicsToSectorBtnSelector, configureButtonSelector, addSectorButtonSelector, covidCellContainerSelector, sectorConfigurationPanelSelector);
			toggleVisibility(true, addClinicsToSectorPanelSelector);
		});
	}


	/**
	 * Handles sortability of sectors list.
	 */
	function _enableSectorsSortable() {
		var value = inVisualizationMode  ? 'disable': 'enable';
		$(tabsAssociatedSectorsSelector).sortable(value);
	}

	/**
	 * Handles a sector list on multiple lines.
	 */
	function _updateSectorsRows() {
		var filteredSectors = $(tabsAssociatedSectorsSelector + ' li');
		if (filteredSectors.length > MAX_TABS_NB + 1) {
			filteredSectors.each(function (index, element) {
				$(element).removeClass('clear');
				if (index !== 0 && index % MAX_TABS_NB === 0) {
					$(element).addClass('clear');
				}
			});
		}

	}

	/**
	 * Handles a sector reorder in the list.
	 */
	function _handleSectorsReorder() {
		$(tabsAssociatedSectorsSelector).sortable({
			revert: 0,
			helper: function (e, item) { //create custom helper
				if (!item.hasClass('selected')) item.addClass('selected');
				// clone selected items before hiding
				var elements = $('.selected').not('.ui-sortable-placeholder').not('option').clone();
				//hide selected items
				item.siblings('.selected').addClass('hidden');
				var helper = $('<ul class="nav nav-tabs"/>');
				return helper.append(elements);
			},
			start: function (e, ui) {
				var elements = ui.item.siblings('.selected.hidden').not('.ui-sortable-placeholder');
				var selected = ui.item;
				if (ui.item.hasClass('clear')) {
					ui.item.siblings('.ui-sortable-placeholder').next().addClass('clear');
					ui.item.siblings('.ui-sortable-placeholder').removeClass('clear');
				}
				//store the selected items to item being dragged
				ui.item.data('items', elements);
			},
			update: function (e, ui) {
				//manually add the selected items before the one actually being dragged
				ui.item.before(ui.item.data('items'));
			},
			stop: function (e, ui) {
				//show the selected items after the operation
				ui.item.siblings('.selected').removeClass('hidden');
				//unselect since the operation is complete
				$('.selected').removeClass('selected');
				//update rows if necessary
				_updateSectorsRows();
				_setSaveButtonState();
			}
		});
	}

	/**
	 * Get original sectorIds.
	 */
	function _getInitialSectorIds() {
		return hospitalSectors.map(function (item) {
			return parseInt(item.sectorId);
		});
	}

	/**
	 * Get new sectorIds.
	 */

	function _getNewSectorIdsOrder() {
		var sectorsTab = $(tabsAssociatedSectorsSelector + ' a[id^=change-to-sector-]').toArray();
		var sectorIds = [];

		sectorsTab.forEach(function (selector) {
			var sectorSplit = $(selector).attr('id').split('-');
			var sectorId = sectorSplit[sectorSplit.length - 1];
			sectorIds.push(parseInt(sectorId));
		})

		return sectorIds;
	}

	/**
	 * Get new sectorIds.
	 */

	function _getCurrentActiveSectorId() {
		var sectorsTab = $(tabsAssociatedSectorsSelector + ' a[id^=change-to-sector-], ' + dropdownMenuSectorsSelector + ' a[id^=change-to-sector-]').toArray();
		var sectorId = null;

		sectorsTab.forEach(function (selector) {
			if($(selector).parent().hasClass('active')){
				var sectorSplit = $(selector).attr('id').split('-');
				sectorId = sectorSplit[sectorSplit.length - 1];
			}
		})

		return sectorId;
	}

	/**
	 * Sort by a collection by ids.
	 * @param {object[]} data, collection to sort
	 * @param {String[]} ids, ids to sort on
	 * @param {String} key, compare key
	 */
	function _sortByIds(data, ids, key) {
		data.sort( function (a, b) {
			return ids.indexOf(a[key]) - ids.indexOf(b[key]);
		});
	}

	/**
	 * Removes all tabs and all content from the associated sectors tab table.
	 *
	 * @function _clearAssociatedSectorsTabTable
	 */
	function _clearAssociatedSectorsTabTable() {
		$(tabsAssociatedSectorsSelector).empty();
		$(contentsAssociatedSectorsSelector).empty();
	}

	return {
		init: function () {
			
		},
		initAssociatedSectors: _initAssociatedSectors,
		resetBasicInformationHandlers: _resetBasicInformationHandlers
	}
}();
