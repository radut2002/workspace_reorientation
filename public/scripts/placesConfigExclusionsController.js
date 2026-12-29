/**
 * Client-side JavaScript for place management page (Clinic's exclusion blocks configuration section).
 * Requires a `__i18n` object.
 */
var PlacesConfigExclusionsController = function () {
	/** jQuery selector for the Active Exclusion Blocks body. */
	var activeExclusionBlocksBodySelector = '#active-exclusion-blocks-body';

	/** jQuery selector for the Active Exclusion Blocks body. */
	var availableExclusionBlocksBodySelector = '#available-exclusion-blocks-body';

	/** jQuery selector for the Available Exclusion Block. */
	var availableExclusionBlockSelector = '.available-exclusion-block';

	/** jQuery selector for both the Exclusion Block body containers for sortable. */
	var exclusionBlockBodyContainerSelector = '.exclusion-blocks-body';

	/** jQuery selector for both the removing active Exclusion Block modal content. */
	var removingActiveExclusionBlockModalContentSelector = '#removing-active-exclusion-block-modal-content';

	/** JQuery selector for the bloc pathologies checkboxes. */
	var checkboxesSelector = '.pathologies-checkbox';

	var MAX_EXCLUSION_BLOCKS = 7;

	/**
	 * Makes the Ajax call to get the Exclusion Blocks of a specific clinic.
	 */
	var _getExclusionBlocksForClinic = function () {
		var selectedClinicInfos = PlacesInstitutionController.getSelectedClinicInfos();
		var sFunc = function (exclusionBlocks) {
			_buildExclusionBlocsColumn(exclusionBlocks, true);
			_removeActiveBlocksFromAvailableColumn(exclusionBlocks);
			_initSortable();
		};
		var fFunc = function (xhr) { };
		ExclusionBlockService.getExclusionBlocksForClinic(selectedClinicInfos.clinicPlaceId, {}, sFunc, fFunc);
	}

	/**
	 * Makes the Ajax call to get all the Exclusion Blocks.
	 */
	var _getExclusionBlocks = function () {
		var sFunc = function (exclusionBlocks) {
			exclusionBlocks.sort(function (a, b) {
				return a.blocId - b.blocId;
			});
			_buildExclusionBlocsColumn(exclusionBlocks, false);
			_getExclusionBlocksForClinic();
		};
		var fFunc = function (xhr) { };
		ExclusionBlockService.getAllExclusionBlocks({}, sFunc, fFunc);
	};

	/**
	 * Builds the HTML for the exclusion blocks, and adds it to the DOM.
	 *
	 * @param {Array} exclusionBlocks The exclusion blocks of the selected clinic.
	 * @param {Boolean} activeSection True if we are rendering the active column, false if we are rendering the inactive column.
	 */
	function _buildExclusionBlocsColumn(exclusionBlocks, activeSection) {
		var res = '';

		var activeBlockClass, checkboxContainerClass, liClass;
		if (activeSection) {
			activeBlockClass = "active-exclusion-block green-sharp";
			checkboxContainerClass = '';
			liClass = 'selected'
		} else {
			activeBlockClass = "available-exclusion-block grey-salt";
			checkboxContainerClass = ' hidden'
			liClass = '';
		}

		if (exclusionBlocks.length > 0) {
			exclusionBlocks.forEach(function (block) {
				res +=
					'<div class="portlet portlet-sortable box exclusion-bloc ' + activeBlockClass + '" block-id="' + block.blocId + '">' +
					'<div class="portlet-title"><div class="caption">' +
					'<i class="fa fa-ban"></i> <span class="caption-subject bold exclusion-bloc-title">' + block.blocId + ' - ' + block.name + ' </span>' +
					'<span class="exclusion-block-complaint-modified-label italic float-right hidden">*' + __i18n.exclusionBlockModifiedLabel + ' </span>' +
					'</div><div class="tools">' +
					'<a class="collapse" href="javascript:;" data-original-title="" title=' + __i18n.commonCollapsiblePanelTooltip + '></a></div></div>' +
					'<div class="portlet-body"><div class="row"><ul class="h4 exclusion-list">';

				// Excluded pathologies
				for (var i = 0; i < block.complaints.length; i++) {
					var isActive = block.complaints[i].active;

					res +=
						'<li class="' + liClass + '" complaint-id="' + block.complaints[i].complaintId + '">' +
						'<div class="checkbox-container display-inline' + checkboxContainerClass + '">' +
						'<input type="checkbox" class="margin-right-20 icheck pathologies-checkbox" name="complaint-active-status"' + (isActive ? ' checked' : '') + '>' +
						'</div>' +
						'<span>' + block.complaints[i].name + '</span>';

					res += isActive
						? '<span style="float: right; margin-top: 7px;" class="badge badge-danger margin-right-20">' +
						__i18n.configurationExclusionBlocksDeclinedBadgeMessage +
						"</span>"
						:
						'<span style="float: right; margin-top: 7px;" class="badge badge-green margin-right-20' + (activeSection ? '' : ' hidden') + '">' +
						__i18n.configurationExclusionBlocksApprovedBadgeMessage +
						"</span>";


					res += '</li>';
				}
				res += '</ul></div>';

				if (block.neededRessources && block.neededRessources.length) {
					var neededResourceClass = block.neededRessources ? '' : 'display-none';
					res += '<div class="' + neededResourceClass + '"><span class="h4">' + __i18n.exclusionBlocksRequiredRessources + '</span><ul>';

					block.neededRessources.forEach(function (resource) {
						res += '<li class="bold"><span>' + resource + '</span>';
					});
					res += '</ul></div>';
				}
				res += '</div></div>';
			});
		} else {
			$(activeSection ? activeExclusionBlocksBodySelector : availableExclusionBlocksBodySelector).html(res);
			
			return;
		}

		$(activeSection ? activeExclusionBlocksBodySelector : availableExclusionBlocksBodySelector).html(res);

		_initComplaintActiveStatusCheckboxes();
		_handleComplaintActiveStatusCheckboxesClick();

		if (activeSection) {
			exclusionBlocks.forEach(function (block) {
				_setExclusionBlockModifiedLabelVisibility(block.blocId);
			});
		}
	}

	/**
	 * Sets the visibility of the _modified_ label of an exclusion block.
	 * If the number of checked box is equal or higher than the number of complaints for the block,
	 * the label is hidden. Or else, it is visible.
	 * 
	 * @param {number} blockId ID of an exclusion bloc.
	 */
	function _setExclusionBlockModifiedLabelVisibility(blockId) {
		var $block = $('.active-exclusion-block[block-id=' + blockId + ']');
		var nbChecked = $block.find('.exclusion-list .checked').length;
		var nbComplaints = $block.find('.exclusion-list > li').length;

		$block.find('.exclusion-block-complaint-modified-label').toggleClass('hidden', nbChecked >= nbComplaints);
	}


	/*
		Complaint's active status checkbox section.
	*/


	/**
	 * Initializes the complaints' status checkbox.
	 */
	function _initComplaintActiveStatusCheckboxes() {
		$(checkboxesSelector).iCheck({
			checkboxClass: 'icheckbox_square-red',
			radioClass: 'iradio_square-red'
		});
	}

	/**
	 * Handles the checkboxes' behaviour when user clicks on them.
	 */
	function _handleComplaintActiveStatusCheckboxesClick() {
		$(checkboxesSelector).on('ifClicked', function (e) {
			var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;
			var blocId = parseInt($(this).closest('.exclusion-bloc').attr('block-id'));
			var blocName = $(this).closest('.portlet.exclusion-bloc').find('.exclusion-bloc-title').text();
			var complaintId = parseInt($(this).closest('li.selected').attr('complaint-id'));
			var complaintName = $(this).closest('.checkbox-container').next().text();

			_requestChangeActiveStatusComplaint(clinicId, blocId, blocName, complaintId, complaintName, this);
		});
	}

	/**
	 * Requests to change the `active` status of a complaint of an exclusion block for a clinic.
	 * 
	 * @param {string} clinicId ID of the selected clinic.
	 * @param {number} blockId ID of the block being modified.
	 * @param {string} blockName Name of the block being modified.
	 * @param {number} complaintId ID of the complaint being modified.
	 * @param {string} complaintName Name of the complaint being modified.
	 * @param {HTMLElement} checkbox The clicked checkbox.
	 */
	function _requestChangeActiveStatusComplaint(clinicId, blockId, blockName, complaintId, complaintName, checkbox) {
		var payload = { "active": !checkbox.checked };
		var sFunc = function (data) {
			/*
				Toastr notification.
			*/
			var toastrMsg = checkbox.checked ?
				__i18n.exclusionBlockModificationComplaintActivatedSuccessMsg :
				__i18n.exclusionBlockModificationComplaintDeactivatedSuccessMsg;

			toastr.success(
				toastrMsg.replace('%complaint', complaintName).replace('%bloc', blockName),
				__i18n.exclusionBlocModificationSuccessTitle);

			/*
				Toggle the badge - green/red and its text.
			*/
			var badge = $(checkbox).closest('.checkbox-container').siblings('.badge');

			_toggleExclusionComplaintBadgeStatus(badge, !checkbox.checked)

			/*
				Exclusion block 'modified' label visibility.
			*/
			_setExclusionBlockModifiedLabelVisibility(blockId);
		}
		var fFunc = function (xhr) {
			$(checkbox).iCheck('toggle');
		}

		ExclusionBlockService.setComplaintStatusInExclusionBlockForClinic(clinicId, blockId, complaintId, payload, sFunc, fFunc);
	}

	/**
	 * Toggles the state of the badge. If the `shouldBeActivated` parameter is `true`,
	 * it sets the badge in _actived_ mode. Or else, it sets it in _deactivated_ mode.
	 * 
	 * @param {HTMLElement} badge The _badge_ element.
	 * @param {boolean} shouldBeActivated Whether the badge should be in _active_ status or not.
	 */
	function _toggleExclusionComplaintBadgeStatus(badge, shouldBeActivated) {
		var $badge = $(badge);

		$badge.toggleClass('badge-green', shouldBeActivated);
		$badge.toggleClass('badge-danger', !shouldBeActivated);

		if (shouldBeActivated) {
			$badge.text(__i18n.configurationExclusionBlocksApprovedBadgeMessage);
		} else {
			$badge.text(__i18n.configurationExclusionBlocksDeclinedBadgeMessage);
		}
	}


	function _removeActiveBlocksFromAvailableColumn(exclusionBlocks) {
		var inactiveExclusionBlocks = $(availableExclusionBlockSelector);
		var blockIdsToRemove = [];

		exclusionBlocks.forEach(function (block) {
			blockIdsToRemove.push(block.blocId);
		});

		for (var i = 0; i < inactiveExclusionBlocks.length; i++) {
			var isIncluded = false;

			for (var j = 0; j < blockIdsToRemove.length && !isIncluded; j++) {
				isIncluded = blockIdsToRemove[j] === parseInt(inactiveExclusionBlocks[i].attributes['block-id'].value);
			}

			if (isIncluded) {
				$(inactiveExclusionBlocks[i]).remove();
			}
		}
	}

	function _initSortable() {
		$(exclusionBlockBodyContainerSelector).sortable({
			connectWith: exclusionBlockBodyContainerSelector,
			dropOnEmpty: true,
			forceHelperSize: true,
			placeholder: 'ui-sortable-placeholder portlet-sortable-placeholder',
			forcePlaceholderSize: true,
			tolerance: 'pointer',
			receive: function (evt, ui) {
				_handleMovedSortable(ui);
			},
			start: function (evt, ui) {
				var isActiveBlock = ui.item.hasClass('active-exclusion-block');
				isActiveBlock ? $(availableExclusionBlocksBodySelector).addClass('destination-placeholder-container')
					: $(activeExclusionBlocksBodySelector).addClass('destination-placeholder-container');
			},
			stop: function (evt, ui) {
				$(exclusionBlockBodyContainerSelector).css('min-height', '400px').removeClass('destination-placeholder-container activated-placeholder-container');
			},
			change: function (evt, ui) {
				$(exclusionBlockBodyContainerSelector).removeClass('activated-placeholder-container');
				ui.placeholder.parent().addClass('activated-placeholder-container');
			}
		});

		$(exclusionBlockBodyContainerSelector).on('mousedown', function (event) {
			var maxHeight = Math.max($(availableExclusionBlocksBodySelector).height(), $(activeExclusionBlocksBodySelector).height());
			$(availableExclusionBlocksBodySelector).css('min-height', maxHeight);
			$(activeExclusionBlocksBodySelector).css('min-height', maxHeight);
		});
	}

	/**
	 * Handles a moved exclusion block and figures out wether it adds or removes it.
	 * @param {Object} ui Exclusion block to be removed from the active ones.
	 */
	function _handleMovedSortable(ui) {
		var blockId = $(ui.item[0]).attr('block-id');
		var blockIdSelector = "div[block-id='" + blockId + "']";
		var checkboxesContainer = $(blockIdSelector).find('.checkbox-container');
		var checkboxes = $(blockIdSelector).find('.icheckbox_square-red');

		if ($(ui.item[0]).hasClass('available-exclusion-block') && $(ui.item[0]).parent().is(activeExclusionBlocksBodySelector)) {
			// From the 'available' to the 'active'
			_addToActiveExclusionBlocs(ui);

			$(checkboxesContainer).removeClass('hidden');
			$(checkboxes).removeClass('disabled');
			$(checkboxes).iCheck('check');
			$(blockIdSelector).find('li').addClass('selected');
			$(ui.item[0]).find('.exclusion-list .badge').toArray().forEach(function (badge) {
				if ($(badge).hasClass('badge-green')) {
					_toggleExclusionComplaintBadgeStatus(badge, false)
				}
				$(badge).removeClass('hidden');
			});
		} else if ($(ui.item[0]).hasClass('active-exclusion-block') && $(ui.item[0]).parent().is(availableExclusionBlocksBodySelector)) {
			// From the 'active' to the 'available'
			$(checkboxesContainer).addClass('hidden');
			$(ui.item[0]).find('.exclusion-block-complaint-modified-label').addClass('hidden');
			$(ui.item[0]).find('.exclusion-list .badge').toArray().forEach(function (badge) {
				$(badge).addClass('hidden');
			});
			$(blockIdSelector).find('li').removeClass('selected');
			_removeExclusionBlock(ui);
		}
	}

	/**
	 * Builds a modal to confirm that the user wants to remove the dragged exclusion bloc.
	 * @param {Object} ui Exclusion block to be removed from the active ones.
	 */
	function _removeExclusionBlock(ui) {
		var bloc = $(ui.item[0]);
		var blockTitle = $(bloc[0]).find('.exclusion-bloc-title')[0].innerText;
		var messageContent = $(removingActiveExclusionBlockModalContentSelector).clone(true);
		messageContent = messageContent.html().replace('__removedExclusionBlocks', function () {
			return ('<ul><li>' + blockTitle + '</li></ul>');
		});

		bootbox.dialog({
			title: '<span>Confirmation</span>',
			message: messageContent,
			buttons: {
				cancel: {
					label: __i18n.commonCancel,
					className: 'btn-default',
					callback: function () {
						_getExclusionBlocks();
					}
				},
				proceed: {
					label: __i18n.commonYes,
					className: 'btn-success',
					callback: function () {
						_removeExclusionBlockFromActiveAjaxCall(bloc, blockTitle);
					}
				}
			},
			size: 'medium'
		});
	}

	/**
	 * Makes the Ajax call to remove the exclusion block from the active ones.
	 * @param {jQueryElem} bloc The exclusion block that is being remove from the active column.
	 * @param {string} blockTitle The exclusion block's title.
	 */
	function _removeExclusionBlockFromActiveAjaxCall(bloc, blockTitle) {
		var selectedClinicInfos = PlacesInstitutionController.getSelectedClinicInfos();
		var payload = {
			excludedBlocks: [
				parseInt(bloc[0].attributes['block-id'].value)
			]
		}
		var sFunc = function (data) {
			toastr.success(__i18n.exclusionBlocksRemoveFromActiveSuccessMessage + blockTitle, __i18n.exclusionBlocksRemoveFromActiveSuccessTitle);
			bloc.removeClass('active-exclusion-block green-sharp').addClass('available-exclusion-block grey-salt');
		};
		var fFunc = function (xhr) {
			$(exclusionBlockBodyContainerSelector).sortable('cancel');
		};
		ExclusionBlockService.removeExclusionBlocks(selectedClinicInfos.clinicPlaceId, payload, sFunc, fFunc);

	}

	function _addToActiveExclusionBlocs(ui) {
		var selectedClinicInfos = PlacesInstitutionController.getSelectedClinicInfos();
		var bloc = $(ui.item[0]);
		var payload = {
			excludedBlocks: [
				parseInt(bloc[0].attributes['block-id'].value)
			]
		}
		var sFunc = function (data) {
			var blocTitle = bloc.find('.exclusion-bloc-title').text();
			toastr.success(__i18n.exclusionBlocksAddToActiveSuccessMessage + blocTitle, __i18n.exclusionBlocksAddToActiveSuccessTitle);
			bloc.removeClass('available-exclusion-block grey-salt').addClass('active-exclusion-block green-sharp');
		};
		var fFunc = function (xhr) { };
		ExclusionBlockService.addExclusionBlocks(selectedClinicInfos.clinicPlaceId, payload, sFunc, fFunc);

	}

	function _countExclusionBlocks(selector) {
		return $(selector).length;
	}

	return {
		init: function () { },
		getExclusionBlocks: _getExclusionBlocks,
		countExclusionBlocks: _countExclusionBlocks,
		availableExclusionBlockSelector: availableExclusionBlockSelector,
		MAX_EXCLUSION_BLOCKS: MAX_EXCLUSION_BLOCKS
	}
}();
