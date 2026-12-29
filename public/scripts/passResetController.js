var PassResetController = function () {
	/** jQuery selector for workplace select. */
	var emailSelector = '#email';

	var setCookieFromQuery = function(){
		var languageCode = getSearchParams('locale');
		if (languageCode) {
			document.cookie = 'lang=' + languageCode + ';path=/';
		}
	}

	var handlePassReset = function() {

		$('.reset-form').validate({
			errorElement: 'span', //default input error message container
			errorClass: 'help-block', // default input error message class
			focusInvalid: false, // do not focus the last invalid input
			ignore: "",
			rules: {
				password: {
					required: true,
					passwordValidator: true,
					prohibitedWordValidator: true
				},
				passwordConfirm: {
					equalTo: "#passwordFirst"
				}
			},

			invalidHandler: function(event, validator) { //display error alert on form submit

			},

			highlight: function(element) { // hightlight error inputs
				$(element)
					.closest('.form-group').addClass('has-error'); // set error class to the control group
			},

			success: function(label) {
				label.closest('.form-group').removeClass('has-error');
				label.remove();
			},

			errorPlacement: function(error, element) {
				if (element.attr("name") == "tnc") { // insert checkbox errors after the container
					error.insertAfter($('#register_tnc_error'));
				} else if (element.closest('.input-icon') && element.closest('.input-icon').length === 1) {
					error.insertAfter(element.closest('.input-icon'));
				} else {
					error.insertAfter(element);
				}
			},

			submitHandler: function(form) {
				form.submit();
			}
		});

		$('.reset-form input').keypress(function(e) {
			if (e.which == 13) {
				if ($('.reset-form').validate().form()) {
					$('.reset-form').submit(); //form validation success, call ajax form submit
				}
				return false;
			}
		});
	};

	return {
		//main function to initiate the module
		init: function () {
			$.extend($.validator.messages, {
				equalTo: __i18n.passwordEqualTo
			});

			var passwordRegEx = __passwordRegEx;
			$.validator.addMethod(
				'passwordValidator',
				function (value, element) {
					return this.optional(element) || passwordRegEx.test(value);
				}, __i18n.passwordValidation
			)
			$.validator.addMethod(
				'prohibitedWordValidator',
				function (value, element) {
					var email = $(emailSelector).val();
					return this.optional(element) || !isProhibitedWord(email, value);
				}, __i18n.prohibitedWordValidation
			);

			setCookieFromQuery();
			handlePassReset();
		}
	};

}();

jQuery(document).ready(function() {
	PassResetController.init();
});
