[TOC]

# Reorientation 

An application made to transfert low priority patients from emergency to collaborating clinics. Also known as "TransfertClinique".

## Important notice
Database, tokens, emails and a few other things are now based on environment variables located in your `.env` file (which isn't commited on git) and won't work if not properly set. See the [ApplicationSetup](./documentation/ApplicationSetup.md) documentation.

# Technical documentation

* [How to setup the database](./documentation/DatabaseSetup.md)
* [How to setup the application](./documentation/ApplicationSetup.md)
* [How to manage the database](./documentation/DatabaseManagement.md)
* [How does the logging work](./documentation/Logging.md)
* [How does the monitoring work](./documentation/Monitoring.md)
* [How Https is handled](./documentation/Https.md)
* [How to format place addresses](./documentation/PlaceAddresses.md)
* [How to version and release code](./documentation/VersionningAndReleases.md)
* [How testing and automated tests work](./documentation/Testing.md)
* [How the pipelines and deployments work](./documentation/PipelinesAndDeployments.md)
* [How to generate test/demo environments](./documentation/EnvironmentGeneration.md)
* [How to set up a new cluster (EU)](./documentation/NewClusterSetup(EU).md)

---

---

## Technologies used
Technologies used in the application (globally a MEAN stack without Angular)

**Front-end :**
* jQuery/Javascript
* HTML, CSS → Template UI Metronic

**Back-end :**
* Templating engine for the HTML : Jade (now renamed PUG)
* Cloud server (currently Heroku) : Node.js + Express

**Database :**
* Managed service on the cloud (mLab) : MongoDB

**Other tools :**

* Multiple NPM libraries
* IDE : Webstorm, VS Code
* Monitoring : NewRelic (integrated addon in Heroku)
* Logging : SumoLogic (free integrated addon in Heroku)
* Source management : GIT (most of the old project history was on a private Github, now migrated from scratch on a private Bitbucket repo).

**npm tasks :**

* license checker: 
    * json outpout => `license-checker --json --out license-checker-result/license-checker.json`
    * csv output => `license-checker --csv --out license-checker-result/license-checker.csv`
    * (Don't forget to add custom FE librairies added outside of Metronic)
