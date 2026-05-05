import React, { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import EmployeeList from "../components/admin/EmployeeList";
import Task from "../components/admin/Task";

function AdminDashboard() {
  const [employees, setEmployees] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const [task, setTask] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "medium",
    deadline: "",
  });

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          "http://localhost:3000/api/admin/allemployee",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setEmployees(res.data.employees);
        console.log(res.data.employees);
      } catch (err) {
        console.log(err);
      }
    };
    fetchEmployees();
  }, []);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/task/all");
        setTasks(res.data.tasks);
      } catch (err) {
        console.log(err);
      }
    };
    fetchTasks();
  }, []);

  const changeHandler = (e) =>
    setTask({ ...task, [e.target.name]: e.target.value });

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:3000/api/task/create", task);
      alert("Task Assigned Successfully");
      setTask({
        title: "",
        description: "",
        assignedTo: "",
        priority: "medium",
        deadline: "",
      });
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="container-fluid p-0">
      <div className="row g-0">
        {/* ===== SIDEBAR ===== */}
        <div
          className="col-12 col-md-3 col-lg-2 bg-dark text-white p-4"
          style={{ minHeight: "100vh" }}
        >
          <h3 className="mb-4">EmployHub</h3>
          <ul className="list-unstyled">
            <li
              className={`mb-3 ${activeTab === "dashboard" ? "fw-bold" : ""}`}
              style={{ cursor: "pointer" }}
              onClick={() => setActiveTab("dashboard")}
            >
              🏠 Dashboard
            </li>
            <li
              className={`mb-3 ${activeTab === "employees" ? "fw-bold" : ""}`}
              style={{ cursor: "pointer" }}
              onClick={() => setActiveTab("employees")}
            >
              👨‍💼 Employees
            </li>
            <li
              className="mb-3"
              style={{ cursor: "pointer" }}
              onClick={() => setActiveTab("tasks")}
            >
              📋 Tasks
            </li>
            <li className="mb-3" style={{ cursor: "pointer" }}>
              📈 Reports
            </li>
          </ul>
        </div>

        {/* ===== ======= MAIN CONTENT ===== */}
        <div className="col-12 col-md-9 col-lg-10 p-3 p-md-4">
          {/* TOPBAR — always visible */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold">Admin Dashboard</h2>
              <p className="text-muted mb-0">Manage employees and tasks</p>
            </div>
            <button className="btn btn-danger btn-sm">Logout</button>
          </div>

          {/* ===== DASHBOARD TAB ===== */}
          {activeTab === "dashboard" && (
            <>
              {/* Stats */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-md-4">
                  <div className="card border-0 shadow-sm p-4 text-center">
                    <h6 className="text-muted">Total Employees</h6>
                    <h2 className="fw-bold">{employees.length}</h2>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-md-4">
                  <div className="card border-0 shadow-sm p-4 text-center">
                    <h6 className="text-muted">Pending Tasks</h6>
                    <h2 className="fw-bold">{pendingTasks}</h2>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-md-4">
                  <div className="card border-0 shadow-sm p-4 text-center">
                    <h6 className="text-muted">Completed Tasks</h6>
                    <h2 className="fw-bold">{completedTasks}</h2>
                  </div>
                </div>
              </div>

              {/* Assign Task Form */}
              <div className="card border-0 shadow-sm p-4 mb-4">
                <h4 className="mb-3">Assign New Task</h4>
                <form onSubmit={submitHandler}>
                  <input
                    className="form-control mb-3"
                    name="title"
                    placeholder="Task Title"
                    value={task.title}
                    onChange={changeHandler}
                  />
                  <textarea
                    className="form-control mb-3"
                    name="description"
                    placeholder="Description"
                    value={task.description}
                    onChange={changeHandler}
                  />
                  <select
                    className="form-select mb-3"
                    name="assignedTo"
                    value={task.assignedTo}
                    onChange={changeHandler}
                  >
                    <option value="">Select Employee</option>
                    {employees.map((emp) => (
                      <option key={emp._id} value={emp.user._id}>
                        <option key={emp._id} value={emp.user._id}>
                          {emp.fullname} — {emp.department} —{" "}
                          {emp.position?.toLowerCase()}
                        </option>
                      </option>
                    ))}
                  </select>
                  <select
                    className="form-select mb-3"
                    name="priority"
                    value={task.priority}
                    onChange={changeHandler}
                  >
                    <option value="">Select Priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  <input
                    type="date"
                    className="form-control mb-3"
                    name="deadline"
                    value={task.deadline}
                    onChange={changeHandler}
                  />
                  <button className="btn btn-primary w-100" disabled={loading}>
                    {loading ? "Assigning..." : "Assign Task"}
                  </button>
                </form>
              </div>

              {/* Employee Table */}
              <div className="card border-0 shadow-sm p-4">
                <h4 className="mb-3">Employee List</h4>
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Department</th>
                        <th className="d-none d-sm-table-cell">Phone</th>
                        <th>Role</th>
                        <th>Email</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map(
                        (emp) => (
                          console.log(emp),
                          (
                            <tr key={emp._employeeId}>
                              <td>{emp.fullname}</td>
                              <td>{emp.department}</td>
                              <td className="d-none d-sm-table-cell">
                                {emp.phone}
                              </td>
                              <td>
                                <span className="badge bg-primary">
                                  {emp.position}
                                </span>
                              </td>
                              <td className="d-none d-sm-table-cell">
                                {emp.user.email}
                              </td>
                            </tr>
                          )
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ===== EMPLOYEES TAB ===== */}
          {activeTab === "employees" && <EmployeeList />}
          {/* ===== TASKS TAB ===== */}
          {activeTab === "tasks" && <Task />}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
