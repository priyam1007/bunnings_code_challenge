const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const sizzlingHotRoutes = require("./routes/sizzlingHotRoutes");

require("dotenv").config();

const app = express();
// Standard JSON parsing for any future endpoints that accept request bodies.
app.use(express.json());
app.use(
  cors({
    origin: "*",
    credentials: true,
  }),
);

app.get("/", (req, res) => {
  res.send("API is Running");
});

app.use("/api/sizzling-hot", sizzlingHotRoutes);

const PORT = process.env.PORT || 5001;

// Exported for tests and for future integration-style bootstrapping if needed.
const server = app.listen(PORT, () => {
  console.log(`Server Started on Port ${PORT}`);
});
