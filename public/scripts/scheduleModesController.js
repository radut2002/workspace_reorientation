var ScheduleModesController = function () {
	/*
		Selectors' variable.
	*/

	/** jQuery selector for the Google Maps container. */
	var mapContainerSelector = '#map';

	/** jQuery selector for the schedule modes. */
	var rdvModeListSelector = '.rdv-mode-list li';

	var SCHEDULE_MODE_SELECTOR = {
		SECTOR: 'rdv-mode-sectors-selector',
		MAP: 'rdv-mode-map-selector',
		EXTERNAL: 'rdv-mode-external-selector',
		PARTNER: 'rdv-mode-pp-selector'
	};


	/*
		Controller variables section.
	*/


	var _lastClickedScheduleMode = null;


	/**
	 * Handles a click on any of the schedule modes.
	 */
	function _handleScheduleModeTabChange() {
		$(rdvModeListSelector).click(function () {
			var selectedIdAttr = $(this).attr('id');

			if (selectedIdAttr === _lastClickedScheduleMode) {
				return;
			}

			// For sector mode, additionnal display style must be shown.
			if (selectedIdAttr === SCHEDULE_MODE_SELECTOR.SECTOR) {
				$('table').off('click', '.takeRDV');
				Schedule.handleTakeRdvClick();
				$('#display-sectors-style-control').show();
				Schedule.setCurrentDateAutoRefresh();
				Schedule.setScheduleTableAutoRefresh(false);
			} else {
				$('#display-sectors-style-control').hide();
				Schedule.clearCurrentDateAutoRefresh();
				Schedule.clearScheduleTableAutoRefresh();
			}

			if (selectedIdAttr === SCHEDULE_MODE_SELECTOR.MAP) {
				$('table').off('click', '.takeRDV');
				MapsSchedulePanelController.handleTakeRdvClick();
				MapsController.init($(mapContainerSelector)[0]);
				MapsSchedulePanelController.setScheduleTableAutoRefresh();
				MapsController.setClinicsAvalabilitiesAutoRefresh();
				scrollToElement('.page-breadcrumb.breadcrumb');
			} else {
				MapsSchedulePanelController.clearScheduleTableAutoRefresh();
				MapsController.clearClinicsAvalabilitiesAutoRefresh();
			}

			if (selectedIdAttr === SCHEDULE_MODE_SELECTOR.EXTERNAL) {
				ScheduleExternalController.init();
			} else {
				ScheduleExternalController.clearControllerEvents();
			}

			if (selectedIdAttr === SCHEDULE_MODE_SELECTOR.PARTNER) {
				ScheduleProfessionalPartnerController.init();
			}

			_lastClickedScheduleMode = selectedIdAttr;
		});
	}

	return {
		init: function () {
			_handleScheduleModeTabChange();
		}
	}
}();

$(document).ready(function () {
	ScheduleModesController.init();
});
