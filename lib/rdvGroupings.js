/** Various rendez-vous grouping strategies. */
const RDV_GROUPINGS = {
	/** Group rendez-vous by clinics. */
	CLINIC: 'clinic',

	/** Group rendez-vous by doctors. */
	DOCTOR: 'doctor',

	/** Group rendez-vous by days. */
	DAY: 'day',

	/** Group rendez-vous by weeks. */
	WEEK: 'week',

	/** Group rendez-vous by months. */
	MONTH: 'month',

	/** Group rendez-vous by appointment list. */
	APPOINTMENT_LIST: 'appointmentList',
}

module.exports = RDV_GROUPINGS;
