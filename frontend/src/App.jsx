import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Plus, Trash2, Sparkles, CheckCircle2, Circle, Loader2, Lightbulb } from 'lucide-react'

const API_BASE = '/api'

function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API_BASE}/tasks`)
      setTasks(response.data.tasks)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const addTask = async (e) => {
    e.preventDefault()
    if (!newTask.trim()) return

    setAdding(true)
    try {
      const response = await axios.post(`${API_BASE}/tasks`, { title: newTask })
      setTasks([...tasks, response.data.task])
      setNewTask('')
    } catch (error) {
      console.error('Error adding task:', error)
    } finally {
      setAdding(false)
    }
  }

  const toggleTask = async (taskId, completed) => {
    try {
      await axios.put(`${API_BASE}/tasks/${taskId}`, { completed: !completed })
      setTasks(tasks.map(t => 
        t.id === taskId ? { ...t, completed: !completed } : t
      ))
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${API_BASE}/tasks/${taskId}`)
      setTasks(tasks.filter(t => t.id !== taskId))
      if (selectedTask === taskId) {
        setSelectedTask(null)
        setSuggestions([])
      }
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  const getSuggestions = async (taskId) => {
    if (selectedTask === taskId) {
      setSelectedTask(null)
      setSuggestions([])
      return
    }

    setSelectedTask(taskId)
    setLoadingSuggestions(true)
    setSuggestions([])

    try {
      const response = await axios.get(`${API_BASE}/tasks/${taskId}/suggestions`)
      setSuggestions(response.data.suggestions)
    } catch (error) {
      console.error('Error getting suggestions:', error)
      setSuggestions(['Break into smaller steps', 'Set a deadline', 'Identify blockers'])
    } finally {
      setLoadingSuggestions(false)
    }
  }

  const addSuggestionAsTask = async (suggestion) => {
    try {
      const response = await axios.post(`${API_BASE}/tasks`, { title: suggestion })
      setTasks([...tasks, response.data.task])
    } catch (error) {
      console.error('Error adding suggestion as task:', error)
    }
  }

  const completedCount = tasks.filter(t => t.completed).length
  const totalCount = tasks.length
  const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Sparkles className="w-8 h-8" />
            Task Board
          </h1>
          <p className="text-white/80">AI-powered task management</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
          {/* Progress Section */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
            <div className="flex justify-between items-center mb-3">
              <span className="text-white/90 font-medium">Progress</span>
              <span className="text-white font-bold text-lg">{progressPercent}%</span>
            </div>
            <div className="h-3 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full progress-bar"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-2 text-white/80 text-sm">
              {completedCount} of {totalCount} tasks completed
            </div>
          </div>

          {/* Add Task Form */}
          <form onSubmit={addTask} className="p-6 border-b border-gray-100">
            <div className="flex gap-3">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="What needs to be done?"
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                disabled={adding}
              />
              <button
                type="submit"
                disabled={adding || !newTask.trim()}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {adding ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Plus className="w-5 h-5" />
                )}
                Add Task
              </button>
            </div>
          </form>

          {/* Task List */}
          <div className="p-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">No tasks yet. Add one above!</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {tasks.map((task) => (
                  <li key={task.id} className="task-item">
                    <div 
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                        task.completed 
                          ? 'bg-green-50 border-green-200' 
                          : selectedTask === task.id 
                            ? 'bg-indigo-50 border-indigo-300' 
                            : 'bg-gray-50 border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <button
                        onClick={() => toggleTask(task.id, task.completed)}
                        className="flex-shrink-0 transition-transform hover:scale-110"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        ) : (
                          <Circle className="w-6 h-6 text-gray-300 hover:text-indigo-500" />
                        )}
                      </button>
                      
                      <span className={`flex-1 ${task.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                        {task.title}
                      </span>

                      <button
                        onClick={() => getSuggestions(task.id)}
                        className={`p-2 rounded-lg transition-all ${
                          selectedTask === task.id 
                            ? 'bg-indigo-500 text-white' 
                            : 'text-indigo-400 hover:bg-indigo-100'
                        }`}
                        title="Get AI suggestions"
                      >
                        <Lightbulb className="w-5 h-5" />
                      </button>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-2 text-red-400 hover:bg-red-100 rounded-lg transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    {/* AI Suggestions */}
                    {selectedTask === task.id && (
                      <div className="mt-2 ml-9 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                        <div className="flex items-center gap-2 mb-3 text-indigo-600 font-medium">
                          <Sparkles className="w-4 h-4" />
                          AI Suggestions
                        </div>
                        {loadingSuggestions ? (
                          <div className="flex items-center gap-2 text-gray-400">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Thinking...
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {suggestions.map((suggestion, idx) => (
                              <div
                                key={idx}
                                className="suggestion-card flex items-center justify-between p-3 bg-white rounded-lg border border-indigo-100 hover:border-indigo-300 transition-all group"
                              >
                                <span className="text-gray-600 text-sm">{suggestion}</span>
                                <button
                                  onClick={() => addSuggestionAsTask(suggestion)}
                                  className="opacity-0 group-hover:opacity-100 px-3 py-1 text-xs bg-indigo-500 text-white rounded-full transition-all hover:bg-indigo-600"
                                >
                                  Add as task
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-white/60 text-sm">
          Click the <Lightbulb className="w-4 h-4 inline" /> icon on any task for AI-powered suggestions
        </div>
      </div>
    </div>
  )
}

export default App
