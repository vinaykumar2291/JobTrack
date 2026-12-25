const express = require("express");

const {
  createApplication,
  getApplications,
  updateApplication,
  deleteApplication,
} = require("../controllers/application.controller");

const router = express.Router();

router.route("/").get(getApplications).post(createApplication);

router.route("/:id").put(updateApplication).delete(deleteApplication);

module.exports = router;