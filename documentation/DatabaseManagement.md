# Database Management
Here are some instructions, tools and tips in order to manage the database.

## Terminology
In MongoDB, a few new terms are used for similar concepts to SQL:

* A "Table" is called a **Collection**
* A "Row" is called a **Document** (or BSON document)
* A "Column" is a **Field** of that document

## Access to cloud database instances
The application, once hosted on the cloud, have access to cloud databases without any problems. Unfortunatly, from Logibec offices, you cannot access to the databases or send any commands to it.

An alternative to this limitation (easiest/quickest for now) is to use a VM on Azure as a jumpbox.

There is already a VM set, called `reor-jumpbox` accessible. The credentials are available in the reorientation KeePass. MongoDB Community Server and MongoDB Compass are already installed on it, allowing you to execute commands from command shell anywhere.

**Important**: Remember to stop the VM after using it.

## Exporting and importing raw data
These are some basic commands useful to copy & paste raw data of full collections. Think of it as a partial database backup and rollback. 

Notes:

* The file ending of the file produced are important (as special characters in the database might break if the file is in the wrong format). Make sure you use directly the file produced by the command.
* The object id (`$oid`) will be the same if you import it somewhere else.
* Data within the generated files will be in json, but might not have commas (`,`) between documents in the collection.

### Exporting mecanism
Simple data export is possible with a similar command:
`TODO: ADD COMMAND HERE`

### Importing mecanism
Data import in the target database. Existing entries will be ignored.

`mongoimport --uri mongodb://local:localpassword@localhost:27017/reorientation-local --collection example -v --file data_example.json`

## Data creation script
In order to create new data "_the right way_", you need to create some scripts. Exporting/Importing is not the legit way to go on a new database.

See the Populate the database with some additional data in the [DatabaseSetup.md](./DatabaseSetup.md) documentation. Also take a look at the [environment generator](./EnvironmentGeneration.md).  More examples might be coming soon.

### Creating scripts for new clients
When a new client must be added in the system, we should create a data injection script to initiate the data. This mostly concern the `places` collection, as the users will register by themselves. 
For the establishment manager account, he will have to register to a child installation and we will manually set his `lieuPratique` to the CIUSSS's `placeId`.

Each client creation script goes into their respective `/setup/clients/{clientName}` directory. Their establishment, installations (hospitals) and clinics should all be set there.

The client will start a new batch of ids. For those `placeId`s, the proposed nomenclature is each `placeId` should be a 6 digit number, `XXYYZZ` where:

* `XX`: Is the establishment number.
* `YY`: Is the installation number.
* `ZZ`: Is the clinic number.

Ex of ids for the **second** client:
* CISSS/CIUSSS #, `placeId`: `020000`
* Installation #1 of this CIUSSS, `placeId`: `020100` 
* Installation #1 of this CIUSSS, `placeId`: `020200` 
* Clinic #1 of the first installation, `placeId`: `020101` 
* Clinic #2 of the first installation, `placeId`: `020102` 
* Clinic #1 of the second installation, `placeId`: `020201` 

That way, each clinic is linked to the installation, which is linked to the CIUSSS. It will be easier to remember and discuss. Of course, this corresponds to a **general indication of the state when they are initially introduced**, as we know a clinic could belong to many CIUSSS in the long term.
We assume an establishment will have less than 99 installations, and each installation will have less than 99 clinics upon the initial script.
Over 10 clients, the first digit will no longer be 0. Ex for the 12th CIUSSS, the first linked clinic of the 2nd installation: `120201`

_Special note: For clients which have only 1 location, for which the establishment and installation is in fact the same, we still technically need both an establishment and an installation in the system. Their names can lightly vary and their ids MUST be different._

## Migrations
Based on npm package «migrate-mongo» see github https://github.com/seppevs/migrate-mongo

See documentation of migrate-mongo on how to create a migration.

npm scripts «dbMigrations» : will execute any pending migrations scripts

npm scripts «dbMigrationsRevertLast» : will revert your last migration script

npm scripts «dbMigrationsStatus» : : will display the status of the migrations scripts

### Create new migration file
You need to be in the `db/` folder.
```
cd db/
```  
Run the command   
```
migrate-mongo create *name_of_your_file*
```