const mongoose = require('mongoose');
const AuditEvent = mongoose.model('Audit_event');

/**
 * Adds a new event in the DB.
 * @param {Object} reorAuditEvent
 * @param {Function} callback Callback's function
 */
function createAuditEvent(reorAuditEvent, callback) {
	const auditEvent = {
		userId: reorAuditEvent.user.email,
		networkAddress :reorAuditEvent.netAddress,
		timestamp: new Date(),
		action: reorAuditEvent.actionType,
		auditObjects: [{
			type: reorAuditEvent.objectType,
			reference: reorAuditEvent.reference,
			properties:  reorAuditEvent.properties.map(item => {
				return { type: item.propertyType, value: item.propertyValue };
			})
		}]
	};

	AuditEvent.create(auditEvent, (err, res) => callback(err, res));
}
module.exports.createAuditEvent = createAuditEvent;
