'use strict';

module.exports = {

  // Make "reports" documents only live for 5 minutes.
  up(db, next) {
    db.collection('reports').createIndex({ 'generated': 1 }, { name: 'reportsTtl', expireAfterSeconds: 60 * 5 }, next);
  },

  down(db, next) {
    db.collection('reports').dropIndex('reportsTtl', next);
  }

};
