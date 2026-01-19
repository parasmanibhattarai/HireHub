function pad(n, len = 6) {
  return String(n).padStart(len, "0");
}

function bookingNoFromNow(counter) {
  const d = new Date();
  const y = d.getFullYear();
  return `HR-${y}-${pad(counter)}`;
}

module.exports = { bookingNoFromNow };
