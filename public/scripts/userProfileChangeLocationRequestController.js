/** Client-side JS for userProfile change location request page *
 * Requires a global`__i18n` object.
 */
var UserChangeLocationRequestController = function () {
	/** jQuery selector for the request form. */
	var requestFormSelector = '.request-form';

	/** jQuery selector for the form submit button. */
	var requestSubmitButtonSelector = '#request-submit-btn';

	/** jQuery selector for the form cancel button. */
	var requestCancelButtonSelector = '#request-cancel-btn';

	/** jQuery selector for the select widget. */
	var requestSelectSelector = '#workplace';

	var originalValue = {};

	var _setSubmitButtonState = function (disable) {
		PlacesCommonController.toggleButton(requestSubmitButtonSelector, disable);
		PlacesCommonController.toggleButton(requestCancelButtonSelector, disable);
		$(requestCancelButtonSelector).removeClass('green-haze');
		
		if (disable) {
			setTooltip(requestSubmitButtonSelector, __i18n.profileAccountChangeRequestProceedErrorTooltip, 'bottom');
		} else {
			$(requestSubmitButtonSelector).tooltip('destroy');
		}
	}

	var _computeUserRequestPayload = function () {
		var result = {};
		$(requestFormSelector).each(function () {
			$(this).find(':input[type=hidden]').each(function () {
				result["email"] = $(this).val();
			});

			$(this).find(':input[type=select]').each(function () {
				result["workPlace"] = $(this).val();
			});

			var selected = $("input[type='radio']:checked");
			if (selected.length > 0) {
				result['requestType'] = selected.val();
			}
		});

		return result;
	}

	var _setOriginalUserRequestObject = function () {
		originalValue = _computeUserRequestPayload();
	}

	var _reloadWithDelay = function (delay) {
		setTimeout(function () {
			window.location.reload();
		}, delay);
	}

	var _checkIfRequestModified = function () {
		$(requestFormSelector + ' select').on('change', function () {
			_setSubmitButtonState(JSON.stringify(originalValue) === JSON.stringify(_computeUserRequestPayload()));
		});
	}

	var _handleSubmitBtnClick = function () {
		var submitButton = $(requestSubmitButtonSelector);

		submitButton.click(function (event) {
			if (!submitButton.hasClass('disabled')) {
				$.ajax({
					type: 'PUT',
					url: '/userManager/requestLocationChange',
					headers: {
						'x-csrf-token': $(CSRF_SELECTOR).attr('content')
					},
					dataType: "json",
					data: _computeUserRequestPayload(),
					xhrFields: {
						withCredentials: true
					}
				}).done(function () {
					_setOriginalUserRequestObject();
					toastr.success(__i18n.profileLocationChangeRequestSaveMessage, __i18n.profileAccountUserProfilSaveTitle);
					_setSubmitButtonState(true);
					_reloadWithDelay(3000);
				}).fail(function (xhr) {
					if (xhr.status !== 401) {
						toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
					}
				});
			}
		});
	}

	var _handleCancelBtnClick = function () {
		var cancelButton = $(requestCancelButtonSelector);
		cancelButton.click(function (event) {
			$(requestFormSelector).each(function () {
				$(requestSelectSelector).val(null).trigger("change");

				$(this).find(':input[type=radio]').each(function () {
					var selected = $(this).val();
					if (originalValue['requesttype'] == selected) {
						$(this).prop("checked", true).trigger("click");
					}
				})
			});

			_setSubmitButtonState(true);
		});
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
		init: function () {
			_setSubmitButtonState(true);
			_checkIfRequestModified();
			_setOriginalUserRequestObject();
			_handleSubmitBtnClick();
			_handleCancelBtnClick();
			handleActiveProfilTab();
			setupWorkplaceSelect(requestSelectSelector);
			setFuseSearchData(__places);
		}
	};
}();

jQuery(document).ready(function () {
	UserChangeLocationRequestController.init();
});
