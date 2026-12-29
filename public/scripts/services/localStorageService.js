'use strict';

var LocalStorageService = function () {
	/*
		Variables and constants section.
	*/

	/**
	 * Possible items of the _local storage_.
	 */
	var ITEM = {
		RDV_CONFIRMATION_TICKET_COUNT: 'rdvConfirmationTicketCount'
	};


	/*
		Utils section.
	*/


	/**
	 * States whether or not the item is known from the app.
	 * 
	 * @param {string} item Item of the _local storage_. Must be part of the `ITEM` enum.
	 * @returns {boolean} Whether the item is known or not.
	 */
	function _isItemValid(item) {
		var isValid = Object.keys(ITEM).some(function (key) { return ITEM[key] === item; });

		if (!isValid) {
			console.error('The item "' + item + '" does not exist.');
		}

		return isValid;
	}


	/*
		Getter section.
	*/


	/**
	 * Gets the value associated to a given item.
	 * 
	 * @param {string} item Item of the _local storage_. Must be part of the `ITEM` enum.
	 * @returns {any} The value associated to the item.
	 */
	function _getItem(item) {
		return JSON.parse(localStorage.getItem(item));
	}

	/**
	 * Gets the number of printed confirmation ticket for a specific appointment ID.
	 * 
	 * @param {string} idPatient An appointment ID.
	 * @returns {number} The count of printed confirmation ticket.
	 */
	function _getRdvConfirmationTicketCountFor(idPatient) {
		var rdvCountList = _getItem(ITEM.RDV_CONFIRMATION_TICKET_COUNT);

		rdvCountList = rdvCountList ? rdvCountList : {};	// If the item doesn't exist already, create an empty object.

		var rdvCountIdPatient = rdvCountList[idPatient];

		return rdvCountIdPatient ? rdvCountIdPatient : 0;
	}


	/*
		Setter section.
	*/


	/**
	 * Set an item with its value.
	 * 
	 * @param {string} item Item of the _local storage_. Must be part of the `ITEM` enum.
	 * @param {any} value Value associated to an item.
	 */
	function _setItem(item, value) {
		if (!_isItemValid(item)) {
			return;
		}

		localStorage.setItem(item, JSON.stringify(value));
	}

	/**
	 * Increments the number of printed confirmation ticket for a specific appointment ID.
	 * 
	 * @param {string} idPatient An appointment ID.
	 */
	function _addRdvConfirmationTicketCount(idPatient) {
		var rdvCountList = _getItem(ITEM.RDV_CONFIRMATION_TICKET_COUNT);

		rdvCountList = rdvCountList ? rdvCountList : {};	// If the item doesn't exist already, create an empty object.

		if (rdvCountList[idPatient]) {
			rdvCountList[idPatient]++;
		} else {
			rdvCountList[idPatient] = 1;
		}

		_setItem(ITEM.RDV_CONFIRMATION_TICKET_COUNT, rdvCountList);
	}


	/*
		Clear the local storage section.
	*/


	function _clear() {
		localStorage.clear();
	}


	/*
		Service exports section.
	*/


	return {
		/* Constant */
		ITEM: ITEM,
		/* Getter */
		getRdvConfirmationTicketCountFor: _getRdvConfirmationTicketCountFor,
		/* Setter */
		addRdvConfirmationTicketCount: _addRdvConfirmationTicketCount,
		/* CLear */
		clear: _clear
	};
}();
