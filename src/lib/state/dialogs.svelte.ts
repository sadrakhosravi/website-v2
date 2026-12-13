/** Which dialog is open. Each dialog shows itself with showModal() while its flag is set and clears it on close. */
export const dialogs = $state({ menu: false, archive: false, viewer: false })
