/**
 * Constants for the different display mode (schedule).
 */
var DISPLAY_MODE_ENUM = {
	SIMPLIFIED: 'simplified',
	EXTENDED: 'extended'
};

/**
 * Constants for the different place types.
 */

var placeTypes = {
	/** Indicates an establishment (CISSS or CIUSSS). */
	ciusss: 'ciusss',

	/** Indicates an installation (generally a hospital). */
	hospital: 'hospital',

	/** Indicates a clinic. */
	clinic: 'clinic'
};

/**
 * Constants for the different request change types.
 */

var CHANGE_LOCATION_TYPE = {
	/** Indicates a transfer */
	TRANSFER: 'transfer',

	/** Indicates a new place of practice*/
	ADD: 'add'

};

var roleTypes = {
	ADMIN: 'admin',
	GESTIONNAIREETABLISSEMENT: 'gestEtablissement',
	GESTIONNAIREINSTALLATION: 'gestInstallation',
	GESTIONNAIRECLINIC: 'gestClinic',
	AGENTCLINIC: 'agtClinic',
	INFSEARCH: 'infSearch',
	INFTRIAGE: 'infTriage',
	UNSET: 'unset'
};

//Enums Taken, arrived, seen, cancelled, removed, returned, left
var rdvStatus = {
	TAKEN: 'taken',
	ARRIVED: 'arrived',
	SEEN: 'seen',
	CANCELED: 'cancelled',
	REMOVED: 'removed',
	RETURNED: 'returned',
	LEFT: 'left'
};
var rdvStatusesValues = ['taken', 'arrived', 'seen', 'cancelled', 'removed', 'returned', 'left'];

//Enum
var sisterClinicTypes = {
	generic: 'GENERIC',
	cnesst: 'CNESST'
}

//ENUM appointment types
var appointmentTypes = {
	/** 1.1 Regular, patient in person */
	REGULAR: 'regular',
	/** 1.2 Regular, patient in person with possible phone call */
	REGULAR_POSSIBLE_PHONE: 'regularPossiblePhone',
	/** 1.3 Regular, with personalized instructions */
	REGULAR_PERSONALIZED_INSTRUCTIONS: 'regularPersonalizedInstructions',
	/** 2.1 Call after appointement is taken */
	PHONE_AFTER_APPOINTMENT_IS_SCHEDULE: 'phoneAfterAppointementIsSchedule',
	/** 2.2 Call at time of appointement */
	PHONE_AT_TIME_OF_APPOINTMENT: 'phoneAtTimeOfAppointement',
	/** 2.3 Call, with personalized instructions */
	PHONE_PERSONALIZED_INSTRUCTIONS: 'phonePersonalizedInstructions',
	/** 3 other directives*/
	OTHERS: 'others',
}

//Check if appointment is a phoen type
function isPhoneRdvType(type) {
	return (
		type === appointmentTypes.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE ||
		type === appointmentTypes.PHONE_AT_TIME_OF_APPOINTMENT ||
		type === appointmentTypes.PHONE_PERSONALIZED_INSTRUCTIONS
	);
}

//Hospital and clinic url icons (use for maps at FE)
var HOSPITAL_URL = 'https://bit.ly/2W47M0Y';
var CLINIC_URL = 'https://bit.ly/2JOq0gj';

/** jQuery selector for an element that contains the CSRF token. */
var CSRF_SELECTOR = 'meta[name="csrf-token"]';

/**
 * Maximum number of clinics that can be hold in a sector.
*/
var MAX_NB_CLINIC_PER_SECTOR = 4;

var REOR_KEYWORDS = ['reor', 'réor', 'reorientation', 'réorientation', 'redirection', 'logibec'];
/**
 * Check if password is within prohibited word list
 *
 * @param {String} email value.
 * @param {String} password value.
 * @return Boolean is password is using prohibited word.
 */
function isProhibitedWord(email, password){
	var prohibitedWords = [];
	var emailPrefixes = email.split('@')[0];
	var emailDomain = email.split('@')[1].split('.');
	emailDomain.splice(emailDomain.length - 1, 1);
	prohibitedWords = prohibitedWords.concat(emailPrefixes, emailDomain, REOR_KEYWORDS);

	return prohibitedWords.some(function(word) {
		return password.toLowerCase().indexOf(word.toLowerCase()) !== -1;
	});
}

