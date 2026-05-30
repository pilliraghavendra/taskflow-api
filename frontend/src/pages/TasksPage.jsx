import { useEffect, useState } from 'react';
import { tasksApi, usersApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';
import {
  getNextStatuses,
  STATUS_LABELS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../utils/taskConstants';

export default function TasksPage() {
  const { user, isManager, isMember } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const [filters, setFilters] = useState({ status: '', priority: '', assignee_id: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    assigneeId: '',
    dueDate: '',
  });

  const loadTasks = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await tasksApi.list({ ...filters, page, limit: 10 });
      setTasks(res.data.tasks);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    if (!isManager) return;
    try {
      const res = await usersApi.list();
      setUsers(res.data);
    } catch {
      /* members cannot list users */
    }
  };

  useEffect(() => {
    loadTasks();
    loadUsers();
  }, [filters]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await tasksApi.create({
        title: form.title,
        description: form.description || undefined,
        priority: form.priority,
        assigneeId: form.assigneeId ? Number(form.assigneeId) : undefined,
        dueDate: form.dueDate || undefined,
      });
      setShowForm(false);
      setForm({ title: '', description: '', priority: 'MEDIUM', assigneeId: '', dueDate: '' });
      loadTasks(pagination.page);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await tasksApi.updateStatus(taskId, status);
      loadTasks(pagination.page);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksApi.delete(taskId);
      loadTasks(pagination.page);
    } catch (err) {
      setError(err.message);
    }
  };

  const canChangeStatus = (task) => {
    if (isManager) return true;
    return task.assigneeId === user?.id;
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Tasks</h1>
          <p className="muted">
            {isMember ? 'Your assigned tasks' : 'All organization tasks'}
          </p>
        </div>
        {isManager && (
          <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New task'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && isManager && (
        <form className="card form-card" onSubmit={handleCreate}>
          <h2>Create task</h2>
          <div className="form-grid">
            <label>
              Title *
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>
            <label>
              Priority
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>
            <label>
              Assign to
              <select
                value={form.assigneeId}
                onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Due date
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </label>
            <label className="full-width">
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>
          </div>
          <button type="submit" className="btn btn-primary">Create task</button>
        </form>
      )}

      <div className="filters card">
        <label>
          Status
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </label>
        <label>
          Priority
          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          >
            <option value="">All</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        {!isMember && (
          <label>
            Assignee
            <select
              value={filters.assignee_id}
              onChange={(e) => setFilters({ ...filters, assignee_id: e.target.value })}
            >
              <option value="">All</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {loading ? (
        <div className="loading">Loading tasks…</div>
      ) : tasks.length === 0 ? (
        <div className="empty card">No tasks found.</div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <article key={task.id} className="card task-card">
              <div className="task-card-header">
                <div>
                  <h3>{task.title}</h3>
                  <div className="task-meta">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                    {task.assignee && (
                      <span className="muted">→ {task.assignee.name}</span>
                    )}
                  </div>
                </div>
                {isManager && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(task.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
              {task.description && <p className="task-desc">{task.description}</p>}
              <div className="task-footer">
                {task.dueDate && (
                  <span className="muted">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                )}
                {canChangeStatus(task) && getNextStatuses(task.status).length > 0 && (
                  <div className="status-actions">
                    {getNextStatuses(task.status).map((s) => (
                      <button
                        key={s}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleStatusChange(task.id, s)}
                      >
                        → {STATUS_LABELS[s]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={pagination.page <= 1}
            onClick={() => loadTasks(pagination.page - 1)}
          >
            Previous
          </button>
          <span>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} tasks)
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => loadTasks(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
