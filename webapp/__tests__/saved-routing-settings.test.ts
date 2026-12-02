// Unit tests for routing settings read from saved prefs: they hold whether or not the Settings modal is mounted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prefs } from '../prefs';
import { landIndexFile, savedRoutingOptions, unsupportedSettingError } from '../saved-routing-settings';

void test('unsupportedSettingError: coast avoidance unchecked in saved settings blocks the calculation', () => {
  prefs.coastAvoidance = false;
  assert.match(unsupportedSettingError() ?? '', /coast avoidance is not supported/i);
});

void test('unsupportedSettingError: coast avoidance checked lets the calculation run', () => {
  prefs.coastAvoidance = true;
  assert.equal(unsupportedSettingError(), undefined);
});

void test('landIndexFile: saved Safety margin on routes against the dilated coastline', () => {
  prefs.safetyMargin = true;
  assert.equal(landIndexFile(), 'dilated-edge-index.bin.gz');
});

void test('landIndexFile: saved Safety margin off routes against the plain coastline', () => {
  prefs.safetyMargin = false;
  assert.equal(landIndexFile(), 'edge-index.bin.gz');
});

void test('savedRoutingOptions: saved limits, motor, wait-for-wind and tack settings reach the router', () => {
  prefs.maxWindKn = '25';
  prefs.maxWaveM = '';
  prefs.motorSpeedKn = '6';
  prefs.motorBelowKn = '3';
  prefs.waitForWind = true;
  prefs.tackPenaltySec = '45';
  prefs.tackThresholdDeg = '50';
  assert.deepEqual(savedRoutingOptions(), {
    motorBelowKn: 3,
    motorSpeedKn: 6,
    waitForWind: true,
    maxWindKn: 25,
    maxWaveM: undefined,
    tackPenaltySec: 45,
    tackThresholdDeg: 50,
  });
});

void test('savedRoutingOptions: a saved Max wave limit is reported so the calculation can be blocked', () => {
  prefs.maxWaveM = '3';
  assert.equal(savedRoutingOptions().maxWaveM, 3);
});

void test('savedRoutingOptions: empty saved fields mean no limit and no motoring', () => {
  prefs.maxWindKn = '';
  prefs.maxWaveM = '';
  prefs.motorSpeedKn = '';
  prefs.motorBelowKn = '';
  prefs.waitForWind = false;
  prefs.tackPenaltySec = '';
  prefs.tackThresholdDeg = '';
  assert.deepEqual(savedRoutingOptions(), {
    motorBelowKn: undefined,
    motorSpeedKn: undefined,
    waitForWind: undefined,
    maxWindKn: undefined,
    maxWaveM: undefined,
    tackPenaltySec: 0,
    tackThresholdDeg: 60,
  });
});
