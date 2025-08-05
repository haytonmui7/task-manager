'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

interface Task {
  id: number
  task_text: string
  is_complete: boolean
  created_at: string
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTasks()
  }, [])

  async function fetchTasks() {
    try {
      setLoading(true)
      setError(null)
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error('Error fetching tasks:', error)
      setError('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  async function addTask() {
    if (!newTask.trim()) return

    try {
      setError(null)
      const { error } = await supabase
        .from('tasks')
        .insert([{ task_text: newTask.trim() }])

      if (error) throw error

      setNewTask('')
      fetchTasks()
    } catch (error) {
      console.error('Error adding task:', error)
      setError('Failed to add task')
    }
  }

  async function toggleTask(id: number, is_complete: boolean) {
    try {
      setError(null)
      const { error } = await supabase
        .from('tasks')
        .update({ is_complete: !is_complete })
        .eq('id', id)

      if (error) throw error
      fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
      setError('Failed to update task')
    }
  }

  async function deleteTask(id: number) {
    try {
      setError(null)
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id)

      if (error) throw error
      fetchTasks()
    } catch (error) {
      console.error('Error deleting task:', error)
      setError('Failed to delete task')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-xl text-gray-600 animate-pulse">Loading tasks...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Task Manager
          </h1>
          <p className="text-gray-600">Built with Next.js + Supabase + Vercel</p>
        </div>
        
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        <div className="flex gap-3 mb-8">
          <input
            type="text"
            placeholder="What needs to be done?"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTask()}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-black"
          />
          <button
            onClick={addTask}
            disabled={!newTask.trim()}
            className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 font-medium"
          >
            Add Task
          </button>
        </div>

        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-xl mb-2">No tasks yet!</p>
              <p className="text-gray-400">Add your first task above to get started</p>
            </div>
          ) : (
            <>
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={task.is_complete}
                    onChange={() => toggleTask(task.id, task.is_complete)}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span
                    className={`flex-1 text-lg ${
                      task.is_complete 
                        ? 'line-through text-gray-500' 
                        : 'text-gray-800'
                    }`}
                  >
                    {task.task_text}
                  </span>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    title="Delete task"
                  >
                    Delete
                  </button>
                </div>
              ))}
              
              <div className="mt-8 text-center text-gray-500 border-t pt-6">
                <p className="text-lg">
                  {tasks.filter(t => !t.is_complete).length} of {tasks.length} tasks remaining
                </p>
                <p className="text-sm mt-2">
                  {tasks.filter(t => t.is_complete).length} completed!
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}