'use strict';

module.exports = {

  up(db, next) {

    db.collection('exclusion_blocs').indexExists('name_1', (err, exists) => {
      if (err) return next(err);

      if (exists) {
        db.collection('exclusion_blocs').dropIndex('name_1', next);
      } else {
        next();
      }
    });

  },

  down(db, next) {
    db.collection('exclusion_blocs').createIndex(
      { 'name': 1},
      { name: 'name_1', unique: true },
      next
    );
  }

};
