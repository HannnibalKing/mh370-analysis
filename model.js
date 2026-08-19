const EARTH_RADIUS_M = 6_371_000;
const GRAVITY_M_S2 = 9.80665;

function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

function haversineDistanceMeters(first, second) {
  const latitudeDelta = toRadians(second.lat - first.lat);
  const longitudeDelta = toRadians(second.lon - first.lon);
  const latitude1 = toRadians(first.lat);
  const latitude2 = toRadians(second.lat);
  const a = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

function seawaterDensityKgM3({ salinityPsu, temperatureC }) {
  // Linearized engineering approximation near surface seawater conditions.
  return 1000 + 0.78 * salinityPsu - 0.20 * temperatureC;
}

function buoyancyNewtons({ displacedVolumeM3, salinityPsu, temperatureC, objectMassKg }) {
  const density = seawaterDensityKgM3({ salinityPsu, temperatureC });
  return {
    densityKgM3: density,
    upwardForceN: density * GRAVITY_M_S2 * displacedVolumeM3,
    netForceN: (density * displacedVolumeM3 - objectMassKg) * GRAVITY_M_S2,
  };
}

function tidalElevationMeters({ hoursSinceEpoch, constituents }) {
  return constituents.reduce((elevation, constituent) => {
    const angle = 2 * Math.PI * hoursSinceEpoch / constituent.periodHours + toRadians(constituent.phaseDegrees || 0);
    return elevation + constituent.amplitudeM * Math.cos(angle);
  }, 0);
}

function driftVelocityMps({ currentMps, windMps, windageCoefficient = 0.03, stokesMps = { x: 0, y: 0 } }) {
  return {
    x: currentMps.x + windageCoefficient * windMps.x + stokesMps.x,
    y: currentMps.y + windageCoefficient * windMps.y + stokesMps.y,
  };
}

function bayesianPosterior(priors, likelihoods) {
  const unnormalized = priors.map((prior, index) => prior * likelihoods[index]);
  const total = unnormalized.reduce((sum, value) => sum + value, 0);
  return total === 0 ? unnormalized.map(() => 0) : unnormalized.map(value => value / total);
}

const historicalMethods = [
  { name: 'Archimedes buoyancy', approximateDate: '3rd century BCE', formula: 'F_b = rho * g * V', use: 'Floatation and material-density plausibility' },
  { name: 'Ptolemaic spherical coordinates', approximateDate: '2nd century CE', formula: 'Spherical latitude/longitude geometry', use: 'Coordinate and great-circle calculations' },
  { name: 'Harmonic tide decomposition', approximateDate: 'modern oceanography', formula: 'eta(t) = sum(A_i cos(omega_i t + phi_i))', use: 'Periodic sea-level contribution, not a standalone drift field' },
  { name: 'Bayesian evidence updating', approximateDate: '18th century', formula: 'P(H|E) proportional to P(E|H)P(H)', use: 'Transparent combination of independent evidence' },
];

module.exports = {
  EARTH_RADIUS_M,
  GRAVITY_M_S2,
  haversineDistanceMeters,
  seawaterDensityKgM3,
  buoyancyNewtons,
  tidalElevationMeters,
  driftVelocityMps,
  bayesianPosterior,
  historicalMethods,
};
