import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FolderKanban,
    ListTodo,
    CheckCircle,
    Clock,
    AlertCircle,
    Activity,
    LogOut
} from "lucide-react";

import api from "../services/api";
import { Link } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();

    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const response = await api.get("/dashboard/summary");
            setSummary(response.data);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem("access_token");
                navigate("/login");
                return;
            }

            setError("Unable to load dashboard statistics.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        navigate("/login");
    };

    const cards = summary ? [
        {
            title: "Total Projects",
            value: summary.total_projects,
            icon: FolderKanban
        },
        {
            title: "Total Tasks",
            value: summary.total_tasks,
            icon: ListTodo
        },
        {
            title: "Completed Tasks",
            value: summary.completed_tasks,
            icon: CheckCircle
        },
        {
            title: "Pending Tasks",
            value: summary.pending_tasks,
            icon: Clock
        },
        {
            title: "In Progress",
            value: summary.in_progress_tasks,
            icon: Activity
        },
        {
            title: "Overdue Tasks",
            value: summary.overdue_tasks,
            icon: AlertCircle
        }
    ] : [];

    if (loading) {
        return <div className="dashboard-loading">Loading dashboard...</div>;
    }

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <Link to="/projects" className="projects-nav-link">
                    <FolderKanban size={18} />
                    Manage Projects
                </Link>
                <Link to="/tasks" className="projects-nav-link">
                    <ListTodo size={18} />
                    Manage Tasks
                </Link>
                <div>
                    <h1>SmartTask Dashboard</h1>
                    <p>Welcome back! Here's your project overview.</p>
                </div>

                <button onClick={handleLogout} className="logout-button">
                    <LogOut size={18} />
                    Logout
                </button>
            </header>

            {error && <div className="error-message">{error}</div>}

            {summary && (
                <>
                    <section className="stats-grid">
                        {cards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <div className="stat-card" key={card.title}>
                                    <div className="stat-icon">
                                        <Icon size={23} />
                                    </div>

                                    <p>{card.title}</p>
                                    <h2>{card.value}</h2>
                                </div>
                            );
                        })}
                    </section>

                    <section className="progress-card">
                        <h2>Overall Completion</h2>

                        <div className="progress-info">
                            <span>Task completion rate</span>
                            <strong>{summary.completion_rate}%</strong>
                        </div>

                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${summary.completion_rate}%`
                                }}
                            />
                        </div>
                    </section>
                </>
            )}

        </div>
    );
}

export default Dashboard;