/**
 * Generic ajax call
 *
 * @param {String} callType REST call method (GET, POST, PUT, PATCH, DELETE).
 * @param {String} uri Call's URI.
 * @param {Object} payload Call's payload.
 * @param {Function} success Executed function if the call succeeds.
 * @param {Function} fail Executed function if the call fails.
 * @param {Boolean} isContentTypeJson Whether or not the content type should be _json_.
 */
function _ajaxCall(callType, uri, payload, success, fail, isContentTypeJson) {
	var options = {
		type: callType,
		url: uri,
		headers: { 'x-csrf-token': $(CSRF_SELECTOR).attr('content') },
		dataType: 'json',
		data: payload,
		xhrFields: { withCredentials: true }
	};

	if (isContentTypeJson) {
		options['contentType'] = 'application/json';
	}

	$.ajax(
		options
	).done(function (data, textStatus, jqXhr) {
		success(data, textStatus, jqXhr);
	}).fail(function (xhr) {
		fail(xhr);

		if (xhr.status !== 401) {
			toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
		}
	});
}

/**
 * Check if string is JSON.
 *
 * @param {String} string str to test.
 * @return Boolean is json.
 */
function isValidJSON(str) {
	try {
		JSON.parse(str);
	} catch (e) {
		return false;
	}
	return true;
}

/**
 * Escapes strings containing potentially harmful characters for XSS vulnerabilities.
 *
 * @param {String} str Input string that we want to escape the characters from.
 * @returns An escaped string.
 */
function escapeHTML(str) {
	return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}


/**
 * Generic ajax call
 *
 * @param {String} callType REST call method (GET, POST, PUT, PATCH, DELETE).
 * @param {String} uri Call's URI.
 * @param {Object} payload Call's payload.
 * @param {Function} success Executed function if the call succeeds.
 * @param {Function} fail Executed function if the call fails.
 * @param {Function} always Executed function everytime.
 */
function _ajaxCallWithAlways(callType, uri, payload, success, fail, always) {
	$.ajax({
		type: callType,
		url: uri,
		headers: { 'x-csrf-token': $(CSRF_SELECTOR).attr('content') },
		dataType: 'json',
		data: payload,
		xhrFields: { withCredentials: true }
	}).done(function (data) {
		success(data);
	}).fail(function (xhr) {
		fail(xhr);
		if (xhr.status !== 401) {
			toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
		}
	}).always(function () {
		always();
	});
}


/**
 * Scroll to element.
 *
 * @param {string} selector _jQuery_ selectors that will be used to match element to act upon.
 * @param {(number|string)} [duration] _(Optional)_ A string or number determining how long the animation will run.
 */
function scrollToElement(selector, duration) {
	var duration = duration || 1000;

	$('html, body').animate(
		{
			scrollTop: ($(selector).offset().top - 10) + 'px',
		},
		duration,
		'linear'
	);
}

/** Handle toggle panel, generate a click on expand/collapse icon when title area is click */
var handleTogglePanel = function () {
	$('.portlet-title.portlet-title-clickable').on('click', function (e) {
		// Do nothing if the click occurred on the "toggle anchor" to avoid double clicks.
		// Also do nothing when clicking in the actions area or on a button from the actions area
		if ($(e.target).hasClass('toggle') || $(e.target).hasClass('actions') || $(e.target).parents('.actions').length) return;

		$(this).find('.tools > .toggle').click();
	});
};

/**
 * Enable/disable one or multible button.
 *
 * The first argument is a boolean that determines the enable. The following
 * arguments (as many as you need) are _jQuery_ selectors that will be used to match elements to
 * act upon.
 *
 */
var enableButtons = function () {
	// First arguments is enability, all others are selectors.
	var enabled = arguments[0];
	var classToAdd = enabled ? 'green-haze' : 'default disabled';
	var classToRemove = enabled ? 'default disabled' : 'green-haze';
	for (var i = 1; i < arguments.length; i++) {
		$(arguments[i]).removeClass(classToRemove).addClass(classToAdd);
	}
}

/**
 * Set the tooltip for a button.
 *
 * @function setTooltip
 * @param {String} selector Selector of the item for which we want a tooltip.
 * @param {String} tooltip The tooltip's message.
 * @param {String} placement Where the tooltip will appear. Possible values: `bottom`, `top`, `right`, `left`.
 */
