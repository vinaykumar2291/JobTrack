const Application = require("../models/application.model");

// Only these fields can be set by the client
const ALLOWED_FIELDS = [
  "companyName",
  "jobRole",
  "status",
  "appliedDate",
  "jobDescription",
  "notes",
];

const pickAllowedFields = (body = {}) =>
  Object.fromEntries(
    ALLOWED_FIELDS.filter((field) => body[field] !== undefined).map((field) => [
      field,
      body[field],
    ])
  );

// Passes errors to the central error handler in app.js
const asyncHandler = (handler) => async (req, res, next) => {
  try {
    await handler(req, res);
  } catch (error) {
    // Invalid data from the client is a 400, anything else stays a 500
    if (error.name === "ValidationError") {
      error.statusCode = 400;
    } else if (error.name === "CastError") {
      error.statusCode = 400;
      error.message =
        error.path === "_id"
          ? "Invalid application ID"
          : `Invalid value for ${error.path}`;
    }

    next(error);
  }
};

const sendNotFound = (res) =>
  res.status(404).json({
    success: false,
    message: "Application not found",
  });

// Create a new job application
const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create(pickAllowedFields(req.body));

  res.status(201).json({
    success: true,
    message: "Application created successfully",
    data: application,
  });
});

// Get all job applications, newest first
const getApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: applications.length,
    data: applications,
  });
});

// Update an existing job application
const updateApplication = asyncHandler(async (req, res) => {
  const updates = pickAllowedFields(req.body);

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one valid field to update",
    });
  }

  const application = await Application.findByIdAndUpdate(
    req.params.id,
    updates,
    { returnDocument: "after", runValidators: true }
  );

  if (!application) {
    return sendNotFound(res);
  }

  res.status(200).json({
    success: true,
    message: "Application updated successfully",
    data: application,
  });
});

// Delete a job application
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);

  if (!application) {
    return sendNotFound(res);
  }

  res.status(200).json({
    success: true,
    message: "Application deleted successfully",
  });
});

module.exports = {
  createApplication,
  getApplications,
  updateApplication,
  deleteApplication,
};