'use strict';
var async = require('async');

//logic of places for ciusss Nord-de-l'ile-de-montreal
function getHierarchieForPlace(placeId){
    switch(placeId) {
        case "01":
            return {parentPlaces:["12"], childPlaces:["02", "03", "04"]};
        case "02":
            return {parentPlaces:["01"], childPlaces:[]};
        case "03":
            return {parentPlaces:["01"], childPlaces:[]};
        case "04":
            return {parentPlaces:["01"], childPlaces:[]};
        case "05":
            return {parentPlaces:["12"], childPlaces:["06", "07", "08"]};
        case "06":
            return {parentPlaces:["05"], childPlaces:[]};
        case "07":
            return {parentPlaces:["05"], childPlaces:[]};
        case "08":
            return {parentPlaces:["05"], childPlaces:[]};
        case "09":
            return {parentPlaces:["12"], childPlaces:["10", "11", "13"]};
        case "10":
            return {parentPlaces:["09"], childPlaces:[]};
        case "11":
            return {parentPlaces:["09"], childPlaces:[]};
        case "12":
            return {parentPlaces:[], childPlaces:["01", "05", "09"]};
        case "13":
            return {parentPlaces:["09"], childPlaces:[]};
        case "20":
            return {parentPlaces:[], childPlaces:["21"]};
        case "21":
            return {parentPlaces:["20"], childPlaces:["22", "23", "06", "11", "24" ,"25", "41", "42", "43", "44"]};
        default:
			return {parentPlaces:["21"], childPlaces:[]};
    }
}

module.exports = {
  up: function (db, next) {
      async.waterfall([
          function getAllPlacesId(callback) {
                const cursor = db.collection('places').find({}, { 'placeId': 1, "_id": 0 });

                cursor.toArray().then(places => callback(null, places));
          },
          function updatePlaces(places, callback){
              var i = 0;
              async.whilst(
                  function () {
                      return (i < places.length);
                  },
                  function (callback){
                      var forUpdate = getHierarchieForPlace(places[i].placeId);
                      db.collection('places').update(
                          { placeId : {$eq: places[i].placeId }},
                          { $set: { 'parentPlaces': forUpdate.parentPlaces , 'childPlaces': forUpdate.childPlaces } },
                          { upsert: false, strict: false },
                          callback
                      );
                      i++;
                  },
                  function(error, n){
                      // /quand le while est terminé
                      callback(error, n);
                  }
              );
          }
      ], function (error, results) {
          next(error);
      });
  },
  down: function (db, next) {
      db.collection('places').update(
          {},
          { $unset: { 'parentPlaces': '' , 'childPlaces': '' } },
          { multi: true, strict: false },
          next
      );
  }
};