var setTooltip = function (selector, tooltip, placement) {
	$(selector)
		.attr({ 'data-original-title': tooltip })
		.tooltip({ 'html': true, 'container': 'body', 'placement': placement })
		.tooltip('enable');
}

/**
 *
 * @returns {boolean} Whether the user's browser is IE or not.
 */
function isIE() {
	// IE is the only known browser that has this variable declared, it uses it to return its version number. If it exists, that means the user is on IE.
	return !!document.documentMode;
}


/**
 * Toggles the visibility of HTML elements by toggling the `hidden` class on them.
 *
 * The first argument is a boolean that determines the desired visibility. The following
 * arguments (as many as you need) are _jQuery_ selectors that will be used to match elements to
 * act upon.
 */
var toggleVisibility = function () {
	// First argument is visibility, all others are selectors.
	var visibility = arguments[0];

	for (var i = 1; i < arguments.length; i++) {
		$(arguments[i]).toggleClass('hidden', !visibility);
	}
}

/**
 * OpenPanels add 'expand' class to selectors.
 *
 * The arguments (as many as you need) are _jQuery_ selectors that will be used to match elements to
 * act upon.
 */
var openPanels = function(){
	for (var i = 0; i < arguments.length; i++) {
		if ($(arguments[i]).hasClass('expand')) {
			$(arguments[i]).click();
		}
	}
}

/**
 * ClosePanels generate click event on selectors with 'collapse'.
 *
 * The arguments (as many as you need) are _jQuery_ selectors that will be used to match elements to
 * act upon.
 */
var closePanels = function(){
	for (var i = 0; i < arguments.length; i++) {
		if ($(arguments[i]).hasClass('collapse')) {
			$(arguments[i]).click();
		}
	}
}

/**
 * Set text of Elements using selector.
 * @param {string} selector (id or class)
 * @returns {string} text to set.
 */
var setElementsText =function (selector, text){
	$(selector).each(function(index, obj){
		$(this).text(text);
	});
}


/**
 * Set the status of the given object. Sets it's value and toggles it's status.
 *
 * @param {string} selector jQuery selector of the current item.
 * @param {boolean} value Desired value for the current item.
 * @param {boolean} clickable Enable/disable the current item.
 * @param {string} [tooltip] Message to display in a tooltip.
 */
var setCheckBoxStatus = function (selector, value, clickable, tooltip) {
	$(selector).iCheck(clickable ? 'enable' : 'disable', function () {
		$(selector).closest('label').addClass(clickable ? 'custom-clickable' : 'custom-disabled');
		$(selector).closest('div').addClass(clickable ? 'custom-clickable' : 'custom-disabled');

		if (tooltip) {
			setTooltip($(selector).closest('label'), tooltip, 'bottom');
		}
	});

	if (value) {
		$(selector).iCheck('check');
	} else {
		$(selector).iCheck('uncheck');
	}
};

/**
 * Get a normalize table selector based on sectorID.
 * @param {string} sectorId
 * @returns jquery selector.
 */
function getTableFromSectorId(sectorId) {
	return ($('#rdv-table-sector-' + sectorId) );
}

Number.prototype.format = function () {
	return this.toString().split(/(?=(?:\d{3})(?:\.|$))/g).join( " " );
};

/**
 * Get value of search param based on key.
 * @param {string} key of search param to retrun
 * @returns {string} value of search param.
 */
function getSearchParams(k) {
	var p = {};
	location.search.replace(/[?&]+([^=&]+)=([^&]*)/gi, function (s, k, v) { p[k] = v });

	return k ? p[k] : p;
}

/**
 * Get normalize string, replace accent
 * @param {string} original string
 * @returns {string} string without accents.
 */
function normalize(str) {

	var diacritics = [
		/[\300-\306]/g, /[\340-\346]/g,  // A, a
		/[\310-\313]/g, /[\350-\353]/g,  // E, e
		/[\314-\317]/g, /[\354-\357]/g,  // I, i
		/[\322-\330]/g, /[\362-\370]/g,  // O, o
		/[\331-\334]/g, /[\371-\374]/g,  // U, u
		/[\321]/g, /[\361]/g, // N, n
		/[\307]/g, /[\347]/g,  // C, c
		/[\355]/g, /[\375]/g, /[\377]/g // Y, y
	];

	var chars = ['A', 'a', 'E', 'e', 'I', 'i', 'O', 'o', 'U', 'u', 'N', 'n', 'C', 'c', 'Y', 'y'];

	if (str != null) {
		for (var i = 0; i < diacritics.length; i++) {
			str = str.replace(diacritics[i], chars[i]);
		}
		return str.toUpperCase();

	} else {
		return str;
	}
}

