/** Client-side JS for userProfile page *
 * Requires a global`__i18n` object.
 */
var UserProfileController = function () {

	/** jQuery selector for the user profile form. */
	var profileFormSelector = '.profile-form';

	/** jQuery selector for the user telephone input. */
	var telephoneInputSelector = '#telephone';

	/** jQuery selector for the user extension input. */
	var extensionInputSelector = '#extension';

	/** jQuery selector for the user extension input. */
	var profileTitleNameSelector = '#profile-title-name';

	/** jQuery selector for the form submit button. */
	var profileSubmitButtonSelector = '#profile-submit-btn';

	/** jQuery selector for the form cancel button. */
	var profileCancelButtonSelector = '#profile-cancel-btn';

	var originalValue = {};

	var _handleInputMasks = function () {
		$(telephoneInputSelector).inputmask('mask', {
			mask: __phoneNumberMask
		}); //specifying fn & options
		$(extensionInputSelector).inputmask('Regex', {
			regex: __extensionRegEx
		}); //Only numbers, max 5
	};

	var _addValidationMethods = function () {

		var phoneNumberRegex = __phoneNumberRegex;
		$.validator.addMethod(
			'phoneNumberValidator',
			function (value, element) {
				return this.optional(element) || phoneNumberRegex.test(value);
			}, __i18n.authPhoneNumberValidation
		)

		var nameRegex = __firstNameLastNameRegEx;
		$.validator.addMethod(
			"nameValidator",
			function (value, element) {
				return this.optional(element) || nameRegex.test(value);
			}, __i18n.nameRegexValidationMessage
		)
	}

	var _handleValidation = function () {
		$(profileFormSelector).validate({
			errorElement: 'span', // Default input error message container.
			errorClass: 'help-block', // Default input error message class.
			focusInvalid: false, // Do not focus the last invalid input.
			ignore: "",
			rules: {
				prenom: {
					required: true,
					nameValidator: __firstNameLastNameRegEx !== undefined
				},
				nom: {
					required: true,
					nameValidator: __firstNameLastNameRegEx !== undefined
				},
				telephone: {
					required: false,
					phoneNumberValidator: __phoneNumberRegex !== undefined
				},
				extension: {
					required: false,
					number: true
				}
			},
			messages: { // Custom messages for radio buttons and checkboxes.
				extension: {
					number: __i18n.extensionValidationNumber,
					maxlength: __i18n.extensionValidationLength
				}
			},
			invalidHandler: function (event, validator) {
				// Display error alert on form submit.
			},
			highlight: function (element) {
				// Hightlight error inputs.
				$(element)
					.closest('.form-group').addClass('has-error');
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

	var _computeUserProfilePayload = function () {
		var result = {};
		$(profileFormSelector).each(function () {
			$(this).find(':input').each(function () {
				result[$(this).attr("id")] = $(this).val();
			})
		});
		return result;
	}

	var _setOriginalUserProfileObject = function () {
		originalValue = _computeUserProfilePayload();
	}

	var _setSubmitButtonState = function (disable) {
		PlacesCommonController.toggleButton(profileSubmitButtonSelector, disable);
	}

	var _setCancelButtonState = function (disable) {
		PlacesCommonController.toggleButton(profileCancelButtonSelector, disable);
	}

	var _checkIfProfileModified = function () {
		$(profileFormSelector + ' input[type=text]').on('keyup', function () {
			var isSame = JSON.stringify(originalValue) === JSON.stringify(_computeUserProfilePayload());
			PlacesCommonController.toggleButton(profileSubmitButtonSelector, isSame);
			PlacesCommonController.toggleButton(profileCancelButtonSelector, isSame);
			$(profileCancelButtonSelector).removeClass('green-haze');
		});
	}

	var _handleSubmitBtnClick = function () {
		var submitButton = $(profileSubmitButtonSelector);
		submitButton.click(function (event) {

			if (!submitButton.hasClass('disabled') && $(profileFormSelector).valid()) {

				var payload = _computeUserProfilePayload();
				var successFunc = function(){
					_setOriginalUserProfileObject();
					$(profileTitleNameSelector).text(originalValue.prenom + ' ' + originalValue.nom);
					toastr.success(__i18n.profileAccountUserProfilSaveMessage, __i18n.profileAccountUserProfilSaveTitle);
					_setSubmitButtonState(true);
					_setCancelButtonState(true);
					_reloadWithDelay(3000);
				};
				var failFunc = function(){};

				UserService.updateUserProfile(payload, successFunc, failFunc);

			}
		});
	}

	var _handleCancelBtnClick = function () {
		var cancelButton = $(profileCancelButtonSelector);

		cancelButton.click(function (event) {
			if (!cancelButton.hasClass('disabled')){
				$(profileFormSelector).each(function () {
					$(this).find(':input').each(function () {
						$(this).val(originalValue[$(this).attr("id")]);
						//remove validation render element
						$(profileFormSelector).validate().element($(this));
						$(this).parent().removeClass('has-error');
					})
				});
				_setCancelButtonState(true);
				_setSubmitButtonState(true);
			}
		});
	}

	var _reloadWithDelay = function (delay) {
		setTimeout(function () {
			window.location.reload();
		}, delay);
	}

	var handleActiveProfilTab = function () {
		var pathname = window.location.pathname;
		var profileSettingsTabSelector = '#profile-settings-tab';
		var locationChangeRequestTab = '#location-change-request-tab';

		if (pathname === '/profileSettings') {
			$(profileSettingsTabSelector).addClass('active');
			$(locationChangeRequestTab).removeClass('active');
		} else if (pathname === '/locationChangeRequest') {
			$(profileSettingsTabSelector).removeClass('active');
			$(locationChangeRequestTab).addClass('active');
		}
	}

	return {
		//main function to initiate the module
		init: function () {
			_addValidationMethods();
			_handleInputMasks();
			_handleValidation();
			_setOriginalUserProfileObject();
			_handleSubmitBtnClick();
			_handleCancelBtnClick();
			_setSubmitButtonState(true);
			_setCancelButtonState(true);
			_checkIfProfileModified();
			handleActiveProfilTab();
		}
	};
}();

jQuery(document).ready(function () {
	UserProfileController.init();
});
