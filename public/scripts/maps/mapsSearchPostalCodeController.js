var MapsSearchPostalCodeController = function () {
	/*
		Constants and variables section.
	*/

	var CANADIAN_POSTAL_CODE_REGEX = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i;

	var FRENCH_POSTAL_CODE_REGEX = /^(?:[0-8]\d|9[0-8])\d{3}$/;

	/**
	 * States whether the postal code is in a valid state or not.
	 */
	var _isPostalCodeValid = false;


	/*
		Postal code's input widget section.
	*/


	/**
	 * Takes care of the mask used on the input control.
	 *
	 * @param {String} instance The instance on which the application is running (NA or EU).
	 */
	function _handleInputMasks(instance) {
		$(searchByPostalCodeSelector).inputmask('mask', {
			mask: (instance === 'NA') ? 'A9A 9A9' : '99999',
			placeholder: ""
		});
	}

	/**
	 * Verifies that the text entered is a valid postal code based on the instance.
	 *
	 * @param {String} instance The instance on which the application is running (NA or EU).
	 * @param {String} text The text passed to the input field.
	 * @returns {Boolean} Wether the postal code is valid or not.
	 */
	function _verifyPostalCodeFormat(instance, text) {
		if (instance === 'NA') {
			return CANADIAN_POSTAL_CODE_REGEX.test(text);
		} else if (instance === 'EU') {
			return FRENCH_POSTAL_CODE_REGEX.test(text);
		} else {
			return false;
		}
	}

	/**
	 * Formats field for validation.
	 *
	 * @param {String} instance The instance on which the application is running (NA or EU).
	 * @param {String} text The text passed to the input field.
	 */
	function _formatPostalCodeSearchField(instance, text) {
		if ((instance === 'NA' && text.length === 7) || (instance === 'EU' && text.length === 5)) {
			// Invalid format state.
			$(searchByPostalCodeSelector).css('color', 'red');
			toggleVisibility(true, '#search-postal-code-invalid-warning');
		} else {
			$(searchByPostalCodeSelector).css('color', 'black');
			toggleVisibility(false, '#search-postal-code-invalid-warning');
		}
	}

	/**
	 * Binds the event handler to the control.
	 */
	function _initInputCheck() {
		$(searchByPostalCodeSelector).on('input', function () {
			_isPostalCodeValid = _verifyPostalCodeFormat(__reorInstance, this.value);
			$(postalCodeSearchButtonSelector).prop('disabled', !_isPostalCodeValid);

			if (_isPostalCodeValid) {
				MapsController.panToPostalCode(this.value);
			} else if (this.value === '') {
				MapsController.removeMarkerFromMap(MapsController.getPostalCodeMarker());
			} else {
				_formatPostalCodeSearchField(__reorInstance, this.value);
			}
		});
	}

	/**
	 * Empties the __Postal Code__ input field.
	 */
	function _emptyInputField() {
		$(searchByPostalCodeSelector).val('');
		$(searchByPostalCodeSelector).trigger('input');			// Ensures that previous _Postal Code marker_ are removed from the map.
		$(searchByPostalCodeSelector).trigger('mouseleave');	// Little hack to make the mask show up when the input is programatically emptied.
	}


	/*
		Search button section.
	*/


	/**
	 * Handles what happends when the postal code search button is clicked.
	 */
	function _handleSearchButton() {
		$(postalCodeSearchButtonSelector).click(function () {
			// If we have already found a good postal code, relaunch the search.
			if (_isPostalCodeValid) {
				MapsController.panToPostalCode($(searchByPostalCodeSelector).val());
			}
		});
	}

	return {
		/**
		 * Initializes the __Search with postal code__ component.
		 */
		init: function () {
			MapsController.resetHandler(searchByPostalCodeSelector, 'input');
			MapsController.resetHandler(postalCodeSearchButtonSelector, 'click');
			_initInputCheck();
			_handleInputMasks(__reorInstance);
			_handleSearchButton();
			_emptyInputField();
		}
	}
}();
