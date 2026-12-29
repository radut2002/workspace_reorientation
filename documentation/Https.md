# HTTPS

## Heroku's SSL termination
No certificate file or secrets are used within the app. It is configured to run in HTTP.

Any request sent to Heroku will be terminated at the (their) load balancer level. Heroku will then communicate to the instance(s) of the application via HTTP, as they are within trusted network. They also add a `x-forwarded-proto` header if the request was initially received as HTTP. This header will be used in the app to identify requests that needs to be redirected to HTTPS, to make sure the client also uses HTTPS.

The responses will go the other way, making sure it is sent via HTTPS when getting out of Heroku's network.

* In development mode, there is no redirection to HTTPS, and the session cookie is set to not enforce HTTPS.

* In production, a function will catch the header specified above and redirect the client to HTTPS. Session cookies is also set to be included only in HTTPS requests, so any sensible session information will never travel through HTTP.


_Note: This aspect might need adjustments if we use our own load balancer on azure or a different SSL connection setup._

## Management on Heroku

Here is the beautiful thing, you have **NOTHING** to do to manage your certificate or ssl connection. No renewal to do. No script to automate it. No alert in case it's going to expire. 

Aren't you curious how is it so magical? Here's how it's set up.

**TODO...**

I leverage Heroku's Automated Certificate Management (ACM) feature. More details coming soon. Meanwhile, you can consult [their documentation](https://blog.heroku.com/announcing-automated-certificate-management).

