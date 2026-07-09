'use client';

import { useState, useEffect } from 'react';

// Types
interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

interface Field {
  id: string;
  name: string;
  tasks: Task[];
  createdAt: string;
}

interface CalendarTask {
  id: string;
  text: string;
  completed: boolean;
  date: string;
}

type View = 'tasks' | 'calendar';

// Helper functions
const generateId = () => Math.random().toString(36).substring(2, 15);

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getMonthDays = (year: number, month: number) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDay = firstDay.getDay();
  
  const days: (number | null)[] = [];
  
  // Add empty slots for days before the first day of the month
  for (let i = 0; i < startingDay; i++) {
    days.push(null);
  }
  
  // Add all days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }
  
  return days;
};

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Home() {
  // State
  const [view, setView] = useState<View>('tasks');
  const [fields, setFields] = useState<Field[]>([]);
  const [calendarTasks, setCalendarTasks] = useState<CalendarTask[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [newFieldName, setNewFieldName] = useState('');
  const [newTaskText, setNewTaskText] = useState('');
  const [calendarDate, setCalendarDate] = useState(new Date(2026, 6, 1)); // July 2026
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newCalendarTask, setNewCalendarTask] = useState('');
  const [mounted, setMounted] = useState(false);

  // Load from localStorage
  useEffect(() => {
    setMounted(true);
    const savedFields = localStorage.getItem('taskflow-fields');
    const savedCalendarTasks = localStorage.getItem('taskflow-calendar');
    
    if (savedFields) {
      setFields(JSON.parse(savedFields));
    }
    if (savedCalendarTasks) {
      setCalendarTasks(JSON.parse(savedCalendarTasks));
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('taskflow-fields', JSON.stringify(fields));
    }
  }, [fields, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('taskflow-calendar', JSON.stringify(calendarTasks));
    }
  }, [calendarTasks, mounted]);

  // Field operations
  const addField = () => {
    if (!newFieldName.trim()) return;
    
    const field: Field = {
      id: generateId(),
      name: newFieldName.trim(),
      tasks: [],
      createdAt: new Date().toISOString(),
    };
    
    setFields([...fields, field]);
    setSelectedFieldId(field.id);
    setNewFieldName('');
  };

  const deleteField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
    if (selectedFieldId === id) {
      setSelectedFieldId(fields.length > 1 ? fields.find(f => f.id !== id)?.id || null : null);
    }
  };

  // Task operations
  const addTask = () => {
    if (!newTaskText.trim() || !selectedFieldId) return;
    
    const task: Task = {
      id: generateId(),
      text: newTaskText.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    
    setFields(fields.map(f => 
      f.id === selectedFieldId 
        ? { ...f, tasks: [...f.tasks, task] }
        : f
    ));
    setNewTaskText('');
  };

  const toggleTask = (taskId: string) => {
    setFields(fields.map(f => 
      f.id === selectedFieldId 
        ? { 
            ...f, 
            tasks: f.tasks.map(t => 
              t.id === taskId ? { ...t, completed: !t.completed } : t
            )
          }
        : f
    ));
  };

  const deleteTask = (taskId: string) => {
    setFields(fields.map(f => 
      f.id === selectedFieldId 
        ? { ...f, tasks: f.tasks.filter(t => t.id !== taskId) }
        : f
    ));
  };

  // Calendar operations
  const addCalendarTask = () => {
    if (!newCalendarTask.trim() || !selectedDate) return;
    
    const task: CalendarTask = {
      id: generateId(),
      text: newCalendarTask.trim(),
      completed: false,
      date: selectedDate,
    };
    
    setCalendarTasks([...calendarTasks, task]);
    setNewCalendarTask('');
  };

  const toggleCalendarTask = (taskId: string) => {
    setCalendarTasks(calendarTasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteCalendarTask = (taskId: string) => {
    setCalendarTasks(calendarTasks.filter(t => t.id !== taskId));
  };

  const getTasksForDate = (dateStr: string) => {
    return calendarTasks.filter(t => t.date === dateStr);
  };

  const getDayStatus = (dateStr: string) => {
    const tasks = getTasksForDate(dateStr);
    if (tasks.length === 0) return 'empty';
    const allCompleted = tasks.every(t => t.completed);
    return allCompleted ? 'complete' : 'pending';
  };

  const selectedField = fields.find(f => f.id === selectedFieldId);
  const days = getMonthDays(calendarDate.getFullYear(), calendarDate.getMonth());
  const currentMonth = calendarDate.getMonth();
  const currentYear = calendarDate.getFullYear();

  // Day status helpers (for past/today/future coloring)
  const todayStr = formatDate(new Date());

  const getDayTimeStatus = (dateStr: string): 'past' | 'today' | 'future' => {
    if (dateStr === todayStr) return 'today';
    return dateStr < todayStr ? 'past' : 'future';
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-blue-950 flex items-center justify-center">
        <div className="animate-pulse text-blue-200">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-950">
      {/* Header */}
      <header className="bg-blue-900 border-b border-blue-800 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white">TaskFlow</h1>
            </div>
            
            {/* Navigation Tabs */}
            <div className="flex gap-1 bg-blue-800 p-1 rounded-lg">
              <button
                onClick={() => setView('tasks')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  view === 'tasks'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-blue-200 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Tasks
                </span>
              </button>
              <button
                onClick={() => setView('calendar')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  view === 'calendar'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-blue-200 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Calendar
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'tasks' ? (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Fields Sidebar */}
            <div className="lg:w-80 flex-shrink-0">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50">
                  <h2 className="font-semibold text-slate-800 mb-3">Fields</h2>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFieldName}
                      onChange={(e) => setNewFieldName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addField()}
                      placeholder="New field name..."
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={addField}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
                
                <div className="p-2 max-h-96 lg:max-h-none overflow-y-auto">
                  {fields.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 text-sm">
                      No fields yet. Add one above!
                    </div>
                  ) : (
                    fields.map((field) => {
                      const pendingCount = field.tasks.filter(t => !t.completed).length;
                      return (
                        <div
                          key={field.id}
                          onClick={() => setSelectedFieldId(field.id)}
                          className={`p-3 rounded-lg cursor-pointer transition-all duration-150 group mb-1 ${
                            selectedFieldId === field.id
                              ? 'bg-blue-50 border-l-4 border-blue-500'
                              : 'hover:bg-slate-50 border-l-4 border-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-slate-800 truncate">{field.name}</h3>
                              <p className="text-xs text-slate-500 mt-1">
                                {pendingCount > 0 ? `${pendingCount} pending` : 'All complete!'}
                              </p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteField(field.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Tasks Panel */}
            <div className="flex-1">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {selectedField ? (
                  <>
                    <div className="p-4 border-b border-slate-200 bg-slate-50">
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="font-semibold text-slate-800 text-lg">{selectedField.name}</h2>
                        <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                          {selectedField.tasks.filter(t => !t.completed).length} pending
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newTaskText}
                          onChange={(e) => setNewTaskText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && addTask()}
                          placeholder="Add a new task..."
                          className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <button
                          onClick={addTask}
                          className="px-5 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          Add
                        </button>
                      </div>
                    </div>
                    
                    <div className="p-4 max-h-96 lg:max-h-none overflow-y-auto">
                      {selectedField.tasks.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                          </div>
                          <p className="text-slate-500">No tasks yet. Add one above!</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {selectedField.tasks.map((task) => (
                            <div
                              key={task.id}
                              className={`group flex items-center gap-3 p-3 rounded-lg border transition-all duration-200 ${
                                task.completed
                                  ? 'bg-emerald-50 border-emerald-200'
                                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                              }`}
                            >
                              <button
                                onClick={() => toggleTask(task.id)}
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                                  task.completed
                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                    : 'border-slate-300 hover:border-emerald-400'
                                }`}
                              >
                                {task.completed && (
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </button>
                              <span className={`flex-1 transition-all ${
                                task.completed
                                  ? 'text-slate-400 line-through'
                                  : 'text-slate-700'
                              }`}>
                                {task.text}
                              </span>
                              <button
                                onClick={() => deleteTask(task.id)}
                                className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-slate-700 mb-2">Select a Field</h3>
                    <p className="text-slate-500">Choose a field from the sidebar or create a new one to get started.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Calendar View */
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Calendar Header */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                onClick={() => setCalendarDate(new Date(currentYear, currentMonth - 1, 1))}
                className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h2 className="font-semibold text-slate-800 text-lg">
                {monthNames[currentMonth]} {currentYear}
              </h2>
              <button
                onClick={() => setCalendarDate(new Date(currentYear, currentMonth + 1, 1))}
                className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Legend */}
            <div className="px-4 py-2 border-b border-slate-200 bg-white flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-green-500 inline-block"></span> Today
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-blue-800 inline-block"></span> All tasks complete
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-purple-200 border border-purple-300 inline-block"></span> Passed days
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block"></span> Remaining days
              </span>
            </div>

            {/* Day Names Header */}
            <div className="grid grid-cols-7 border-b border-slate-200">
              {dayNames.map((day) => (
                <div key={day} className="p-3 text-center text-sm font-medium text-slate-500 bg-slate-50">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7">
              {days.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="min-h-24 bg-slate-50 border-r border-b border-slate-100" />;
                }
                
                const dateStr = formatDate(new Date(currentYear, currentMonth, day));
                const dayTasks = getTasksForDate(dateStr);
                const status = getDayStatus(dateStr);
                const timeStatus = getDayTimeStatus(dateStr);
                const pendingCount = dayTasks.filter(t => !t.completed).length;

                // Determine cell background:
                // 1. Today -> green
                // 2. All tasks complete -> dark blue
                // 3. Passed day -> light purple
                // 4. Remaining (future) -> white
                let cellBg = '';
                let textColor = 'text-slate-700';
                if (timeStatus === 'today') {
                  cellBg = 'bg-green-500 hover:bg-green-600';
                  textColor = 'text-white';
                } else if (status === 'complete') {
                  cellBg = 'bg-blue-800 hover:bg-blue-900';
                  textColor = 'text-white';
                } else if (timeStatus === 'past') {
                  cellBg = 'bg-purple-200 hover:bg-purple-300';
                  textColor = 'text-purple-900';
                } else {
                  cellBg = 'bg-white hover:bg-slate-50';
                  textColor = 'text-slate-700';
                }
                
                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDate(dateStr)}
                    className={`min-h-24 border-r border-b border-slate-100 p-2 cursor-pointer transition-all duration-150 hover:ring-2 hover:ring-blue-300 ${cellBg}`}
                  >
                    <div className={`text-sm font-medium mb-1 flex items-center gap-1.5 ${textColor}`}>
                      {day}
                      {timeStatus === 'today' && (
                        <span className="text-[10px] font-semibold bg-white/30 px-1.5 py-0.5 rounded-full uppercase tracking-wide">
                          Today
                        </span>
                      )}
                    </div>
                    {status === 'complete' && timeStatus !== 'today' && (
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-xs text-white">Complete</span>
                      </div>
                    )}
                    {status === 'complete' && timeStatus === 'today' && (
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-xs text-white">Complete</span>
                      </div>
                    )}
                    {status === 'pending' && pendingCount > 0 && (
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                        <span className={`text-xs ${timeStatus === 'today' ? 'text-white' : timeStatus === 'past' ? 'text-purple-700' : 'text-slate-500'}`}>
                          {pendingCount} pending
                        </span>
                      </div>
                    )}
                    {dayTasks.length > 0 && (
                      <div className="mt-1 space-y-1">
                        {dayTasks.slice(0, 2).map((task) => (
                          <div
                            key={task.id}
                            className={`text-xs truncate px-1.5 py-0.5 rounded ${
                              task.completed
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-white/80 text-slate-600'
                            }`}
                          >
                            {task.text}
                          </div>
                        ))}
                        {dayTasks.length > 2 && (
                          <div className={`text-xs px-1.5 ${textColor === 'text-white' ? 'text-white/70' : 'text-slate-400'}`}>
                            +{dayTasks.length - 2} more
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Task Popup Modal */}
      {selectedDate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedDate(null)}>
          <div 
            className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">
                  Tasks for {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <button
                  onClick={() => setSelectedDate(null)}
                  className="p-1 hover:bg-slate-200 rounded transition-colors"
                >
                  <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-4 max-h-80 overflow-y-auto">
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={newCalendarTask}
                  onChange={(e) => setNewCalendarTask(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addCalendarTask()}
                  placeholder="Add a task for this day..."
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={addCalendarTask}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
                >
                  Add
                </button>
              </div>
              
              {getTasksForDate(selectedDate).length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-500 text-sm">No tasks for this day. Add one above!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {getTasksForDate(selectedDate).map((task) => (
                    <div
                      key={task.id}
                      className={`group flex items-center gap-3 p-3 rounded-lg border transition-all ${
                        task.completed
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <button
                        onClick={() => toggleCalendarTask(task.id)}
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          task.completed
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 hover:border-emerald-400'
                        }`}
                      >
                        {task.completed && (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                      <span className={`flex-1 text-sm ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                        {task.text}
                      </span>
                      <button
                        onClick={() => deleteCalendarTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 rounded transition-all"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
