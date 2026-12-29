/**
 * Client-side JavaScript for doctors import panel (Doctors management page).
 * Requires a `__i18n` object.
 */
var DoctorsImportController = function () {

	/** jQuery selector for the files submit button. */
	var fileSubmitButtonSelector = '#file-submit-button';

	/** jQuery selector for the files submit button. */
	var fileCsvInputSelector = '#file-csv-input';

	/** jQuery selector for the missing items row. */
	var missingItemsRowSelector = '#missing-items-row';

	/** jQuery selector for the missing items row. */
	var missingItemsMessageSelector = '#missing-items-message';

	var payload;

	var allowedKeys = ['name', 'streetName','city', 'zipCode', 'country', 'addAddrInd', 'phone', 'active', 'hospitalIds'];

	var _areKeysValid = function(payload){
		var areKeysValid = false;
		var items = JSON.parse(payload);
		if (items.length){
			var keys = Object.keys(items[0]);
			areKeysValid = keys.every(function(key) {
				return allowedKeys.indexOf(key) !== -1
			});

		}
		return areKeysValid;
	}

	var _readCSVFile = function (input) {
		var reader = new FileReader();
		reader.onload = function () {
			payload = CSVToJSON(reader.result, ';');
			var isJSONValid = isValidJSON(payload);
			var areKeysValid = _areKeysValid(payload);
			_setMissingItemsMessage(isJSONValid, areKeysValid);
			_setSubmitFileButtonState(!isJSONValid || !areKeysValid);
		};
		// start reading the file. When it is done, calls the onload event defined above.
		if(input.files[0]){
			reader.readAsText(input.files[0]);
		} else {
			payload = '';
			_setMissingItemsMessage(true, true);
			_setSubmitFileButtonState(true);
		}
	};

	var _handleChangeFile = function(){
		$(fileCsvInputSelector).change(function(){
			_readCSVFile(this);
		});
	}

	var _handleSubmitFileBtnClick = function () {
		var submitButton = $(fileSubmitButtonSelector);
		submitButton.click(function (event) {

			if (!submitButton.hasClass('disabled')) {

				$(fileSubmitButtonSelector).find('i').removeClass('fa fa-upload').addClass('fa fa-spinner fa-spin');
				_setSubmitFileButtonState(true);

				var sFunc = function (data) {
					var nbrItems = JSON.parse(payload).length;
					toastr.success(__i18n.importDoctorsSaveMessage.replace('%s', nbrItems), __i18n.commonPartnerHealthProfessionals);
					setTimeout(function(){
						window.location = "/doctorManagement";
					}, 3000);
				}

				var fFunc = function (xhr) { }

				var alwaysFunc = function () {
					$(fileSubmitButtonSelector).find('i').removeClass('fa fa-spinner fa-spin').addClass('fa fa-upload');
				}

				DoctorService.importDoctors({doctors:payload}, sFunc, fFunc, alwaysFunc);
			}
		});
	}

	var _setSubmitFileButtonState = function (disable) {
		PlacesCommonController.toggleButton(fileSubmitButtonSelector, disable);
	}

	var _setMissingItemsMessage = function(isJSONValid, areKeysValid) {

		toggleVisibility(!isJSONValid || !areKeysValid, missingItemsRowSelector);

		var message = $(missingItemsMessageSelector);
		if (!isJSONValid && !areKeysValid){
			message.html(__i18n.invalidJSONConversionMessage + '<br>'+__i18n.invalidKeysMessage);
		} else if(!isJSONValid){
			message.html(__i18n.invalidJSONConversionMessage);
		} else if(!areKeysValid){
			message.html(__i18n.invalidKeysMessage);
		} else {
			message.html('');
		}

	}

	return {
		init: function () {
			_setSubmitFileButtonState(true);
			_handleChangeFile();
			_handleSubmitFileBtnClick();
		}
	}
}()
