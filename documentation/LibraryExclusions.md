# Library exclusions

In order to lighten and simplify the code delivered, as well as make sure we respect proper licensing of our third party libraries, there is a few unused libraries that we can remove from the codebase.

## FE libraries
Metronic is a quite big bundle with a lot of possibilities. It also comes with a lot (too many) third party. We must remove them in case of a new update.

Based on version 4.7.5, which seems to be the last and final one:

### MUST remove
* `jQuery.counterup` : located at public/assets/global/plugins/counterup/ . (GPL2 license) Do not confuse with inorganik's `countUp.js`, which is legit and used.
* `plupload` : located at /public/assets/global/plugins/plupload/js . (GPL2 license)
* `fancybox` : located at /public/assets/global/plugins/fancybox . (CC-BY-NC-3.0 license) Every files and derivation under it.
* `fullcalendar` : located at  /public/assets/global/plugins/fullcalendar. (vulnerability in sub-lib: moment v2.9.0)

## Automated cleanup
Coming soon. We will have a task that can be run to remove any unwanted paths before bundle for deployment.
 

