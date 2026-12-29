var PlacesHolidaysPunctualsController = function () {
	/** jQuery selector for the holiday Table. */
	var holidaysTableSelector = '#holidaysTable';

	/** jQuery selector for the punctuals closures Table. */
	var punctualsClosuresTableSelector = '#punctualsClosuresTable';

	/** jQuery selector for the punctuals openings Table. */
	var punctualsOpeningsTableSelector = '#punctualsOpeningsTable';
	
	/** jQuery selector for the total amount of holidays text. */
	var holidaysAmountSelector = '#holidays-amount';
	
	/** jQuery selector for the total amount of punctual openings text. */
	var openingsAmountSelector = '#openings-amount';
	
	/** jQuery selector for the total amount of punctual closures text. */
	var closuresAmountSelector = '#closures-amount';
	
	/** jQuery selector for the delete icon in the holidays table. */
	var holidayDeleteIconSelector = '.delete-holiday';

	/** jQuery selector for the delete icon in the punctual openings table. */
	var openingDeleteIconSelector = '.delete-punctual-opening';

	/** jQuery selector for the delete icon in the punctual closures table. */
	var closureDeleteIconSelector = '.delete-punctual-closure';
	
	/** jQuery selector for the search button. */
	var holidayPunctualSearchBtnSelector = '#holiday-punctual-search-btn';
	
	/** jQuery selector for the __From__ date picker. */
	var datePickerFromSelector = '#date-picker-from';

	/** jQuery selector for the __To__ date picker. */
	var datePickerToSelector = '#date-picker-to';
	
	/** jQuery selector for the error about the wrong date intervals. */
	var dateErrorAlertSelector = '#holiday-punctual-date-error';

	var AMENDMENTS = {
		PUNCTUAL_CLOSURES: 'punctualClosures',
		PUNCTUAL_OPENINGS: 'punctualOpenings',
		HOLIDAYS: 'holidays'
	};

	/** Contains the DataTable object of each amendment's table. */
	var amendmentDatatables = {
		punctualClosures: {},
		punctualOpenings: {},
		holidays: {}
	};

	/*
		Utils section.
	*/


	/**
	 * Checks if the date/time is in a valid range.
	 * @param {string} elemType
	 * @param {any} date
	 * @returns true if the date/time passed in parameters is after today or further.
	 */
	function _verifyIfDateInRangeToDelete(elemType, date, type) {
		var selectedMoment;

		if (elemType === "time") {
			selectedMoment = moment(date, dateFormat[__i18n.locale].shortDateTimeFormat);
		} else if (elemType === "date") {
			selectedMoment = moment(date, dateFormat[__i18n.locale].shortDateFormat);
		} else {
			return false
		}

		var today = moment().startOf('day');
		var theDayAfterTomorrow = moment().endOf('day').add(2, 'days')

		if (type === AMENDMENTS.HOLIDAYS) {
			return selectedMoment.isAfter(theDayAfterTomorrow);
		} else {
			return selectedMoment.isAfter(today);
		}
	}


	/*
		Tables initialization section.
	*/


	/**
	 * Initializes the tables of the __Schedule Modifications List__ section.
	 */
	function _initTables() {
		Object.keys(AMENDMENTS).forEach(function (amendmentKey) {
			_initTable(AMENDMENTS[amendmentKey]);
		});
	}

	/**
	 * Initializes a table based on it's type.
	 * 
	 * @param {String} type An amendment (see the `AMENDMENT` variable).
	 */
	function _initTable(type) {
		/*
			Language.
		*/
		var language = {};

		if (__i18n.locale !== 'en') {
			language = Object.create(window.DataTablesLanguage);
		}

		switch (type) {
			case AMENDMENTS.PUNCTUAL_CLOSURES:
				language.emptyTable = __i18n.closureTableEmptyMessage;
				break;
			case AMENDMENTS.PUNCTUAL_OPENINGS:
				language.emptyTable = __i18n.openTableEmptyMessage;
				break;
			case AMENDMENTS.HOLIDAYS:
				language.emptyTable = __i18n.holidayTableEmptyMessage;
				break;
		}

		language.paginate = { next: '>', previous: '<' };

		/*
			Selector.
		*/
		var tableSelector = "";

		switch (type) {
			case AMENDMENTS.PUNCTUAL_CLOSURES:
				tableSelector = punctualsClosuresTableSelector;
				break;
			case AMENDMENTS.PUNCTUAL_OPENINGS:
				tableSelector = punctualsOpeningsTableSelector;
				break;
			case AMENDMENTS.HOLIDAYS:
				tableSelector = holidaysTableSelector;
				break;
		}

		/*
			Columns.
		*/
		function firstCol(data, type, dataToSet) {
			return ('<span class="holidayCell">' + data.date + '</span>');
		}

		function secondCol(data, type, dataToSet) {
			var dateTimeFormat = '';

			switch (data.type) {
				case AMENDMENTS.PUNCTUAL_CLOSURES:
					dateTimeFormat = 'time';
					break;
				case AMENDMENTS.PUNCTUAL_OPENINGS:
					dateTimeFormat = 'time';
					break;
				case AMENDMENTS.HOLIDAYS:
					dateTimeFormat = 'date';
					break;
			}

			if (_verifyIfDateInRangeToDelete(dateTimeFormat, data.date, type)) {
				var deleteIconClass = '';

				switch (data.type) {
					case AMENDMENTS.PUNCTUAL_CLOSURES:
						deleteIconClass = 'delete-punctual-closure';
						break;
					case AMENDMENTS.PUNCTUAL_OPENINGS:
						deleteIconClass = 'delete-punctual-opening';
						break;
					case AMENDMENTS.HOLIDAYS:
						deleteIconClass = 'delete-holiday';
						break;
				}

				return ('<span class="holidayCell"> <span class="dateToDelete" style="display: none;">' + data.date +
					'</span></span><i class="fa fa-trash ' + deleteIconClass + '"></i>');
			} else {
				return ('<span class="holidayCell"> <span class="dateToDelete" style="display: none;">' + data.date +
					'</span></span>' + '<i class="fa fa-trash font-grey-cascade"></i>');
			}
		}

		/*
			Build table.
		*/
		var table = $(tableSelector).DataTable({
			searching: false,
			info: false,
			paging: true,
			lengthMenu: [25, 50, 100],
			ordering: true,
			language: language,
			columns: [{
				data: firstCol,
				orderable: true,
				width: "80%",
			}, {
				data: secondCol,
				orderable: false,
				width: "20%"
			}],
			pagingType: "simple_numbers"
		});

		amendmentDatatables[type] = table;

		/*
			Handle the table page change.
		*/
		$(tableSelector).on('draw.dt', function () {
			_handleTableEvents();
		});
	}


	/*
		Search button section.
	*/


	/**
	 * Handles the visual indicators based on the error state.
	 * If the date interval isn't good (error state):
	 * - Display the error message (alert).
	 * - Disable the _Search_ button.
	 * - Display red borders for the _date from_ and _date to_ input.
	 * 
	 * @param {boolean} isInError If in an error state or not.
	 */
	function _handleVisualIndicatorsForSearchDateChange(isInError) {
		toggleVisibility(isInError, dateErrorAlertSelector);
		enableButtons(!isInError, holidayPunctualSearchBtnSelector);
		toggleVisibility(false, PlacesCommonController.amendmentsWholePortlet);
		
		$(datePickerFromSelector + ', ' + datePickerToSelector).toggleClass('border-color-red', isInError);
	}

	/**
	 * Handles a click on the _Search_ button.
	 */
	function _handleDateSearchButtonClick() {
		$(holidayPunctualSearchBtnSelector).click(function (e) {
			if ($(this).hasClass('disabled')) {
				return;
			}

			toggleVisibility(false, PlacesCommonController.amendmentsWholePortlet);
			toggleSearchButtonSpinner(holidayPunctualSearchBtnSelector)

			var shortDateFormat = dateFormat[__i18n.locale].shortDateFormat;
			var placeId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
			var payload = {
				dateFrom: moment($(datePickerFromSelector).val(), shortDateFormat).toISOString(),
				dateTo: moment($(datePickerToSelector).val(), shortDateFormat).toISOString()
			};
			var sFunc = function (data) {
				toggleSearchButtonSpinner(holidayPunctualSearchBtnSelector);
				toggleVisibility(true, PlacesCommonController.amendmentsWholePortlet);
				_setBlockedFromResult({ holidays: [], punctualClosures: [], punctualOpenings: [] });	// reset to empty first
				_setBlockedFromResult(data);	// reset, set amounts and blocked lists
			}
			var fFunc = function (xhr) {
				toggleSearchButtonSpinner(holidayPunctualSearchBtnSelector);
			}

			PlaceService.getBlocked(placeId, payload, sFunc, fFunc);
		});
	}

	/**
	 * Adds data to the datatables.
	 * 
	 * @param {{ holidays: [string], punctualClosures: [string], punctualOpenings: [string]}} data The holidays and punctuals list.
	 */
	function _setBlockedFromResult(data) {
		Object.keys(data).forEach(function (amendment) {
			var amount = data[amendment].length;
			var amountSelector;
			var format;
			
			switch (amendment) {
				case AMENDMENTS.HOLIDAYS:
					amountSelector = holidaysAmountSelector;
					format = dateFormat[__i18n.locale].shortDateFormat;
					break;
				case AMENDMENTS.PUNCTUAL_OPENINGS:
					amountSelector = openingsAmountSelector;
					format = dateFormat[__i18n.locale].shortDateTimeFormat;
					break;
				case AMENDMENTS.PUNCTUAL_CLOSURES:
					amountSelector = closuresAmountSelector;
					format = dateFormat[__i18n.locale].shortDateTimeFormat;
					break;
			}

			$(amountSelector).text(' (' + amount + ')');
			
			var dataTableData = [];
			var table = amendmentDatatables[amendment];

			for (var i = 0; i < amount; i++) {
				dataTableData.push({ 
					date: moment(data[amendment][i]).format(format),
					type: amendment
				});
			}
			
			table.clear().rows.add(dataTableData, true).draw();

			_handleTableEvents();
		});
	}


	/*
		Table events section.
	*/


	/**
	 * Handles the tables events.
	 */
	function _handleTableEvents() {
		Object.keys(AMENDMENTS).forEach(function (amendmentKey) {
			_deleteAmendment(AMENDMENTS[amendmentKey]);
		});
	}

	/**
	 * Handles a click on the _Delete_ icon of the specified amendment.
	 * 
	 * @param {string} amendment An amendment (see the `AMENDMENT` variable).
	 */
	function _deleteAmendment(amendment) {
		var deleteIconSelector = '';
		
		switch (amendment) {
			case AMENDMENTS.HOLIDAYS:
				deleteIconSelector = holidayDeleteIconSelector;
				break;
			case AMENDMENTS.PUNCTUAL_OPENINGS:
				deleteIconSelector = openingDeleteIconSelector;
				break;
			case AMENDMENTS.PUNCTUAL_CLOSURES:
				deleteIconSelector = closureDeleteIconSelector;
				break;
		}

		$(deleteIconSelector).off('click');	// Remove previous binded events.
		$(deleteIconSelector).on('click', function (e) {
			var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
			var dateToDelete = $(this).closest('td').find('.dateToDelete').text();
			var payload = {};

			switch (amendment) {
				case AMENDMENTS.HOLIDAYS:
					payload.holidayDateToDelete = moment(dateToDelete, dateFormat[__i18n.locale].shortDateFormat).toISOString();
					break;
				case AMENDMENTS.PUNCTUAL_OPENINGS:
					payload.punctualDate = moment(dateToDelete, dateFormat[__i18n.locale].shortDateTimeFormat).toISOString();
					break;
				case AMENDMENTS.PUNCTUAL_CLOSURES:
					payload.punctualDate = moment(dateToDelete, dateFormat[__i18n.locale].shortDateTimeFormat).toISOString();
					break;
			}

			var sFunc = function () {
				/*
					Remove the clicked wrow.
				*/
				var amountSelector;
				var table = amendmentDatatables[amendment];
				var row = $(e.target).closest('tr');

				table.row(row).remove().draw();
				
				/*
					Show toast notification.
				*/
				var title = '';
				var msg = '';

				switch (amendment) {
					case AMENDMENTS.HOLIDAYS:
						amountSelector = holidaysAmountSelector;
						title = __i18n.modalHolidayRemoveSuccessTitle;
						msg = __i18n.modalHolidayRemoveSuccessMessage;
						break;
					case AMENDMENTS.PUNCTUAL_OPENINGS:
						amountSelector = openingsAmountSelector;
						title = __i18n.modalOpeningRemoveSuccessTitle;
						msg = __i18n.modalOpeningRemoveSuccessMessage;
						break;
					case AMENDMENTS.PUNCTUAL_CLOSURES:
						amountSelector = closuresAmountSelector;
						title = __i18n.modalClosureRemoveSuccessTitle;
						msg = __i18n.modalClosureRemoveSuccessMessage;
						break;
				}

				toastr.success(msg, title);

				/*
					Update the Preview table.
				*/
				PlacesCommonController.refreshTables();
				
				/*
					Update the amount of data in the title on top of the table.
				*/
				$(amountSelector).text(' (' + table.rows().data().length + ')');
			}
			var fFunc = function (xhr) { }

			switch (amendment) {
				case AMENDMENTS.HOLIDAYS:
					PlaceService.removeHoliday(clinicId, payload, sFunc, fFunc);
					break;
				case AMENDMENTS.PUNCTUAL_OPENINGS:
					PlaceService.removePunctualOpening(clinicId, payload, sFunc, fFunc);
					break;
				case AMENDMENTS.PUNCTUAL_CLOSURES:
					PlaceService.removePunctualClosure(clinicId, payload, sFunc, fFunc);
					break;
			}
		});
	}


	return {
		init: function () {
			_initTables();
			_handleDateSearchButtonClick();
		},
		handleVisualIndicatorsForSearchDateChange: _handleVisualIndicatorsForSearchDateChange
	}
}();
