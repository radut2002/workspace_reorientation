'use strict';
var placeTypes = require('../../lib/placeTypes');

module.exports = {

	up: function (db, next) {
		db.collection('places').update(
			{placeType:  placeTypes.ciusss},
			{$set: {'sendEmail': false}},
			{strict: false},
			next
		);
	},

	down(db, next) {
		db.collection('places').update(
			{},
			{ $unset: { 'sendEmail': '' } },
			{ multi: true, strict: false },
			next
		);
	}

};