const healthService = require('../services/healthService');

exports.getHealth = (req, res) => {
  const status = healthService.getHealthStatus();
  res.json(status);
};
