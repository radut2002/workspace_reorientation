'use strict';

module.exports = {

  // Sets deleted property for all users.
  up(db, next) {

    db.collection('users').updateMany({}, { $set: { deleted: false}}, next);

  },

  // Unsets deleted property for all users.
  down(db, next) {

    db.collection('users').updateMany({}, { $unset: { deleted: 0 }}, next);

  }

};

