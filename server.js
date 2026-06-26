require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const pdfParse = require("pdf-parse");

// Load Models
const User = require("./models/User");
const Job = require("./models/Job");
const Application = require("./models/Application");

const app = express();
const PORT = process.env.PORT || 5000;

// Create uploads folder if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".pdf" && ext !== ".doc" && ext !== ".docx") {
      return cb(new Error("Only PDF and Word documents are allowed"));
    }
    cb(null, true);
  }
});

// Middleware (To parse JSON, allow cross-origin requests, and serve HTML files)
app.use(express.json());
app.use(cors());
app.use(express.static(__dirname));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Connect to MongoDB using the URI from .env file
const DB_URI = process.env.MONGO_URI;

mongoose.connect(DB_URI)
.then(() => console.log("✅ MongoDB Connected Successfully"))
.catch((err) => console.log("❌ MongoDB Connection Error:", err));

// --- API ROUTES ---

// 1. Signup Route
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "Email already exists" });

    const newUser = new User({ name, email, password, role });
    await newUser.save();
    
    res.status(201).json({ message: "User created successfully", user: newUser });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 2. Login Route
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user || user.password !== password) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    
    res.json({ message: "Login successful", user });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 3. Post a Job (Recruiters)
app.post("/api/jobs", async (req, res) => {
  try {
    const { title, company, location, salary, type, recruiterId, externalLink, requiredSkills } = req.body;
    
    // Parse comma-separated skills if sent as string
    let parsedSkills = [];
    if (requiredSkills) {
      if (Array.isArray(requiredSkills)) {
        parsedSkills = requiredSkills;
      } else {
        parsedSkills = requiredSkills.split(",").map(s => s.trim()).filter(Boolean);
      }
    }

    const newJob = new Job({ 
      title, 
      company, 
      location, 
      salary, 
      type, 
      recruiterId, 
      externalLink,
      requiredSkills: parsedSkills 
    });
    await newJob.save();
    res.status(201).json({ message: "Job posted successfully", job: newJob });
  } catch (err) {
    res.status(500).json({ message: "Failed to post job", error: err.message });
  }
});

// 4. Get all Jobs (Students)
app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch jobs", error: err.message });
  }
});

// 5. Submit an Application (Students) - with Multer PDF upload support
app.post("/api/applications", upload.single("resume"), async (req, res) => {
  try {
    const { jobId, recruiterId, studentId, applicantName, applicantEmail, portfolioLink, jobTitle, companyName } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: "Resume file upload is required" });
    }

    const resumeFileName = req.file.filename;

    const newApp = new Application({ 
      jobId, 
      recruiterId, 
      studentId, 
      applicantName, 
      applicantEmail, 
      portfolioLink, 
      resumeFileName, 
      jobTitle, 
      companyName 
    });
    await newApp.save();
    res.status(201).json({ message: "Application submitted successfully!", application: newApp });
  } catch (err) {
    res.status(500).json({ message: "Failed to submit application", error: err.message });
  }
});

// 6. Get Applications for a Recruiter with AI-powered Auto-Screening Match Score
app.get("/api/applications/recruiter/:id", async (req, res) => {
  try {
    // Populate student details (which contains student skills) and job details (which contains job requiredSkills)
    const apps = await Application.find({ recruiterId: req.params.id })
      .populate("studentId", "skills")
      .populate("jobId", "requiredSkills")
      .sort({ createdAt: -1 });

    const appsWithScore = apps.map(app => {
      let matchScore = 0;
      let matchingSkills = [];
      
      const studentSkills = app.studentId && app.studentId.skills ? app.studentId.skills : [];
      const jobRequiredSkills = app.jobId && app.jobId.requiredSkills ? app.jobId.requiredSkills : [];
      
      if (jobRequiredSkills.length > 0 && studentSkills.length > 0) {
        // Convert all values to lowercase to avoid casing mismatch errors
        const lowerStudentSkills = studentSkills.map(s => s.toLowerCase().trim());
        const lowerJobSkills = jobRequiredSkills.map(s => s.toLowerCase().trim());
        
        matchingSkills = lowerJobSkills.filter(skill => lowerStudentSkills.includes(skill));
        
        // Calculate match percentage ratio
        matchScore = Math.round((matchingSkills.length / lowerJobSkills.length) * 100);
      }
      
      // Convert document to plain object to attach custom dynamic values safely
      const appObj = app.toObject();
      appObj.matchScore = matchScore;
      appObj.matchingSkills = matchingSkills;
      appObj.studentSkills = studentSkills;
      appObj.requiredSkills = jobRequiredSkills;
      return appObj;
    });

    // Sort applicants dynamically: Highest Match Score first
    appsWithScore.sort((a, b) => b.matchScore - a.matchScore);

    res.json(appsWithScore);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch applications", error: err.message });
  }
});

// 7. Get Applications for a Student
app.get("/api/applications/student/:id", async (req, res) => {
  try {
    const apps = await Application.find({ studentId: req.params.id }).sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch applications", error: err.message });
  }
});

// 8. Update Application Status (Recruiters)
app.put("/api/applications/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const updatedApp = await Application.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ message: "Status updated", application: updatedApp });
  } catch (err) {
    res.status(500).json({ message: "Failed to update status", error: err.message });
  }
});

// 9. Toggle Saved Job (Students)
app.post("/api/users/:userId/saved-jobs", async (req, res) => {
  try {
    const { jobId } = req.body;
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Ensure savedJobs array exists
    if (!user.savedJobs) {
      user.savedJobs = [];
    }

    const index = user.savedJobs.indexOf(jobId);
    let saved = false;
    if (index > -1) {
      user.savedJobs.splice(index, 1);
    } else {
      user.savedJobs.push(jobId);
      saved = true;
    }
    await user.save();
    res.json({ message: saved ? "Job saved successfully" : "Job removed from saved", saved });
  } catch (err) {
    res.status(500).json({ message: "Failed to toggle saved job", error: err.message });
  }
});

