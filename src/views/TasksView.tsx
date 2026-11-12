import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Trash2,
  Edit3,
  Calendar,
  AlertTriangle,
  Clock,
  BookOpen,
  Check,
  X,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Priority, Task, TaskCategory } from '../types';

export const TasksView: React.FC = () => {
  const { data, addTask, updateTask, deleteTask, toggleTask } = useData();

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Completed' | 'Overdue'>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Inline task creation states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState<Priority>('Medium');
  const [category, setCategory] = useState<TaskCategory>('Study');
  const [estimatedDuration, setEstimatedDuration] = useState<string>('');
  const [courseId, setCourseId] = useState<string>('');

  // Edit task state
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Deletion confirm state
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addTask({
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate: dueDate || todayStr,
      priority,
      category,
      completed: false,
      estimatedDuration: estimatedDuration ? parseInt(estimatedDuration, 10) : undefined,
      courseId: courseId || undefined,
    });

    setTitle('');
    setDescription('');
    setEstimatedDuration('');
    setCourseId('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editingTask.title.trim()) return;

    updateTask(editingTask.id, {
      title: editingTask.title.trim(),
      description: editingTask.description,
      dueDate: editingTask.dueDate,
      priority: editingTask.priority,
      category: editingTask.category,
      estimatedDuration: editingTask.estimatedDuration,
      courseId: editingTask.courseId,
    });

    setEditingTask(null);
  };

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return data.tasks.filter((task) => {
      // Search
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchTitle = task.title.toLowerCase().includes(q);
        const matchDesc = task.description ? task.description.toLowerCase().includes(q) : false;
        if (!matchTitle && !matchDesc) return false;
      }

      // Status
      const isOverdue = !task.completed && task.dueDate < todayStr;
      if (statusFilter === 'Active' && task.completed) return false;
      if (statusFilter === 'Completed' && !task.completed) return false;
      if (statusFilter === 'Overdue' && !isOverdue) return false;

      // Priority
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;

      // Category
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;

      return true;
    });
  }, [data.tasks, searchQuery, statusFilter, priorityFilter, categoryFilter, todayStr]);

  const overdueCount = data.tasks.filter((t) => !t.completed && t.dueDate < todayStr).length;

  return (
    <div className="space-y-6">
      {/* Top Banner / Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Task Management</h2>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
            {data.tasks.filter((t) => !t.completed).length} active tasks · {data.tasks.filter((t) => t.completed).length} completed
          </p>
        </div>

        {overdueCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-950/40 border border-red-800/60 text-xs text-red-300">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span>{overdueCount} overdue task{overdueCount === 1 ? '' : 's'} require attention</span>
          </div>
        )}
      </div>

      {/* Inline Quick Creation Box */}
      <div className="p-5 rounded-2xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80">
        <div className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
          Create New Task
        </div>
        <form onSubmit={handleCreateTask} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="Task title (e.g. Solve dynamic programming practice sheet)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="md:col-span-6 px-3.5 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-hidden focus:border-emerald-500"
            />

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="md:col-span-3 px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200 focus:outline-hidden focus:border-emerald-500"
            />

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="md:col-span-3 px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200 focus:outline-hidden focus:border-emerald-500"
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="Description or notes (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="md:col-span-5 px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-hidden focus:border-emerald-500"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className="md:col-span-3 px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200 focus:outline-hidden focus:border-emerald-500"
            >
              <option value="Study">Study</option>
              <option value="Coding">Coding</option>
              <option value="Academics">Academics</option>
              <option value="Japanese">Japanese</option>
              <option value="Personal">Personal</option>
              <option value="General">General</option>
            </select>

            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="md:col-span-2 px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200 focus:outline-hidden focus:border-emerald-500"
            >
              <option value="">No Course</option>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Est. mins"
              min="5"
              max="600"
              value={estimatedDuration}
              onChange={(e) => setEstimatedDuration(e.target.value)}
              className="md:col-span-1 px-2.5 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-hidden focus:border-emerald-500"
            />

            <button
              type="submit"
              disabled={!title.trim()}
              className="md:col-span-1 px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </form>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200 placeholder-neutral-500 focus:outline-hidden focus:border-emerald-500"
          />
        </div>

        {/* Filters Group (Buttons/Segmented controls) */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-50 dark:bg-neutral-950 rounded-xl border border-slate-200 dark:border-neutral-800">
            {(['All', 'Active', 'Completed', 'Overdue'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                  statusFilter === s
                    ? 'bg-slate-100 dark:bg-neutral-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:text-neutral-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-700 dark:text-neutral-300 focus:outline-hidden"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-700 dark:text-neutral-300 focus:outline-hidden"
          >
            <option value="All">All Categories</option>
            <option value="Study">Study</option>
            <option value="Coding">Coding</option>
            <option value="Academics">Academics</option>
            <option value="Japanese">Japanese</option>
            <option value="Personal">Personal</option>
            <option value="General">General</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      {data.tasks.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-slate-200 dark:border-neutral-800 rounded-2xl bg-slate-100/60 dark:bg-neutral-950/40 p-6 space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500/80 mx-auto mb-1" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-neutral-200">Your task list is clean and ready!</h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-sm mx-auto">
            Add your first study or coding task using the creation form above to start organizing your daily focus.
          </p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-slate-200 dark:border-neutral-800 rounded-2xl bg-slate-100/60 dark:bg-neutral-950/40 p-6">
          <CheckCircle2 className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-neutral-200">No tasks match your criteria</h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search or clearing active filters.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => {
            const isOverdue = !task.completed && task.dueDate < todayStr;
            const course = data.courses.find((c) => c.id === task.courseId);

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all ${
                  task.completed
                    ? 'bg-slate-100/60 dark:bg-neutral-950/40 border-neutral-900 text-slate-400 dark:text-neutral-500'
                    : isOverdue
                    ? 'bg-red-950/20 border-red-900/40 text-slate-800 dark:text-neutral-200'
                    : 'bg-white/85 dark:bg-neutral-900/60 border-slate-200/80 dark:border-neutral-800/80 hover:border-slate-300/80 dark:border-neutral-700/80 text-slate-800 dark:text-neutral-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                          : 'border-slate-300 dark:border-neutral-700 hover:border-emerald-500 bg-slate-50 dark:bg-neutral-950'
                      }`}
                      aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium leading-snug break-words ${
                          task.completed ? 'line-through text-slate-400 dark:text-neutral-500' : 'text-slate-900 dark:text-neutral-100'
                        }`}
                      >
                        {task.title}
                      </div>

                      {task.description && (
                        <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 line-clamp-2">{task.description}</p>
                      )}

                      {/* Unboxed Metadata row (Zero-pill discipline) */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-neutral-400 mt-2">
                        <span
                          className={
                            task.priority === 'High'
                              ? 'text-red-400 font-medium'
                              : task.priority === 'Medium'
                              ? 'text-amber-400'
                              : 'text-slate-500 dark:text-neutral-400'
                          }
                        >
                          {task.priority} Priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={isOverdue ? 'text-red-400 font-medium' : ''}>
                          Due {task.dueDate === todayStr ? 'Today' : task.dueDate}
                          {isOverdue && ' (Overdue)'}
                        </span>

                        {course && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-cyan-400">{course.code}</span>
                          </>
                        )}

                        {task.estimatedDuration && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{task.estimatedDuration}m</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setEditingTask(task)}
                      className="p-1.5 rounded-lg text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white hover:bg-slate-100 dark:bg-neutral-800 transition-colors"
                      title="Edit task"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {deletingTaskId === task.id ? (
                      <div className="flex items-center gap-1 bg-red-950/80 p-1 rounded-lg border border-red-800">
                        <button
                          onClick={() => {
                            deleteTask(task.id);
                            setDeletingTaskId(null);
                          }}
                          className="px-2 py-0.5 text-[11px] font-semibold text-red-300 hover:text-slate-900 dark:text-white"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeletingTaskId(null)}
                          className="text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeletingTaskId(task.id)}
                        className="p-1.5 rounded-lg text-slate-500 dark:text-neutral-400 hover:text-red-400 hover:bg-slate-100 dark:bg-neutral-800 transition-colors"
                        title="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Task Inline Modal/Dialog */}
      {editingTask && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-lg w-full p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-slate-300 dark:border-neutral-700 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Edit Task</h3>
              <button onClick={() => setEditingTask(null)} className="text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-neutral-400 mb-1">Title</label>
                <input
                  type="text"
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-neutral-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingTask.description || ''}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-neutral-400 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editingTask.dueDate}
                    onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-neutral-400 mb-1">Priority</label>
                  <select
                    value={editingTask.priority}
                    onChange={(e) =>
                      setEditingTask({ ...editingTask, priority: e.target.value as Priority })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-neutral-400 mb-1">Category</label>
                  <select
                    value={editingTask.category}
                    onChange={(e) =>
                      setEditingTask({ ...editingTask, category: e.target.value as TaskCategory })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  >
                    <option value="Study">Study</option>
                    <option value="Coding">Coding</option>
                    <option value="Academics">Academics</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Personal">Personal</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-neutral-400 mb-1">Associated Course</label>
                  <select
                    value={editingTask.courseId || ''}
                    onChange={(e) =>
                      setEditingTask({ ...editingTask, courseId: e.target.value || undefined })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  >
                    <option value="">None</option>
                    {data.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="px-3 py-1.5 text-xs text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
