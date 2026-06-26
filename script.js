// 🏠 HOME PAGE SEARCH (redirect to jobs.html)
const homeSearchBtn = document.getElementById("homeSearchBtn");
const homeSearchInput = document.getElementById("homeSearchInput");

if (homeSearchBtn) {
  homeSearchBtn.addEventListener("click", function () {
    const query = homeSearchInput.value.trim();
    if (query) {
      window.location.href = `jobs.html?search=${encodeURIComponent(query)}`;
    } else {
      alert("Please enter a job title, skill or company");
    }
  });

  // Enter key um work aaganum
  homeSearchInput.addEventListener("keyup", function (e) {
    if (e.key === "Enter") {
      homeSearchBtn.click();
    }
  });
}

// 🌙 Dark Mode Toggle
const themeToggle = document.getElementById("themeToggle");

if (themeToggle) {
  themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
      themeToggle.textContent = "☀️";
    } else {
      themeToggle.textContent = "🌙";
    }
  });
}

// 🔍 SEARCH FUNCTION
const searchInput = document.getElementById("searchInput");

if (searchInput) {
  searchInput.addEventListener("keyup", function () {
    const searchText = searchInput.value.toLowerCase();
    const jobCards = document.querySelectorAll(".job-card");

    jobCards.forEach(function (card) {
      const text = card.textContent.toLowerCase();

      if (text.includes(searchText)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });
}

// 🔗 Auto-fill search from URL (when coming from home page)
window.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);
  const searchQuery = params.get("search");

  if (searchQuery && searchInput) {
    searchInput.value = searchQuery;
    searchInput.dispatchEvent(new Event("keyup"));
  }
});


// 🍞 TOAST FUNCTION (SAFE)
function showToast(message) {
  const toast = document.getElementById("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}


// ❤️ SAVE JOBS (LOCAL STORAGE - FULL SAFE)
const saveButtons = document.querySelectorAll(".save-btn");

saveButtons.forEach(function (button) {
  button.addEventListener("click", function () {

    const card = button.closest(".job-card");
    if (!card) return;

    const title = card.querySelector("h2")?.innerText || "";
    const company = card.querySelector("p")?.innerText || "";

    let savedJobs = JSON.parse(localStorage.getItem("savedJobs")) || [];

    const exists = savedJobs.find(job => job.title === title);

    if (exists) {
      savedJobs = savedJobs.filter(job => job.title !== title);
      button.textContent = "♡ Save";
      showToast("❌ Removed from Saved Jobs");
    } else {
      savedJobs.push({ title, company });
      button.textContent = "❤️ Saved";
      showToast("❤️ Job Saved Successfully");
    }

    localStorage.setItem("savedJobs", JSON.stringify(savedJobs));
  });
});


// 💼 APPLY BUTTON TOAST
const applyButtons = document.querySelectorAll(".apply-btn");

applyButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    showToast("🎉 Application Submitted Successfully!");
  });
});

// 🤖 AI RESUME OPTIMIZER LOGIC
const resumeUpload = document.getElementById("resumeUpload");
if (resumeUpload) {
  resumeUpload.addEventListener("change", async function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const resultsDiv = document.querySelector(".resume-results");
    const skillsMatchDiv = document.querySelector(".skills-match");
    const matchScoreDiv = document.querySelector(".match-score");
    const improveBtn = document.querySelector(".improve-btn");

    // Show Loading State
    skillsMatchDiv.innerHTML = '<div style="color: #64748b;">Analyzing resume with AI... Please wait...</div>';
    matchScoreDiv.innerHTML = 'Match Score: <strong>...</strong>';
    improveBtn.style.display = "none";
    resultsDiv.style.opacity = "1";

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const response = await fetch("http://localhost:5000/api/resume/analyze", {
        method: "POST",
        body: formData
      });

      if (!response.ok) throw new Error("Analysis failed");

      const data = await response.json();
      
      // Update UI with results
      skillsMatchDiv.innerHTML = "";
      
      data.matchedSkills.forEach(skill => {
        skillsMatchDiv.innerHTML += `<span class="skill-tag matched">${skill}</span>`;
      });
      
      data.missingSkills.forEach(skill => {
        skillsMatchDiv.innerHTML += `<span class="skill-tag missing">${skill} (Missing)</span>`;
      });

      matchScoreDiv.innerHTML = `Match Score: <strong>${data.matchScore}%</strong>`;
      improveBtn.style.display = "inline-block";

    } catch (err) {
      console.error(err);
      skillsMatchDiv.innerHTML = '<div style="color: red;">Error analyzing resume. Make sure server is running.</div>';
    }
  });
}