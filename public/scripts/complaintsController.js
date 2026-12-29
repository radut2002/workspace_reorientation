// Controlleur de la page de gestion des plaintes
var ComplaintsController = function() {
	var handleAddNewCIBox = function()
	{
		$('.addCIBox').click(function(){
			$(
				"<div class='form-group'>" +
				"<label class='col-md-3 control-label'> CI:  </label>" +
				"<div class='col-md-4'>" +
				"<input class='form-control input-circle' type='text' placeholder='Autre Contre Indication' name='CIs[]'>" +
				"</input></div></div>"
			).appendTo($('.dynamicCI'))
		});
	}

	/**
	 * Deprecated
	 */
	var handleAddComplaintForm = function ()
	{
		$('.addComplaintForm').validate({
			errorElement: 'span', //default input error message container
			errorClass: 'help-block', // default input error message class
			focusInvalid: false, // do not focus the last invalid input
			rules: {
				id: {
					required: true
				},
				name: {
					required: true
				}
			},

			messages: {
				name: {
					required: "Vous devez indiquer le nom de la plainte"
				}
			},

			invalidHandler: function(event, validator) { //display error alert on form submit
				$('.alert-danger', $('.addPlaceForm')).show();
			},

			highlight: function(element) { // hightlight error inputs
				$(element)
					.closest('.form-group').addClass('has-error'); // set error class to the control group
			},

			success: function(label) {
				label.closest('.form-group').removeClass('has-error');
				label.remove();
			},

			errorPlacement: function(error, element) {
				error.insertAfter(element.closest('.input-icon'));
			},

			submitHandler: function(form) {
				$.ajax({
					type: $(form).attr('method'),
					url: $(form).attr('action'),
					headers: {'x-csrf-token' : $(CSRF_SELECTOR).attr('content')},
					data: $(form).serialize(),
					dataType : 'json'
				})
					.done(function (data) {
						var messageSuccess = "La plainte a bel et bien été ajouté dans la base de données.";
						var messageError = "Une erreur s'est produite, veuillez essayer de nouveau.";
						if (data.response == 'success') {
							toastr.success(messageSuccess, 'Succès!');
						} else {
							if (data.message !== null)
								messageError = data.message;
							toastr.error(messageError, 'Erreur');
						}
					});
				return false; // required to block normal submit since you used ajax
			}
			//form.submit(); // form validation success, call ajax form submit
		});
	}
	return {
		//main function to initiate the module
		init: function () {
			handleAddNewCIBox();
			handleAddComplaintForm();
		}
	};
}();

jQuery(document).ready(function () {
	ComplaintsController.init();
});