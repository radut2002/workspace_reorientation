'use strict';

module.exports = {

  up(db, next) {
	  db.collection('places').update({}, {
		  $set: {
			  ownPatientOnly: false
		  }
	  }, {
		  multi: true
	  }, next);
  },

  down(db, next) {
	  db.collection('places').update({}, {
		  $unset: {
			  ownPatientOnly: ""
		  }
	  }, {
		  multi: true
	  }, next);
    next();
  }

};