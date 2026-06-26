// category.js
let allJobs = [];
let currentApplyingJob = null;
let savedJobIds = [];

async function fetchCategoryJobs() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.role === "student") {
      try {
        const savedRes = await fetch(`http://localhost:5000/api/users/${user._id}/saved-jobs`);
        const savedJobs = await savedRes.json();
        savedJobIds = savedJobs.map(job => job._id);
      } catch (err) {
        console.error("Failed to load saved jobs status", err);
      }
    }

    const res = await fetch("http://localhost:5000/api/jobs");
    const jobs = await res.json();
    allJobs = jobs;

    // Process URL Parameters
    const params = new URLSearchParams(window.location.search);
    const categoryParam = params.get('category');
    
    const titleEl = document.getElementById("categoryTitle");
    const subtitleEl = document.getElementById("categorySubtitle");

    if (categoryParam) {
      titleEl.innerText = categoryParam + " Opportunities";
      subtitleEl.innerText = "Showing internships and jobs for " + categoryParam;
      
      const filtered = allJobs.filter(job => {
        const search = categoryParam.toLowerCase();
        return job.title.toLowerCase().includes(search) || 
               job.company.toLowerCase().includes(search) || 
               job.type.toLowerCase().includes(search);
      });
      renderJobs(filtered);
    } else {
      titleEl.innerText = "All Opportunities";
      renderJobs(allJobs);
    }

  } catch (err) {
    console.error(err);
  }
}

function renderJobs(jobsToRender) {
  const grid = document.getElementById("categoryJobsGrid");
  if (!grid) return;

  if (jobsToRender.length === 0) {
    grid.innerHTML = `<p style="text-align:center; width:100%; grid-column: 1 / -1; padding:40px; color:#6b7280; font-size: 18px;">No internships or jobs found for this category.</p>`;
    return;
  }

  grid.innerHTML = "";

  jobsToRender.forEach(job => {
    const isSaved = savedJobIds.includes(job._id);
    const saveIcon = isSaved ? "❤️" : "♡";
    
    const card = document.createElement("div");
    card.className = "premium-card";
    
    let tagsHTML = `<span class="skill-tag">${job.type}</span>`;
    if (job.title.toLowerCase().includes("software")) {
      tagsHTML += `<span class="skill-tag">Java</span><span class="skill-tag">Spring Boot</span><span class="skill-tag">SQL</span>`;
    } else if (job.title.toLowerCase().includes("frontend") || job.title.toLowerCase().includes("web")) {
      tagsHTML += `<span class="skill-tag">React</span><span class="skill-tag">JavaScript</span><span class="skill-tag">CSS</span>`;
    } else if (job.title.toLowerCase().includes("data")) {
      tagsHTML += `<span class="skill-tag">Python</span><span class="skill-tag">SQL</span><span class="skill-tag">Machine Learning</span>`;
    } else {
      tagsHTML += `<span class="skill-tag">Development</span><span class="skill-tag">API</span>`;
    }

    card.innerHTML = `
      <div class="card-top">
        <div class="card-logo-container">${job.company.substring(0,2).toUpperCase()}</div>
        <button class="card-save-icon" onclick="toggleSaveJob(this, '${job._id}')">${saveIcon}</button>
      </div>
      <div>
        <h3>${job.title}</h3>
        <p class="card-company-name">${job.company}</p>
      </div>
      <div class="card-details-row">
        <span>📍 ${job.location}</span>
        <span>💵 ${job.salary}</span>
      </div>
      <div class="card-skills-row">
        ${tagsHTML}
      </div>
      <button class="btn-card-apply" onclick="openApplyModal('${job._id}')">Apply Now</button>
    `;
    grid.appendChild(card);
  });
}

// Reuse toggleSaveJob, showToast, modal logic
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

window.toggleSaveJob = async function(btn, jobId) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    alert("Please login to save jobs.");
    window.location.href = "login.html";
    return;
  }
  try {
    const res = await fetch(`http://localhost:5000/api/users/${user._id}/saved-jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId })
    });
    const data = await res.json();
    if (res.ok) {
      if (data.saved) {
        btn.textContent = "❤️ Saved";
        savedJobIds.push(jobId);
        showToast("❤️ Job Saved!");
      } else {
        btn.textContent = "♡ Save";
        savedJobIds = savedJobIds.filter(id => id !== jobId);
        showToast("❌ Removed from Saved Jobs");
      }
    } else {
      alert("Error: " + data.message);
    }
  } catch (err) {
    alert("Server is not reachable.");
  }
};

const applyModal = document.getElementById("applyModal");
const closeModal = document.getElementById("closeModal");
const applyForm = document.getElementById("applyForm");
const modalJobTitle = document.getElementById("modalJobTitle");

window.openApplyModal = function(jobId) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    alert("Please login to apply for jobs.");
    window.location.href = "login.html";
    return;
  }
  currentApplyingJob = allJobs.find(j => j._id === jobId);
  if (currentApplyingJob) {
    if (currentApplyingJob.externalLink && currentApplyingJob.externalLink.trim() !== "") {
      window.open(currentApplyingJob.externalLink, "_blank");
      return;
    }
    modalJobTitle.innerText = "Apply for " + currentApplyingJob.title;
    applyModal.style.display = "block";
  }
};

if (closeModal) closeModal.addEventListener("click", () => applyModal.style.display = "none");
window.addEventListener("click", (e) => { if (e.target == applyModal) applyModal.style.display = "none"; });

if (applyForm) {
  applyForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem("user"));
    const formData = new FormData();
    formData.append("jobId", currentApplyingJob._id);
    formData.append("recruiterId", currentApplyingJob.recruiterId);
    formData.append("studentId", user._id);
    formData.append("applicantName", document.getElementById("applicantName").value);
    formData.append("applicantEmail", document.getElementById("applicantEmail").value);
    formData.append("portfolioLink", document.getElementById("portfolioLink").value);
    formData.append("jobTitle", currentApplyingJob.title);
    formData.append("companyName", currentApplyingJob.company);
    formData.append("resume", document.getElementById("resumeUpload").files[0]);

    try {
      const res = await fetch("http://localhost:5000/api/applications", { method: "POST", body: formData });
      if (res.ok) {
        applyModal.style.display = "none";
        applyForm.reset();
        showToast("🎉 Application Submitted Successfully!");
      }
    } catch (err) {
      alert("Failed to submit application.");
    }
  });
}

fetchCategoryJobs();
