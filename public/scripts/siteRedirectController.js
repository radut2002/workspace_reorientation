'use strict';

var SiteRedirectController = function () {

	var handleRedirection = function() {
		//check if user in EU are using the EU instance
		if (__currentRegion && __currentRegion.continentCode && __currentRegion.continentCode.toLocaleLowerCase() === 'eu' && window.location.hostname.toLocaleLowerCase().indexOf('eu') === -1  ) {
			_handleNotificationModal();
		}
	}

	var _handleNotificationModal = function () {
		bootbox.dialog({
			title: $('#location-warning-modal-title').html(),
			message: $('#site-redirection-content').html(),
			buttons: {
				proceed: {
					label: __i18n.continueBtnTxt,
					className: "btn-success",
					callback: function () {
						return;
					}
				},
			},
			size: 'medium'
		});
	};

	return {
		init: function () {
			handleRedirection();
		}
	}
}();
