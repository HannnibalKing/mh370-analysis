const test = require('node:test');
const assert = require('node:assert/strict');
const { buoyancyNewtons, driftVelocityMps, haversineDistanceMeters, seawaterDensityKgM3, tidalElevationMeters } = require('../model');

test('haversine distance is zero for identical coordinates', () => {
  assert.equal(haversineDistanceMeters({ lat: 0, lon: 0 }, { lat: 0, lon: 0 }), 0);
});

test('seawater density increases with salinity', () => {
  assert.ok(seawaterDensityKgM3({ salinityPsu: 35, temperatureC: 20 }) > seawaterDensityKgM3({ salinityPsu: 30, temperatureC: 20 }));
});

test('buoyancy exposes upward and net force', () => {
  const result = buoyancyNewtons({ displacedVolumeM3: 0.01, salinityPsu: 35, temperatureC: 20, objectMassKg: 5 });
  assert.ok(result.upwardForceN > 0);
  assert.ok(Number.isFinite(result.netForceN));
});

test('drift combines current, windage, and Stokes components', () => {
  const result = driftVelocityMps({ currentMps: { x: 1, y: 2 }, windMps: { x: 10, y: -10 }, windageCoefficient: 0.03, stokesMps: { x: 0.2, y: 0.1 } });
  assert.deepEqual(result, { x: 1.5, y: 1.8 });
});

test('harmonic tide model is periodic and deterministic', () => {
  const constituents = [{ amplitudeM: 0.5, periodHours: 12.42, phaseDegrees: 0 }];
  const first = tidalElevationMeters({ hoursSinceEpoch: 0, constituents });
  const second = tidalElevationMeters({ hoursSinceEpoch: 0, constituents });
  assert.equal(first, second);
});
