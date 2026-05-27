import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/property-inspection';

app.use(cors());
app.use(express.json({ limit: '12mb' }));

const projectSchema = new mongoose.Schema({
  inspectorName: String,
  propertyAddress: String,
  propertyState: String,
  note: String,
  photos: [
    {
      name: String,
      dataUrl: String
    }
  ]
}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch((error) => console.error('MongoDB connection error:', error.message));

app.post('/api/projects', async (req, res) => {
  try {
    const { inspectorName, propertyAddress, propertyState, note, photos } = req.body;
    const project = new Project({ inspectorName, propertyAddress, propertyState, note, photos });
    await project.save();
    res.status(201).json({ message: 'Project saved' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to save project' });
  }
});

app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to load projects' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
