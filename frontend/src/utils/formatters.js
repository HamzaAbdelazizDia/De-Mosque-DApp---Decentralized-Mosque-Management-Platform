/**
 * Format timestamp to readable date
 */
export const formatDate = (timestamp) => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format large numbers with commas
 */
export const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

/**
 * Format ETH amount (limit decimals)
 */
export const formatEth = (eth, decimals = 4) => {
  return parseFloat(eth).toFixed(decimals);
};

/**
 * Calculate time remaining
 */
export const getTimeRemaining = (deadline) => {
  const now = Math.floor(Date.now() / 1000);
  const remaining = deadline - now;

  if (remaining <= 0) {
    return 'Expired';
  }

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  if (days > 0) {
    return `${days}d ${hours}h`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text, maxLength = 50) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Get withdrawal status label
 */
export const getWithdrawalStatusLabel = (status) => {
  const labels = {
    0: 'Pending',
    1: 'Agent Confirmed',
    2: 'Finalized',
    3: 'Disputed',
    4: 'Cancelled',
  };
  return labels[status] || 'Unknown';
};

/**
 * Get proposal status label
 */
export const getProposalStatusLabel = (status) => {
  const labels = {
    0: 'Active',
    1: 'Passed',
    2: 'Rejected',
    3: 'Executed',
    4: 'Cancelled',
  };
  return labels[status] || 'Unknown';
};

/**
 * Get status color class
 */
export const getStatusColor = (status) => {
  const colors = {
    0: 'bg-yellow-100 text-yellow-800',
    1: 'bg-blue-100 text-blue-800',
    2: 'bg-green-100 text-green-800',
    3: 'bg-red-100 text-red-800',
    4: 'bg-gray-100 text-gray-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

export default {
  formatDate,
  formatNumber,
  formatEth,
  getTimeRemaining,
  truncateText,
  getWithdrawalStatusLabel,
  getProposalStatusLabel,
  getStatusColor,
};
