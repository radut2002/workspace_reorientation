'use strict';

module.exports = {

  up(db, next) {
	  db.collection('places').updateMany({}, {
		  $set: {
			  punctualOpenings: []
		  }
	  }, next);
  },

  down(db, next) {
	  db.collection('places').updateMany({}, {
		  $unset: {
			  punctualOpenings: ""
		  }
	  }, next);
  }
};