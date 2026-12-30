# How to setup a local mongodb database
These instructions will allow you to install a local database of MongoDB, create the database/collections, set the login to auth to it and the first admin user to access the application (TransfertClinique). This is needed, as the application cannot contact a cloud database instance from your workstation (ports are blocked).

## Install mongodb
_(You need Win7+, 64bit. For Windows 7 users, you need an additionnal patch.)_
1. Download the MSI here: https://www.mongodb.com/download-center#community. Make sure you select the `Server community edition`.

2. Run the installer, using the desired location. **Save this installation path**.

3. Once completed, you will need to add the path in the system environment variables. Open the `Environment Variables` window (Winkey + break -> Advanced system settings -> Environment Variables...).

4. In the System variables bottom section, select the `Path` variable, and click `Edit...`.

5. Click `New`, then add the bin folder location, located inside the path you saved at step #2. It should look like this: 
`C:\[YOURPATH]\MongoDB\Server\3.6\bin`
Press Ok on every window.

You will now be able to execute the mongodb server (`mongod`) from any directory. The legacy `mongo` shell has been replaced by `mongosh`; install MongoDB Shell separately if it was not included with your MongoDB installation, and make sure it is on your `Path`.

## Creating your database
1. Choose a location where your database will be located. From this directory, open a command shell and run: `md data\db`
This will create the required folders to save the database. Copy this full path for next step.

2. Start a new command shell from anywhere. Start the mongodb server by using the following command:
`mongod --dbpath D:\DEV\databases\reorientation\local\data\db`
Where the `--dbpath` value is your full database location.
The server should now be up and running. Make sure you keep this shell alive.

3. Open a new command shell and navigate to the application code base, ideally in the `setup` folder. If you open it from somewhere else, make sure you adjust the paths to the scripts.

4. To create your new database and a connection user associated to it, type `mongosh reorientation-local db_connector_createUser.js`.

Note: At this stage, you will need to run the application against it in order for the database to self discover the collections. The database doesn't full exist until it contains collections within it. You can also create the database from Compass's UI, but you will need to supply a dummy collection and remove it after. 

## Application setup for the database

1. **EDIT** : These steps have been changed. The variables are now set via a `.env` file. Make sure you follow the application setup steps here: [How to setup the application](./ApplicationSetup.md)

2. From your application root folder, make sure your application is running. _(`npm start` for now)_ . This should sync up and create the collections.

3. You can now also open `MongoDB Compass Community` to view your database with a simple UI.



## Populate the database with some additional data

**Important:** Make sure you connected the application to the database you're working with and hit the application once. If you delete any collections, hit the application index page again. This will ensure that the indexes properties are properly set from the models (like field uniqueness for instance).

In order for the application to work in the current state, you will need at least one admin user and a few establishments set up.

_Scripts are located in the `/setup` folder. Run the commands from that folder, or make sure you adjust the script's path accordingly._

* To create the admin user, use: `mongosh reorientation-local db_users_createAdmin.js`
* To create establishments (hospitals and clinics), use: `mongosh reorientation-local db_places_createHospitalsAndClinics.js`
* To create complaints (the medical algorithm), use: `mongosh reorientation-local db_complaints_createMedicalAlgorithm.js`
* To create exclusion blocs (pathology exclusion bloc details), use: `mongosh reorientation-local db_exclusionBlocs_createExclusionBlocs.js`

You can use additional parameters with `mongosh` when not using the default database or port, like `--port 11111` for instance.

## Access the application
You need some basic data in order to connect within the app. An essential one is an `admin` user.

**EDIT: This method still works, be there is a script for it now. See the section above.**

1. Hit http://localhost:3000/ and register a new user, using similar informations:
email: admin@logibec.com
password:  admin
location: HSCM

2. Now your first account is created, but you will need to activate it within the database. Open Compass, and view your newly created document, from the collection `users`. _Note that these are the application's users, not the user for database access._

3. Change these fields then click on update in the bottom right:
```
activated: true
lieuPratique: "00"
role: "admin"
```

PS: In Compass, they seem to put extra spaces before the closing quote " in edit mode. It's weird when you modify data, but it's only an esthetical glitch. The value should be fine (without extra spaces) 

4. You can now login within the application as an administrator!

If you need generate test environments to play with or demo the application, take a look at the [environment generator](./EnvironmentGeneration.md).

## Other useful commands

If you type `mongosh`, it should open an interactive terminal to send commands to MongoDB. Here are a few usefull ones:

* Show all databases: `show dbs`
* Show the database currently connected to: `db`

You can also send commands directly to MongoDB.

* To delete the database: `mongosh reorientation-local --eval "db.dropDatabase();"`
* Get existing users for database access: `mongosh reorientation-local --eval "db.getUsers();"`
* Delete our usual user for database access: `mongosh reorientation-local --eval "db.dropUser('local');"`
* Delete all users for database access: `mongosh reorientation-local --eval "db.dropAllUsers();"`
