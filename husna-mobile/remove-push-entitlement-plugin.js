const { withEntitlementsPlist } = require('@expo/config-plugins');

// Reminders are scheduled on the phone, so the app needs no push capability.
// expo-notifications adds this entitlement, and the App Store profile does not have it.
module.exports = function removePushEntitlement(config) {
  return withEntitlementsPlist(config, (c) => {
    delete c.modResults['aps-environment'];
    return c;
  });
};
