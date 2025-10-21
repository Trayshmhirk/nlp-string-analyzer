const express = require("express");
const cors = require("cors");
const stringRoute = require("./routes/string");

const app = express();

app.use(cors());
app.use(express.json());

// mount routes
app.use("/strings", stringRoute);

// health check
app.get("/", (req, res) => res.json({ status: "ok" }));

module.exports = app;
