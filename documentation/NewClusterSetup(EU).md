# EU cluster creations

For our new France clients, we need to set up a production grade environment in a new "cluster": Europe. This will increase performance and limit the amount of multitenant clients in the same app. They might have particularities in Europe too that wouldn't be available in the NA cluster, like `Fr-Fr` language.

This is not an set of operations that we will need to do often, but in order to rebuild or reconfigure any components, here is an exhaustive list of elements set up for a new cluster.

![EU cluster diagram](./images/Reor_EU_infrastructure.png)

[TOC]

## Server instance (Heroku)

* Create a new app in the appropriate section of the `logibec-reorientation-pipeline`. For a production app, it should be in the right most column. Give it a logical dinstinguishable name. You will then need to choose the common space cluster of the app. US and EU exists. Note that private spaces also exists, but this should be good enough for now.
* In the settings, you need to add a buildpack to the newly created app. In our case, you need Node.js. Save changes and it will be configured on first deploy.

Once you are ready to go live, go into the Resources tab and scale to minimum 2 `Standard1x` dynos (click on change dyno type, then edit number to 2).

### Server configurations

#### Instance location

The physical location of the instance can be configured using the new `REOR_INSTANCE` environment variable. It is optional and accepts a two letters continent abbreviation. Can be one of: `AF`: Africa, `AN`: Antartica, `AS`: Asia, `EU`: Europe, `NA`: North America, `OC`: Oceania, `SO`: South America.

Only supports `EU` and `NA` for now.

If not provided, defaults to `NA`.

Example: `REOR_INSTANCE=EU`

#### Environment variables
Based on the `.env.example`, tech documentation and other apps in Heroku, fill in all the application environment variables. 

You will also need to generate an API Key (`APP_EXPOSED_API_KEY`) for our app in order to pull generic stats. Make sure that it has over 128bits of entropy and save it into the password manager.

For the ones related to third party services, check bellow.

### Domain and CDN settings
#### DNS
For now, it was decided to use subdomains for the EU instance. Thus, it will be `eu.reorlogibec.com`. `reorlogibec.com` will remain the NA instance without subdomain set.

**Warning**: Before playing with production DNS settings, make sure you make some tests and you know what to do. Be careful, if you make a mistake, the main site might be unavailable or get redirected to the wrong place.

1. Generate a new domain link in Heroku. In the app settings, under domains, click on add domain and set `eu.reorlogibec.com`.
2. This will generate a DNS target. Copy this for use in the next step.

As our domain provider is set to use Cloudflare's nameservers, we need to handle the DNS there.

1. Log in to Cloudflare, select the proper domain, go into the DNS tab.
2. Click on `Add record`. You will need to add an entry of type `CNAME`. The `Name` is the alias, in this case the sub domain, that we want to get redirected. Target will be the heroku DNS url copied above. Ex: CNAME, Name: `eu` Target: `potato-truc-934[...].herokudns.com`.
3. If you also want to support `www.` prefix you will need to add another `CNAME`. Ex: Name: `www.eu` Target: `eu.reorlogibec.com`. You also need to add a pagerule and generate a new front facing certificate (see bellow).

