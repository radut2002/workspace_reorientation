/**
 * Custom version of the script found at: /public/assets/admin/pages/scripts/login.js
 * Used in `/views/auth.pug`.
 *
 * Requires a `__emailRegEx` variable.
 * Requires a `__passwordRegEx` variable.
 * Requires a `__phoneNumberRegex` variable.
 * Requires a `__i18n` variable with the following keys:
 * - `emailValidation`
 * - `extensionValidationNumber`
 * - `extensionValidationLength`
 * - `passwordRequired`
 * - `passwordValidation`
 * - `recaptchaRequired`
 */
var CustomLogin = function () {

	/** jQuery selector for workplace select. */
	var emailSelector = '#registeringEmail';

	function handleLanguageSelect() {
		// When the user selects a new language, we save it in a cookie and reload the page.
		$('#language-selector').on('change', function onLanguageChange(event) {
			document.cookie = 'lang=' + this.value;
			window.location.reload();
		});
	}

	var handleLogin = function () {

		$('.login-form').validate({
			errorElement: 'span', // Default input error message container.
			errorClass: 'help-block', // Default input error message class.
			focusInvalid: false, // Do not focus the last invalid input.
			rules: {
				login: {
					required: true,
					betterEmail: true
				},
				pass: {
					required: true
				},
				remember: {
					required: false
				}
			},
			messages: {
				username: {
					required: __i18n.emailValidation,
					betterEmail: __i18n.emailValidation,
					email: __i18n.emailValidation
				},
				password: {
					required: __i18n.passwordRequired
				}
			},
			invalidHandler: function (event, validator) {
				// Display error alert on form submit.
				$('.alert-danger', $('.login-form')).show();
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
				error.insertAfter(element.closest('.input-icon'));
			},
			submitHandler: function (form) {
				// Form validation success, call ajax form submit
				form.submit();
				LocalStorageService.clear();
			}
		});

		$('.login-form input').keypress(function (e) {
			if (e.which == 13) {
				if ($('.login-form').validate().form()) {
					// Form validation success, call ajax form submit.
					$('.login-form').submit();
				}
				return false;
			}
		});
	}

	var handleForgetPassword = function () {
		$('.forget-form').validate({
			errorElement: 'span', // Default input error message container.
			errorClass: 'help-block', // Default input error message class.
			focusInvalid: false, // Do not focus the last invalid input.
			ignore: "",
			rules: {
				emailForRecovery: {
					required: true,
					betterEmail: true
				}
			},
			messages: {
				emailForRecovery: {
					required: __i18n.emailValidation,
					betterEmail: __i18n.emailValidation,
					email: __i18n.emailValidation
				},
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
				if (element.closest('.input-icon').length === 1) {
					error.insertAfter(element.closest('.input-icon'));
				} else {
					error.insertAfter(element);
				}
			},
			submitHandler: function (form) {
				form.submit();
			}
		});

		$('.forget-form input').keypress(function (e) {
			if (e.which == 13) {
				if ($('.forget-form').validate().form()) {
					$('.forget-form').submit();
				}
				return false;
			}
		});

		jQuery('#forget-password').click(function () {
			jQuery('.login-form').hide();
			jQuery('.forget-form').show();
		});

		jQuery('#back-btn').click(function () {
			jQuery('.login-form').show();
			jQuery('.forget-form').hide();
		});
	}

	var handleRegister = function () {
		function format(state) {
			if (!state.id) return state.text; // optgroup
			return "<img class='flag' src='../../assets/global/img/flags/" + state.id.toLowerCase() + ".png'/>&nbsp;&nbsp;" + state.text;
		}

		if (jQuery().select2) {
			$("#select2_sample4").select2({
				placeholder: '<i class="fa fa-map-marker"></i>&nbsp;Lieu de pratique',
				allowClear: true,
				formatResult: format,
				formatSelection: format,
				escapeMarkup: function (m) {
					return m;
				}
			});

			$('#select2_sample4').change(function () {
				// Revalidate the chosen dropdown value and show error or success message for the input.
				$('.register-form').validate().element($(this));
			});
		}


		$('.register-form').validate({
			errorElement: 'span', // Default input error message container.
			errorClass: 'help-block', // Default input error message class.
			focusInvalid: false, // Do not focus the last invalid input.
			ignore: "",
			rules: {
				email: {
					required: true,
					betterEmail: true
				},
				prenom: {
					required: true,
					nameRegex: __firstNameLastNameRegEx
				},
				nom: {
					required: true,
					nameRegex: __firstNameLastNameRegEx
				},
				lieuPratique: {
					required: true
				},
				telephone: {
					required: false,
					phoneNumberValidator: __phoneNumberRegex !== undefined
				},
				poste: {
					required: false,
					number: true
				},
				password: {
					required: true,
					passwordValidator: true,
					xssPreventionValidator: true,
					prohibitedWordValidator: true
				},
				rpassword: {
					equalTo: "#register_password",
					xssPreventionValidator: true
				},
				'g-recaptcha-response': {
					required: true
				}
			},
			messages: { // Custom messages for radio buttons and checkboxes.
				email: {
					required: __i18n.emailValidation,
					betterEmail: __i18n.emailValidation,
					email: __i18n.emailValidation
				},
				poste: {
					number: __i18n.extensionValidationNumber,
					maxlength: __i18n.extensionValidationLength
				},
				password: {
					required: __i18n.passwordValidation,
					passwordValidator: __i18n.passwordValidation,
					password: __i18n.passwordValidation,
					prohibitedWordValidator: __i18n.prohibitedWordValidation
				},
				'g-recaptcha-response': __i18n.recaptchaRequired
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
				if (element.attr("name") == "tnc") {
					// Insert checkbox errors after the container.
					error.insertAfter($('#register_tnc_error'));
				} else if (element.attr('name') === 'g-recaptcha-response') {
					error.insertAfter($('.g-recaptcha'));
				} else if (element.closest('.input-icon').length === 1) {
					error.insertAfter(element.closest('.input-icon'));
				} else if (element.attr('name') === 'lieuPratique') {
					element.parent().append(error);
				} else {
					error.insertAfter(element);
				}
			},
			submitHandler: function (form) {
				form.submit();
			}
		});

		$('.register-form input').keypress(function (e) {
			if (e.which == 13) {
				if ($('.register-form').validate().form()) {
					$('.register-form').submit();
				}
				return false;
			}
		});

		jQuery('#register-btn').click(function () {
			jQuery('.login-form').hide();
			jQuery('.register-form').show();
		});

		jQuery('#register-back-btn').click(function () {
			jQuery('.login-form').show();
			jQuery('.register-form').hide();
		});
	}

	function handleHash() {
		// If the location hash contains "#forgot-password", we display the "forgot password
		// form" and clear the hash.
		if (location.hash === '#forgot-password') {

			jQuery('.login-form').hide();
			jQuery('.forget-form').show();

			location.hash = '';
		}
	}

	return {
		// Main function to initiate the module.
		init: function () {

			// Custom email validation because jQuery.validator's default email validation rule
			// is not strict enough. The following regex is better.
			var emailRegex = __emailRegEx;

			$.validator.addMethod(
				'betterEmail',
				function (value, element) {
					return this.optional(element) || emailRegex.test(value);
				}, __i18n.emailValidation
			);

			var passwordRegEx = __passwordRegEx;
			$.validator.addMethod(
				'passwordValidator',
				function (value, element) {
					return this.optional(element) || passwordRegEx.test(value);
				}, __i18n.passwordValidation
			);

			var xssPreventionRegex = __xssPreventionRegex;
			$.validator.addMethod(
				'xssPreventionValidator',
				function (value, element) {
					return this.optional(element) || !xssPreventionRegex.test(value);
				}, __i18n.commonXssValidation
			);

			$.validator.addMethod(
				'prohibitedWordValidator',
				function (value, element) {
					var email = $(emailSelector).val();
					return this.optional(element) || !isProhibitedWord(email, value);
				}, __i18n.prohibitedWordValidation
			);

			var phoneNumberRegex = __phoneNumberRegex;
			$.validator.addMethod(
				'phoneNumberValidator',
				function (value, element) {
					return this.optional(element) || phoneNumberRegex.test(value);
				}, __i18n.authPhoneNumberValidation
			);

			$.validator.addMethod(
				"nameRegex",
				function (value, element, regexp) {
					if (regexp.constructor != RegExp)
						regexp = new RegExp(regexp);
					else if (regexp.global)
						regexp.lastIndex = 0;
					return this.optional(element) || regexp.test(value);
				}, __i18n.nameRegexValidationMessage
			);

			handleLanguageSelect();
			handleLogin();
			handleForgetPassword();
			handleRegister();
			handleHash();
		}
	};

}();

CustomLogin.init();
