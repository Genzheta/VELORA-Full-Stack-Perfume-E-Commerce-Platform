
const adminTransitions = {
  pending_payment: ['cancelled'],
  paid: ['processing'],
  processing: ['shipped'],
  shipped: ['delivered'],
};

function canAdminChange(from, to) {
  return (adminTransitions[from] || []).includes(to);
}

module.exports = { canAdminChange };