/**
 * Animates an item with a pulsate. Mainly used for the date pickers.
 * @param {String} item Item for which we'd like to have to make a pulsate animation.
 * @param {string} speed Speed (ms) at which we would like the pulse animation to go at.
 */
function pulsateItem (item, speed) {
	if (!speed) {
		speed = 500;
	}

	$(item).pulsate({
		color: "#67809F",
		repeat: false,
		speed: speed,
		glow: false
	});
}

/**
 * Array that contains the days name in short format (first 3 letters).
 * Last element of the array is the `holiday` name.
 * Used in the `Base Schedule` section in the clinic `Configuration` section.
 */
var SHORT_DAY_NAMES = [
	'sun',
	'mon',
	'tue',
	'wed',
	'thu',
	'fri',
	'sat',
	'holiday'
];

/**
 * Removes matching items from array based on value.
 *
 * @param {Array} array	An array.
 * @param {any} item Item to be removed from the array.
 */
function arrayRemove(arr, item) {
	return arr.filter(function (ele) {
		return ele != item;
	});
}

/**
 * Array.prototype.chunk, split array in chunck.
 * @param {number} chunk.
 */
Object.defineProperty(Array.prototype, 'chunk', {
	value: function(chunkSize) {
		var result = [];
		for (var i = 0; i < this.length; i += chunkSize)
			result.push(this.slice(i, i + chunkSize));
		return result;
	}
});

/**
 * Converts a string to a boolean value.
 *
 * @param {string} string to convert.
 * @return {boolean} the converted value.
 */
function stringToBoolean(string) {
	if (!string) return false;

	switch (string.toLowerCase().trim()) {
		case 'true': case 'yes': case '1': return true;
		case 'false': case 'no': case '0': return false;
		default: return Boolean(string);
	}
}

/**
 * Converts a string to a localized boolean value.
 *
 * @param {string} string to convert.
 * @return {boolean} the converted value.
 */
function stringToLocalizedBoolean(string) {
	if (!string) return 'commonNo';

	switch (string.toString().toLowerCase().trim()) {
		case 'true':
		case 'yes':
		case '1':
			return 'commonYes';
		case 'false':
		case 'no':
		case '0':
		default:
			return 'commonNo';
	}
}

/**
 * Converts a csv data to json object.
 *
 * @param {string} csvData to convert.
 * @param {string} delimiter.
 * @return {string} converted value to json.
 */
function CSVToJSON(csvData, delimiter) {

	function CSVToArray(csvData, delimiter) {
		delimiter = (delimiter || ",");
		var pattern = new RegExp((
			"(\\" + delimiter + "|\\r?\\n|\\r|^)" +
			"(?:\"([^\"]*(?:\"\"[^\"]*)*)\"|" +
			"([^\"\\" + delimiter + "\\r\\n]*))"), "gi");
		var data = [[]];
		var matches = null;
		while (matches = pattern.exec(csvData)) {
			var matchedDelimiter = matches[1];
			if (matchedDelimiter.length && (matchedDelimiter != delimiter)) {
				data.push([]);
			}
			if (matches[2]) {
				var matchedDelimiter = matches[2].replace(
					new RegExp("\"\"", "g"), "\"");
			} else {
				var matchedDelimiter = matches[3];
			}
			data[data.length - 1].push(matchedDelimiter);
		}
		return (data);
	}

	var data = CSVToArray(csvData, delimiter);
	var objData = [];
	for (var i = 1; i < data.length; i++) {
		objData[i - 1] = {};
		for (var k = 0; k < data[0].length && k < data[i].length; k++) {
			var key = data[0][k];
			objData[i - 1][key] = data[i][k]
		}
	}
	var jsonData = JSON.stringify(objData);
	jsonData = jsonData.replace(/},/g, "},\r\n");
	return jsonData;
}

/**
 * Compute the edit distance between the two given strings
 *
 * @param {String} a First given string.
 * @param {String} b Second given string.
 * @param {Boolean} hasPercent Number False | percentage true.
 * @return {Number} Match number|percentage.
 */
