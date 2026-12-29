/**
 * Front-end controller for the user dropdown menu.
 *
 * Honors `__preventReload` global var.
 * Requires a `__headerI18n` global var.
 */

var UserMenuController = function () {
	'use strict';

	function handleLanguageSelector() {

		var $languageSelect = $('#language-selector');

		// This handler prevents hiding the user dropdown menu when the user clicks the language selector.
		$('.top-menu .dropdown-menu').on('click', function (event) {
			if (event.target === $languageSelect[0]) {
				event.stopPropagation();
			}
		});

		// This handler reacts to changes in the language selector.
		$languageSelect.on('change', function (event) {
			setUserLocale(this.value);
		});

	}

	function setUserLocale(newLocale) {
		$.ajax({
			type: 'PUT',
			url: '/userManager/setUserLocale',
			headers: {'x-csrf-token': $('meta[name="csrf-token"]').attr('content')},
			data: {locale: newLocale}
		}).done(function onSetUserLocaleSuccess() {

			// Some pages prevent reloading to protect the user from loosing data.
			if (__preventReload) {
				toastr.success(__headerI18n.languageChangeSuccessMessage, __headerI18n.success);
			} else {
				window.location.reload();
			}

		}).fail(function onSetUserLocaleError(xhr) {
			if (xhr.status !== 401) {
				var response = xhr.responseJSON;
				toastr.error(response.message, response.type);
			}

		});
	}

	return {
		init: function () {

			handleLanguageSelector();

		}
	};

};

jQuery(document).ready(function () {
	UserMenuController().init();
});
