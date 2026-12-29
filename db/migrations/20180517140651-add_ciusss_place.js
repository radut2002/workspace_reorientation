'use strict';

module.exports = {
  up: function(db, next) {
    var etablissement = {
        name: "CIUSSS Nord-de-l'Île-de-Montréal",
        description: "CIUSSS du Nord-de-l'Île-de-Montréal",
        placeType: "ciusss",
        placeId: "12",
        pathologies: "all",
        hours: {},
        holidays: [],
        ponctualClosures: [],
        __v: 0
    };
    db.collection('places').replaceOne({"placeId":  etablissement.placeId}, etablissement, { upsert: true }, next);
  },
  down: function(db, next) {
    db.collection('places').remove({ placeId: "12" }, next);
  }
};