LevenshteinDistance =  function(a, b, hasPercent){
	hasPercent = (hasPercent == undefined) ? true : false;
	if(a.length == 0) return b.length;
	if(b.length == 0) return a.length;

	var matrix = [];

	// increment along the first column of each row
	var i;
	for(i = 0; i <= b.length; i++){
		matrix[i] = [i];
	}

	// increment each column in the first row
	var j;
	for(j = 0; j <= a.length; j++){
		matrix[0][j] = j;
	}

	// Fill in the rest of the matrix
	for(i = 1; i <= b.length; i++){
		for(j = 1; j <= a.length; j++){
			if(b.charAt(i-1) == a.charAt(j-1)){
				matrix[i][j] = matrix[i-1][j-1];
			} else {
				matrix[i][j] = Math.min(matrix[i-1][j-1] + 1, // substitution
					Math.min(matrix[i][j-1] + 1, // insertion
						matrix[i-1][j] + 1)); // deletion
			}
		}
	}

	if (hasPercent){
		//result in percentage
		return (1 - matrix[b.length][a.length]/Math.max(a.length, b.length));
	} else {
		return matrix[b.length][a.length];
	}
};

/**
 * Compute deep equality between two objects
 *
 * @param {Object} a First given object.
 * @param {Object} b Second given object.
 * @return {Boolean} objects deep match.
 */
function deepEqual(a, b) {
	if( (typeof a == 'object' && a != null) &&
		(typeof b == 'object' && b != null) )
	{
		var count = [0,0];
		for( var key in a) count[0]++;
		for( var key in b) count[1]++;
		if( count[0]-count[1] != 0) {return false;}
		for( var key in a)
		{
			if(!(key in b) || !deepEqual(a[key],b[key])) {return false;}
		}
		for( var key in b)
		{
			if(!(key in a) || !deepEqual(b[key],a[key])) {return false;}
		}
		return true;
	}
	else
	{
		return a === b;
	}
}


/**
 * Compute intersection two arrays
 *
 * @param {Array} a First given array.
 * @param {Array} b Second given array.
 * @return {Array} intersection.
 */
getArraysIntersection = function (a, b) {
	return a.filter(function (item) { return b.indexOf(item) !== -1; });
}

/**
 * Compute equality between two arrays
 *
 * @param {Array} a First given array.
 * @param {Array} b Second given array.
 * @return {Boolean} arrays match.
 */
function arraysEqual(a, b) {
	if (a === b) return true;
	if (a == null || b == null) return false;
	if (a.length !== b.length) return false;

	// If you don't care about the order of the elements inside
	// the array, you should sort both arrays here.
	// Please note that calling sort on an array will modify that array.
	// you might want to clone your array first.

	//clone
	var cloneA = a.slice(0);
	var cloneB = b.slice(0);

	//sort
	cloneA.sort();
	cloneB.sort();

	for (var i = 0; i < cloneA.length; ++i) {
		if (cloneA[i] !== cloneB[i]) return false;
	}
	return true;
}

/**
 * Is str startsWith word.
 *
 * @param {string} str to verify.
 * @param {string} word to verify.
 * @return {boolean} is str startsWith word.
 */
function startsWith(str, word) {
	return str.lastIndexOf(word, 0) === 0;
}

/**
 * Is str endsWith word.
 *
 * @param {string} str to verify.
 * @param {string} word to verify.
 * @return {boolean} is str endsWith word.
 */
function endsWith(str, word) {
	return str.indexOf(word, str.length - word.length) !== -1;
}

/**
 * toggle icon in search button.
 * @param {String} selector Search button's selector.
 */
function toggleSearchButtonSpinner(selector) {
	var $selector = $(selector);

	if ($selector.find('i').hasClass('fa-search')) {
		$selector.find('i').removeClass('fa-search').addClass('fa-spinner fa-spin');
	} else {
		$selector.find('i').removeClass('fa-spinner fa-spin').addClass('fa-search');
	}
}

/**
 * Copy text to clipboard (called from trusted events).
 *
 * @param {string} text to copy.
 * @param {selector} context, where to insert dummy textField.
 */
function copytext(text, context) {
	var textField = document.createElement('textarea');
	textField.innerText = text;
	if (context) {
		context.parentNode.insertBefore(textField, context);
	} else {
		document.body.appendChild(textField);
	}
	textField.select();
	textField.focus();
	document.execCommand('copy');
	textField.parentNode.removeChild(textField);
}

