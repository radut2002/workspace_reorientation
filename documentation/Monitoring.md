# Monitoring

We were looking for a fast to integrate and easy to use managed monitoring solution for our environments. We tried [Datadog](https://www.datadoghq.com/), but after some integration problems with the Heroku platform, we went with NewRelic.

NewRelic is available as an Heroku add-on (providing consolidated billing). It is the tool that was used for TransfertClinique monitoring and alerting. Launch it through the heroku account, on the application add-ons. Only the `reorientation-prod` app will have a full paid plan, for now.

You will mostly use the APM section for now, which provide tracing for each requests, up to the database transactions, in order to monitor the application performance. Availability reports (with a ping to the app each 30 seconds) and error analytics are also available.

Alerts will be coming soon, as for now the admin access is restricted on the account (support in progress).

You can see more informations about how to use everything in the [official documentation](https://docs.newrelic.com/).

# Alerts
Alerts are used to inform the team (or DevOps) that something might need your attention. These can range from too many requests for a forgotten password to a critical failure or crash, making the whole application inacessible. This feature is included in paid plans only.

## Notification channels
Different notification channels can be configured. The one used for now are email adresses of team members and on-call operators as well as a Teams channel (Reorientation/Alerts).

We had to use a custom payload for the Teams notifications, which is included in `setup/alerts/generic_webhook_payload.json`.
This is set within the notification channel settings in NewRelic. Using it will ensure that it works (you cannot use the basic ones supplied by default) and that every important details are well displayed.

The violated condition and alert policy are included, as well as a chart preview. Note that this preview might be empty or blank upon the first alert trigger, but you can always see the details on NewRelic directly.

You will be able to click on two options:

* `View in NewRelic` , which will bring you directly to the alert details page

* `Acknowledge incident` , which will mark the alert as being currently looked into, by your name. This helps making sure someone is on it, and will help to track our response time to alerts.

For email notifications, you will see similar basic informations as well as links to view the incident or acknowledge it.

## Alert configuration in NewRelic
An alert policy can have multiple alert conditions. You can turn on and off either a policy or a condition. Policies must be added to notification channels in order to notify.

When you set conditions, various options are available like a synthetic metric, throughput, apdex (application score), etc.

You can also set custom metrics to monitor and alert on specific web transactions. They will typically look like this:
`WebTransaction/Expressjs/POST//login`
, which was one of the options available if you search for your rest route `/login`.

From what I understand:
`Apdex/..` is the performance index of the calls
`WebTransction/..` is the amount of calls
`WebTransctionTotalTime/..` is the total time taken to resolve the transaction.

You can also consult incidents and past events in the alert manager.

Further details are included in the documentation [here](https://docs.newrelic.com/docs/alerts/new-relic-alerts/getting-started/alerting-new-relic).

## Current alert conditions set
Here is a list of the current alerts and a small description:

* `Synthetics Healthcheck failed`  

    With the `Healthcheck - Prod` synthetic monitor.

* `Too many login requests`  

    `WebTransaction/Expressjs/POST//login` with a throughput:

    Error: > 10 at least once in 5 mins

    Warning > 5 at least once in 5 mins

* `Too many register requests`  

    `WebTransaction/Expressjs/POST//register` with a throughput:

    Error: > 5 at least once in 5 mins

    Warning > 3 at least once in 5 mins

More alerts will be added in the future.

 **THESE METRICS WILL EVOLVE AND CHANGE! Receiving a false positive because of a too strict alert condition (and adjusting it after) is better than receiving nothing.**