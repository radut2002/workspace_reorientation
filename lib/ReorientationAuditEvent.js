'use strict';

/**
 * Reorientation audit property.
 * 
 * @param {String} propertyType The type of the updated object
 * @param {Object} propertyValue The value of the updated object
 */
function ReorientationAuditProperty(propertyType, propertyValue){
	Object.defineProperties(this, {
		name: {
			value: 'ReorientationAuditProperty',
			writable: false
		},
		propertyType: {
			value: propertyType,
			writable: false
		},
		propertyValue: {
			value: propertyValue,
			writable: false
		}
	});
}
module.exports.ReorientationAuditProperty = ReorientationAuditProperty;

/**
 * Reorientation Audit Event object which is used to create an audit event (`AuditEventManager`).
 * 
 * @param {User} user The user which is making a change. Normally `req.session.user`.
 * @param {String} netAddress The user's ip address. Normally `req.ip`.
 * @param {String} actionType An action from the `AuditEventEnums.ACTION_TYPES`.
 * @param {String} objectType An object name from the `AuditEventEnums.OBJECT_TYPES`.
 * @param {String} reference Any reference for the modified object (ex: user's email, clinic's id, rdv's reference number, etc.).
 * @param {Array} properties Array of the modified properties.
 */
function ReorientationAuditEvent(user, netAddress, actionType, objectType, reference, properties) {
	Object.defineProperties(this, {
		name: {
			value: 'ReorientationAuditEvent',
			writable: false
		},
		user: {
			value: user,
			writable: false
		},
		netAddress: {
			value: netAddress,
			writable: false
		},
		actionType: {
			value: actionType,
			writable: false
		},
		objectType: {
			value: objectType,
			writable: false
		},
		reference: {
			value: reference,
			writable: false
		},
		properties:  {
			value: properties,
			writable: false
		},
	});
}
module.exports.ReorientationAuditEvent = ReorientationAuditEvent;

