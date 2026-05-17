const express = require("express");
const { getSizzlingHotResults } = require("../controllers/sizzlingHotController");

const router = express.Router();

router.get("/results", getSizzlingHotResults);

module.exports = router;
