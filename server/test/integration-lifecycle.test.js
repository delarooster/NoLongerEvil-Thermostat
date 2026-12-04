const test = require('node:test');
const assert = require('node:assert/strict');
const { MqttIntegration } = require('../dist/integrations/mqtt/MqttIntegration');
const { IntegrationManager } = require('../dist/integrations/IntegrationManager');

test('MQTT integration is ready before it publishes the initial state', { timeout: 5000 }, async () => {
  const integration = new MqttIntegration('user', { brokerUrl: 'mqtt://stub' }, {}, {}, {});
  for (const step of ['loadUserDevices', 'connectToBroker', 'subscribeToCommands', 'publishDiscoveryMessages',
                      'startDeviceWatching']) {
    integration[step] = async () => {};
  }
  let readyAtInitialPublish;
  integration.publishInitialState = async () => { readyAtInitialPublish = integration.isReady; };

  await integration.initialize();

  assert.equal(readyAtInitialPublish, true);
});

function managerWith(configs) {
  const manager = new IntegrationManager();
  const counts = { created: 0, shutdown: 0 };
  manager.createMqttIntegration = (userId, config) => {
    counts.created += 1;
    return { initialize: async () => {}, shutdown: async () => { counts.shutdown += 1; }, config };
  };
  const stateManager = { getAllEnabledMqttIntegrations: async () => configs.current };
  return { manager, counts, stateManager };
}

test('integrations loaded at boot are not reloaded by the first change check', { timeout: 5000 }, async () => {
  const configs = { current: [{ userId: 'user', config: { brokerUrl: 'mqtt://broker', topicPrefix: 'nest' } }] };
  const { manager, counts, stateManager } = managerWith(configs);
  await manager.initialize(stateManager, {}, {});
  try {
    await manager.checkForChanges();
    assert.deepEqual(counts, { created: 1, shutdown: 0 });
  } finally {
    await manager.shutdown();
  }
});

test('a connection-relevant config change reloads the integration; other fields do not', { timeout: 5000 }, async () => {
  const configs = { current: [{ userId: 'user', config: { brokerUrl: 'mqtt://broker', topicPrefix: 'nest' } }] };
  const { manager, counts, stateManager } = managerWith(configs);
  await manager.initialize(stateManager, {}, {});
  try {
    configs.current = [{ userId: 'user', config: { brokerUrl: 'mqtt://broker', topicPrefix: 'nest', note: 'x' } }];
    await manager.checkForChanges();
    assert.deepEqual(counts, { created: 1, shutdown: 0 });

    configs.current = [{ userId: 'user', config: { brokerUrl: 'mqtt://other', topicPrefix: 'nest' } }];
    await manager.checkForChanges();
    assert.deepEqual(counts, { created: 2, shutdown: 1 });
  } finally {
    await manager.shutdown();
  }
});
