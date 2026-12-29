var SelectCategoryController = function () {

	var initTrialLicenseTypeComplaintTooltip = function () {
		$('.trial-license-type-complaint').each(function (index, item) {
			$(item).attr('data-original-title', __i18n.trialModeComplaintTooltip)
				.tooltip({ 'html': true, 'container': 'body' })
				.tooltip('enable');
		});
	}

	return {
		init: function () {
			initTrialLicenseTypeComplaintTooltip();
		}
	}
}();

$(document).ready(function () {
	SelectCategoryController.init();
});
