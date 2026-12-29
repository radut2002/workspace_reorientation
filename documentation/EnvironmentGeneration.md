[TOC]

# Environment Generation (Scaffolding)

Quickly putting up a functional environment, with all the required _places_, _sectors_ and _users_ is a tedious and complex task. That is why an environment generator was developed. Continue reading for a quick tutorial of how to use it.

## Overview

The generator is a _NodeJs_ script which uses simple **configuration files** to **generate** whole working environments, complete with _places_ and _users_. The generated files can then be used to **import** the environment in a _MongoDB_ database.

It goes like this, when you quickly need a new environment for a super important demo (say in _Europe_), you:

 1. Write a configuration file
 2. Generate the environment
 3. Import it in a database
 4. Clean it up (eventually?)

## Configuration file

Here is a simple configuration file to get you started. Do not forget to remove any comments as they are not allowed in pure _JSON_; they are only included here for teaching purposes.

```javascript
{
  // Give a descriptive name to your environment. 
  // Not too long. Keep in mind it will be reused (by default) in place names.
  // Defaults to "Test" (eww!)
  "name": "Paris",

  // Pick a timezone for your environment. Use a valid timezone ID.
  // Defaults to "America/New_York"
  "timezone": "Europe/Paris",

  // Choose the default locale for the environment.
  // Defaults to "fr".
  "locale": "fr",

  // Pick a fake domain name for the generated users emails.
  // Generated users will have emails that combines their role, their place ID
  // and this value. eg. "agtclinic.50@logibec.com" 
  // Defaults to "logibec.com".
  "userDomain": "paris.logibec.com",

  // List the users that you want the generator to build users list for.
  // The generator will build a user of each role for each generated place.
  // Otherwise no user for that role and placeType is created.
  // `excludeRoles` still apply to the list.
  "users": [
    {
        // Role pick among: "gestEtablissement", "gestInstallation", "gestClinic",
        // "agtClinic", "infSearch", "infTriage".
        "role": "gestInstallation", 
        // Number of users for that role
        "nbr": 2, 
        // Role apply to that type of place (use for filtering list)
        "placeType": "hospital"
    }
],

  // List the role names that you do not want the generator to build users for.
  // Pick among: "gestEtablissement", "gestInstallation", "gestClinic",
  // "agtClinic", "infSearch", "infTriage".
  // Defaults to an empty array, i.e. the generator will build a user of each
  // role for each generated place.
  "excludeRoles": [],

  // This is an array of all the sectors you want in your environment.
  "sectors": [

    {
      // Mandatory sector unique ID.
      // Type: number
      "id": 100,

      // Optional Sector name.
      // Defaults to "<name> <index>", e.g. "Paris 1", "Paris 2".
      // Do not include the prefix "Sector"/"Secteur" as it will be added 
      // by the generator.
      "name": "Sud",

      // Optional list of clinics (IDs) that are part of the sector.
      // Defaults to all the clinics in the environment.
      "clinicIds": [ "110", "111" ]
    },

    // ...

  ],

  // An array of all the institutions (établissements) that 
  // you want in your environment.
  "institutions": [

    {
      // Mandatory place unique ID.
      // Type: string
      "placeId": "50",

      // Override any Place document property.
      // See the "Place Overrides" section below.
  
    },

    // ...

  ],

  // An array of all the hospitals you want in your environment
  "hospitals": [

    {
      // Mandatory place unique ID.
      // Type: string
      "placeId": "60",
      
      // Override any Place document property.
      // See the "Place Overrides" section below.

      // Suggested overrides: 
      // - address
      // - formattedAddress
      // - name
      // - sectorIds (sometimes)      
    },

    // ...

  ],

  // An array of all the clinics you want in your environment.
  "clinics": [

    {
      // Mandatory place unique ID.
      // Type: string
      "placeId": "70",
      
      // Override any Place document property.
      // See the "Place Overrides" section below.

      // Suggested overrides: 
      // - address
      // - formattedAddress
      // - phone
      // - name
    },

    // ...

  ]
}
```

### Place overrides

All the objects in the `institutions`, `hospitals` and `clinics` arrays of the configuration file define place documents in _Reorientation_'s schema. The only required property is `placeId` which needs to be a unique string in the target databases. Any other _Place_ property can be specified to override the generator's defaults.

Generated values are quite repetitive, not to say boring. Though each place gets a unique name, every hospital gets the same address and so do the clinics. To prevent the whole experience to feel sterile, there are some properties that _should always_ be overriden:

  - `address` and `formattedAddress`  
    **For hospitals and clinics**. Addresses appear in redirection tickets textually and are also used to generate maps and directions. Using realistic values for these properties will go a long way in creating a relatable experience for a potential client.

  - `phone`  
    **For clinics**. Phone numbers appear on redirection tickets. Use fake numbers in a format that make sense for the region.

  - `sectorIds`  
    **For Hospitals**. By default, every hospital gets every sector defined in `sectors`. Usefull override if you want to make some hospitals that have access to only a subset of all the sectors.

## Generate the Environment

To generate the environment, simply invoke the generator specifying the path to the configuration file.

The generator is located at `setup/generator/environment-generator.js`.

Lets pretend there is file named `sample.json` in the same folder as the generator itself, launching the following command from that same folder:

```
node environment-generator.js sample.json
```

will start the generation. Along the process, you will be prompted for one last piece of information, which we have chosen not to include in the confiugration file, the users' password. You will then have to confirm it. Every generated user will get the same password.

The result of the generation will be written in the `./generated` sub-folder. The repository is configured to exclude it from source control.

The product of the generation features many `.json` files, `import.bat` and `import.sh` scripts, a `remove.js` script, and a `summary.yml` file.

The `summary.yml` file gives a quick overview of all the generated objects. It is a good place to quickly access all of the users' emails.

The `.json` files are pure JSON collections of the objects that compose the generated environment.

The `import.bat`, `import.sh` and `remove.js` files are covered in the next sections.

## Import the Environment in a Database

The generated environment features `import.bat` and `import.sh` scripts that allows to easily import all the data in any _MongoDB_ database.

It accepts a single parameter which is a _URI_ string to pass to multiple `mongoimport` commands afterward. If omitted, the value used is `mongodb://localhost/reorientation-local`, which is perfect to load the data in a local developer _Reorientation_ database. Using various _URI_, local and remote computers can be targeted. They can also contain user credentials.

## Remove the Environment from a Database

If you ever decide that you don't need the environment anymore, and wish to completely remove if from a database where it was previously imported, well you're in luck, because there is a script for that.

This one comes in the form of a _Mongo_ script and is called `remove.js`. Pass it to a mongo client to remove every document related to the environment from the database.

For example, to clean your local database:

```
mongo reorientation-local remove.js
```

The script has all the IDs of all the objects hard-coded and a couple of `db.collection.remove` statements to clean everything up. Let's mention that caching collections, like `directions` and `static_maps`, are also cleared of all the elements that refers to the removed environment.
