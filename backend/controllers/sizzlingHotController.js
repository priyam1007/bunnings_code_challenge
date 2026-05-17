const { computeResults } = require("../services/sizzlingHotService");

const getSizzlingHotResults = (req, res) => {
  // The controller stays intentionally thin so the business rules remain
  // isolated in the service layer and can be tested independently.
  const results = computeResults();
  res.json(results);
};

module.exports = {
  getSizzlingHotResults,
};