/**
 * make a string of len times the char.
 *
 * @param {number} len .
 * @param {string} char.
 * @return {string} char * len.
 */
function makeString(len, char) {
	return Array.prototype.join.call({length: (len || -1) + 1}, char || 'x');
}

/**
 * Get the default schedule at clinic creation
 *
 * @return {Object} schedule.
 */
getDefaultSchedule = function() {
	return {
		"hours": {
			"mon": {
				"open": 480,
				"close": 1200
			},
			"tue": {
				"open": 480,
				"close": 1200
			},
			"wed": {
				"open": 480,
				"close": 1200
			},
			"thu": {
				"open": 480,
				"close": 1200
			},
			"fri": {
				"open": 480,
				"close": 1200
			},
			"sat": {
				"open": 480,
				"close": 1200
			},
			"sun": {
				"open": 480,
				"close": 1200
			},
			"holiday": {
				"open": 480,
				"close": 1200
			}
		},
		"blockedHours": {
			"mon": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"tue": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"wed": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"thu": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"fri": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"sat": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"sun": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"holiday": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440]
		},
		"openSlotAgreementAmount": {
			"mon": 0,
			"tue": 0,
			"wed": 0,
			"thu": 0,
			"fri": 0,
			"sat": 0,
			"sun": 0,
			"holiday": 0
		},
		"patientLimit": {
			"mon": 999,
			"tue": 999,
			"wed": 999,
			"thu": 999,
			"fri": 999,
			"sat": 999,
			"sun": 999,
			"holiday": 999
		},
		"unknownPatientLimit": {
			"mon": 999,
			"tue": 999,
			"wed": 999,
			"thu": 999,
			"fri": 999,
			"sat": 999,
			"sun": 999,
			"holiday": 999
		}
	}
}

//Enums
var continentCodeDict = {
	"AF": "Africa",
	"AN": "Antarctica",
	"AS": "Asia",
	"EU": "Europe",
	"NA": "North America",
	"SA": "South America",
	"OC": "Oceania"
}

