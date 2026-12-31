
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// JWT SECRET
const JWT_SECRET = process.env.JWT_SECRET;

// USER SCHEMA
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const User = mongoose.model('User', userSchema);

// TASK SCHEMA
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    completed: { type: Boolean, default: false }
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema);

// NOTE SCHEMA
const noteSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

const Note = mongoose.model('Note', noteSchema);

// REGISTER API
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            message: 'User registered successfully',
            userId: user._id
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// LOGIN API
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login successful',
            token
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// JWT AUTHENTICATION MIDDLEWARE
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Token required.'
        });
    }

    jwt.verify(token, JWT_SECRET, (error, user) => {
        if (error) {
            return res.status(403).json({
                message: 'Invalid token'
            });
        }

        req.user = user;
        next();
    });
};

// HOME API
app.get('/', (req, res) => {
    res.send('Week 2 MERN Backend is running!');
});

// GET ALL TASKS
app.get('/api/tasks', authenticateToken, async (req, res) => {
    try {
        const tasks = await Task.find();
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE TASK
app.post('/api/tasks', authenticateToken, async (req, res) => {
    try {
        const task = await Task.create({
            title: req.body.title
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE TASK
app.put('/api/tasks/:id', authenticateToken, async (req, res) => {
    try {
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE TASK
app.delete('/api/tasks/:id', authenticateToken, async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.json({
            message: 'Task deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// ==============================
// NOTES APP CRUD APIs
// ==============================

// GET ALL NOTES
app.get('/api/notes', authenticateToken, async (req, res) => {
    try {
        const notes = await Note.find({
            userId: req.user.userId
        });

        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE NOTE
app.post('/api/notes', authenticateToken, async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: 'Title and content are required'
            });
        }

        const note = await Note.create({
            title,
            content,
            userId: req.user.userId
        });

        res.status(201).json({
            message: 'Note created successfully',
            note
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE NOTE
app.put('/api/notes/:id', authenticateToken, async (req, res) => {
    try {
        const { title, content } = req.body;

        const note = await Note.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            { title, content },
            { new: true, runValidators: true }
        );

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        res.json({
            message: 'Note updated successfully',
            note
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE NOTE
app.delete('/api/notes/:id', authenticateToken, async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        res.json({
            message: 'Note deleted successfully'
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// MONGODB CONNECTION
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully!');

        app.listen(process.env.PORT || 5000, () => {
            console.log('Server running on port 5000');
        });
    })
    .catch(error => {
        console.log('MongoDB Error:', error.message);
    });
