const EQUIPMENT_TYPES = ["Excavator", "Bulldozer", "Crane", "Grader", "Loader", "Dump Truck"];
const SITES = ["Site A", "Site B", "Site C", "Site D", "Site E"];
const CONDITIONS = ["Good", "Fair", "Needs Service"];
const OPERATORS = ["OP-101", "OP-102", "OP-103", "OP-104", "OP-105", null]; // null = missing operator

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function generateAsset(index) {
  const rentalDays = 15 + Math.floor(Math.random() * 60);
  const daysSinceCheckIn = Math.floor(Math.random() * (rentalDays + 15)); // some overdue
  const checkInDate = daysAgo(daysSinceCheckIn);
  const checkOutDate = new Date(checkInDate);
  checkOutDate.setDate(checkOutDate.getDate() + rentalDays);

  return {
    equipmentId: `CAT-${4000 + index}`,
    equipmentType: randomFrom(EQUIPMENT_TYPES),
    siteId: randomFrom(SITES),
    checkInDate,
    checkOutDate,
    rentalDays,
    engineHoursPerDay: +(3 + Math.random() * 9).toFixed(1),
    idleHoursPerDay: +(Math.random() * 7).toFixed(1),
    lastOperatorId: randomFrom(OPERATORS),
    condition: randomFrom(CONDITIONS), // placeholder — not in real dataset yet
  };
}

export function generateMockAssets(count = 25) {
  return Array.from({ length: count }, (_, i) => generateAsset(i));
}

// ---- Derived fields — compute these at runtime, never store them ----

export function getStatus(asset) {
  const today = new Date();
  if (today > asset.checkOutDate) return "overdue";
  if (asset.idleHoursPerDay > 4) return "idle";
  return "active";
}

export function getRemainingDays(asset) {
  const today = new Date();
  const diffMs = asset.checkOutDate - today;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getUtilization(asset) {
  const total = asset.engineHoursPerDay + asset.idleHoursPerDay;
  return total === 0 ? 0 : +(asset.engineHoursPerDay / total).toFixed(2);
}