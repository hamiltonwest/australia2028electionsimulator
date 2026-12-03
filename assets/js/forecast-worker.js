// Use the same seeded model as the simulator and calibration tools.
importScripts('engine.js');

self.onmessage = ({ data: { id, model, settings } }) => {
  const result = ENGINE.simulate(model, settings);
  // Structured cloning drops prototypes. Send the regional preference-flow
  // overrides once per region and reconnect them to the page's model on receipt.
  const regions = new Map();
  for (const args of result.cargs) {
    const flow = args[0];
    if (!regions.has(flow)) {
      const overrides = {};
      for (const key in flow) {
        if (flow[key] !== model[key]) overrides[key] = flow[key];
      }
      regions.set(flow, overrides);
    }
    args[0] = regions.get(flow);
  }
  self.postMessage({ id, result });
};
