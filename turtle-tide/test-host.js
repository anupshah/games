// Loopback, `.local` names and private network addresses. Anywhere else is where people play.
const patterns = [
  /^localhost$/, /^\[::1\]$/, /\.local$/,
  /^(127|10)(\.\d{1,3}){3}$/, /^192\.168(\.\d{1,3}){2}$/, /^172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}$/,
  /^\[(f[cd][0-9a-f]{2}|fe80):[0-9a-f:]*\]$/
];
export const testHost = hostname=>patterns.some(pattern=>pattern.test(hostname));
