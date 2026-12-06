
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Plus,
    Trash2,
    ArrowLeft,
    ListTodo,
    CalendarDays,
    FolderKanban,
    Sparkles,
} from "lucide-react";

import api from "../services/api";

function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);

    // AI states
    const [aiGenerating, setAiGenerating] = useState(false);
    const [savingSubtasks, setSavingSubtasks] = useState(false);
    const [generatedSubtasks, setGeneratedSubtasks] = useState([]);
    const [selectedSubtasks, setSelectedSubtasks] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        project_id: "",
        priority: "medium",
        status: "todo",
        due_date: "",
        estimated_hours: "",
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [taskResponse, projectResponse] = await Promise.all([
                api.get("/tasks/"),
                api.get("/projects/"),
            ]);

            setTasks(taskResponse.data);
            setProjects(projectResponse.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.detail || "Unable to load task data."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Generate subtasks using FastAPI
    const handleGenerateSubtasks = async () => {
        if (
            !formData.title.trim() ||
            !formData.description.trim() ||
            !formData.project_id
        ) {
            setError(
                "Enter task title, description and select a project before generating subtasks."
            );
            return;
        }

        setAiGenerating(true);
        setError("");
        setGeneratedSubtasks([]);
        setSelectedSubtasks([]);

        try {
            const response = await api.post(
                "/ai/tasks/generate-subtasks",
                {
                    title: formData.title,
                    description: formData.description,
                    project_id: Number(formData.project_id),
                }
            );

            const subtasks = response.data.subtasks || [];

            setGeneratedSubtasks(subtasks);

            // Select all generated subtasks by default
            setSelectedSubtasks(
                subtasks.map((_, index) => index)
            );

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to generate subtasks."
            );
        } finally {
            setAiGenerating(false);
        }
    };

    // Select or deselect a generated subtask
    const toggleSubtaskSelection = (index) => {
        setSelectedSubtasks((previous) =>
            previous.includes(index)
                ? previous.filter((item) => item !== index)
                : [...previous, index]
        );
    };

    // Save selected subtasks as normal tasks
    const handleSaveSubtasks = async () => {
        const selected = generatedSubtasks.filter(
            (_, index) => selectedSubtasks.includes(index)
        );

        if (!selected.length) {
            setError("Please select at least one subtask.");
            return;
        }

        setSavingSubtasks(true);
        setError("");

        try {
            for (const subtask of selected) {
                await api.post("/tasks/", {
                    title: subtask.title,
                    description: subtask.description,
                    project_id: Number(formData.project_id),
                    priority: subtask.priority,
                    status: "todo",
                    estimated_hours: subtask.estimated_hours,
                    due_date: null,
                });
            }

            setGeneratedSubtasks([]);
            setSelectedSubtasks([]);

            setFormData({
                title: "",
                description: "",
                project_id: "",
                priority: "medium",
                status: "todo",
                due_date: "",
                estimated_hours: "",
            });

            setShowForm(false);
            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to save selected subtasks."
            );
        } finally {
            setSavingSubtasks(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            const payload = {
                ...formData,
                project_id: Number(formData.project_id),
                estimated_hours: formData.estimated_hours
                    ? Number(formData.estimated_hours)
                    : null,
                due_date: formData.due_date || null,
            };

            await api.post("/tasks/", payload);

            setFormData({
                title: "",
                description: "",
                project_id: "",
                priority: "medium",
                status: "todo",
                due_date: "",
                estimated_hours: "",
            });

            setGeneratedSubtasks([]);
            setSelectedSubtasks([]);
            setShowForm(false);

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.detail || "Unable to create task."
            );
        } finally {
            setSaving(false);
        }
    };

    const updateStatus = async (taskId, status) => {
        try {
            await api.put(`/tasks/${taskId}`, { status });
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.detail || "Unable to update task."
            );
        }
    };

    const deleteTask = async (taskId) => {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            await api.delete(`/tasks/${taskId}`);
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.detail || "Unable to delete task."
            );
        }
    };

    const getProjectName = (projectId) => {
        return projects.find(
            (project) => project.id === projectId
        )?.name || "Unknown project";
    };

    const columns = [
        { status: "todo", title: "To Do" },
        { status: "in_progress", title: "In Progress" },
        { status: "completed", title: "Completed" },
    ];

    if (loading) {
        return <div className="dashboard-loading">Loading tasks...</div>;
    }

    return (
        <div className="tasks-container">

            <header className="tasks-header">
                <div>
                    <Link to="/dashboard" className="back-link">
                        <ArrowLeft size={16} /> Dashboard
                    </Link>

                    <h1>Task Management</h1>
                    <p>Organize and track your work.</p>
                </div>

                <button
                    className="create-task-button"
                    onClick={() => {
                        setShowForm(!showForm);
                        setError("");
                        setGeneratedSubtasks([]);
                        setSelectedSubtasks([]);
                    }}
                >
                    <Plus size={18} /> Create Task
                </button>
            </header>

            {error && <div className="error-message">{error}</div>}

            {projects.length === 0 && (
                <p className="task-notice">
                    Create a project before adding tasks.
                    <Link to="/projects"> Manage Projects</Link>
                </p>
            )}

            {showForm && (
                <form className="task-form" onSubmit={handleCreate}>
                    <h2>Create New Task</h2>

                    <label>Task Title</label>
                    <input
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter task title"
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe your task"
                        rows="3"
                    />

                    <label>Project</label>
                    <select
                        name="project_id"
                        value={formData.project_id}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select project</option>
                        {projects.map((project) => (
                            <option key={project.id} value={project.id}>
                                {project.name}
                            </option>
                        ))}
                    </select>

                    {/* AI Task Generator */}
                    <div
                        style={{
                            marginTop: "20px",
                            padding: "16px",
                            border: "1px solid #c7d2fe",
                            borderRadius: "10px",
                            background: "#f8faff",
                        }}
                    >
                        <h3 style={{ marginTop: 0 }}>
                            <Sparkles
                                size={18}
                                style={{
                                    display: "inline",
                                    verticalAlign: "middle",
                                    marginRight: "8px",
                                }}
                            />
                            AI Task Generator
                        </h3>

                        <p>
                            Generate implementation subtasks from your
                            task title and description.
                        </p>

                        <button
                            type="button"
                            onClick={handleGenerateSubtasks}
                            disabled={
                                aiGenerating ||
                                !formData.title.trim() ||
                                !formData.description.trim() ||
                                !formData.project_id
                            }
                        >
                            <Sparkles size={16} />
                            {aiGenerating
                                ? "Generating..."
                                : "Generate Subtasks"}
                        </button>

                        {generatedSubtasks.length > 0 && (
                            <div style={{ marginTop: "20px" }}>
                                <h4>
                                    Generated Suggestions (
                                    {generatedSubtasks.length})
                                </h4>

                                <p>
                                    Select the subtasks you want to add
                                    to your project.
                                </p>

                                {generatedSubtasks.map(
                                    (subtask, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                padding: "12px",
                                                marginBottom: "10px",
                                                border: "1px solid #ddd",
                                                borderRadius: "8px",
                                                background: "#fff",
                                            }}
                                        >
                                            <label
                                                style={{
                                                    display: "flex",
                                                    gap: "10px",
                                                    alignItems: "flex-start",
                                                    cursor: "pointer",
                                                }}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedSubtasks.includes(index)}
                                                    onChange={() =>
                                                        toggleSubtaskSelection(index)
                                                    }
                                                    style={{ marginTop: "5px" }}
                                                />

                                                <div>
                                                    <strong>
                                                        {subtask.title}
                                                    </strong>

                                                    <p style={{ margin: "6px 0" }}>
                                                        {subtask.description}
                                                    </p>

                                                    <small>
                                                        Priority: {subtask.priority}
                                                        {" | "}
                                                        Estimated hours: {subtask.estimated_hours}
                                                    </small>
                                                </div>
                                            </label>
                                        </div>
                                    )
                                )}

                                <button
                                    type="button"
                                    onClick={handleSaveSubtasks}
                                    disabled={
                                        savingSubtasks ||
                                        selectedSubtasks.length === 0
                                    }
                                >
                                    {savingSubtasks
                                        ? "Saving Subtasks..."
                                        : `Add Selected Subtasks (${selectedSubtasks.length})`}
                                </button>
                            </div>
                        )}

                        <small style={{ display: "block", marginTop: "12px" }}>
                            Current provider: Mock AI. Bedrock integration
                            will be added later.
                        </small>
                    </div>

                    <div className="task-form-row">
                        <div>
                            <label>Priority</label>
                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>

                        <div>
                            <label>Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="todo">To Do</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                    </div>

                    <div className="task-form-row">
                        <div>
                            <label>Due Date</label>
                            <input
                                type="date"
                                name="due_date"
                                value={formData.due_date}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label>Estimated Hours</label>
                            <input
                                type="number"
                                name="estimated_hours"
                                min="0"
                                step="0.5"
                                value={formData.estimated_hours}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="task-form-actions">
                        <button
                            type="submit"
                            disabled={saving || !projects.length}
                        >
                            {saving ? "Creating..." : "Save Task"}
                        </button>

                        <button
                            type="button"
                            className="cancel-button"
                            onClick={() => {
                                setShowForm(false);
                                setGeneratedSubtasks([]);
                                setSelectedSubtasks([]);
                                setError("");
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="task-board">
                {columns.map((column) => {
                    const columnTasks = tasks.filter(
                        (task) => task.status === column.status
                    );

                    return (
                        <section className="task-column" key={column.status}>
                            <div className="task-column-header">
                                <h2>{column.title}</h2>
                                <span>{columnTasks.length}</span>
                            </div>

                            {columnTasks.map((task) => (
                                <article className="task-card" key={task.id}>
                                    <div className="task-card-top">
                                        <span className={`priority-badge ${task.priority}`}>
                                            {task.priority}
                                        </span>

                                        <button
                                            className="delete-project-button"
                                            onClick={() => deleteTask(task.id)}
                                            title="Delete task"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>

                                    <h3>{task.title}</h3>

                                    <p className="task-description">
                                        {task.description || "No description"}
                                    </p>

                                    <div className="task-project">
                                        <FolderKanban size={15} />
                                        {getProjectName(task.project_id)}
                                    </div>

                                    {task.due_date && (
                                        <div className="task-due-date">
                                            <CalendarDays size={15} />
                                            {task.due_date}
                                        </div>
                                    )}

                                    <label className="task-status-label">
                                        Update Status
                                    </label>

                                    <select
                                        value={task.status}
                                        onChange={(e) =>
                                            updateStatus(task.id, e.target.value)
                                        }
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </article>
                            ))}

                            {columnTasks.length === 0 && (
                                <div className="empty-task-column">
                                    <ListTodo size={25} />
                                    <p>No tasks here</p>
                                </div>
                            )}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}

export default Tasks;
