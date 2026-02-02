import express from 'express';
import { promises as fs } from 'fs';
import path from 'path';

const app = express();
const PORT = 3000;
const DATA_FILE = './data.json';

app.use(express.json());

// Helper functions for file operations
const readData = async () => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data || '[]');
    } catch (error) {
        if (error.code === 'ENOENT') {
            await fs.writeFile(DATA_FILE, '[]');
            return [];
        }
        throw error;
    }
};

const writeData = async (data) => {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
};

// POST /students - Create a new student
app.post('/students', async (req, res) => {
    try {
        const { name, email, course } = req.body;
        if (!name || !email || !course) {
            return res.status(400).json({ error: 'Name, email, and course are required' });
        }

        const students = await readData();
        const newStudent = {
            id: Date.now().toString(),
            name,
            email,
            course
        };
        students.push(newStudent);
        await writeData(students);
        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /students - Read all students
app.get('/students', async (req, res) => {
    try {
        const students = await readData();
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /students/:id - Read a single student
app.get('/students/:id', async (req, res) => {
    try {
        const students = await readData();
        const student = students.find(s => s.id === req.params.id);
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// PUT /students/:id - Update a student
app.put('/students/:id', async (req, res) => {
    try {
        const students = await readData();
        const index = students.findIndex(s => s.id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ error: 'Student not found' });
        }

        const { name, email, course } = req.body;
        students[index] = {
            ...students[index],
            name: name || students[index].name,
            email: email || students[index].email,
            course: course || students[index].course
        };

        await writeData(students);
        res.json(students[index]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// DELETE /students/:id - Delete a student
app.delete('/students/:id', async (req, res) => {
    try {
        const students = await readData();
        const initialLength = students.length;
        const filteredStudents = students.filter(s => s.id !== req.params.id);

        if (filteredStudents.length === initialLength) {
            return res.status(404).json({ error: 'Student not found' });
        }

        await writeData(filteredStudents);
        res.status(200).json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
