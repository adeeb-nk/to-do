import './App.css'
import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/tasks'
const FILTERS = ['All', 'Pending', 'Completed']

const App = () => {
  const [allData, setAllData] = useState([])
  const [inputdata, setinputdata] = useState('')
  const [editInput, seteditInput] = useState('')
  const [editIndex, setEditindex] = useState(null)
  const [activeFilter, setActiveFilter] = useState('All')
  const [error, setError] = useState('')

  const fetchAlldata = useCallback(async (filter = 'All') => {
    try {
      const url =
        filter === 'All' ? API_URL : `${API_URL}/updatedfilter/${filter}`
      const res = await axios.get(url)
      setAllData(res.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks.')
    }
  }, [])

  useEffect(() => {
    const loadInitialTasks = async () => {
      try {
        const res = await axios.get(API_URL)
        setAllData(res.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load tasks.')
      }
    }
    loadInitialTasks()
  }, [])

  const addData = async (e) => {
    e.preventDefault()
    const trimmed = inputdata.trim()
    if (!trimmed) {
      setError('Please enter a task title.')
      return
    }
    try {
      setError('')
      await axios.post(API_URL, { title: trimmed, isCom: false })
      setinputdata('')
      const nextFilter = activeFilter === 'Completed' ? 'All' : activeFilter
      setActiveFilter(nextFilter)
      await fetchAlldata(nextFilter)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add task.')
    }
  }

  const deleteData = async (id) => {
    try {
      setError('')
      await axios.delete(`${API_URL}/${id}`)
      if (editIndex === id) {
        setEditindex(null)
        seteditInput('')
      }
      await fetchAlldata(activeFilter)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task.')
    }
  }

  const handleedit = (id) => {
    const edit = allData.find((task) => task._id === id)
    if (!edit) return
    setError('')
    seteditInput(edit.title)
    setEditindex(id)
  }

  const cancelEdit = () => {
    setEditindex(null)
    seteditInput('')
  }

  const updateData = async (e) => {
    e.preventDefault()
    const trimmed = editInput.trim()
    if (!trimmed) {
      setError('Task title cannot be empty.')
      return
    }
    try {
      setError('')
      await axios.put(`${API_URL}/${editIndex}`, { title: trimmed })
      seteditInput('')
      setEditindex(null)
      await fetchAlldata(activeFilter)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.')
    }
  }

  const onHandleStatus = async (id) => {
    try {
      setError('')
      await axios.put(`${API_URL}/updatedstatus/${id}`)
      await fetchAlldata(activeFilter)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task status.')
    }
  }

  const onHandleFilter = async (filter) => {
    setActiveFilter(filter)
    await fetchAlldata(filter)
  }

  return (
    <div className="todo-page" id="todoPage">
      <div className="todo-container" id="todoContainer">
        <h1 className="todo-heading" id="todoHeading">
          My To-Do List
        </h1>

        <form className="todo-input-group" id="todoInputGroup" onSubmit={addData}>
          <input
            className="todo-input"
            id="taskInput"
            type="text"
            placeholder="Enter your task..."
            value={inputdata}
            onChange={(e) => setinputdata(e.target.value)}
          />
          <button className="todo-add-btn" id="addTaskBtn" type="submit">
            Add Task
          </button>
        </form>

        <div className="todo-filter-group" id="todoFilterGroup">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`todo-filter-btn ${activeFilter === filter ? 'active' : ''}`}
              id={`${filter.toLowerCase()}FilterBtn`}
              onClick={() => onHandleFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {error && (
          <div className="todo-error" role="alert">
            {error}
          </div>
        )}

        {editIndex != null && (
          <form className="todo-edit-group" id="todoEditGroup" onSubmit={updateData}>
            <input
              className="todo-input todo-edit-input"
              id="editTaskInput"
              type="text"
              value={editInput}
              onChange={(e) => seteditInput(e.target.value)}
            />
            <button className="todo-update-btn" id="updateTaskBtn" type="submit">
              Update Task
            </button>
            <button
              className="todo-cancel-btn"
              id="cancelEditBtn"
              type="button"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          </form>
        )}

        <div className="todo-list" id="todoList">
          {allData.length === 0 ? (
            <p className="todo-empty">No tasks found.</p>
          ) : (
            allData.map((task) => (
              <div
                className={`todo-item ${task.isCom ? 'is-completed' : 'is-pending'}`}
                id={`task-${task._id}`}
                key={task._id}
              >
                <span className="todo-task-title">{task.title}</span>

                <div className="todo-actions">
                  <button
                    type="button"
                    className={`todo-status-btn ${task.isCom ? 'completed-btn' : 'pending-btn'}`}
                    id={`status-${task._id}`}
                    onClick={() => onHandleStatus(task._id)}
                  >
                    {task.isCom ? 'Completed' : 'Pending'}
                  </button>

                  <button
                    type="button"
                    className="todo-edit-btn"
                    id={`edit-${task._id}`}
                    onClick={() => handleedit(task._id)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="todo-delete-btn"
                    id={`delete-${task._id}`}
                    onClick={() => deleteData(task._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default App
