'use strict';

/**
 * Script for the Locked page.
 * Used in `/views/locked.pug`
 * Requires a `__displayUntil` variable containing the (millisecond) timestamp at which the
 * browser will be automatically redirected to the login/register page.
 */

var Locked = function () {

	var displayUntil = moment(__displayUntil);

	var timeSpan = $('#time-before-redirect');

	function onInterval() {
		var diff = displayUntil.diff(moment());
		if (diff < 0) diff = 0;

		timeSpan.text(moment.utc(diff).format('m:ss'));

		if (diff === 0) {
			location.href = '/loginRegister';
		}
	}

	return {
		init: function () {
			setInterval(onInterval, 1000);
			onInterval();
		}
	};

}();

Locked.init();
