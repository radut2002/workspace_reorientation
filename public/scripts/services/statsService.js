'use strict';

/**
 * Script for the Stats calls (AJAX call).
 */
var StatsService = function () {
	/*
		GET
	*/


	/**
	 * Gets stats.
	 * 
	 * @param {string} range Needed range for the stats.
	 * @param {string} param Query param - must include the `?` in first position.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getStats(range, param, success, fail) {
        var uri = '/stats/' + range + (param ? param : '');

		_ajaxCall('GET', uri, {}, success, fail, false);
	}


	return {
		/* GET */
		getStats: _getStats,
	}
}();
