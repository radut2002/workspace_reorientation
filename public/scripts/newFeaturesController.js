'use strict';

var newFeaturesController = function () {

	var doNotShowNewFeatureModalKey = "doNotShowNewFeatureModal";

	//handle help modal
	var _handleNotificationModal = function () {
		var showModal = !stringToBoolean(localStorage.getItem(doNotShowNewFeatureModalKey)) && __canConfigurePlaces;
		var messageContent = $('#new-feature-notification-content').clone(true, true);
		//Reinitialize iCheck to rehook on the checkbox after clone
		messageContent.find('#donot-show-anymore-checkbox').iCheck({
			checkboxClass: 'icheckbox_square-grey',
			name: 'doNotShowAnymore'
		});

		if(showModal){
			bootbox.dialog({
				title: '<span class="caption-subject font-green-haze bold uppercase">Nouveautés</span> ',
				message: messageContent,
				buttons: {
					cancel: {
						label: __i18n.commonCancel,
						className: "btn-default",
						callback: function () {
							return;
						}
					},
					proceed: {
						label: __i18n.commonOk,
						className: "btn-success",
						callback: function () {
							var dotNotShowAnymore = $('.bootbox input[name="doNotShowAnymore"]').is(":checked");
							localStorage.setItem(doNotShowNewFeatureModalKey, dotNotShowAnymore);
							return;
						}
					},
				},
				size: 'large'
			});
		}
	};
	return {
		init: function () {
			_handleNotificationModal();
		}
	}
}();
