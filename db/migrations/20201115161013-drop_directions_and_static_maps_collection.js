'use strict';
const async = require('async');

module.exports = {

  //empty directions and static_maps collection
  up(db, next) {
    async.parallel([
      (callback) => {
        db.collection('directions').deleteMany({}, callback);
      },
      (callback) => {
        db.collection('static_maps').deleteMany({}, callback);
      }
    ], next);
  },

  //down not possible
  down(db, next) {

  }
};
