// Use the same seeded model as the simulator and calibration tools.
importScripts('engine.js');

self.onmessage = ({ data: { id, model, settings } }) => {
  const result = ENGINE.simulate(model, settings);
  self.postMessage({ id, result });
};
