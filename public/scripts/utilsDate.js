/**
 * Constants related to date format used by moment. (need moment.js)
 */
var dateFormat = {
	'fr': {
		longDateFormat: '[Le] dddd D MMMM YYYY',
		longDateFormatWithTime: '[Le] dddd D MMMM YYYY [à] HH:mm',
		longDateFormatWithoutArticle: 'dddd D MMMM YYYY',
		shortDateFormat: 'YYYY-MM-DD',
		shortDateTimeFormat: 'YYYY-MM-DD - HH:mm',
		timeFormat: 'HH:mm',
		compactDateFormatWithTime: 'ddd D MMM HH:mm',

		groupedByDay: 'ddd D MMM YYYY',
		groupedByWeek: 'D MMMM YYYY',
		groupedByMonth: 'MMMM YYYY',

		groupedByDaySortable: 'YYYY-MM-DD',
		groupedByWeekSortable: 'GGGG-[S]WW',
		groupedByMonthSortable: 'YYYY-MM',

		datePaginatorLongDateFormatWithoutArticle: 'dddd <br/>D MMMM YYYY',
		datePaginatorLongDateFormatWithoutBreak: 'dddd D MMMM YYYY',
		datePaginatorShortDateFormat: 'ddd<br/>D'

	},
	'en': {
		longDateFormat: 'dddd, MMMM D, YYYY',
		longDateFormatWithTime: 'dddd, MMMM D, YYYY [at] HH:mm',
		longDateFormatWithoutArticle: 'dddd, MMMM D, YYYY',
		shortDateFormat: 'YYYY-MM-DD',
		shortDateTimeFormat: 'YYYY-MM-DD - HH:mm',
		timeFormat: 'HH:mm',
		compactDateFormatWithTime: 'ddd MMM D HH:mm',

		groupedByDay: 'ddd, MMM D, YYYY',
		groupedByWeek: 'MMM D, YYYY',
		groupedByMonth: 'MMMM, YYYY',

		groupedByDaySortable: 'YYYY-MM-DD',
		groupedByWeekSortable: 'GGGG-[W]WW',
		groupedByMonthSortable: 'YYYY-MM',

		datePaginatorLongDateFormatWithoutArticle: 'dddd, <br/>MMMM D, YYYY',
		datePaginatorLongDateFormatWithoutBreak: 'dddd, MMMM D, YYYY',
		datePaginatorShortDateFormat: 'ddd<br/>D'
	}
}

//Date picker format
var datePickerShortDateFormat = 'yyyy-mm-dd';
var datePickerShortDateTimeFormat = 'yyyy-mm-dd hh:ii';

/** Dashboard graph X-axis format per stats range. */
var dashboardGraphPeriodFormat = {
	week: 'dddd',
	year: 'MMM YYYY'
};

/**
 * Get a formated long date format on two lines.
 *
 * @param {Datetime} date
 * @param {String} languageCode ex fr
 * @param {String} specificLanguageCode ex fr-CA
 * @returns {String} longDateFormat on two lines.
 */
function formatDateForSchedule(date, languageCode, specificLanguageCode) {
	var result = date.locale(specificLanguageCode).format(dateFormat[languageCode].longDateFormat);
	//index of second space
	var index = result.indexOf(' ', result.indexOf(' ') + 1);

	return replaceAt(result, index, '<br>');
}

/**
 * Replace in string at index
 * @param {String} a string
 * @param {Number} an index
 * @returns {String} a string for replacement at index of string(first param).
 */
function replaceAt(string, index, replace) {
	return string.substring(0, index) + replace + string.substring(index + 1);
}

/** Set a form data object with date in ISOString if present
 *  @param {Object} a form
 *  @param {String} dateFormat
 *  @returns {Object} a object of form data.
 */
var setFormData = function(form, dateFormat){
	var formData = {};
	$.each($(form).serializeArray(), function (i, elem) {
		formData[elem.name] =  elem.value;
		//start with or end with elem.name date
		if(elem.name.length >= 4 && (elem.name.toLowerCase().indexOf("date") === 0 || elem.name.toLowerCase().indexOf("date") === elem.name.length - 4)) {
			formData[elem.name] = moment(elem.value, dateFormat).toISOString();
		}
	});
	return formData;
}
