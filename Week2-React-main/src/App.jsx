
import { useState } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import styles from './App.module.css'

function ProductInfo({ name, price, category, description }) {
  return (
    <div className={styles.card}>
      <h2>{name}</h2>
      <p>{category}</p>
      <p>{description}</p>
      <h3>₹{price}</h3>
      <button>Add to Cart</button>
    </div>
  )
}

function Home() {
  const [tasks, setTasks] = useState([])
  const [task, setTask] = useState('')

  const addTask = () => {
    if (task.trim() === '') return
    setTasks([...tasks, task])
    setTask('')
  }

  const deleteTask = (index) => {
    setTasks(tasks.filter((_, i) => i !== index))
  }

  return (
    <div className={styles.container}>
      <h1>My Products</h1>

      <ProductInfo name="Wireless Headphones" price={1499}
        category="Electronics" description="High quality wireless headphones." />

      <ProductInfo name="Smart Watch" price={1999}
        category="Accessories" description="Track your daily activities." />

      <h2>My To-Do List</h2>
      <input value={task} onChange={(e) => setTask(e.target.value)}
        placeholder="Enter a task" />
      <button onClick={addTask}>Add Task</button>

      {tasks.map((item, index) => (
        <p key={index}>
          {item}
          <button onClick={() => deleteTask(index)}>Delete</button>
        </p>
      ))}
    </div>
  )
}

function About() {
  return <h1>About Page</h1>
}

function Contact() {
  return <h1>Contact Page</h1>
}

function App() {
  return (
    <BrowserRouter>
      <nav className={styles.nav}>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
