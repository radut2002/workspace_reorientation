(function(window) {
  'use strict';

  // French translations for DataTables.net
  // Inspired from https://datatables.net/plug-ins/i18n/French
  // Adjusted to fit our needs.

  // Import the current file in your document and pass `window.DataTablesFrench` to the `dataTable`
  // initializer as `language`. See example:
  //
  // $('table').dataTable({
  //   language: window.DataTablesFrench
  // });

  var fr = {
    "processing":     "Traitement en cours&hellip;",
    "search":         "Recherche&nbsp;:",
    "lengthMenu":     "_MENU_ r&eacute;sultats",
    "info":           "Page _PAGE_ de _PAGES_",
    "infoEmpty":      "Aucune entr&eacute;e disponible.",
    "infoFiltered":   "(filtré de _MAX_ r&eacute;sultats au total)",
    "infoPostFix":    "",
    "loadingRecords": "Chargement en cours...",
    "zeroRecords":    "Aucun r&eacute;sultat trouv&eacute;.",
    "emptyTable":     "Aucune donn&eacute;e disponible dans le tableau",
    "paginate": {
        "first":    "Premier",
        "previous": "Pr&eacute;c&eacute;dent",
        "next":     "Suivant",
        "last":     "Dernier"
    },
    "aria": {
        "sortAscending":  ": activer pour trier la colonne par ordre croissant",
        "sortDescending": ": activer pour trier la colonne par ordre d&eacute;croissant"
    }
  }

  // Export ourself on the top-level window object.
  window.DataTablesLanguage = fr;
})(window);