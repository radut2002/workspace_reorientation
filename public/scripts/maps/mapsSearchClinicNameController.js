
var MapsSearchClinicNameController = function () {
	/*
		Constants and variables section.
	*/

	/**
	 * The __Bloodhound__ object for the search clinic by name widget.
	 */
	var _selectedMarkerPlaceId;

	/**
	 * The __Bloodhound__ object for the search clinic by name widget.
	 */
	var _suggestions = null;

	/**
	 * The __Typeahead__ object for the search clinic by name widget.
	 */
	var _typeahead = null;


	/*
		Bloodhound (suggestion engine) section.
	*/


	/**
	 * Initializes the suggestion engine (Bloodhound).
	 */
	function _initBloodhoundEngine() {
		if (!_suggestions) {
			var uri = '/getClinicsAndHospitals?complaintId=' + __selectedComplaint.complaintId;

			uri += ((typeof __suspectedCovid === 'boolean') ? '&useSupportPandemicClinics=' + __suspectedCovid : '');
			uri += '&search=%SEARCH';

			_suggestions = new Bloodhound({
				datumTokenizer: function (d) {
					return Bloodhound.tokenizers.whitespace(d);
				},
				queryTokenizer: Bloodhound.tokenizers.whitespace,
				remote: {
					url: uri,
					wildcard: '%SEARCH',
					cache: false
				}
			});
			_suggestions.initialize();
		}
	}


	/*
		Typeahead section.
	*/


	/**
	 * Option function for the Typeahead widget. Renders the html as a string for
	 * each individual items (suggestion).
	 *
	 * @param {object} data Individual item of the typeahead.
	 * @returns {string} String template of the item.
	 */
	function _suggestionTemplate(data) {
		return '<div><p>' + data.description + '</p><p style="font-size: 12px"><i>' + data.address + ((data.phone) ? '  -  ' + data.phone : '') + '</i><p></div>';
	}

	/**
	 * Initializes the typeahead (autocomplete search functionality).
	 */
	function _initTypeahead() {
		if (!_typeahead) {
			_typeahead = $(seachByClinicNameTypeaheadSelector).typeahead(
				{
					highlight: true,
					minLength: 1
				},
				{
					name: 'clinics',
					displayKey: 'description',
					source: _suggestions.ttAdapter(),
					templates: {
						header: '<div class="maps-clinic-dropdown-header">' + __i18n.commonClinicsLabel + '</div>',
						empty: '<div class="maps-clinic-dropdown-no-result">' + __i18n.commonResultNotFound + '</div>',
						suggestion: _suggestionTemplate,
						footer: '<div class="maps-clinic-dropdown-footer">' + __i18n.commonDropdownFooter + '</div>'
					}
				});
		}
	}

	/**
	 * Handles a clinic selection in the typeahead.
	 */
	function _handleSelectClinic() {
		_typeahead.on('typeahead:selected', function (evt, selectedClinic) {
			$(clinicSearchButtonSelector).prop('disabled', false);
			_selectedMarkerPlaceId = selectedClinic.placeId;
			MapsController.selectClinicMarkerById(selectedClinic.placeId, true);
			$(seachByClinicNameTypeaheadSelector).data('selectedName', selectedClinic.name);
		}).on('input.typeahead', function (evt) {
			var isEmpty = $(seachByClinicNameTypeaheadSelector).val() === '';
			var isDifferent = $(seachByClinicNameTypeaheadSelector).val() !== $(seachByClinicNameTypeaheadSelector).data('selectedName');

			if (isDifferent || isEmpty) {
				$(clinicSearchButtonSelector).prop('disabled', true);
				_selectedMarkerPlaceId = null;
				MapsController.closeInfoWindow();
			}
		});
	}


	/*
		Search button section.
	*/


	/**
	 * Handles the event handler for the clinic search by name button.
	 */
	function _handleSearchButton() {
		$(clinicSearchButtonSelector).click(function () {
			if (_selectedMarkerPlaceId) {
				MapsController.selectClinicMarkerById(_selectedMarkerPlaceId, true);
			}
		});
	}


	/*
		Reset controller section.
	*/


	/**
	 * Clears the controller's events, which are for:
	 * - The typeahead
	 * - The search button.
	 */
	function _clearControllerEvents() {
		if (_typeahead) {
			_typeahead.off('typeahead:selected');
			_typeahead.off('input.typeahead');
		}

		$(clinicSearchButtonSelector).off('click');
	}

	/**
	 * Resets the _Search by clinic name_ field by removing any string inside of it.
	 * It also removes any stocked values in the typeahead widget.
	 */
	function _resetFields() {
		$(seachByClinicNameTypeaheadSelector).data('selectedName', '');
		_typeahead.typeahead('val', '');				// Reset the typeahead object value.
		$(seachByClinicNameTypeaheadSelector).val('');	// Reset the field value (what is written in the input).
		_typeahead.trigger('input.typeahead');
	}

	return {
		/**
		 * Initializes the __Search clinic by name__ component.
		 */
		init: function () {
			// Initialize the bloodhound engine.
			_initBloodhoundEngine();

			// Initialize the typeahead widget.
			_initTypeahead();

			_clearControllerEvents();

			_handleSelectClinic();
			_handleSearchButton();

			_resetFields();
		}
	}
}();
