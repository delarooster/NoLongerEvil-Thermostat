/**
 * Whole-house humidifier wired to the Nest Star terminal (device.has_humidifier).
 *
 * Home Assistant MQTT humidifier: on/off maps to device.target_humidity_enabled,
 * the target to device.target_humidity, and the action to device.humidifier_state.
 */

const MIN_HUMIDITY = 10;
const MAX_HUMIDITY = 60;
const STEP = 5;

export function buildHumidifierDiscovery(serial: string, topicPrefix: string): any {
  const base = `${topicPrefix}/${serial}/ha`;
  return {
    unique_id: `nolongerevil_${serial}_humidifier`,
    name: 'Humidifier',
    object_id: `nest_${serial}_humidifier`,
    device: {
      identifiers: [`nolongerevil_${serial}`],
    },
    device_class: 'humidifier',
    state_topic: `${base}/humidifier`,
    command_topic: `${base}/humidifier/set`,
    payload_on: 'ON',
    payload_off: 'OFF',
    target_humidity_state_topic: `${base}/target_humidity`,
    target_humidity_command_topic: `${base}/target_humidity/set`,
    current_humidity_topic: `${base}/current_humidity`,
    action_topic: `${base}/humidifier_action`,
    min_humidity: MIN_HUMIDITY,
    max_humidity: MAX_HUMIDITY,
    availability: {
      topic: `${topicPrefix}/${serial}/availability`,
      payload_available: 'online',
      payload_not_available: 'offline',
    },
    qos: 0,
  };
}

export function humidifierStateTopics(
  device: any
): { humidifier: string; target_humidity: string; humidifier_action: string } | null {
  if (!device?.has_humidifier) {
    return null;
  }
  const enabled = device.target_humidity_enabled === true;
  return {
    humidifier: enabled ? 'ON' : 'OFF',
    target_humidity: String(device.target_humidity),
    humidifier_action: !enabled ? 'off' : device.humidifier_state === true ? 'humidifying' : 'idle',
  };
}

/**
 * Device fields for a humidifier command; null for an invalid value, undefined for a non-humidifier command.
 */
export function parseHumidifierCommand(command: string, value: string): Record<string, any> | null | undefined {
  if (command === 'humidifier') {
    if (value === 'ON') return { target_humidity_enabled: true };
    if (value === 'OFF') return { target_humidity_enabled: false };
    return null;
  }
  if (command === 'target_humidity') {
    const requested = parseFloat(value);
    if (isNaN(requested)) return null;
    const stepped = Math.round(requested / STEP) * STEP;
    return { target_humidity: Math.min(MAX_HUMIDITY, Math.max(MIN_HUMIDITY, stepped)) };
  }
  return undefined;
}