There might be a propagation delay. If you want to check it you can use this [tool](https://zone.vision/#/).

Known limitations: 

* The map, stats and country of origin in Cloudflare will not be bound by subdomain.
* You cannot use ALIAS in the DNS as geo-targeting information is lost. 

We added a detection mechanism to ensure that if a EU user connects by mistake to the main NA instance (omits the "eu."), a warning is triggered proposing to redirect to the EU instance instead. This doesn't currently work for all IPs and is just a bonus for now.

#### Page rules redirection

We want to support 1 main url. In the case of EU, it's a bit of the opposite of the NA setting.

1. In Cloudflare's Page Rule tab, create a Page Rule.
2. Set the match to ex: `www.eu.reorlogibec.com/*`.
3. Use the `Forwarding URL` setting. For the order, it can go in first position in our case.
4. Hit save, make sure it's on and wait a little bit to activate and test.

This will ensure users get properly redirected to the URL without the prefix once the request hit the server. It will be easier to maintain, especially if we use the URL value in the application.

---
#### Certificate handling

##### Edge Front facing certificate (between the client and Cloudflare)
Cloudflare already supply by default a front facing certificate, which is universal and contains `*.domain.com` and `domain.com`. To support additional subdomain chains we need to pay to generate a dedicated certificate.

1. Click on SSL/TLS section, in the Edge Certificates tab.
2. Click on Order SSL Certificate. Select the dedicated one at 10$ USD/month that supports custom hostnames.
3. Set the needed hostnames. In our case, the two default ones `*.reorlogibec.com` and `reorlogibec.com` that supports: `https://reorlogibec.com`, `https://www.reorlogibec.com`, `https://eu.reorlogibec.com` and add a new entry with `*.eu.reorlogibec.com` to support: `https://www.eu.reorlogibec.com`.
4. Follow payment instructions and confirm. It will take a few minutes/hours to generate and deploy in the wild.

This will ensure that users using the `www.` prefix will reach the DNS with a valid certificate instead of getting a SSL security error from the browser.

##### Web server certificate (between Cloudflare and Heroku)
In Cloudflare, follow the instructions of the "Step 1 - Create an Origin CA certificate" of this guide:
https://support.cloudflare.com/hc/en-us/articles/115000479507

You can select `Let Cloudflare generate a private key and a CSR`. Expiration can be default of 15 years, as this is not client facing (only between Cloudflare and our web server). Watch out though, do not exceed [2038 for now](https://en.wikipedia.org/wiki/Year_2038_problem).

For the targeted hostnames, it should be the most restrictive you need. They propose a wildcard for subdomains, but if you can avoid it, it would be better.
We used `eu.reorlogibec.com` and `www.eu.reorlogibec.com`, in order to catch only those for our EU instance.

Still in Origin Server certificate section, it will generate a PEM format certificate. Keep this open.

1. On the side, open Heroku's app configuration. Under SSL certificates, configure, select manual certificate. Then, click on the `paste the contents of the file directly`.
2. Copy the "text" of the first **public** certificate section in Cloudflare to the box in Heroku.
3. Then, another box appears, same thing use the paste function but this time to set the **private key**.

Note that once you close the CloudFlare window, you will not have access to the private key anymore as they do not store it. It shouldn't be necessary to store it on our side either (if you do, make sure it's highly secured), as if you need you can re-generate a new one. 

You can use this tool to validate the certificate chain, but **make sure you check do not show results in public board** : [Ssllabs](https://www.ssllabs.com/ssltest/index.html)

Additional info: https://support.cloudflare.com/hc/en-us/articles/115000479507.

#### Caching
The basic caching rules and TTL provided by Cloudflare are enough for now. Nothing else custom needs to be added, as the application handle the general caching mechanism.

## Database cluster
For our Logibec organization, we have 2 projects for clusters in Mongodb Atlas:

* `Reorientation-clusters-dev` for dev envs (Build, CI, QA, devTest), with Team access: `team-reorientation-DEV`
* `Reorientation-clusters-prod` for improved support (Demo) or client exposed (Test, Prod, Prod-EU) environments, with Team access: `team-reorientation-OPS`

You can select the context to view in the top left dropdown. Once you select a projet, you can `Build a New Cluster` with the button top right.

### Access management (Logibec employees)
With the two teams specified above, you can set their project role to different settings:

* Project Read Only: See activity but no data access
* Project Data Access, Read only / Read-Write / Admin: Those 3 allow to modify data at different levels (admin can delete databases/collections but R-W can only delete documents)
* Project Cluster Manager: Ability to modify configuration and pause/start whole clusters
* Project Owner: Full access, delete everything, trigger and restore backups

So for an OPS team (that need the ability to view/delete data and restore backups), you will need to set `Project Owner`, `Project Cluster Manager` and `Project Data Access Admin`.

For dev teams, `Project Data Access Read/Write` and `Project Read Only` should be enough and provide access to deleting documents but not databases and above.

Documented [here](https://docs.atlas.mongodb.com/reference/user-roles/), but not quite explicit regarding the combination of roles.

### Mongodb version
Limitations apply to M0/M2/M5 cluster types. The major impact is that it's locked to Mongodb 4.2 and thus, does NOT support backups. **It is impossible to restore a point-in-time backup on any clusters running Mongodb 4.2 at the moment.**

Also, the lower tiers above do not have region available in France. EU clusters for those are in Frankfurt/Ireland (AWS), Belgium (Google Cloud) or Ireland/Netherlands (Azure) only.

For M10+ instances, you can select Mongodb 3.6, 4.0 or 4.2. Do not go to 4.2 for production envs for now. There are clusters available in France.

### Pricing 

This basic production level cluster tier we are looking for is M10. This is enough for our current needs, is dedicated instead of shared and the lowest available to meet feature requirements like backups. 

https://docs.atlas.mongodb.com/restore-cluster/

For AWS clusters, in EU-Paris (eu-west-3), it's  0,09$/hr and support free built in point in time backups for up to 5gb (about 1$/gb above that). This represents the size of the OPLog file and the data, not the data only by itself. This can reach a few gb easily.

On the Azure side, a cluster in EU-Paris (francecentral) is 0,15$/hr, and support continuous backups for point in time recovery but with an additionnal cost.

https://docs.atlas.mongodb.com/billing/cluster-configuration-costs/#billing-backup-cloud-provider-snapshots

https://docs.atlas.mongodb.com/backup/cloud-provider-snapshots/#point-in-time-restore-aws-only

### Cluster creation and configuration

* Select proper provider. We are creating a AWS cluster in EU-Paris. 
* Select the cluster Tier, for us we get M10 dedicate cluster, at the minimum 10 GB. You can disable auto-scale for cluster tier and storage.
* In additional Settings, pick the engine version (see above). 
* Turn on backups. You can use Continuous backups. https://docs.mongodb.com/manual/core/backups/
* We don't need Sharding, BI connector or our own ecryption keys for now. The DB is encrypted at rest still, with their own keys.
* In more configuration Options, you can leave the oplog size to 1gb. We set the minimum TLS version to 1.2, as it is the safest and properly supported between the web server and database. Leave the rest at default.

### Database Backups
#### Configuration

_Atlas_ offers two different backup solutions: we use the "Continuous" version as it supports point-in-time recovery.

Snapshot schedule is configured as follow (default):

* Take snapshot every `6` hours and save for `2` days.
* Store daily snapshot for `7` days.
* Store weekly snapshots for `4` weeks.
* Store montly snapshots for `12` months.

If you need to change it, the "Snapshot schedule" configuration pane is accessible from:

* "PROJECT / Continuous Backup" menu element from the left pane.
* "Overview" tab, from the main section.
* "..." button at the enf of the line that matches the replica set you wish to configure.
* "Edit Snaphot Schedule" command in the menu.

#### Restoration

To restore a database to a previous version:

1. Access the _mongoDB Atlas_ management console at https://cloud.mongodb.com.
2. Make sure you select the appropriate context (see dropdown at the top of the left pane) for the cluster you want to restore.
2. Click on the "PROJECT / Continuous Backup" menu element (left pane).
3. In the "Overview" tab, locate the replica set you wish to restore and click on the "..." button at the end of the corresponding line.
4. Choose the "Restore" command.  
    _A dialog pane pops-up on from the right side of the screen._
5. On the first step, enter the desired moment at which you wish to restore the database. To do so, choose "Point in Time" and pick the Date and Time at which you want to revert the database, then click "Next".  
    _Note_: The time is specified in the timezone that you have configured for your account, so make sure this is configured correctly.
6. On the second step, you are asked if you wish to download a copy of the data or apply it to a cluster. Click the "Choose cluster to restore to" button.
7. On the third step, select the "Project" and "Cluster" to apply the restored data to and click "Restore".
8. The restoration process will take a couple of minutes. While the process is ongoing, you can access the "Restore History" tab for some more details.


### Database initialization
Based on the [Database setup](./documentation/DatabaseSetup.md) informations, here is a few steps specific to Atlas UI.

#### Set up a connection and user (connector).
1. On the proper cluster, select Connect. For the whitelisting, put `0.0.0.0/0`. This is not 100% optimal, but is a current limitation. Heroku's instances IPs are dynamic, and VPC peering is only available with Heroku private spaces, which is limited to Heroku entreprise. You might receive a warning email alert regarding this.
2. Create a user for the connection. You can follow existing patterns of those credentials, but they must have a random component to it. The password need to be strong (at least 128bits of entropy), but without special characters (we had problems with that in the past, encoding would be needed). Save those into the password manager.
3. You can then pick "Connect Your Application" to get the connection string generated. Driver version should be good with 3.0 or later (check package.json).
4. Input the proper values in the env variables. With an atlas service, make sure you specify the `DB_SCHEME` to `mongodb+srv` values to properly connect. You will also need to split the rest with the user, password, databasename and uri. Follow database connection instructions in the related documentation. The database name can follow naming convention but with a random component.

#### Update user permissions

As default, the user needs to be created as a full atlas admin. We want to use the least priviledge needed for the application connector.

For the application, you typically will need DBreadwrite only (for operations of usual CRUD and `createCollection`, `createIndex`). This needs to be targetted to the database needed only (the same user mustn't be able to have access on other environments).

1. In Atlas, With the proper cluster in context, go in the Security -> Database Access section. 
2. Under the MongoDB Users tab, select the newly created user, edit, and set it's permissions to `databaseReadWriteProdEU` and hit Update User. 

This is a custom role bound to the EU database. To create a similar role follow these steps:

1. Grab the database name (this matches the `DB_DATABASENAME` env var) and copy it.
2. In the same Security -> Database Access section, go to the other tab called MongoDB Roles.
3. Click on add new custom role.
4. Give it a role name with the proper environment identification in it to differentiate it.
5. Deselect all actions beside the two in Database Actions and Roles -> Built-In Roles -> `read` and `readWrite`.
6. Paste the database name in the next field and hit Add Custom Role.

https://docs.mongodb.com/manual/administration/security-checklist/

https://docs.mongodb.com/manual/reference/built-in-roles/ 

https://kb.objectrocket.com/mongo-db/mongodb-authorization-model-the-built-in-roles-490 

#### The database name
When you grab the connection string in Atlas, it is **WRONG**. It defaults to `[...]/test?[...]` as the database name in the URI. We won't be using this default name, we use a custom one and proper rights associated to it. When using it, you need to change it for the proper database name (the one WITHIN the cluster, not the cluster name).

Note that the `DB_DATABASENAME` env var is still needed for the migrations. The information is duplicated there (into the URI and as the NAME).

## Third party application services
### Google captcha
As the current captcha keys used are valid for domains of `reorlogibec.com`, it is working with any subdomain. You can set the site key and secret environment vars as the same as any app that uses the `deployed` type of key (prod, test..).

### Google Maps API
1. Log into the [Google Dev Console](https://console.developers.google.com/) with the Reor service account in the password manager.
2. In APIs and Services, under the Credentials tab, click on Create credentials. Select API key. This will generate a new key.
3. Edit the newly created key. Adjust it to give it a proper name, and add API Restrictions to it (for now we use only `Directions API` and `Maps Static API`).
4. You can then copy the proper API key and add it to the env vars. Save it in the password manager for easy access.

### API2PDF
This service only offer 1 user to be connected to it. You will need to ask Alexandre Couillard for that configuration.

1. In Applications, click on Create application.
2. Give it a useful name. The details should appear after. Ignore the "Danger Zone" section, that seems to be to disable and reset the key.
3. Grab the API Key there, set it in the env vars and save it in the password manager.

### Sendgrid
This service has 1 main account at the moment.

1. Setup env vars for the `USER`, `PASS`, `FROM` according to password manager credentials.
2. The mail URI used should match your base url, in https. ex: `https://eu.reorlogibec.com`.
We should probably switch to an API key auth method for this service soon enough.

## OPS tools
### Monitoring
In order to set monitoring, simply go into Heroku's app overview, configure add-ons, type "New Relic APM" in the search. Provision it for your app. It should set it's own API key env variables.

For production environments, use the Hawke license at 49$. Note that it will be a separate bridge account to connect (which means you can't be connected to both NA and EU NewRelic addons at the same time, unless you use an incognito tab).

We re-built the same dashboards as NA for NewRelic's Inisghts visualizing tools.
See bellow for some setup details, but for the rest of the informations, consult the [Monitoring documentation](./documentation/Monitoring.md)


#### Alerting setup

##### Healthcheck
A healthcheck is set with our usual `/healthcheck`. The calling locations are set to both `Dublin` (server location) and `Paris` (starting clients location). These will alternate and are set to ping each 5 minutes.

##### Alerts and thresholds
The same alerts as NA are set for now. We used the same alert Teams channel, but added a `[NA]` and `[EU]` prefix on a few fields in the custom webhook payload to distinguish them.

### Logging
Same as for monitoring, look for `Sumo Logic` and provision it. It should also set it's own env vars.

Even for production environments, free is enough for now. Retention is limited to ~7 days and a GB data limit.

For the rest, see the [Logging documentation](./documentation/Logging.md)

---

Remaining security questions sent to the secu team:

* In Cloudflare, we can force TLS to 1.2+ in order to enforce a secure protocol and gain a better rating on our certificate. Some clients might have compatibility issues (ex: IE10 Win7) and would not be able to access the application. For now we still support TLS 1.0.
* In Cloudflare, on the origin web server certificate generation, they provide the private key which we use for the server. They do not keep that keep accessible anywhere. We don't seem to need it (we could renew the cert with a new one anyway), but are we supposed to keep it somewhere?
* In Cloudflare, the origin web server certificate is good for 15 years by default (It is a rootCa from Cloudflare). As this only handles communication between cloudflare and our server and NOT client facing, is this ok? If not, what duration and mechanism to handle renewal?
