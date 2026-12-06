import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, FolderKanban, Trash2, ArrowLeft } from "lucide-react";
import api from "../services/api";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "active",
        priority: "medium",
        category: "Software Development"
    });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const response = await api.get("/projects/");
            setProjects(response.data);
            setError("");
        } catch (err) {
            setError(err.response?.data?.detail || "Unable to load projects.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            await api.post("/projects/", formData);

            setFormData({
                name: "",
                description: "",
                status: "active",
                priority: "medium",
                category: "Software Development"
            });

            setShowForm(false);
            await fetchProjects();

        } catch (err) {
            setError(err.response?.data?.detail || "Unable to create project.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (projectId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/projects/${projectId}`);
            await fetchProjects();
        } catch (err) {
            setError(err.response?.data?.detail || "Unable to delete project.");
        }
    };

    if (loading) {
        return <div className="dashboard-loading">Loading projects...</div>;
    }

    return (
        <div className="projects-container">

            <header className="projects-header">
                <div>
                    <Link to="/dashboard" className="back-link">
                        <ArrowLeft size={16} /> Dashboard
                    </Link>

                    <h1>My Projects</h1>
                    <p>Manage and organize your projects.</p>
                </div>

                <button
                    className="create-project-button"
                    onClick={() => setShowForm(!showForm)}
                >
                    <Plus size={18} />
                    Create Project
                </button>
            </header>

            {error && <div className="error-message">{error}</div>}

            {showForm && (
                <form className="project-form" onSubmit={handleCreate}>
                    <h2>Create New Project</h2>

                    <label>Project Name</label>
                    <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter project name"
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe your project"
                        rows="3"
                    />

                    <div className="project-form-row">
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
                                <option value="active">Active</option>
                                <option value="completed">Completed</option>
                                <option value="on_hold">On Hold</option>
                            </select>
                        </div>
                    </div>

                    <div className="project-form-actions">
                        <button type="submit" disabled={saving}>
                            {saving ? "Creating..." : "Save Project"}
                        </button>

                        <button
                            type="button"
                            className="cancel-button"
                            onClick={() => setShowForm(false)}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="projects-count">
                {projects.length} Projects
            </div>

            <div className="projects-grid">
                {projects.map((project) => (
                    <div className="project-card" key={project.id}>
                        <div className="project-card-top">
                            <div className="project-icon">
                                <FolderKanban size={24} />
                            </div>

                            <button
                                className="delete-project-button"
                                onClick={() => handleDelete(project.id)}
                                title="Delete project"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>

                        <h3>{project.name}</h3>

                        <p className="project-description">
                            {project.description || "No description provided"}
                        </p>

                        <div className="project-meta">
                            <span className={`status-badge ${project.status}`}>
                                {project.status.replace("_", " ")}
                            </span>

                            <span className={`priority-badge ${project.priority}`}>
                                {project.priority}
                            </span>
                        </div>

                        <div className="project-progress">
                            <div className="progress-info">
                                <span>Progress</span>
                                <strong>{project.progress_percent}%</strong>
                            </div>

                            <div className="progress-track">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${project.progress_percent}%`
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {!projects.length && (
                <div className="empty-projects">
                    <FolderKanban size={40} />
                    <h3>No projects yet</h3>
                    <p>Create your first project to get started.</p>
                </div>
            )}

        </div>
    );
}

export default Projects;