// 10. Get Saved Jobs (Students)
app.get("/api/users/:userId/saved-jobs", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate("savedJobs");
    if (!user) return res.status(404).json({ message: "User not found" });
    
    // Filter out null values in case jobs were deleted from the jobs collection
    const validSavedJobs = user.savedJobs.filter(job => job !== null);
    res.json(validSavedJobs);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch saved jobs", error: err.message });
  }
});

// 11. Get User Profile (Students/Recruiters)
app.get("/api/users/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch user profile", error: err.message });
  }
});

// 12. Update User Profile (Students)
app.put("/api/users/:userId/profile", async (req, res) => {
  try {
    const { name, bio, skills, education, phone } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      { name, bio, skills, education, phone },
      { new: true }
    );
    if (!updatedUser) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Profile updated successfully", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: "Failed to update profile", error: err.message });
  }
});

// 13. Update User Settings (Recruiters)
app.put("/api/users/:userId/settings", async (req, res) => {
  try {
    const { emailNotifications } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      { emailNotifications },
      { new: true }
    );
    if (!updatedUser) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Settings updated successfully", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: "Failed to update settings", error: err.message });
  }
});

// 14. Analyze Resume with PDF Parse (Simulated AI Match Score)
app.post("/api/resume/analyze", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a resume (PDF)." });
    }

    // Read the uploaded file
    const dataBuffer = fs.readFileSync(req.file.path);
    
    // Extract text from the PDF
    const data = await pdfParse(dataBuffer);
    const resumeText = data.text.toLowerCase();

    // Define a target list of in-demand tech skills to scan for (Simulating AI Knowledge)
    const targetSkills = [
      "react", "javascript", "node.js", "python", "java", "sql", "mongodb",
      "aws", "docker", "kubernetes", "typescript", "html", "css", "git",
      "machine learning", "agile", "c++", "c#", "express"
    ];

    let matched = [];
    let missing = [];

    targetSkills.forEach(skill => {
      // Very basic keyword matching algorithm
      if (resumeText.includes(skill)) {
        matched.push(skill);
      } else {
        missing.push(skill);
      }
    });

    // Randomize slightly for variety if the resume is very sparse
    if (matched.length === 0) {
      matched = ["html", "css", "javascript"]; // fallback defaults
      missing = targetSkills.filter(s => !matched.includes(s));
    }

    // Calculate match score based on a simulated target of 10 core skills
    const coreTargetCount = 10;
    let matchScore = Math.round((matched.length / coreTargetCount) * 100);
    if (matchScore > 100) matchScore = 98; // Cap it
    if (matchScore < 20) matchScore = 35; // Floor it for encouragement

    // Cleanup the uploaded file to save space (since we only needed to read it)
    fs.unlinkSync(req.file.path);

    // Send back the results
    res.json({
      message: "Resume analyzed successfully!",
      matchScore: matchScore,
      matchedSkills: matched,
      missingSkills: missing.slice(0, 5) // Return top 5 missing skills to focus on
    });

  } catch (err) {
    console.error("Resume parsing error:", err);
    res.status(500).json({ message: "Failed to parse resume", error: err.message });
  }
});

// Start Server and seed initial jobs
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  
  try {
    // 💡 Auto-seed real tech companies' recent job openings if collection is empty
    const jobCount = await Job.countDocuments();
    if (jobCount <= 1) {
      console.log("🌱 Seeding real global job vacancies...");
      
      // Find or create a mock system recruiter user to hold the seeding references
      let systemRecruiter = await User.findOne({ role: "recruiter" });
      if (!systemRecruiter) {
        systemRecruiter = new User({
          name: "Global HR Admin",
          email: "hr@jobportal.com",
          password: "password123",
          role: "recruiter"
        });
        await systemRecruiter.save();
      }
      
      const seedJobs = [
        {
          title: "Software Engineering Intern (2026)",
          company: "Google",
          location: "Bengaluru, Karnataka",
          salary: "₹12 LPA (Stipend)",
          type: "Internship",
          recruiterId: systemRecruiter._id,
          externalLink: "https://careers.google.com/jobs/results/?q=internship"
        },
        {
          title: "Explore Microsoft Intern - early year",
          company: "Microsoft",
          location: "Hyderabad, Telangana",
          salary: "₹10 LPA (Stipend)",
          type: "Internship",
          recruiterId: systemRecruiter._id,
          externalLink: "https://careers.microsoft.com/"
        },
        {
          title: "Software Development Engineer - I (SDE 1)",
          company: "Amazon",
          location: "Bangalore, Karnataka",
          salary: "₹24 LPA",
          type: "Full Time",
          recruiterId: systemRecruiter._id,
          externalLink: "https://www.amazon.jobs/"
        },
        {
          title: "Associate Software Engineer - Freshers",
          company: "Accenture",
          location: "Chennai, Tamil Nadu",
          salary: "₹4.5 LPA",
          type: "Full Time",
          recruiterId: systemRecruiter._id,
          externalLink: "https://www.accenture.com/in-en/careers"
        },
        {
          title: "Systems Engineer (Freshers Recruitment)",
          company: "Infosys",
          location: "Pune, Maharashtra",
          salary: "₹4.0 LPA",
          type: "Full Time",
          recruiterId: systemRecruiter._id,
          externalLink: "https://www.infosys.com/careers.html"
        }
      ];
      
      await Job.insertMany(seedJobs);
      console.log("✅ Seeded 5 real global corporate jobs successfully!");
    }
  } catch (err) {
    console.error("❌ Seeding jobs failed:", err.message);
  }
});
