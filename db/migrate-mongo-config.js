'use strict';

// In this file you can configure migrate-mongo
require('dotenv').config({path: '../.env'});

var dbScheme = process.env.DB_SCHEME;
if (!dbScheme || dbScheme ===''){
	dbScheme = 'mongodb';
}

module.exports = {
    mongodb: {
        url: dbScheme + '://' +  process.env.DB_USER + ":" + process.env.DB_PASSWORD + process.env.DB_URI,
        databaseName: process.env.DB_DATABASENAME,
        // uncomment and edit to specify Mongo client connect options (eg. increase the timeouts)
        // see https://mongodb.github.io/node-mongodb-native/2.2/api/MongoClient.html
        //
        //options: {
        //  connectTimeoutMS: 3600000, // 1 hour
        //  socketTimeoutMS: 3600000 // 1 hour
        //}
    },

    // The migrations dir, can be an relative or absolute path. Only edit this when really necessary.
    migrationsDir: 'migrations',

    // The mongodb collection where the applied changes are stored. Only edit this when really necessary.
    changelogCollectionName: 'migrations',

};
