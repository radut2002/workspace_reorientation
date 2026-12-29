---
# Archived content from the old README.MD 

**Instructions bellow might be deprecated or used only for the TransfertClinique instance of the project**

## Deploy and management informations

The application is hosted on Heroku. They offer various configuration settings and tools directly on their web interface.
You can use their toolbelt in order to send commands on the server. 

You will typically use commands like:
* `heroku logs --app transfertclinique --source app -t -n 1500` in order to tail the applicative log in a console
* `heroku restart --app transfertclinique` in order to restart the server
* etc.

You will probably need to authenticate on their CLI on first use.
Check it out [here](https://devcenter.heroku.com/articles/heroku-cli).

They also have integration with Github for easy deployments. There is also a procedure for Bitbucket [here](https://confluence.atlassian.com/bitbucket/deploy-to-heroku-872013667.html).
You will need to merge to the `master` branch in order to push it to production.

In order to monitor the application, manage alerts, and many more cool options, the NewRelic APM add-on is installed on the app, accessible via the main dashboard page on [Heroku](https://dashboard.heroku.com/apps/transfertclinique). A lot of useful information are present there, play around with it!

If you have anything to modify or manage, like modifying location or role of a user, changing _contre-indications_, _rendez-vous_ status, etc. you can play with the data directly with the web interface on [mLab](https://mlab.com/databases/transfertclinique). You can search the tables, filter them and modify the documents data with it, all with json format.
You can also manage the database backups there.

---

# _Documentation française - Informations supplémentaires_

## Contexte du développement et introduction
Cette application a été développée à temps partiel en ayant peu de connaissance et aucune expérience des technologies utilisées. 
En tant que seul développeur sur le projet, j'ai donc grandement appris et réussi à pousser cette petite application à son maximum de valeur en peu de temps. 
Il manque par contre plusieurs éléments de bonnes pratiques, restructurations et évolutions dans le code. Une reconstruction a toujours été fortement conseillée.
Étant un prototype à la base qui a grandement changé et évolué, plusieurs aspects de l’architecture applicative devraient être révisés lors de la reconstruction de l’application afin d’assurer une fondation plus solide. 
Plusieurs éléments ont été ajoutés rapidement de façon statique afin de répondre au besoin dans un court délai, mais qui devront être fait de façon plus générique et dynamique afin d’assurer une extensibilité et une maintenabilité optimale.

## Technologies utilisées
Technologies globales utilisés (globalement une MEAN stack sans Angular)

**Front-end :**
* jQuery/Javascript
* HTML, CSS → Template UI Metronic

**Back-end :**
* Templating engine pour le HTML : Jade (maintenant appelé PUG)
* Serveur sur le cloud (Heroku) : Node.js + Express

**Base de donnée :**
* Service sur le cloud (mLab) : MongoDB

**Autres outils :**
* Multiples librairies NPM
* IDE : Webstorm, 
* Monitoring : NewRelic (plugin intégré dans Heroku), 
* Gestion des sources : GIT (la plupart du projet et historique était sur un Github privé, maintenant migré à neuf sur votre Bitbucket privé).

## Améliorations techniques futures
Voici une brève liste d'exemples d'améliorations techniques à faire.

* Template responsive, mais avec quelques problèmes non adressés surtout dans la navigation, car non utilisé sur mobile/tablette pour l’instant. Pourrait être facilement livrable. Mise à jour de Metronic également nécessaire.
* Gestion de la sécurité (utilisateurs, appels de l’API du BE) et des erreurs à revoir et valider.
* Segmentation et organisation des fichiers de code. Beaucoup ont évolués et doivent être séparés dans des fichiers différents pour éviter des grands fichiers trop génériques.
* Indexation dans la base de donnée pour améliorer les performances des requêtes.
* Librairies front-end maintenant désuètes (ancien support IE 8) ou pas optimales. Ex : impression et tableaux de données.
* Appels dédoublés pour fonctionnalités rapides, mais devraient être regroupés dans un appel générique prenant en paramètre les détails du contenu à demander. Surtout dans l’obtention des données pour les cliniques et les « vieux » appels de statistiques.
* Anciennes statistiques pas à jour avec les nouveaux établissements et appels lourds.
* Utilisation des « id » des entités pas ajustés partout (refactorisation non terminée).
* Tests (surtout unitaires) à faire.
* Le contenu est monté statiquement à plusieurs endroits dans l’application et devrait être plutôt dynamique.
* Beaucoup de refactoring à faire, un peu partout. Plusieurs « TODO » dans le code.
* Nettoyage du code qui n’est plus utilisé. Bonnes pratiques à mettre en place.
* Nettoyage des parties du template UI non utilisés (ex : librairies en erreur dans la console car non présentes).
* Certains appels et traitements pourraient être allégés, notamment pour l’obtention et la construction des plages horaires.

**Pour des améliorations de fonctionnalités ou de services, ainsi que les bugs connus, consultez le document de travail de Dr. Messier.**

---

_Ce projet ainsi que le code source est la propriété de Dr Alexandre Messier et ses collaborateurs. Toute information présente est privée et confidentielle._