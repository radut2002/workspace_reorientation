/**
 * Front-end controller for the Confirm RDV page.
 * Requires a global `__i18n` object
 */
var ConfirmRdvController = function () {
	/*
		Variables and constants section.
	*/


	/** jQuery selector for __Copy to clipboard__ button. */
	var idPatientSelector = '#id-patient';

	/** jQuery selector for __Copy to clipboard__ button. */
	var copyButtonSelector = '#copy-button';

	/** jQuery selector for the QR code display. */
	var qrCodeDisplaySelector = '#qr-code-display';

	/** jQuery selector for the appointment date and time field. */
	var rdvTimeSelector = '#rdv-time';

	/** jQuery selector for the language switch widget of the confirmation ticket. */
	var languageSwitchSelector = '#languageSwitch'

	/** jQuery selector for the data-toggle popover. */
	var datatTogglePopoverSelector = '[data-toggle="popover"]';

	/** jQuery selector for the QR code's popover title. */
	var qrCodePopoverTitleSelector = '#qr-code-popover-title';

	/** jQuery selector for the QR code's popover body. */
	var qrCodePopoverBodySelector = '#qr-code-popover-body';

	/** jQuery selector for the QR code's image. */
	var qrCodeImageSelector = "img[name='qrCodeTicket']";

	/** jQuery selector for the popover class. */
	var popoverClassSelector = '.popover';

	/** jQuery selector for the body HTML tag. */
	var bodyTagSelector = 'body';

	/** jQuery selector for the button to print a confirmation ticket. */
	var printTicketButtonSelector = '#print-ticket-button';

	/** jQuery selector for the appointment __Date__ display. */
	var rdvDateDisplaySelector = '#rdv-date-display';

	/** jQuery selector for the appointment __Time__ display. */
	var rdvTimeDisplaySelector = '#rdv-time-display';

	/** jQuery selector for the FR date in the confirmation ticket. */
	var confirmDateFrSelector = '#confirm-date-fr';

	/** jQuery selector for the FR time in the confirmation ticket. */
	var confirmTimeFrSelector = '#confirm-time-fr';

	/** jQuery selector for the EN date in the confirmation ticket. */
	var confirmDateEnSelector = '#confirm-date-en';

	/** jQuery selector for the EN time in the confirmation ticket. */
	var confirmTimeEnSelector = '#confirm-time-en';

	/** jQuery selector for the FR confirmation ticket. */
	var printConfirmationFrSelector = '#print-confirmation-fr';

	/** jQuery selector for the EN confirmation ticket. */
	var printConfirmationEnSelector = '#print-confirmation-en';

	/** jQuery selector for the __Warning__ modal's body about the confirmation ticket. */
	var modalWarningConfirmationTicketSelector = '#modal-warning-confirmation-ticket';

	var cssToLoad = [
		"../../assets/global/plugins/font-awesome/css/font-awesome.min.css",
		"../../assets/global/plugins/bootstrap/css/bootstrap.min.css",
		"../../assets/layouts/layout3/css/custom.css",
		"../../assets/layouts/layout3/css/themes/green-haze.min.css",
		"../../assets/other/components-rounded.css",
		"../../assets/global/css/custom.css",
	];

	var _patientId = null;


	/*
		Appointment result/informations section.
	*/


	/**
	 * Sets the appointment data in the page.
	 */
	function _setAppointmentData() {
		var rdvTime = $(rdvTimeSelector).val();
		var longDate = moment(rdvTime).locale(__i18n.specificLocale).format(dateFormat[__i18n.locale].longDateFormat);
		var longDateEN = moment(rdvTime).locale('en-ca').format(dateFormat['en'].longDateFormat);
		var frenchSpecificLocale = (__i18n.specificLocale.toLowerCase() === 'en-ca') ? 'fr-ca' : __i18n.specificLocale;
		var longDateWithoutArticleFR = moment(rdvTime).locale(frenchSpecificLocale).format(dateFormat['fr'].longDateFormatWithoutArticle);
		var time = moment(rdvTime).locale(frenchSpecificLocale).format(dateFormat['fr'].timeFormat);

		$(rdvDateDisplaySelector).text(longDate);
		$(rdvTimeDisplaySelector).text(time);
		$(confirmDateFrSelector).text(longDateWithoutArticleFR);
		$(confirmTimeFrSelector).text(time);
		$(confirmDateEnSelector).text(longDateEN);
		$(confirmTimeEnSelector).text(time);
	}


	/*
		Confirmation ticket section.
	*/


	/**
	 * Initializes the __Language Switch__ widget.
	 */
	function _initLanguageSwitchWidget() {
		$(languageSwitchSelector).bootstrapSwitch();
	}

	/**
	 * Handles a click on the __Print Confirmation Ticket__ button.
	 */
	function _handlePrintConfirmClick() {
		$(printTicketButtonSelector).click(function () {
			enableButtons(false, printTicketButtonSelector);

			if (!_isWarningModalRequired()) {
				_printConfirmationTicket();
			} else {
				_buildWarningConfirmationTicketModal();
			}
		});
	}

	/**
	 * Validates the number of click that has been made on the __Print Confirmation Ticket__ button.
	 * If the number is equal or higher to 1, a modal is shown to the user.
	 * Or else, it goes directly to the print ticket confirmation page.
	 * 
	 * @returns {boolean} Wether a warning modal should be shown or not before printing the confirmation ticket.
	 */
	function _isWarningModalRequired() {
		return LocalStorageService.getRdvConfirmationTicketCountFor(_patientId) >= 1;
	}

	/**
	 * Builds the __Warning__ modal for the confirmation ticket.
	 */
	function _buildWarningConfirmationTicketModal() {
		var template = $(modalWarningConfirmationTicketSelector).clone(false);

		bootbox.dialog({
			title: __i18n.commonWarning,
			message: template,
			buttons: {
				home: {
					label: __i18n.commonBackToHome,
					className: "blue-hoki pull-left",
					callback: function () {
						window.location = "/select/Init";

						return;
					}
				},
				yes: {
					label: __i18n.commonYes,
					className: "green-haze pull-right",
					callback: function () {
						_printConfirmationTicket();
					}
				},
				no: {
					label: __i18n.commonNo,
					className: "btn-danger pull-right",
					callback: function () {
						enableButtons(true, printTicketButtonSelector);

						return;
					}
				},
			}
		});
	}

	/**
	 * Prints the __Confirmation Ticket__.
	 */
	function _printConfirmationTicket() {
		LocalStorageService.addRdvConfirmationTicketCount(_patientId);
		toastr.info(__i18n.toastGenerateTicket, __i18n.toastTypeTicket);

		var isFrench = $(languageSwitchSelector).bootstrapSwitch('state');
		var printConfirmationLangSelector = isFrench ? printConfirmationFrSelector : printConfirmationEnSelector;

		toggleVisibility(true, printConfirmationLangSelector);

		$(printConfirmationLangSelector).printThis({
			printDelay: 1337,
			importCSS: false,
			importStyle: false,
			loadCSS: cssToLoad
		});
		setTimeout(function () {
			toggleVisibility(false, printConfirmationLangSelector);
		}, 500)
		setTimeout(function () {
			enableButtons(true, printTicketButtonSelector);
		}, 1200)
	}


	/*
		Copy button section.
	*/


	/**
	 * Used to copy the patientId into the user's clipboard once they press a button.
	 */
	function _handleCopyPatientId() {
		setTooltip(copyButtonSelector, __i18n.copyTooltipDefaultMessage);

		var clipboard = new Clipboard(copyButtonSelector, {
			text: function () { return _patientId; }
		});

		clipboard.on('success', function (e) {
			$(copyButtonSelector).attr('data-original-title', __i18n.copyTooltipSuccessMessage);

			// This causes a re-render of the tooltip to show the success message.
			$(copyButtonSelector).tooltip('show');

			pulsateItem(idPatientSelector, 1000);

			setTimeout(function () {
				$(copyButtonSelector).attr('data-original-title', __i18n.copyTooltipDefaultMessage);
			}, 3000);
		});
	}


	/*
		QR code section.
	*/


	/**
	 * Sets the QR code in the image.
	 */
	function _setQrCodeForTicket() {
		var originalQRCode = $(qrCodeDisplaySelector).attr('src');
		var images = $(qrCodeImageSelector);

		for (var i = 0; i < images.length; i++) {
			images[i].src = originalQRCode;
		}
	}

	/** 
	 * When clicking on the QR Code icon on top of the map in
	 * the confirmation page, it shows a popover with the QR Code.
	 */
	function _handleQrCodePopover() {
		$(datatTogglePopoverSelector).popover({
			animation: true,
			trigger: 'click',
			container: 'body',
			html: true,
			placement: 'left',
			title: $(qrCodePopoverTitleSelector).html(),
			content: $(qrCodePopoverBodySelector).html(),
		});

		$(datatTogglePopoverSelector).on("show.bs.popover", function (e) {
			$(datatTogglePopoverSelector).data("bs.popover").tip().css({ "max-width": "450px" });
		});

		$(bodyTagSelector).on('click', function (e) {
			$(datatTogglePopoverSelector).each(function () {
				if (!$(this).is(e.target) && $(this).has(e.target).length === 0 && $(popoverClassSelector).has(e.target).length === 0) {
					$(this).popover('hide').data('bs.popover').inState.click = false;
				}
			});
		});
	}

	return {
		init: function () {
			_patientId = $(idPatientSelector).text().trim();

			_initLanguageSwitchWidget();
			_handlePrintConfirmClick();
			_handleCopyPatientId();
			_setAppointmentData();
			_setQrCodeForTicket();
			_handleQrCodePopover();
		}
	};
}();

$(document).ready(function () {
	ConfirmRdvController.init();
});
