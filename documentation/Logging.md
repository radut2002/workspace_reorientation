# Logging
Here is an overview of various details regarding logging for the application.

## What is used
For application level: [winston](https://www.npmjs.com/package/winston)

For http requests: [express-winston](https://www.npmjs.com/package/winston-express)

## What is logged
Every http request are logged, except those requesting the `/assets` and `/images` folders.

A few elements on the applicative level are also logged, like connections, role attributions, role validations for each access, errors, etc.

The new logging has been introduced, but there would still be some elements missing in the logs that need to be logged. There is also missing error payloads uppon propagation to superior layers within the app. This will be an iterative work.

There is also no auditing system for now.

## How and Where is it logged
The express part is set up in `app.js`, as a middleware that intercepts every requests.

The application logs and Winston configuration is located in `/config/log.js`.

All logs are output in the console with their respective colors, and also in a log file: `/logs/reorientation.log`. Max size is set to 10mb, where if reached a new file is created (not tested yet, but according to documentation). Note that the presence of a `/logs` folder at the root is essential for the logger to work and to prevent an application crash.

This might need adjustment on Heroku, as creating a file might be restricted. Thus, an extra transport layer might need to be set to send logs to an external service. 

## How to log within the code
There is 3 levels:
* `Info` _(in green)_: General informations. This is the most common.
* `Warning` _(in yellow)_: Sensible information or important warnings. Can also include self handled non critical errors.
* `Error` _(in red)_: When things aren't working as they are supposed to, or the app breaks. This level usualy needs investigation on our part.

## Logging prefixes
In order to easily identify the category or the emitter of a log message, a convention is now used in the code. Each message has a tag in brackets, followed by a space i.e: `[Example] message`

Here are the tag prefixes currently used. Feel free to add any pertinent ones, but don't forget to update the list here.

### Current prefixes
* `[HTTP]` : All HTTP requests logged handled by express-winston.
* `[App]` : Used for general application/server related messages.
* `[Authentication]` : Messages logged concerning authentication (successful/failed logins, password resets, etc.).
* `[Authorization]` : Messages logged concerning authorization (roles and locations, activating/attributing role to new user.).
* `[User]` : Messages logged concerning the users (adjusting roles, getting lists). 
* `[Stats]` : Messages logged concerning the statistic modules.
* `[Complaints]` : Messages logged concerning complaints.
* `[Exclusion_Blocs]` : Messages logged concerning pathology exclusion blocs.
* `[Places]` : Messages logged concerning places.
* `[RDV]` : Messages logged concerning a single RDV (ex: taking a RDV).
* `[Schedule-global]` : Messages logged concerning a the schedule for nurses.
* `[Schedule-clinic]` : Messages logged concerning a the schedule page for clinics.
* `[Doctors]` : Messages logged concerning doctors.
* `[Administrative_Region]` : Messages logged concerning administrative region.

_There is also a [Migration] tag, by this should fade out, as migrations should be done another way_.

## Log management (on Heroku)
We currently use a managed solution to handle all the logs, save them, be able to search in them, etc.

We picked the Heroku add-on that had the best free plan, which is Sumologic. It offers 500mb of daily logs with 7 days retention for free. See their options and description [here](https://elements.heroku.com/addons/sumologic).

You can access the service via the Heroku add-ons, in the `reorientation-prod` application. On your first visit, you will be asked to configure your account. Once in the app, you can start a new search and look for anything you need. You can use the basic query: `_sourceCategory="heroku"` to access all the logs.

All Heroku's output is there at the moment (So including application level logging and routing too). We will look for ways to avoid assets requests being logged too (.js, .css, etc.). For now, no log alerts or anything else is set up, but it could be interesting to have some, i.e for user activations.

### Operation tips for logging via SumoLogic
It is possible to filter, aggregate and analyze the log data available via advanced queries. Here is a few examples.
*  Total request sizes:
```
* | parse "bytes=*" as bytes | split bytes delim=' ' extract bytes_value, protocol | sum(bytes_value) as total_bandwith_in_bytes
```
* List of Biggest requests:
```
* | parse "bytes=*" as bytes | split bytes delim=' ' extract bytes_value, protocol | where bytes_value > 100000 | order by bytes_value desc
```