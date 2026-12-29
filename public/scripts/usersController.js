/** 
 * Client-side JS for userManagement page *
 * Requires a global`__i18n` object.
 * Requires a global `__userRole` variable
 */
var UsersController = function () {

	/** jQuery selector for the base schedule table. */
	var usersTableSelector = '#user-management-table';

	/** jQuery selector for show deleted user checkbox. */
	var showDeletedUserCheckboxSelector = '#show-deleted-user-checkbox';

	/** jQuery selector for the user management table. */
	var userManagementTableSelector = '#user-management-table';

	/** jQuery selector for the activation modal body template. */
	var activationModalBodySelector = '#activation-modal-body';

	/** jQuery selector for the delete user modal title. */
	var deleteUserModalTitle = '#delete-user-modal-title';

	/** jQuery selector for the delete user modal body template. */
	var deleteUserModalBody = '#delete-user-modal-body';

	/** jQuery selector for the delete user button. */
	var deleteUserButtonSelector = '.delete-user-button';

	/** jQuery selector for the selected user's name. */
	var selectedUserNameTextSelector = '.selected-user-name';

	/** jQuery selector for the selected user's email. */
	var selectedUserEmailTextSelector = '.selected-user-email';

	/** jQuery selector for the block of roles associated to `etablissement`. */
	var blockRoleEtablissementSelector = '.block-role-etablissement';

	/** jQuery selector for the block of roles associated to `installation`. */
	var blockRoleInstallationSelector = '.block-role-installation';

	/** jQuery selector for the block of roles associated to `clinic`. */
	var blockRoleClinicSelector = '.block-role-clinic';

	/** jQuery selector for the request change type title in the activation modal. */
	var activationModalRequestChangeTypeTitleSelector = '#activation-modal-request-change-type-title';

	/** jQuery selector for the current location value in the activation modal. */
	var activationModalCurrentLocationValueSelector = '#activation-modal-current-location-value';

	/** jQuery selector for the current location label in the activation modal. */
	var activationModalCurrentLocationLabelSelector = '#activation-modal-current-location-label';

	/** jQuery selector for the request transfer warning icon in the activation modal. */
	var activationModalRequestTransferWarningIconSelector = '#activation-modal-request-transfer-warning-icon';

	/** jQuery selector for the request transfer warning message in the activation modal. */
	var activationModalRequestTransferWarningMessageSelector = '#activation-modal-request-transfer-warning-message';

	/** jQuery selector for the email value in the activation modal. */
	var activationModalEmailValue = '#activation-modal-email-value';

	/** jQuery selector for the request location value in the activation modal. */
	var activationModalRequestedLocationValue = '#activation-modal-requested-location-value';

	/** jQuery selector for the downgrade objects group in the activation modal. */
	var activationModalDowngradeGroupSelector = '#activation-modal-downgrade-group';

	/** jQuery selector for the _Activate User_ button in the activation modal. */
	var activationModalActivateButtonSelector = '.modal-activation-activate-button';

	/** jQuery selector for the downgrade hospital select in the activation modal. */
	var activationModalDowngradeHospitalSelectSelector = '#activation-modal-downgrade-hospital-select';

	/** jQuery selector for the transfer modal body template. */
	var transferModalContentSelector = '#transfer-user-modal-content';
	
	/** jQuery selector for the users's place ID in the users' table. */
	var tableUserPlaceIdSelector = '.tableUser-place-id';
	
	/** jQuery selector for the users's first name in the users' table. */
	var tableUserFirstnameSelector = '.tableUser-firstname';

	/** jQuery selector for the users's last name in the users' table. */
	var tableUserLastnameSelector = '.tableUser-lastname';

	/** jQuery selector for the body of the __Deactivate__ modal. */
	var deactivateUserModalBodySelector = '#deactivate-user-modal-body';

	/** jQuery selector for the user's name text in the __Deactivate__ modal. */
	var deactivateUserModalNameSelector = '#deactivate-user-modal-name';

	/** jQuery selector for the user's email text in the __Deactivate__ modal. */
	var deactivateUserModalEmailSelector = '#deactivate-user-modal-email';


	/* 
		User table section.
	*/


	/**
	 * Builds the user table (Datatable).
	 */
	function _buildTable() {
		var table = $(userManagementTableSelector);

		table.dataTable({
			// Uncomment below line("dom" parameter) to fix the dropdown overflow issue in the datatable cells. The default datatable layout
			// setup uses scrollable div(table-scrollable) with overflow:auto to enable vertical scroll(see: assets/global/plugins/datatables/plugins/bootstrap/dataTables.bootstrap.js).
			// So when dropdowns used the scrollable div should be removed.
			//"dom": "<'row'<'col-md-6 col-sm-12'l><'col-md-6 col-sm-12'f>r>t<'row'<'col-md-5 col-sm-12'i><'col-md-7 col-sm-12'p>>",
			"lengthMenu": [
				[-1, 25, 50, 100],
				[__i18n.all, 25, 50, 100] // change per page values here
			],
			// set the initial value
			"pageLength": 50,
			"iDisplayLength": -1,
			"language": window.DataTablesLanguage,
			"columnDefs": [
				{ // set default column settings
					'orderable': true,
					'targets': [0]
				}, {
					"searchable": true,
					"targets": [0]
				}
			],
			"order": [
				[1, "asc"]
			] // set first column as a default sort by asc
		});
	}


	/*
		Show deleted users (in the table) section.
	*/


	/**
	 * Runs display of deleted users when clicked.
	 */
	function _handleShowDeletedUserCheckBoxeChange() {
		$(showDeletedUserCheckboxSelector)
			.on('ifChecked ifUnchecked', function () {
				var showDeletedUser = $(showDeletedUserCheckboxSelector).is(':checked');
				_displayDeletedUser(showDeletedUser);
			});

		_displayDeletedUser(false);	// Initial display (no deleted user).
	}

	/**
	 * Displays, or not, the deleted users in table.
	 * 
	 * @param {Boolean} display If true display deleted user, don't otherwise
	 */
	function _displayDeletedUser(display) {
		var table = $(usersTableSelector).DataTable();

		table.rows().every(function (rowIdx, tableLoop, rowLoop) {
			var row = $(this.node());

			if (display && row.hasClass('display-none')) {
				row.addClass('grey-salt disable-row').removeClass('display-none');
			} else if (row.hasClass('grey-salt')) {
				row.addClass('display-none');
			}
		});

		table.draw();
	}


	/*
		Common functions for the modal building and the ajax calls.
	*/


	/**
	 * Builds and displays a modal.
	 * 
	 * @param {String} title Modal's title.
	 * @param {HTML} bodyContent Modal's body content.
	 * @param {String} confirmBtnLabel Label of the `confirm` button.
	 * @param {String} confirmBtnClasses Classes to add to the `confirm` button.
	 * @param {Function} confirmBtnCallback Function executed when the `confirm` button is clicked.
	 * @param {String} confirmBtnCallback Label of the `cancel` button.
	 */
	function _buildAndDisplayModal(title, bodyContent, confirmBtnLabel, confirmBtnClasses, confirmBtnCallback, cancelBtnLabel) {
		return bootbox.dialog({
			title: title,
			message: bodyContent,
			buttons: {
				cancel: {
					label: cancelBtnLabel,
					className: "btn-default pull-left",
					callback: function () {
						return;
					}
				},
				confirm: {
					label: confirmBtnLabel,
					className: "green-haze " + confirmBtnClasses,
					callback: confirmBtnCallback
				}
			}
		});
	}


	/*
		Delete user section.
	*/


	/**
	 * Makes an ajax call to delete a user.
	 * 
	 * @param {String} selectedEmail Email of the user to delete.
	 */
	function _requestDeleteUser(selectedEmail) {
		var payload = { email: selectedEmail };
		var sFunc = function (data) {
			toastr.success(__i18n.toastUserDeleted, __i18n.toastTypeUserStatus);
			setTimeout(function () {
				window.location = "/userManagement";
			}, 3000);
		};
		var fFunc = function (xhr) {
			if (xhr.status !== 401) {
				var response = xhr.responseJSON;

				toastr.error(response.message, response.type);
			}
		};

		UserService.deleteUser(payload, sFunc, fFunc);
	}

	/**
	 * Handles a click on the DELETE user button.
	 */
	function _handleDeleteUserIconClick() {
		$(userManagementTableSelector).on('click', deleteUserButtonSelector, function (e) {
			e.preventDefault();

			var selectedEmail = $(this).closest('tr').children('td').eq(0).text();
			var confirmBtnCallback = function () {
				if (!$(".bootbox .btn-delete-submit").hasClass('disabled')) {
					_requestDeleteUser(selectedEmail);
				} else {
					return false;
				}
			};
			var lastName = $(this).closest('tr').children('td').eq(1).text();
			var firstName = $(this).closest('tr').children('td').eq(2).text();
			var title = $(deleteUserModalTitle).text();
			var deleteUserModal = $(deleteUserModalBody).clone();

			deleteUserModal.find(selectedUserNameTextSelector).text(firstName + ' ' + lastName);
			deleteUserModal.find(selectedUserEmailTextSelector).text(selectedEmail);

			var deleteUserBootbox = _buildAndDisplayModal(title, deleteUserModal, '<i class="fa fa-spinner fa-spin"></i> ' + __i18n.modalDeleteUserBtnLabel, 'btn-delete-submit', confirmBtnCallback, __i18n.cancelBtn);

			deleteUserBootbox.on('shown.bs.modal', function () {
				enableButtons(false, '.bootbox .btn-delete-submit');
				// Disable the confirm button for 5 sec.
				setTimeout(function () {
					enableButtons(true, '.bootbox .btn-delete-submit');
					$(deleteUserBootbox).find('.btn-delete-submit').text(__i18n.modalDeleteUserBtnLabel);
				}, 5000);
			});
		});
	}


	/*
		Activate user section.
	*/


	/**
	 * Checks for place's _promotion_ or _downgrade_.
	 * 
	 * @param {String} role The new role of a user (check `roleTypes` for value).
	 * @param {String} placeType The user's current place type (check `placeTypes` for values).
	 * @param {Array<String>} placeParents List of the parents' places of the current user place.
	 * @param {Boolean} isRoleDowngrade Whether or not the current selection makes the user downgrade in roles.
	 */
	function _checkForNewLocation(role, placeType, placeParents, isRoleDowngrade) {
		if ((role === __roleTypes.GESTIONNAIREETABLISSEMENT || role === __roleTypes.PROFILSTATISTICS) && placeType !== placeTypes.ciusss) {	// When user is being promoted.
			if (placeParents instanceof Array) {
				return placeParents[0];
			} else {
				return placeParents;
			}
		} else if (isRoleDowngrade) {	// When user is being downgraded.
			return $('.bootbox ' + activationModalDowngradeHospitalSelectSelector).find(':selected')[0].value;
		}

		return null;
	};

	/**
	 * Makes an Ajax call to activate a user.
	 * 
	 * @param {String} userCurrentPlaceType The user's current place type (`ciusss`, `hospital`, `clinic`).
	 * @param {Strin} userCurrentParentPlaces The selected place's parents (IDs).
	 * @param {String} userCurrentPlaceId Current place ID of the selected user.
	 * @param {String} userCurrentEmail Email of the user to activate.
	 * @param {String} requestedChangeType The requested change type (`transfer`, `add`).
	 * @param {String} userCurrentRole The user's current role.
	 */
	function _activateUserAjaxCall(userCurrentPlaceType, userCurrentParentPlaces, userCurrentPlaceId, userCurrentEmail, requestedChangeType, userCurrentRole) {
		var selectedRole = $("input:radio[name ='selectedRole']:checked").val();
		var isRoleDowngrade = 
			(userCurrentRole === __roleTypes.GESTIONNAIREETABLISSEMENT || userCurrentRole === __roleTypes.PROFILSTATISTICS) &&
			(selectedRole !== __roleTypes.GESTIONNAIREETABLISSEMENT && selectedRole !== __roleTypes.PROFILSTATISTICS);
		var sendConfirmationEmail = $('.bootbox #email-checkbox').parent('[class*="icheckbox"]').hasClass('checked');
		var updatedPlaceId = _checkForNewLocation(selectedRole, userCurrentPlaceType, userCurrentParentPlaces, isRoleDowngrade) || userCurrentPlaceId;	// Check for promoted user to gestEtablissement.
		var payload = {
			email: userCurrentEmail,
			sendConfirmationEmail: sendConfirmationEmail,
			oldRole: userCurrentRole,
			role: selectedRole,
			oldLieuPratique: userCurrentPlaceId,
			lieuPratique: updatedPlaceId,
			requestedChangeType: requestedChangeType
		};
		var sFunc = function () {
			toastr.success(__i18n.toastUserActivated, __i18n.toastTypeUserStatus);
			window.location = "/userManagement";
		}
		var fFunc = function (xhr) { }

		UserService.activateUser(payload, sFunc, fFunc);
	}

	/**
	 * Displays the appropriate roles for the selected user (depends on the selected place's type and the user's current role).
	 * It also displays the appropriate modal body information (depends on the requested change type).
	 * 
	 * @param {String} selectedPlaceType The user's current place type (`ciusss`, `hospital`, `clinic`).
	 * @param {String} userCurrentRole The user's current role (check `roleTypes` for all the possible values).
	 * @param {Boolean} isMultipleLocationUser Whether the user has multiple locations or not.
	 * @param {String} requestedChangeType The requested change type (`transfer`, `add`).
	 * @param {String} currentPlaceName The current place's name.
	 */
	function _activateUserModalPreConditionBodyElementsSelection(selectedPlaceType, userCurrentRole, isMultipleLocationUser, requestedChangeType, currentPlaceName) {
		/* 
			Role section.
		*/
		$(blockRoleEtablissementSelector).show();
		$(blockRoleInstallationSelector).show();
		$(blockRoleClinicSelector).show();

		switch (selectedPlaceType) {
			case placeTypes.ciusss:
			case placeTypes.hospital:
				if (isMultipleLocationUser && userCurrentRole !== __roleTypes.GESTIONNAIREETABLISSEMENT && userCurrentRole !== __roleTypes.PROFILSTATISTICS) {
					$(blockRoleEtablissementSelector).hide();
				}
				$(blockRoleClinicSelector).hide();
				break;
			case placeTypes.clinic:
				$(blockRoleEtablissementSelector).hide();
				$(blockRoleInstallationSelector).hide();
				break;
		}

		/* 
			Requested change section.
		*/
		toggleVisibility(false,
			activationModalCurrentLocationValueSelector,
			activationModalCurrentLocationLabelSelector,
			activationModalRequestTransferWarningIconSelector,
			activationModalRequestTransferWarningMessageSelector,
			activationModalDowngradeGroupSelector);

		switch (requestedChangeType) {
			case CHANGE_LOCATION_TYPE.TRANSFER:
				$(activationModalRequestChangeTypeTitleSelector).text(' ' + __i18n.modalRequestTypeTransfer);
				$(activationModalCurrentLocationValueSelector).text(' ' + currentPlaceName);
				toggleVisibility(true,
					activationModalCurrentLocationValueSelector,
					activationModalCurrentLocationLabelSelector,
					activationModalRequestTransferWarningIconSelector,
					activationModalRequestTransferWarningMessageSelector);
				break;
			case CHANGE_LOCATION_TYPE.ADD:
				$(activationModalRequestChangeTypeTitleSelector).text(' ' + __i18n.modalRequestTypeAdd);
				break;
			default:
				if (userCurrentRole === __roleTypes.UNSET) {
					$(activationModalRequestChangeTypeTitleSelector).text(' ' + __i18n.modalRequestTypeNew);
				} else {
					$(activationModalRequestChangeTypeTitleSelector).text(' ' + __i18n.modalRequestTypeActivation);
				}
				break;
		}
	}

	/**
	 * Initializes the _Select2_ component and handles its `change` event.
	 * 
	 * @param {any} modalBodyContent The body content of the _Activation modal_ being created.
	 * @param {Array} data Data for the _Select2_ component. It has its proper data structure (check Select2 documentation for more details).
	 */
	function _initHospitalSelect2(modalBodyContent, data) {
		var s2 = modalBodyContent.find(activationModalDowngradeHospitalSelectSelector).select2({
			multiple: false,
			theme: 'bootstrap',
			placeholder: __i18n.modalActivateSelect2PlaceholderMsg,
			width: '100%',
			data: data,
			minimumResultsForSearch: Infinity,
			language: {
				noResults: function () {
					return __i18n.modalActivateSelect2NoResultMsg;
				}
			},
		});

		s2.on('change', function (e) {
			_setActivateModalButtonState(true);
		});
	}

	/**
	 * Sets the _Activate User_ __button__ state of the _Activate User_ __modal__.
	 * 
	 * @param {Boolean} isInDowngradableState Whether the new selected role make the user's role downgrade or not.
	 */
	function _setActivateModalButtonState(isInDowngradableState) {
		if (isInDowngradableState) {
			var isHospitalSelectionOk = $('.bootbox ' + activationModalDowngradeHospitalSelectSelector).find(':selected')[0].value !== '';

			enableButtons(isHospitalSelectionOk, '.bootbox ' + activationModalActivateButtonSelector);
		} else {
			enableButtons(true, '.bootbox ' + activationModalActivateButtonSelector);
		}
	}

	/**
	 * Handles a click on the ACTIVATE user button.
	 */
	function _handleActivateUserIconClick() {
		$(userManagementTableSelector).on('click', '.activateUser', function (e) {
	
			e.preventDefault();

			var selectedPlaceType = $(this).closest('tr').children('.tableUser-place-type').text();
			var selectedPlaceId = $(this).closest('tr').children('.tableUser-place-id').text();
			var selectedPlaceParents = $(this).closest('tr').children('.tableUser-place-parents').text();
			var selectedEmail = $(this).closest('tr').children('td:first').text();
			var currentSelectedRole = $(this).closest('tr').children('.tableUser-roleType').text();
			var selectedPlaceName = $(this).closest('tr').children('.tableUser-lieu').text();
			var currentPlaceName = $(this).closest('tr').children('.tableUser-currentPlaceName').text();
			var isMultipleLocationUser = stringToBoolean($(this).closest('tr').children('.tableUser-isMultipleLocationUser').text());
			var requestedChangeType = $(this).closest('tr').children('.tableUser-requestedChangeType').text();

			$(activationModalEmailValue).text(' ' + selectedEmail);
			$(activationModalRequestedLocationValue).text(' ' + selectedPlaceName);

			if (requestedChangeType === CHANGE_LOCATION_TYPE.TRANSFER && currentSelectedRole !== __roleTypes.UNSET) {
				requestedChangeType = null;
			}

			_activateUserModalPreConditionBodyElementsSelection(selectedPlaceType, currentSelectedRole, isMultipleLocationUser, requestedChangeType, currentPlaceName);

			var confirmBtnCallback = function () {
				if ($('.bootbox ' + activationModalActivateButtonSelector).hasClass('disabled')) {
					return false;
				}

				_activateUserAjaxCall(selectedPlaceType, selectedPlaceParents, selectedPlaceId, selectedEmail, requestedChangeType, currentSelectedRole);
			}
			var bodyContent = $(activationModalBodySelector).clone(true, true);

			bodyContent.find('#email-checkbox').iCheck({	// Reinitialize iCheck to rehook on the checkbox after clone.
				checkboxClass: 'icheckbox_square-grey',
				name: 'cbxEmailModal'
			});

			if (__userRole === __roleTypes.ADMIN || __userRole === __roleTypes.GESTIONNAIREETABLISSEMENT) {
				var sFunc = function (data) {
					_initHospitalSelect2(bodyContent, data);
				}
				var fFunc = function (xhr) { }
	
				UserService.getDowngradableHospitals(sFunc, fFunc);
			}
			
			var activationModal = _buildAndDisplayModal(__i18n.modalActivationTitle, bodyContent, __i18n.modalActivateBtnLabel, 'modal-activation-activate-button', confirmBtnCallback, __i18n.cancelBtn);

			activationModal.on('shown.bs.modal', function () {
				enableButtons(false, '.bootbox ' + activationModalActivateButtonSelector);

				/* 
					Roles click handle.
					Handles the downgradable possibility. Also ensures that a role is selected before being able to click the activate button.
				*/
				$('.bootbox .btn-custom-active').on('click', function (e) {
					var isRoleEtablissementClicked = $(e.target).hasClass('block-role-etablissement') || $(e.target).hasClass('block-role-statistics');
					var isRoleInstallationClicked = $(e.target).hasClass('block-role-installation');
					var isCurrentRoleEtablissement = currentSelectedRole === __roleTypes.GESTIONNAIREETABLISSEMENT || currentSelectedRole === __roleTypes.PROFILSTATISTICS;

					if (isCurrentRoleEtablissement && (isRoleEtablissementClicked || isRoleInstallationClicked)) {
						var clickedRole = $(e.target).find('input').attr('value');
						var isInDowngradableState = clickedRole !== __roleTypes.GESTIONNAIREETABLISSEMENT && clickedRole !== __roleTypes.PROFILSTATISTICS;

						toggleVisibility(isInDowngradableState, '.bootbox ' + activationModalDowngradeGroupSelector);
						_setActivateModalButtonState(isInDowngradableState);
					} else {
						enableButtons(true, '.bootbox ' + activationModalActivateButtonSelector);
					}
				});
			});
		});
	}


	/*
		Deactivate user section.
	*/


	/**
	 * Makes an ajax call to deactivate a user at a specified location.
	 * 
	 * @param {String} selectedEmail Email of the user to deactivate.
	 * @param {String} selectedPlaceId ID of the place for which we want to deactivate de user.
	 */
	function _deactivateUserAjaxCall(selectedEmail, selectedPlaceId) {
		var payload = {
			email: selectedEmail,
			placeId: selectedPlaceId
		};
		var sFunc = function () {
			toastr.success(__i18n.toastUserDeactivated, __i18n.toastTypeUserStatus);
			window.location = "/userManagement";
		}
		var fFunc = function (xhr) { }

		UserService.deactivateUser(payload, sFunc, fFunc);
	}

	/**
	 * Handles a click on the DEACTIVATE user button.
	 */
	function _handleDeactivateUserIconClick() {
		$(userManagementTableSelector).on('click', '.deactivateUser', function (e) {
			e.preventDefault();

			var selectedEmail = $(this).closest('tr').children('td:first').text();
			var selectedPlaceId = $(this).closest('tr').children(tableUserPlaceIdSelector).text();
			var selectedFirstname = $(this).closest('tr').children(tableUserFirstnameSelector).text();
			var selectedLastname = $(this).closest('tr').children(tableUserLastnameSelector).text();
			var selectedName = selectedFirstname + ' ' + selectedLastname;
			var content = $(deactivateUserModalBodySelector).clone()

			$(content).find(deactivateUserModalNameSelector).text(selectedName);
			$(content).find(deactivateUserModalEmailSelector).text(selectedEmail);

			var confirmBtnCallback = function (event) {
				_deactivateUserAjaxCall(selectedEmail, selectedPlaceId);
			};

			_buildAndDisplayModal(__i18n.modalDeactivateUserTitle, content, __i18n.modalDeactivateUserBtnLabel, null, confirmBtnCallback, __i18n.cancelBtn);
		});
	}


	/*
		Transfer user section.
	*/


	/**
	 * Makes an ajax call to transfer a user at a selected location.
	 * 
	 * @param {HTMLElement} clickedTransferBtn The clicked transfer button in the user table.
	 * @param {String} selectedEmail The email of the user to be tranfered.
	 */
	function _transferUserAjaxCall(clickedTransferBtn, selectedEmail) {
		var placeId;

		$(clickedTransferBtn).find(':input[type=select]').each(function () {
			placeId = $(this).val();
		});

		var payload = {
			email: selectedEmail,
			workPlace: placeId,
			requestType: CHANGE_LOCATION_TYPE.TRANSFER
		};
		var sFunc = function () {
			toastr.success(__i18n.toastUserTransfered, __i18n.toastTypeUserStatus);
			window.location = "/userManagement";
		}
		var fFunc = function (xhr) { }

		UserService.transferUser(payload, sFunc, fFunc);
	}

	/**
	 * Handles the state of the `confirm` button in the transfer user modal.
	 * Button will be disabled for the first 5 seconds after the modal is shown.
	 * Button will be disabled until a place is selected.
	 * 
	 * @param {jQueryElement} transferBootbox The transfer modal.
	 * @param {String} currentPlaceId The currently selected place ID for the user transfer.
	 */
	function _handleTransferUserModalConfirmBtnTimeout(transferBootbox, currentPlaceId) {
		transferBootbox.on('shown.bs.modal', function () {
			var modal = $(this);
			var placeId;

			enableButtons(false, '.bootbox .btn-transfer-submit');

			// Filter currentPlaceId (from html).
			$(modal).find("#workplace option[value=" + currentPlaceId + "]").remove();
			setupWorkplaceSelect('.bootbox .select2');
			setFuseSearchData(__places);

			// Disable the confirm button for 5 sec.
			setTimeout(function () {
				if (placeId && placeId !== '') {
					enableButtons(true, '.bootbox .btn-transfer-submit');
				}
				$(modal).find('.btn-transfer-submit').text(__i18n.modalTransferUserBtnLabel);
			}, 5000);

			// Hanlde the selected place.
			$('.bootbox .select2').on('select2:select', function (e) {
				placeId = e.params.data.id;

				if ($(modal).find('.btn-transfer-submit').has('i.fa-spinner').length === 0) {
					enableButtons(true, '.bootbox .btn-transfer-submit');
				}
			});
		});
	}

	/**
	 * Handles a click on the TRANSFER user button.
	 */
	function _handleTransferUserClick() {
		$(userManagementTableSelector).on('click', '.transferUser', function (e) {
			e.preventDefault();

			var selectedEmail = $(this).closest('tr').children('td:first').text();
			var currentPlaceId = $(this).closest('tr').children('.tableUser-place-id').text();
			var lastName = $(this).closest('tr').children('td').eq(1).text();
			var firstName = $(this).closest('tr').children('td').eq(2).text();
			var transferUserModal = $(transferModalContentSelector).clone();

			transferUserModal.find('.selected-user-name').text(firstName + ' ' + lastName);
			transferUserModal.find('.selected-user-email').text(selectedEmail);

			var confirmBtnCallback = function () {
				if (!$(".bootbox .btn-transfer-submit").hasClass('disabled')) {
					_transferUserAjaxCall(this, selectedEmail);
				} else {
					return false;
				}
			};
			var transferBootbox = _buildAndDisplayModal(__i18n.modalTransferUserTitle, transferUserModal, '<i class="fa fa-spinner fa-spin"></i> ' + __i18n.modalTransferUserBtnLabel, 'btn-transfer-submit', confirmBtnCallback, __i18n.cancelBtn);

			_handleTransferUserModalConfirmBtnTimeout(transferBootbox, currentPlaceId);
		});
	}

	/**
	 * Handles the user management table events (activation, deactivation and deletion).
	 */
	function _handleTableEvents() {
		_handleDeleteUserIconClick();
		_handleActivateUserIconClick();
		_handleDeactivateUserIconClick();
		_handleTransferUserClick();
	}

	/* 
		End of the Handle table events section.
	*/


	/**
	 * Handles the role selection in the modal when activating a user.
	 */
	function _handleRoleSelection() {
		$("input:radio[name ='selectedRole']").change(function () {
			if ($("input:radio[name ='selectedRole']:checked").length > 0) {
				$('.btn-activation-submit').removeClass('disabled');
			} else {
				$('.btn-activation-submit').addClass('disabled');
			}
		});
	}

	return {
		init: function () {
			_handleTableEvents();
			_buildTable();
			_handleRoleSelection();
			_handleShowDeletedUserCheckBoxeChange();
		}
	};
}();

$(document).ready(function () {
	UsersController.init();
});