var countryCodeDict = {
	"AD": "Europe",
	"AE": "Asia",
	"AF": "Asia",
	"AG": "North America",
	"AI": "North America",
	"AL": "Europe",
	"AM": "Asia",
	"AN": "North America",
	"AO": "Africa",
	"AQ": "Antarctica",
	"AR": "South America",
	"AS": "Australia",
	"AT": "Europe",
	"AU": "Australia",
	"AW": "North America",
	"AZ": "Asia",
	"BA": "Europe",
	"BB": "North America",
	"BD": "Asia",
	"BE": "Europe",
	"BF": "Africa",
	"BG": "Europe",
	"BH": "Asia",
	"BI": "Africa",
	"BJ": "Africa",
	"BM": "North America",
	"BN": "Asia",
	"BO": "South America",
	"BR": "South America",
	"BS": "North America",
	"BT": "Asia",
	"BW": "Africa",
	"BY": "Europe",
	"BZ": "North America",
	"CA": "North America",
	"CC": "Asia",
	"CD": "Africa",
	"CF": "Africa",
	"CG": "Africa",
	"CH": "Europe",
	"CI": "Africa",
	"CK": "Australia",
	"CL": "South America",
	"CM": "Africa",
	"CN": "Asia",
	"CO": "South America",
	"CR": "North America",
	"CU": "North America",
	"CV": "Africa",
	"CX": "Asia",
	"CY": "Asia",
	"CZ": "Europe",
	"DE": "Europe",
	"DJ": "Africa",
	"DK": "Europe",
	"DM": "North America",
	"DO": "North America",
	"DZ": "Africa",
	"EC": "South America",
	"EE": "Europe",
	"EG": "Africa",
	"EH": "Africa",
	"ER": "Africa",
	"ES": "Europe",
	"ET": "Africa",
	"FI": "Europe",
	"FJ": "Australia",
	"FK": "South America",
	"FM": "Australia",
	"FO": "Europe",
	"FR": "Europe",
	"GA": "Africa",
	"GB": "Europe",
	"GD": "North America",
	"GE": "Asia",
	"GF": "South America",
	"GG": "Europe",
	"GH": "Africa",
	"GI": "Europe",
	"GL": "North America",
	"GM": "Africa",
	"GN": "Africa",
	"GP": "North America",
	"GQ": "Africa",
	"GR": "Europe",
	"GS": "Antarctica",
	"GT": "North America",
	"GU": "Australia",
	"GW": "Africa",
	"GY": "South America",
	"HK": "Asia",
	"HN": "North America",
	"HR": "Europe",
	"HT": "North America",
	"HU": "Europe",
	"ID": "Asia",
	"IE": "Europe",
	"IL": "Asia",
	"IM": "Europe",
	"IN": "Asia",
	"IO": "Asia",
	"IQ": "Asia",
	"IR": "Asia",
	"IS": "Europe",
	"IT": "Europe",
	"JE": "Europe",
	"JM": "North America",
	"JO": "Asia",
	"JP": "Asia",
	"KE": "Africa",
	"KG": "Asia",
	"KH": "Asia",
	"KI": "Australia",
	"KM": "Africa",
	"KN": "North America",
	"KP": "Asia",
	"KR": "Asia",
	"KW": "Asia",
	"KY": "North America",
	"KZ": "Asia",
	"LA": "Asia",
	"LB": "Asia",
	"LC": "North America",
	"LI": "Europe",
	"LK": "Asia",
	"LR": "Africa",
	"LS": "Africa",
	"LT": "Europe",
	"LU": "Europe",
	"LV": "Europe",
	"LY": "Africa",
	"MA": "Africa",
	"MC": "Europe",
	"MD": "Europe",
	"ME": "Europe",
	"MG": "Africa",
	"MH": "Australia",
	"MK": "Europe",
	"ML": "Africa",
	"MM": "Asia",
	"MN": "Asia",
	"MO": "Asia",
	"MP": "Australia",
	"MQ": "North America",
	"MR": "Africa",
	"MS": "North America",
	"MT": "Europe",
	"MU": "Africa",
	"MV": "Asia",
	"MW": "Africa",
	"MX": "North America",
	"MY": "Asia",
	"MZ": "Africa",
	"NA": "Africa",
	"NC": "Australia",
	"NE": "Africa",
	"NF": "Australia",
	"NG": "Africa",
	"NI": "North America",
	"NL": "Europe",
	"NO": "Europe",
	"NP": "Asia",
	"NR": "Australia",
	"NU": "Australia",
	"NZ": "Australia",
	"OM": "Asia",
	"PA": "North America",
	"PE": "South America",
	"PF": "Australia",
	"PG": "Australia",
	"PH": "Asia",
	"PK": "Asia",
	"PL": "Europe",
	"PM": "North America",
	"PN": "Australia",
	"PR": "North America",
	"PS": "Asia",
	"PT": "Europe",
	"PW": "Australia",
	"PY": "South America",
	"QA": "Asia",
	"RE": "Africa",
	"RO": "Europe",
	"RS": "Europe",
	"RU": "Europe",
	"RW": "Africa",
	"SA": "Asia",
	"SB": "Australia",
	"SC": "Africa",
	"SD": "Africa",
	"SE": "Europe",
	"SG": "Asia",
	"SH": "Africa",
	"SI": "Europe",
	"SJ": "Europe",
	"SK": "Europe",
	"SL": "Africa",
	"SM": "Europe",
	"SN": "Africa",
	"SO": "Africa",
	"SR": "South America",
	"ST": "Africa",
	"SV": "North America",
	"SY": "Asia",
	"SZ": "Africa",
	"TC": "North America",
	"TD": "Africa",
	"TF": "Antarctica",
	"TG": "Africa",
	"TH": "Asia",
	"TJ": "Asia",
	"TK": "Australia",
	"TM": "Asia",
	"TN": "Africa",
	"TO": "Australia",
	"TR": "Asia",
	"TT": "North America",
	"TV": "Australia",
	"TW": "Asia",
	"TZ": "Africa",
	"UA": "Europe",
	"UG": "Africa",
	"US": "North America",
	"UY": "South America",
	"UZ": "Asia",
	"VC": "North America",
	"VE": "South America",
	"VG": "North America",
	"VI": "North America",
	"VN": "Asia",
	"VU": "Australia",
	"WF": "Australia",
	"WS": "Australia",
	"YE": "Asia",
	"YT": "Africa",
	"ZA": "Africa",
	"ZM": "Africa",
	"ZW": "Africa"
};
