
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";

const Dashboard = () => {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [membership, setMembership] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "Pending",
    dueDate: "",
  });

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  // FETCH TASKS
  const fetchTasks = async () => {
    try {
      setError("");

      const result = await apiRequest("/api/tasks");

      setTasks(result.tasks || []);
    } catch (error) {
      console.error(error);
      setError(error.message);

      if (!localStorage.getItem("token")) {
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  // FETCH MEMBERSHIP FROM DATABASE
  const fetchMembership = async () => {
    try {
      const result = await apiRequest("/api/auth/me");

      setMembership(result.user);
    } catch (error) {
      console.error("Membership Fetch Error:", error);
      setError(error.message);

      if (!localStorage.getItem("token")) {
        navigate("/login", { replace: true });
      }
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchMembership();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);

    setFormData({
      title: "",
      description: "",
      status: "Pending",
      dueDate: "",
    });

    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (task) => {
    setEditingId(task._id);

    setFormData({
      title: task.title,
      description: task.description || "",
      status: task.status,
      dueDate: task.dueDate
        ? new Date(task.dueDate)
            .toISOString()
            .split("T")[0]
        : "",
    });

    setShowForm(true);
  };

  // CREATE / UPDATE TASK
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Task title is required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const endpoint = editingId
        ? `/api/tasks/${editingId}`
        : "/api/tasks";

      const method = editingId ? "PUT" : "POST";

      const result = await apiRequest(endpoint, {
        method,
        body: JSON.stringify({
          ...formData,
          title: formData.title.trim(),
          dueDate: formData.dueDate || null,
        }),
      });

      if (editingId) {
        setTasks((prev) =>
          prev.map((task) =>
            task._id === editingId
              ? result.task
              : task
          )
        );
      } else {
        setTasks((prev) => [
          result.task,
          ...prev,
        ]);
      }

      setShowForm(false);
      setEditingId(null);

      setFormData({
        title: "",
        description: "",
        status: "Pending",
        dueDate: "",
      });
    } catch (error) {
      console.error(error);
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE TASK
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    const previousTasks = tasks;

    // Optimistic UI update
    setTasks((prev) =>
      prev.filter((task) => task._id !== id)
    );

    try {
      await apiRequest(`/api/tasks/${id}`, {
        method: "DELETE",
      });
    } catch (error) {
      console.error(error);

      // Restore tasks if deletion fails
      setTasks(previousTasks);
      setError(error.message);
    }
  };

  // STRIPE CHECKOUT
  const handleUpgrade = async () => {
    try {
      setIsUpgrading(true);
      setError("");

      const result = await apiRequest(
        "/api/stripe/create-checkout-session",
        {
          method: "POST",
        }
      );

      if (!result.url) {
        throw new Error("Checkout URL not received.");
      }

      window.location.href = result.url;
    } catch (error) {
      console.error(error);
      setError(error.message);
      setIsUpgrading(false);
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", {
      replace: true,
    });
  };

  // TASK STATISTICS
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-lg font-medium text-slate-600">
          Loading EduCore...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* NAVBAR */}

      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 flex items-center justify-between">

          <h1 className="text-2xl font-bold text-indigo-600">
            EduCore
          </h1>

          <div className="flex items-center gap-5">

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {membership?.name || user.name || "Student"}
              </p>

              <p className="text-xs text-slate-500">
                {membership?.email || user.email || ""}
              </p>
            </div>

            {/* MEMBERSHIP STATUS */}

            {membership ? (
              membership.isPro ? (
                <span className="rounded-lg bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-700">
                  Pro Member
                </span>
              ) : (
                <span className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                  Free Plan
                </span>
              )
            ) : (
              <span className="text-xs text-slate-500">
                Checking plan...
              </span>
            )}

            {/* UPGRADE BUTTON */}

            {membership && !membership.isPro && (
              <button
                onClick={handleUpgrade}
                disabled={isUpgrading}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {isUpgrading
                  ? "Redirecting..."
                  : "Upgrade to Pro"}
              </button>
            )}

            {/* LOGOUT BUTTON */}

            <button
              onClick={logout}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Logout
            </button>

          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">

        {/* WELCOME */}

        <section className="mb-10">

          <p className="mb-2 text-xs font-bold tracking-widest text-indigo-600">
            STUDENT DASHBOARD
          </p>

          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Welcome, {membership?.name || user.name || "Student"} 👋
          </h2>

          <p className="mt-3 text-slate-500">
            Manage your assignments and track your learning progress.
          </p>

        </section>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* STATISTICS */}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

          <StatCard
            title="Total Tasks"
            value={totalTasks}
            color="indigo"
          />

          <StatCard
            title="Pending"
            value={pendingTasks}
            color="amber"
          />

          <StatCard
            title="In Progress"
            value={inProgressTasks}
            color="blue"
          />

          <StatCard
            title="Completed"
            value={completedTasks}
            color="green"
          />

        </section>

        {/* TASK SECTION */}

        <section className="bg-white border border-slate-200 rounded-2xl p-6">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">

            <div>
              <h3 className="text-xl font-bold text-slate-900">
                My Tasks
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Manage your assignments and activities.
              </p>
            </div>

            <button
              onClick={openAddForm}
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              + Add New Task
            </button>

          </div>

          {/* ADD / EDIT FORM */}

          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="mb-8 rounded-xl border border-indigo-100 bg-indigo-50/50 p-5"
            >

              <h4 className="text-lg font-bold text-slate-900 mb-5">
                {editingId ? "Edit Task" : "Create New Task"}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Task Title
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter task title"
                    maxLength={100}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter task description"
                    rows="3"
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Due Date
                  </label>

                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>

              </div>

              <div className="flex gap-3 mt-5">

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Task"
                    : "Create Task"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>

              </div>

            </form>
          )}

          {/* TASK LIST */}

          {tasks.length === 0 ? (

            <div className="py-16 text-center">

              <div className="text-5xl mb-4">
                📚
              </div>

              <h4 className="text-lg font-bold text-slate-900">
                No tasks available
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Start by creating your first task.
              </p>

              <button
                onClick={openAddForm}
                className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Create Your First Task
              </button>

            </div>

          ) : (

            <div className="space-y-4">

              {tasks.map((task) => (

                <div
                  key={task._id}
                  className="rounded-xl border border-slate-200 p-5 hover:border-indigo-200 transition"
                >

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                    <div className="flex-1">

                      <div className="flex flex-wrap items-center gap-3">

                        <h4 className="font-bold text-slate-900 text-lg">
                          {task.title}
                        </h4>

                        <StatusBadge status={task.status} />

                      </div>

                      <p className="mt-2 text-sm text-slate-500">
                        {task.description || "No description provided."}
                      </p>

                      <p className="mt-3 text-xs text-slate-400">
                        Due Date:{" "}
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "Not specified"}
                      </p>

                    </div>

                    <div className="flex gap-3">

                      <button
                        onClick={() => openEditForm(task)}
                        className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(task._id)}
                        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
};


// STATISTICS CARD

const StatCard = ({ title, value, color }) => {

  const colors = {
    indigo: "text-indigo-600 bg-indigo-50",
    amber: "text-amber-600 bg-amber-50",
    blue: "text-blue-600 bg-blue-50",
    green: "text-green-600 bg-green-50",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <div className="mt-3 flex items-center justify-between">

        <h3 className="text-3xl font-bold text-slate-900">
          {value}
        </h3>

        <div className={`rounded-lg px-3 py-2 text-xl font-bold ${colors[color]}`}>
          {value}
        </div>

      </div>

    </div>
  );
};


// TASK STATUS BADGE

const StatusBadge = ({ status }) => {

  const styles = {
    Pending: "bg-amber-100 text-amber-700",
    "In Progress": "bg-blue-100 text-blue-700",
    Completed: "bg-green-100 text-green-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
};

export default Dashboard;
