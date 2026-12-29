/**
 * Front-end controller for the dashboard page.
 *
 * Requires a global `__chartConfig` variable with the following arrays:
 * - `ykeys` containing clinic IDs.
 * - `labels` containing clinic names
 * - `lineColors` containing clinic colors.
 * Requires a global `__userRole` variable
 * Items at the same index (accross arrays) refer to the same clinic.
 * Requires a global `__i18n` object
 */
var DashboardController = function (chartConfig) {

	/** jQuery selector for the Display Curret Week Stats. */
	var displayCurrentWeekStatsSelector = '#display-current-week-stats';

	/** jQuery selector for the Display Curret Month Stats. */
	var displayCurrentMonthStatsSelector = '#display-current-month-stats';

	/** jQuery selector for the Display Last Month Stats. */
	var displayLastMonthStatsSelector = '#display-last-month-stats';

	/** jQuery selector for the Display Last Twelve Months Stats. */
	var displayLastTwelveMonthsStatsSelector = '#display-last-12-months-stats';

	/** jQuery selector for the CIUSSS total appointment count. */
	var ciusssRdvCountSelector = "#ciusss-rdv-count";

	/** jQuery selector for the CIUSSS partner clinics appointment count. */
	var ciusssClinicsRdvCountSelector = "#ciusss-clinics-rdv-count";

	/** jQuery selector for the CIUSSS external appointment count. */
	var ciusssExternalRdvCountSelector = "#ciusss-external-rdv-count";

	/** jQuery selector for the CIUSSS professional health partner appointment count. */
	var ciusssProfessionalPartnerRdvCountSelector = "#ciusss-pp-rdv-count";

	/** jQuery selector for the total of all appointments. */
	var allRdvCountSelector = "#all-rdv-count";

	/** jQuery selector for all clinics appointment count. */
	var allClinicsRdvCountSelector = '#all-clinics-rdv-count';

	/** jQuery selector for all external system appointment count. */
	var allExternalRdvCountSelector = '#all-external-rdv-count';

	/** jQuery selector for all professional health partner appointment count. */
	var allProfessionalPartnerRdvCountSelector = '#all-pp-rdv-count';

	/** jQuery selector for the `CISSS` etablissements container portlet. */
	var cisssContainerPortletTitleSelector = '#cisss-container .portlet .portlet-title';

	/** jQuery selector for the `ALL` etablissements container portlet. */
	var allContainerPortletTitleSelector = '#all-container .portlet .portlet-title';

	var STATS_RANGE = {
		WEEK: 'week',
		MONTH: 'month',
		LAST_MONTH: 'lastMonth',
		YEAR: 'year'
	};

	setInterval(function () {
		refreshStats(false);
	}, 900000); //every 15 minutes (15min * 60 sec * 1000ms) = 900000

	/** 
	 * Adds click handler to range selectors. 
	 */
	function handleRangeSelectors() {
		$(displayCurrentWeekStatsSelector).click(function () {
			$(displayCurrentWeekStatsSelector).addClass('active');
			$(displayCurrentMonthStatsSelector).removeClass('active');
			$(displayLastMonthStatsSelector).removeClass('active');
			$(displayLastTwelveMonthsStatsSelector).removeClass('active');
			loadStats(STATS_RANGE.WEEK);
		});
		$(displayCurrentMonthStatsSelector).click(function () {
			$(displayCurrentMonthStatsSelector).addClass('active');
			$(displayCurrentWeekStatsSelector).removeClass('active');
			$(displayLastMonthStatsSelector).removeClass('active');
			$(displayLastTwelveMonthsStatsSelector).removeClass('active');
			loadStats(STATS_RANGE.MONTH);
		});
		$(displayLastMonthStatsSelector).click(function () {
			$(displayLastMonthStatsSelector).addClass('active');
			$(displayCurrentWeekStatsSelector).removeClass('active');
			$(displayCurrentMonthStatsSelector).removeClass('active');
			$(displayLastTwelveMonthsStatsSelector).removeClass('active');
			loadStats(STATS_RANGE.LAST_MONTH);
		});
		$(displayLastTwelveMonthsStatsSelector).click(function () {
			$(displayLastTwelveMonthsStatsSelector).addClass('active');
			$(displayCurrentWeekStatsSelector).removeClass('active');
			$(displayCurrentMonthStatsSelector).removeClass('active');
			$(displayLastMonthStatsSelector).removeClass('active');
			loadStats(STATS_RANGE.YEAR);
		});
	}

	/**
	 * Fetches statistics (numbers and graphs) for the specified range (period) and displays them.
	 * @param {String} range Desired range. Supported are `week` and `year`.
	 */
	function loadStats(range) {
		if (!range) {
			range = STATS_RANGE.WEEK;
		}

		// Fetch numeric statistics for requested range..
		$.ajax({
			method: 'GET',
			url: '/stats/' + range,
			cache: false,
			success: function (data) {
				$('.clinic-rdv-count').html('0');

				var stats = data.stats;
				for (var clinicId in stats) {
					if (stats.hasOwnProperty(clinicId)) {
						$('#clinic-' + clinicId + '-rdv-count').html(stats[clinicId]);
					}
				}

				$('#stats-date-from').html(moment(data.from).format(dateFormat[__i18n.locale].longDateFormatWithoutArticle));
				$('#stats-date-to').html(moment(data.to).format(dateFormat[__i18n.locale].longDateFormatWithoutArticle));
				$('#total-rdv-count').html(data.total);
			},
			error: function () {
				$('.clinic-rdv-count').html('&mdash;');
				toastr.error(
					__i18n.communicationError + ' ' + __i18n.unableToFetchStats,
					__i18n.errorTitle
				);
			}
		});

		// Fetch graphical statistics for requested range.
		$.ajax({
			method: 'GET',
			url: '/graphStats/' + range,
			cache: false,
			success: function (data) {
				$('.morris-chart').hide();
				var chartId = range + '-chart'
				$('#' + chartId).empty().show();
				buildGraph(chartId, data, range);
			},
			error: function () {
				$('.morris-chart').hide();
				toastr.error(
					__i18n.communicationError + ' ' + __i18n.unableToFetchGraph,
					__i18n.errorTitle
				);
			}
		});
	}

	function buildGraph(elementId, graphPayload, range) {
		var localizedDateFormat = dateFormat[__i18n.locale];

		Morris.Area({
			element: elementId,
			data: graphPayload.stats,
			xkey: 'x',
			ykeys: chartConfig.ykeys,
			labels: chartConfig.labels,
			lineColors: chartConfig.lineColors,
			lineWidth: 3,
			pointSize: 4,
			// Making sure ymax is a multiple of 4 ensures labels will be integers (no decimals).
			ymax: Math.max(Math.ceil(graphPayload.max / 4) * 4, 4),
			ymin: 0,
			hideHover: 'auto',
			parseTime: false,
			xLabelFormat: function (x) {
				if (range === STATS_RANGE.MONTH || range === STATS_RANGE.LAST_MONTH) {
					return moment(x.label, 'GGGG-WW').format(localizedDateFormat.groupedByWeek);
				} else {
					return moment(x.label).format(dashboardGraphPeriodFormat[range]);
				}
			},
			behaveLikeLine: true,
			axes: true,
			grid: false,
			fillOpacity: 0,
			resize: true,
			padding: 50,
		});
	}

	/**
	 * Refreshes stats.
	 * 
	 * @param {Boolean} isInit Will be true on first call (on init). Will be false for all the other calls.
	 */
	function refreshStats(isInit) {
		loadTotal(isInit, true); // All rdvs for all ciusss/cissss.

		if (__userRole !== 'admin') {
			loadTotal(isInit); 	// All rdvs for user ciusss/cissss.
		}

		loadStats();
	}

	/**
	 * Ensures the height of the `CISSS` box and the height of the `ALL` box are the same.
	 */
	function _ensureHeightOk() {
		var cisssHeight = $(cisssContainerPortletTitleSelector).height();
		var allHeight = $(allContainerPortletTitleSelector).height();

		if (cisssHeight > allHeight) {
			$(allContainerPortletTitleSelector).height(cisssHeight);
		} else if (allHeight > cisssHeight) {
			$(cisssContainerPortletTitleSelector).height(allHeight);
		}
	}

	/**
	 * Calls the BE to get data and displays it.
	 * 
	 * @param {Boolean} isInit Will be true on first call (on init), false for all the other calls.
	 * @param {Boolean} isAllEtablissement Will be true if we want stats for all the etablissements, false if not.
	 */
	function loadTotal(isInit, isAllEtablissement) {
		var range = 'forever';
		var param = isAllEtablissement ? '?total=1' : '';
		var options = { useEasing: true, separator: ' ' };
		var sFunc = function (data) {
			if (isAllEtablissement) {
				if (isInit) {
					$(allRdvCountSelector).html(data.total.format());
					$(allClinicsRdvCountSelector).html(data.partnerClinicsTotal.format());
					$(allExternalRdvCountSelector).html(data.externalSystemsTotal.format());

					if (__isInPartnerMode) {
						$(allProfessionalPartnerRdvCountSelector).html(data.professionalPartnerTotal.format());
					}
				} else {
					animeCounter(allRdvCountSelector, data.total, options);
					animeCounter(allClinicsRdvCountSelector, data.partnerClinicsTotal, options);
					animeCounter(allExternalRdvCountSelector, data.externalSystemsTotal, options);
					animeCounter(allProfessionalPartnerRdvCountSelector, data.professionalPartnerTotal, options);
				}
			} else {
				if (isInit) {
					$(ciusssRdvCountSelector).html(data.total.format());
					$(ciusssClinicsRdvCountSelector).html(data.partnerClinicsTotal.format());
					$(ciusssExternalRdvCountSelector).html(data.externalSystemsTotal.format());
					$(ciusssProfessionalPartnerRdvCountSelector).html(data.professionalPartnerTotal.format());
				} else {
					animeCounter(ciusssRdvCountSelector, data.total, options);
					animeCounter(ciusssClinicsRdvCountSelector, data.partnerClinicsTotal, options);
					animeCounter(ciusssExternalRdvCountSelector, data.externalSystemsTotal, options);

					if (__isInPartnerMode) {
						animeCounter(ciusssProfessionalPartnerRdvCountSelector, data.professionalPartnerTotal, options);
					}
				}
			}

			_ensureHeightOk();
		}
		var fFunc = function (xhr) {
			if (xhr.status !== 401) {
				if (isAllEtablissement) {
					$(allRdvCountSelector).html('&mdash;');
				}

				$(ciusssRdvCountSelector).html('&mdash;');
			}
		}

		StatsService.getStats(range, param, sFunc, fFunc);
	}

	/**
	 * Changes the value of a given selector by animating it from it's old value to it's new value.
	 * 
	 * @param {String} selector Item for which we want an animated counter.
	 * @param {Number} endValue The new value.
	 * @param {Object} options Additionnal options for the counter.
	 */
	function animeCounter(selector, endValue, options) {
		var startValue = parseInt($(selector).text().replace(' ', ''));
		selector = selector.split('#')[1];
		var counter = new CountUp(selector, startValue, endValue, 0, 3, options);

		if (!counter.error) {
			counter.start();
		} else {
			console.error(counter.error);
		}
	}

	return {
		init: function () {
			handleRangeSelectors();
			refreshStats(true);
		}
	};

}(__chartConfig);

jQuery(document).ready(function () {
	DashboardController.init();
});
