'use strict';

/**
 * Front-end controller for handling the built-in translators, if any are used by the user.
 */

var BuilInTranslatorController = function () {
	function _handleBuiltInTranslator() {
		var observer = new MutationObserver(function (event) {
			if (document.documentElement.className.match('translated')) {
				$('.modal').modal('hide');

				var messageContent = $('#modal-built-in-translator-warning').clone(true);
				messageContent = messageContent.html();

				bootbox.dialog({
					title: '<span><b>' + __headerI18n.commonBuiltInTranslatorWarningTitle + '</b></span> ',
					message: messageContent,
					buttons: {
						proceed: {
							label: __headerI18n.commonUnderstand,
							className: 'btn-success',
							callback: function () {
								return;
							}
						}
					},
					size: 'medium'
				});
			}
		});

		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['class'],
			childList: false,
			characterData: false
		});
	}

	return {
		init: function () {
			_handleBuiltInTranslator();
		}
	};
};

$(document).ready(function () {
	BuilInTranslatorController().init();
});
