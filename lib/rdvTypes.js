/** Rendez-vous types (various appointment types). */
const RDV_TYPES = {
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
};
module.exports.RDV_TYPES = RDV_TYPES;

/**
 * Determines wether a given appointment type is part of the _Phone_ category.
 * 
 * @method isPhoneRdvType
 * @param {String} type An appointment type. Should be a value of the `RDV_TYPES` enum.
 * @returns {Boolean} Wether the appointment type is a phone one or not.
 */
module.exports.isPhoneRdvType = (type) => {
	return (
		type === RDV_TYPES.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE ||
		type === RDV_TYPES.PHONE_AT_TIME_OF_APPOINTMENT ||
		type === RDV_TYPES.PHONE_PERSONALIZED_INSTRUCTIONS
	);
}

/**
 * Determines wether a given appointment type has _Personalized Instructions_.
 * Appointment types that have _Personalized Instructions_:
 * - `phonePersonalizedInstructions`
 * - `regularPersonalizedInstructions`
 * 
 * @method isPersonalizedInstructionsApptType
 * @param {String} type An appointment type. Should be a value of the `RDV_TYPES` enum.
 * @returns {Boolean} Wether the appointment type has personalized instructions or not.
 */
module.exports.isPersonalizedInstructionsApptType = (type) => {
	return (
		type === RDV_TYPES.REGULAR_PERSONALIZED_INSTRUCTIONS ||
		type === RDV_TYPES.PHONE_PERSONALIZED_INSTRUCTIONS
	);
}