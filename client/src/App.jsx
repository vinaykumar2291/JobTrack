
import { useEffect, useRef, useState } from "react";
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from "./services/api";
import "./App.css";

const STATUSES = ["Applied", "Interview", "Selected", "Rejected"];

const STATS = [
  { label: "Applied", status: "Applied" },
  { label: "Interviews", status: "Interview" },
  { label: "Selected", status: "Selected" },
  { label: "Rejected", status: "Rejected" },
];

const getToday = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().split("T")[0];
};

const getEmptyForm = () => ({
  companyName: "",
  jobRole: "",
  status: "Applied",
  appliedDate: getToday(),
  jobDescription: "",
  notes: "",
});

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString(undefined, { timeZone: "UTC" })
    : "-";

const getErrorMessage = (err, fallback) =>
  err.response?.data?.message || fallback;

function App() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(getEmptyForm);
  const [activeLink, setActiveLink] = useState("dashboard");
  const formRef = useRef(null);

  const fetchApplications = async () => {
    try {
      const result = await getApplications();
      setApplications(result.data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load applications."));
    } finally {
      setLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    let ignore = false;

    const loadApplications = async () => {
      try {
        const result = await getApplications();

        if (!ignore) {
          setApplications(result.data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err, "Unable to load applications."));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadApplications();

    return () => {
      ignore = true;
    };
  }, []);

  // Bring the form into view when it opens
  useEffect(() => {
    if (showForm) {
      formRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [showForm, editingId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(getEmptyForm());
    setFormError("");
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData(getEmptyForm());
    setFormError("");
    setShowForm(true);
  };

  const handleEdit = (application) => {
    setFormData({
      companyName: application.companyName,
      jobRole: application.jobRole,
      status: application.status,
      appliedDate: application.appliedDate?.split("T")[0] || "",
      jobDescription: application.jobDescription || "",
      notes: application.notes || "",
    });
    setEditingId(application._id);
    setFormError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      if (editingId) {
        await updateApplication(editingId, formData);
      } else {
        await createApplication(formData);
      }

      closeForm();
      await fetchApplications();
    } catch (err) {
      setFormError(getErrorMessage(err, "Unable to save application."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    setDeletingId(id);

    try {
      await deleteApplication(id);

      if (id === editingId) {
        closeForm();
      }

      await fetchApplications();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete application."));
    } finally {
      setDeletingId(null);
    }
  };

  const searchText = search.trim().toLowerCase();

  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.companyName.toLowerCase().includes(searchText) ||
      application.jobRole.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const countByStatus = (status) =>
    applications.filter((application) => application.status === status).length;

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2 className="brand">
          JobTrack<span>.</span>
        </h2>

        <nav>
          {["dashboard", "applications"].map((link) => (
            <a
              key={link}
              href={`#${link}`}
              className={activeLink === link ? "active" : ""}
              onClick={() => setActiveLink(link)}
            >
              {link === "dashboard" ? "Dashboard" : "Applications"}
            </a>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p>Job Application Tracker</p>
          <small>Stay organized. Get hired.</small>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h1>Dashboard</h1>
            <p className="subtitle">Track your job search journey.</p>
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={handleAdd}
            disabled={saving}
          >
            + Add Application
          </button>
        </header>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <section className="stats-grid">
          <div className="stat-card">
            <p>Total Applications</p>
            <h2>{applications.length}</h2>
          </div>

          {STATS.map(({ label, status }) => (
            <div className="stat-card" key={status}>
              <p>{label}</p>
              <h2>{countByStatus(status)}</h2>
            </div>
          ))}
        </section>

        {showForm && (
          <section className="form-card" ref={formRef}>
            <h2>
              {editingId ? "Edit Job Application" : "Add Job Application"}
            </h2>

            {formError && (
              <p className="error-message" role="alert">
                {formError}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              <input
                name="companyName"
                aria-label="Company name"
                placeholder="Company name"
                value={formData.companyName}
                onChange={handleChange}
                minLength="2"
                required
              />

              <input
                name="jobRole"
                aria-label="Job role"
                placeholder="Job role"
                value={formData.jobRole}
                onChange={handleChange}
                minLength="2"
                required
              />

              <select
                name="status"
                aria-label="Status"
                value={formData.status}
                onChange={handleChange}
              >
                {STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>

              <input
                type="date"
                name="appliedDate"
                aria-label="Applied date"
                value={formData.appliedDate}
                onChange={handleChange}
                required
              />

              <textarea
                name="jobDescription"
                aria-label="Job description"
                placeholder="Job description (optional)"
                value={formData.jobDescription}
                onChange={handleChange}
              />

              <textarea
                name="notes"
                aria-label="Notes"
                placeholder="Notes (optional)"
                value={formData.notes}
                onChange={handleChange}
              />

              <div className="form-actions">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Application"
                      : "Save Application"}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="applications-section" id="applications">
          <div className="section-header">
            <div>
              <h2>Recent Applications</h2>
              <p>Manage and monitor your applications.</p>
            </div>

            <input
              type="search"
              className="search-input"
              aria-label="Search company or role"
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="search-input"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <p role="status">Loading applications...</p>
          ) : filteredApplications.length === 0 ? (
            <p className="empty-state">
              {applications.length > 0
                ? "No applications match your search or status filter."
                : error
                  ? "Applications could not be loaded. Refresh to try again."
                  : "No applications yet. Add your first one to get started."}
            </p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Job Role</th>
                    <th>Status</th>
                    <th>Applied Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map((application) => (
                    <tr key={application._id}>
                      <td>{application.companyName}</td>
                      <td>{application.jobRole}</td>
                      <td>
                        <span
                          className={`status-badge ${application.status.toLowerCase()}`}
                        >
                          {application.status}
                        </span>
                      </td>
                      <td>{formatDate(application.appliedDate)}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => handleEdit(application)}
                            disabled={saving}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete-button"
                            onClick={() => handleDelete(application._id)}
                            disabled={saving || deletingId === application._id}
                          >
                            {deletingId === application._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
