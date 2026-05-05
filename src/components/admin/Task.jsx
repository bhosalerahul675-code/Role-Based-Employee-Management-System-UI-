import React, { useEffect, useState } from "react";
import axios from "axios";

function Task() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState(null); // for task details modal
  const [deleteTarget, setDeleteTarget] = useState(null);

  const token = localStorage.getItem("token");
  const adminId = JSON.parse(atob(token.split(".")[1])).id; // decode JWT to get admin id

  const [task, setTask] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "medium",
    deadline: "",
  });

  useEffect(() => {
    fetchTasks();
    fetchEmployees();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/task/all");
      setTasks(res.data.tasks);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/admin/allemployee", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmployees(res.data.employees);
    } catch (err) {
      console.log(err);
    }
  };

  const changeHandler = (e) => setTask({ ...task, [e.target.name]: e.target.value });

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await axios.post(
        "http://localhost:3000/api/task/create",
        { ...task, assignedBy: adminId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTask({ title: "", description: "", assignedTo: "", priority: "medium", deadline: "" });
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/api/task/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks((prev) => prev.filter((t) => t._id !== id));
      setDeleteTarget(null);
    } catch (err) {
      console.log(err);
    }
  };

  const priorityBadge = (p) => {
    const map = {
      high: "bg-danger bg-opacity-10 text-danger",
      medium: "bg-warning bg-opacity-10 text-warning",
      low: "bg-success bg-opacity-10 text-success",
    };
    return <span className={`badge ${map[p]}`}>{p}</span>;
  };

  const statusBadge = (s) => {
    const map = {
      pending: "bg-warning bg-opacity-10 text-warning",
      "in-progress": "bg-primary bg-opacity-10 text-primary",
      completed: "bg-success bg-opacity-10 text-success",
      rejected: "bg-danger bg-opacity-10 text-danger",
    };
    return <span className={`badge ${map[s]}`}>{s}</span>;
  };

  // group tasks by employee
  const tasksByEmployee = employees.map((emp) => ({
    emp,
    tasks: tasks.filter((t) => t.assignedTo === emp.user?._id || t.assignedTo?._id === emp.user?._id),
  })).filter((g) => g.tasks.length > 0);

  const initials = (name) =>
    name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-semibold mb-0">Tasks</h4>
          <p className="text-muted small mb-0">{tasks.length} total tasks</p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "✕ Cancel" : "+ Assign Task"}
        </button>
      </div>

      {/* ===== ASSIGN TASK FORM ===== */}
      {showForm && (
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h5 className="fw-semibold mb-3">Assign New Task</h5>
          <form onSubmit={submitHandler}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small text-muted">Task Title *</label>
                <input
                  className="form-control form-control-sm"
                  name="title"
                  placeholder="e.g. Fix login bug"
                  value={task.title}
                  onChange={changeHandler}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">Assign To *</label>
                <select
                  className="form-select form-select-sm"
                  name="assignedTo"
                  value={task.assignedTo}
                  onChange={changeHandler}
                  required
                >
                  <option value="">Select employee</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp.user?._id}>
                      {emp.fullname} — {emp.department} — {emp.position?.toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label className="form-label small text-muted">Description *</label>
                <textarea
                  className="form-control form-control-sm"
                  name="description"
                  placeholder="Describe the task..."
                  rows={3}
                  value={task.description}
                  onChange={changeHandler}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">Priority</label>
                <select
                  className="form-select form-select-sm"
                  name="priority"
                  value={task.priority}
                  onChange={changeHandler}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">Deadline *</label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  name="deadline"
                  value={task.deadline}
                  onChange={changeHandler}
                  required
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-3">
              <button className="btn btn-primary btn-sm" disabled={loading}>
                {loading ? "Assigning..." : "Assign Task"}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===== STATS ===== */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total", count: tasks.length, color: "primary" },
          { label: "Pending", count: tasks.filter(t => t.status === "pending").length, color: "warning" },
          { label: "In Progress", count: tasks.filter(t => t.status === "in-progress").length, color: "info" },
          { label: "Completed", count: tasks.filter(t => t.status === "completed").length, color: "success" },
        ].map(({ label, count, color }) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="card border-0 shadow-sm p-3 text-center">
              <p className="text-muted small mb-1">{label}</p>
              <h3 className={`fw-bold text-${color} mb-0`}>{count}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* ===== EMPLOYEE TASK GROUPS ===== */}
      <div className="mb-4">
        <h5 className="fw-semibold mb-3">Tasks by Employee</h5>
        {tasksByEmployee.length === 0 ? (
          <div className="card border-0 shadow-sm p-4 text-center text-muted">
            No tasks assigned yet. Click "+ Assign Task" to get started.
          </div>
        ) : (
          tasksByEmployee.map(({ emp, tasks: empTasks }) => (
            <div key={emp._id} className="card border-0 shadow-sm mb-3">
              {/* Employee Row - clickable */}
              <div
                className="d-flex align-items-center justify-content-between p-3"
                style={{ cursor: "pointer" }}
                onClick={() =>
                  setSelectedEmp(selectedEmp?._id === emp._id ? null : emp)
                }
              >
                <div className="d-flex align-items-center gap-3">
                  <div style={{
                    width: 38, height: 38, borderRadius: "50%",
                    background: "#B5D4F4", color: "#0C447C",
                    display: "flex", alignItems: "center",
                    justifyContent: "center", fontWeight: 600, fontSize: 13,
                    flexShrink: 0,
                  }}>
                    {initials(emp.fullname)}
                  </div>
                  <div>
                    <p className="mb-0 fw-semibold small">{emp.fullname}</p>
                    <p className="mb-0 text-muted" style={{ fontSize: 11 }}>
                      {emp.department} · {emp.position?.toLowerCase()}
                    </p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-primary bg-opacity-10 text-primary">
                    {empTasks.length} task{empTasks.length > 1 ? "s" : ""}
                  </span>
                  <span style={{ fontSize: 12, color: "#888" }}>
                    {selectedEmp?._id === emp._id ? "▲" : "▼"}
                  </span>
                </div>
              </div>

              {/* Task Details - expand on click */}
              {selectedEmp?._id === emp._id && (
                <div className="border-top">
                  {empTasks.map((t) => (
                    <div
                      key={t._id}
                      className="p-3 border-bottom"
                      style={{ background: "#fafafa" }}
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div style={{ flex: 1 }}>
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <p className="mb-0 fw-semibold small">{t.title}</p>
                            {priorityBadge(t.priority)}
                            {statusBadge(t.status)}
                            {t.isLate && (
                              <span className="badge bg-danger bg-opacity-10 text-danger">Late</span>
                            )}
                          </div>
                          <p className="text-muted mb-2" style={{ fontSize: 12 }}>
                            {t.description}
                          </p>
                          <div className="d-flex gap-3" style={{ fontSize: 11, color: "#888" }}>
                            <span>📅 Deadline: {new Date(t.deadline).toLocaleDateString()}</span>
                            {t.completedAt && (
                              <span>✅ Completed: {new Date(t.completedAt).toLocaleDateString()}</span>
                            )}
                            {t.performancePoint > 0 && (
                              <span>⭐ Points: {t.performancePoint}</span>
                            )}
                          </div>
                          {t.submissionText && (
                            <div className="mt-2 p-2 rounded" style={{ background: "#E6F1FB", fontSize: 12 }}>
                              <span className="text-muted">Submission: </span>{t.submissionText}
                            </div>
                          )}
                          {t.adminRemark && (
                            <div className="mt-1 p-2 rounded" style={{ background: "#EAF3DE", fontSize: 12 }}>
                              <span className="text-muted">Remark: </span>{t.adminRemark}
                            </div>
                          )}
                        </div>
                        <button
                          className="btn btn-sm btn-outline-danger ms-3"
                          style={{ fontSize: 11, whiteSpace: "nowrap" }}
                          onClick={() => setDeleteTarget(t)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* ===== ALL TASKS TABLE ===== */}
      <div className="card border-0 shadow-sm p-4">
        <h5 className="fw-semibold mb-3">All Tasks</h5>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ fontSize: 13 }}>Title</th>
                <th style={{ fontSize: 13 }}>Assigned To</th>
                <th style={{ fontSize: 13 }}>Priority</th>
                <th style={{ fontSize: 13 }}>Status</th>
                <th style={{ fontSize: 13 }}>Deadline</th>
                <th style={{ fontSize: 13 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    No tasks found.
                  </td>
                </tr>
              ) : (
                tasks.map((t) => (
                  <tr key={t._id}>
                    <td className="small fw-semibold">{t.title}</td>
                    <td className="small text-muted">
                      {employees.find(e => e.user?._id === t.assignedTo || e.user?._id === t.assignedTo?._id)?.fullname || "—"}
                    </td>
                    <td>{priorityBadge(t.priority)}</td>
                    <td>{statusBadge(t.status)}</td>
                    <td className="small text-muted">
                      {new Date(t.deadline).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        style={{ fontSize: 11 }}
                        onClick={() => setDeleteTarget(t)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== DELETE CONFIRM ===== */}
      {deleteTarget && (
        <div className="alert alert-danger d-flex align-items-center gap-3 mt-3">
          <span>
            Delete task <strong>{deleteTarget.title}</strong>? This cannot be undone.
          </span>
          <button
            className="btn btn-danger btn-sm ms-auto"
            onClick={() => handleDelete(deleteTarget._id)}
          >
            Delete
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setDeleteTarget(null)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default Task;