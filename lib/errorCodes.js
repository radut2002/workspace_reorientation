
/**
 * Error codes.
 */
// NOTE Please, try to keep alphabetically sorted.
const errorCodes = {
	/** Rdv already taken. */
	AlreadyTaken: 'alreadyTaken',

	/**Patient limit reach in rdv for clinic. */
	AvailablePlannedHours: 'availablePlannedHours',

	/** Supplied password doesn't match. */
	BadPassword: 'badPassword',

	/** Generic bad request. */
	BadRequest: 'badRequest',

	/**Conflict in schedules for clinic. */
	ConflictWithSchedules: 'conflictWithSchedules',

	/** Something went wrong during a database operation. */
	DatabaseError: 'dbError',

	/** Specified user is deleted. */
	DeletedUser: 'deletedUser',

	/** Custom database error, duplicated key. */
	DuplicatedKey: 'duplicatedKey',

	/** Sending email error. */
	EmailError: 'emailError',

	/** Error while communicating with an external provider / system, e.g. SendGrid, api2pdf. */
	ExternalError: 'externalError',

	/** Forbidden access */
	Forbidden: 'forbidden',

	/** Specified role is forbidden for that user. */
	ForbiddenRoleChange: 'forbiddenRoleChange',

	/** Requested resource is no longer available. Corresponds to HTTP status 410. */
	Gone: 'Gone',

	/** Related place is not active. */
	InactivePlace: 'inactivePlace',

	/** User is not active. */
	InactiveUser: 'inactiveUser',

	/** Specified date range is not valid. */
	InvalidDateRange: 'invalidDateRange',

	/** A parameter in the request is invalid. */
	InvalidParameter: 'invalidParameter',

	/** Invalid stats range requested - Dashboard */
	InvalidStatsRange: 'InvalidStatsRange',

	/** Supplied session token is not valid. */
	InvalidSessionToken: 'invalidSessionToken',


	/** Unauthenticated request requires login. */
	LoginRequired: 'loginRequired',

	/** Unable to process request because we miss an address. */
	MissingAddress: 'missingAddress',

	/** Missing or invalid external API key (e.g. Google Maps). */
	MissingKey: 'MissingKey',

	/** Requested language could not be found. */
	MissingLanguage: 'missingLanguage',

	/** No plannedHours defined for clinic. */
	MissingPlannedHours: 'missingPlannedHours',

	/** No plannedHours or schedule defined for clinic. */
	MissingPlannedHoursOrSchedule: 'missingPlannedHoursOrSchedule',

	/** No schedule defined for date interval. */
	MissingSchedule: 'missingSchedule',

	/** Place License is not set. */
	NoLicenseSet: 'noLicenseSet',

	/** Specified user role was not change. */
	NoRoleChange: 'noRoleChange',

	/** Specified user role is not set. */
	NoRoleSet: 'noRoleSet',

	/** Specified complaint could not be found. */
	NoSuchComplaint: 'noSuchComplaint',

	/** Specified doctor could not be found. */
	NoSuchDoctor: 'noSuchDoctor',

	/** Specified language not found. */
	NoSuchLanguage: 'noSuchLanguage',

	/** Specified place could not be found. */
	NoSuchPlace: 'noSuchPlace',

	/** Specified rendez-vous could not be found. */
	NoSuchRendezVous: 'noSuchRendezVous',

	/** Specified report could not be found. */
	NoSuchReport: 'noSuchReport',

	/** Specified sector could not be found. */
	NoSuchSector: 'noSuchSector',

	/** Specified user could not be found. */
	NoSuchUser: 'noSuchUser',

	/** Specified clinic could not be found in configured sector. */
	NoSuchConfiguredSector: 'noSuchConfiguredSector',

	/** Pademic mode (env) is set to false. */
	PandemicDeactivated: 'pandemicDeactivated',

	/** When a user's password contains one or many REOR keywords. */
	PasswordContainsReorKeywords: 'passwordContainsReorKeywords',

	/** When a user's password contains one or many words from the user's email demain. */
	PasswordContainsEmailDomain: 'passwordContainsEmailDomain',

	/** When a user's password contains one or many user's email prefixes. */
	PasswordContainsEmailPrefix: 'passwordContainsEmailPrefix',

	/**Patient limit reach in rdv for clinic. */
	PatientLimitReach: 'patientLimitReach',

	/** When a user's password is part of the most common password list. */
	PasswordTooCommon: 'passwordTooCommon',

	/** Complaint is excluded, part of exclusion blocks. */
	PathologyIsExcluded: 'pathologyIsExcluded',

	/** Place is not registrable. */
	PlaceNotRegistrable: 'placeNotRegistrable',

	/** The status of an appointment has already been modified. */
	StatusAlreadyModified: 'statusAlreadyModified',

	/** When trying to add an appointment, but the time slot is no longer available. */
	TimeSlotUnavailable: 'timeSlotUnavailable',

	/** When trying to delete a user, but the user has more than 1 active place remaining. */
	TooManyActivePlaces: 'tooManyActivePlaces',

	/** Unable to delete item. */
	UnableToDelete: 'unableToDelete',

	/** Element is unavailable */
	Unavailable: 'unavailable',

	/** Custom error, partner doctor mode not available. */
	UnavailablePartnerDoctorMode: 'unavailablePartnerDoctorMode',

	/** Unspecified error. */
	Unspecified: 'Unspecified',

	/** Requested place does not support pandemic. */
	UnsupportedPandemicPlace: 'unsupportedPandemicPlace',

	/** Unable to activate user. */
	UserActivationFailure: 'userActivationFailure',

	/** Unable to deactivate user. */
	UserDeactivationFailure: 'userDeactivationFailure',

	/** Specified user account is locked. */
	UserLocked: 'userLocked',

	/** Specified user account is deleted. */
	UserAlreadyDeleted: 'userAlreadyDeleted',

	/** Specified user account need location selection. */
	UserLocationSelectionRequired: 'userLocationSelectionRequired',

	/** Specified place has wrong placeType. */
	WrongPlaceType: 'wrongPlaceType',

	/** Specified report has the wrong format. */
	WrongReportFormat: 'wrongReportFormat',

	/** Specified report has the wrong path. */
	WrongReportPath: 'wrongReportPath'
}
module.exports = errorCodes;
