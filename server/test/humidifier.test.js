const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildHumidifierDiscovery,
  humidifierStateTopics,
  parseHumidifierCommand,
} = require('../dist/integrations/mqtt/humidifier');

const PREFIX = 'nest';
const SERIAL = '02AA01AC451409XN';

test('discovery declares a humidifier wired to the Nest command and state topics', () => {
  const config = buildHumidifierDiscovery(SERIAL, PREFIX);
  assert.equal(config.unique_id, `nolongerevil_${SERIAL}_humidifier`);
  assert.equal(config.device_class, 'humidifier');
  assert.deepEqual(config.device, { identifiers: [`nolongerevil_${SERIAL}`] });
  assert.equal(config.command_topic, `nest/${SERIAL}/ha/humidifier/set`);
  assert.equal(config.state_topic, `nest/${SERIAL}/ha/humidifier`);
  assert.equal(config.target_humidity_command_topic, `nest/${SERIAL}/ha/target_humidity/set`);
  assert.equal(config.target_humidity_state_topic, `nest/${SERIAL}/ha/target_humidity`);
  assert.equal(config.current_humidity_topic, `nest/${SERIAL}/ha/current_humidity`);
  assert.equal(config.action_topic, `nest/${SERIAL}/ha/humidifier_action`);
  assert.equal(config.availability.topic, `nest/${SERIAL}/availability`);
  assert.deepEqual([config.min_humidity, config.max_humidity], [10, 60]);
});

test('no humidifier, no state topics', () => {
  assert.equal(humidifierStateTopics({ has_humidifier: false, target_humidity: 35 }), null);
  assert.equal(humidifierStateTopics({}), null);
});

test('state topics mirror the device fields', () => {
  assert.deepEqual(
    humidifierStateTopics({ has_humidifier: true, target_humidity_enabled: false, target_humidity: 35, humidifier_state: false }),
    { humidifier: 'OFF', target_humidity: '35', humidifier_action: 'off' },
  );
  assert.deepEqual(
    humidifierStateTopics({ has_humidifier: true, target_humidity_enabled: true, target_humidity: 50, humidifier_state: false }),
    { humidifier: 'ON', target_humidity: '50', humidifier_action: 'idle' },
  );
  assert.deepEqual(
    humidifierStateTopics({ has_humidifier: true, target_humidity_enabled: true, target_humidity: 50, humidifier_state: true }),
    { humidifier: 'ON', target_humidity: '50', humidifier_action: 'humidifying' },
  );
});

test('on/off commands toggle target_humidity_enabled', () => {
  assert.deepEqual(parseHumidifierCommand('humidifier', 'ON'), { target_humidity_enabled: true });
  assert.deepEqual(parseHumidifierCommand('humidifier', 'OFF'), { target_humidity_enabled: false });
  assert.equal(parseHumidifierCommand('humidifier', 'maybe'), null);
});

test('target humidity is clamped to 10-60 and rounded to the Nest 5% step', () => {
  assert.deepEqual(parseHumidifierCommand('target_humidity', '52'), { target_humidity: 50 });
  assert.deepEqual(parseHumidifierCommand('target_humidity', '53'), { target_humidity: 55 });
  assert.deepEqual(parseHumidifierCommand('target_humidity', '75'), { target_humidity: 60 });
  assert.deepEqual(parseHumidifierCommand('target_humidity', '3'), { target_humidity: 10 });
  assert.equal(parseHumidifierCommand('target_humidity', 'abc'), null);
});

test('other commands are not humidifier commands', () => {
  assert.equal(parseHumidifierCommand('fan_mode', 'on'), undefined);
});
