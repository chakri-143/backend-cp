import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connect
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Schema & Model
const problemSchema = new mongoose.Schema({
  name: String,
  link: String,
  tags: [String],
  rating: Number,
  notes: String,
  dateSolved: { type: Date, default: Date.now },
});
const Problem = mongoose.model("Problem", problemSchema);

// Routes
app.get("/", (req, res) => res.send("CP Tracker API is running"));

app.post("/problems", async (req, res) => {
  try {
    const problem = new Problem(req.body);
    await problem.save();
    res.status(201).json(problem);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/problems", async (req, res) => {
  const problems = await Problem.find().sort({ dateSolved: -1 });
  res.json(problems);
});

app.put("/problems/:id", async (req, res) => {
  try {
    const updated = await Problem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/problems/:id", async (req, res) => {
  await Problem.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
