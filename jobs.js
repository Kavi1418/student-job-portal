// 🔍 SEARCH & DYNAMIC FETCH FUNCTION
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

let allJobs = [];
let currentApplyingJob = null;
let savedJobIds = [];

const MOCK_SEED_JOBS = [
  { _id: "local1", title: "Software Engineer", company: "Zoho Corporation", location: "Chennai", salary: "₹50,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/zoho.com", tags: ["Java", "Spring Boot", "SQL"], postedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { _id: "local2", title: "Frontend Developer", company: "Freshworks", location: "Chennai", salary: "₹65,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/freshworks.com", tags: ["React", "JavaScript", "CSS"], postedAt: new Date(Date.now() - 1 * 86400000).toISOString() },
  { _id: "local3", title: "Data Analyst", company: "Cognizant", location: "Coimbatore", salary: "₹35,000/mo", type: "Hybrid", logoUrl: "https://logo.clearbit.com/cognizant.com", tags: ["Python", "SQL", "Tableau"], postedAt: new Date(Date.now() - 5 * 86400000).toISOString() },
  { _id: "local4", title: "Full Stack Developer", company: "TCS", location: "Madurai", salary: "₹40,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/tcs.com", tags: ["Node.js", "Angular", "MongoDB"], postedAt: new Date(Date.now() - 10 * 86400000).toISOString() },
  { _id: "local5", title: "UI/UX Designer", company: "Solartis", location: "Madurai", salary: "₹30,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/solartis.com", tags: ["Figma", "Design", "Prototyping"], postedAt: new Date(Date.now() - 3 * 86400000).toISOString() },
  { _id: "local6", title: "Cloud Architect", company: "Amazon", location: "Chennai", salary: "₹1,20,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/amazon.com", tags: ["AWS", "Cloud", "DevOps"], postedAt: new Date(Date.now() - 7 * 86400000).toISOString() },
  { _id: "local7", title: "System Engineer", company: "Infosys", location: "Coimbatore", salary: "₹28,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/infosys.com", tags: ["Networking", "Linux", "Support"], postedAt: new Date(Date.now() - 12 * 86400000).toISOString() },
  { _id: "local8", title: "Business Analyst", company: "HCLTech", location: "Chennai", salary: "₹55,000/mo", type: "Hybrid", logoUrl: "https://logo.clearbit.com/hcltech.com", tags: ["Agile", "Scrum", "Analytics"], postedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { _id: "local9", title: "HR Executive", company: "Vuram", location: "Coimbatore", salary: "₹25,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/vuram.com", tags: ["Recruitment", "HR", "Operations"], postedAt: new Date(Date.now() - 15 * 86400000).toISOString() },
  { _id: "local10", title: "Mobile App Developer", company: "Apptivo", location: "Madurai", salary: "₹45,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/apptivo.com", tags: ["Android", "iOS", "Flutter"], postedAt: new Date(Date.now() - 4 * 86400000).toISOString() },
  { _id: "local11", title: "Digital Marketing Specialist", company: "Chargebee", location: "Chennai", salary: "₹60,000/mo", type: "Remote", logoUrl: "https://logo.clearbit.com/chargebee.com", tags: ["SEO", "SEM", "Marketing"], postedAt: new Date(Date.now() - 1 * 86400000).toISOString() },
  { _id: "local12", title: "QA Automation Engineer", company: "Bosch", location: "Coimbatore", salary: "₹50,000/mo", type: "Full Time", logoUrl: "https://logo.clearbit.com/bosch.in", tags: ["Selenium", "Testing", "Java"], postedAt: new Date(Date.now() - 8 * 86400000).toISOString() }
];

function timeAgo(dateString) {
  if (!dateString) return "Recently added";
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "Posted today";
  if (diffDays === 1) return "Posted yesterday";
  if (diffDays < 30) return `Posted ${diffDays} days ago`;
  if (diffDays < 60) return "Posted 1 month ago";
  return `Posted ${Math.floor(diffDays / 30)} months ago`;
}

function showSkeletons() {
  const featuredGrid = document.getElementById("featuredJobsGrid");
  const latestList = document.getElementById("latestJobsList");
  
  const skeletonCardHTML = `
    <div class="premium-card" style="pointer-events: none;">
      <div class="card-top" style="align-items: center;">
        <div class="skeleton" style="width:50px; height:50px; border-radius:10px;"></div>
        <div class="skeleton" style="width:24px; height:24px; border-radius:50%;"></div>
      </div>
      <div style="margin-top:15px;">
        <div class="skeleton skeleton-text title"></div>
        <div class="skeleton skeleton-text short"></div>
      </div>
      <div style="margin-top:15px; display:flex; gap:8px;">
        <div class="skeleton" style="width:60px; height:24px; border-radius:4px;"></div>
        <div class="skeleton" style="width:80px; height:24px; border-radius:4px;"></div>
      </div>
      <div style="margin-top:20px; display:flex; justify-content:space-between; align-items:center;">
        <div class="skeleton skeleton-text short" style="margin:0;"></div>
      </div>
      <div class="skeleton skeleton-btn"></div>
    </div>
  `;

  if (featuredGrid) featuredGrid.innerHTML = skeletonCardHTML.repeat(3);
  if (latestList) latestList.innerHTML = skeletonCardHTML.repeat(3);
}

async function fetchJobs() {
  showSkeletons();
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.role === "student") {
      try {
        const savedRes = await fetch(`http://localhost:5000/api/users/${user._id}/saved-jobs`);
        const savedJobs = await savedRes.json();
        savedJobIds = savedJobs.map(job => job._id);
      } catch (err) {
        console.warn("Backend not active, fallback to localStorage for saved jobs.");
        const localSaved = JSON.parse(localStorage.getItem("savedJobs_" + user._id)) || [];
        savedJobIds = localSaved.map(job => job._id);
      }
    }

    // 1. Fetch Local Jobs (Posted by users via Post a Job)
    let localJobs = JSON.parse(localStorage.getItem("careerConnectJobs"));
    if (!localJobs || localJobs.length === 0) {
      localStorage.setItem("careerConnectJobs", JSON.stringify(MOCK_SEED_JOBS));
      localJobs = MOCK_SEED_JOBS;
    }
    
    let combinedJobs = localJobs.reverse(); // Start with locally posted/seed jobs

    // 2. Fetch Live Internet Jobs (Remotive API)
    try {
      const res = await fetch("https://remotive.com/api/remote-jobs?limit=50");
      if (res.ok) {
        const data = await res.json();
        const apiJobs = data.jobs.map(job => ({
          _id: job.id.toString(),
          title: job.title,
          company: job.company_name,
          location: job.candidate_required_location || "Remote",
          salary: job.salary || "Not Disclosed",
          type: job.job_type ? job.job_type.replace("_", " ") : "Full Time",
          logoUrl: job.company_logo_url,
          tags: job.tags || [],
          postedAt: job.publication_date,
          externalLink: job.url
        }));
        
        // Merge API jobs into our list
        combinedJobs = combinedJobs.concat(apiJobs);
      }
    } catch (e) {
      console.warn("Live Job API failed. Using local database only.");
    }

    allJobs = combinedJobs;
    
    // Process URL Parameters for Search
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get('search');
    if (searchParam && searchInput) {
      searchInput.value = searchParam;
    }

    // Check dark mode state and match toggle checkbox
    const theme = localStorage.getItem("theme") || "light";
    const toggleChk = document.getElementById("themeToggleCheckbox");
    if (toggleChk) {
      toggleChk.checked = (theme === "dark");
    }

    populateFilters();
    filterJobs();
  } catch (err) {
    console.error(err);
  }
}

function renderJobs(jobsToRender) {
  const featuredGrid = document.getElementById("featuredJobsGrid");
  const latestList = document.getElementById("latestJobsList");
  
  if (!featuredGrid || !latestList) return;

  if (jobsToRender.length === 0) {
    featuredGrid.innerHTML = `<p style="text-align:center; width:100%; padding:20px; color:#6b7280;">No jobs found matching your filters.</p>`;
    latestList.innerHTML = `<p style="text-align:center; width:100%; padding:20px; color:#6b7280;">No jobs found.</p>`;
    return;
  }

  featuredGrid.innerHTML = "";
  latestList.innerHTML = "";

  // 1. Render Featured Jobs (Top Grid - e.g. First 3 jobs)
  const featuredJobs = jobsToRender.slice(0, 3);
  featuredJobs.forEach(job => {
    const isSaved = savedJobIds.includes(job._id);
    const saveIcon = isSaved ? `<span style="color: #7c3aed; font-size: 22px; line-height: 1;">♥</span>` : `<span style="color: #94a3b8; font-size: 22px; line-height: 1;">♡</span>`;
    
    const card = document.createElement("div");
    card.className = "premium-card";
    
    // Generate some mock tags based on title for premium aesthetic matching screenshot
    let tagsHTML = `<span class="skill-tag">${job.type}</span>`;
    if (job.title.toLowerCase().includes("software")) {
      tagsHTML += `<span class="skill-tag">Java</span><span class="skill-tag">Spring Boot</span><span class="skill-tag">SQL</span>`;
    } else if (job.title.toLowerCase().includes("frontend") || job.title.toLowerCase().includes("web")) {
      tagsHTML += `<span class="skill-tag">React</span><span class="skill-tag">JavaScript</span><span class="skill-tag">CSS</span>`;
    } else {
      tagsHTML += `<span class="skill-tag">Development</span><span class="skill-tag">API</span>`;
    }

    const logoHTML = job.logoUrl 
      ? `<img src="${job.logoUrl}" style="width:100%; height:100%; object-fit:contain; border-radius:10px;" onerror="this.outerHTML='<div class=\\'card-logo-container\\'>${job.company.substring(0,2).toUpperCase()}</div>'">` 
      : `<div class="card-logo-container">${job.company.substring(0,2).toUpperCase()}</div>`;
      
    card.innerHTML = `
      <div class="card-top">
        ${logoHTML}
        <button class="card-save-icon" onclick="toggleSaveJob(this, '${job._id}')">${saveIcon}</button>
      </div>
      <div>
        <h3>${job.title}</h3>
        <p class="card-company-name">${job.company} <span style="font-size:12px; color:#94a3b8; margin-left:8px;">• ${timeAgo(job.postedAt)}</span></p>
      </div>
      <div class="card-details-row">
        <span>Location: ${job.location}</span>
        <span>Salary: ${job.salary}</span>
      </div>
      <div class="card-skills-row">
        ${tagsHTML}
      </div>
      <button class="btn-card-apply" onclick="openApplyModal('${job._id}')">Apply Now</button>
    `;
    featuredGrid.appendChild(card);
  });

  // 2. Render Latest Jobs (List view rows)
  const remainingJobs = jobsToRender;
  remainingJobs.forEach(job => {
    const isSaved = savedJobIds.includes(job._id);
    const saveIcon = isSaved ? `<span style="color: #7c3aed; font-size: 22px; line-height: 1;">♥</span>` : `<span style="color: #94a3b8; font-size: 22px; line-height: 1;">♡</span>`;

    const row = document.createElement("div");
    row.className = "list-premium-card";
    const logoHTML = job.logoUrl 
      ? `<img src="${job.logoUrl}" style="width:40px; height:40px; object-fit:contain; border-radius:10px;" onerror="this.outerHTML='<div class=\\'card-logo-container\\' style=\\'width: 40px; height: 40px; font-size: 16px;\\'>${job.company.substring(0,2).toUpperCase()}</div>'">` 
      : `<div class="card-logo-container" style="width: 40px; height: 40px; font-size: 16px;">${job.company.substring(0,2).toUpperCase()}</div>`;

    row.innerHTML = `
      <div class="list-card-left">
        ${logoHTML}
        <div class="list-card-details">
          <h3>${job.title}</h3>
          <p>${job.company} <span style="font-size:12px; color:#94a3b8; margin-left:8px;">• ${timeAgo(job.postedAt)}</span></p>
        </div>
      </div>
      <div class="list-card-mid">
        <span>Location: ${job.location}</span>
        <span>Salary: ${job.salary}</span>
        <span class="skill-tag" style="background:#e8f5e9; color:#2e7d32;">${job.type}</span>
      </div>
      <div class="list-card-right">
        <button class="card-save-icon" style="font-size:18px;" onclick="toggleSaveJob(this, '${job._id}')">${saveIcon}</button>
        <button class="btn-card-apply" style="padding: 8px 16px; margin: 0; font-size: 13px;" onclick="openApplyModal('${job._id}')">Apply Now</button>
      </div>
    `;
    latestList.appendChild(row);
  });
}

function populateFilters() {
  const locationSelect = document.getElementById("locationSelect");
  const locationGroup = document.getElementById("locationCheckboxesGroup");
  
  if (!locationSelect) return;

  const locations = [...new Set(allJobs.map(job => job.location.trim()))].filter(Boolean);
  
  // 1. Populate top drop-down select
  locationSelect.innerHTML = `<option value="">Location</option>`;
  locations.forEach(loc => {
    locationSelect.innerHTML += `<option value="${loc}">${loc}</option>`;
  });

  // 2. Populate collapsible check list inside More Filters
  if (locationGroup) {
    locationGroup.innerHTML = `<h4>Locations</h4>`;
    locations.forEach(loc => {
      const label = document.createElement("label");
      label.innerHTML = `
        <input type="checkbox" class="filter-checkbox" data-filter="location" value="${loc}" onchange="filterJobs()"> ${loc}
      `;
      locationGroup.appendChild(label);
    });
  }
}

function parseSalaryNumeric(salaryStr) {
  if (!salaryStr) return 0;
  const cleanStr = salaryStr.replace(/[₹,]/g, "").toLowerCase();
  const isMonthly = cleanStr.includes("month") || cleanStr.includes("pm") || cleanStr.includes("monthly");
  const match = cleanStr.match(/\d+(\.\d+)?/);
  if (!match) return 0;
  
  const val = parseFloat(match[0]);
  
  if ((cleanStr.includes("lpa") || cleanStr.includes("lakh") || cleanStr.includes("l")) && !isMonthly) {
    return val;
  }
  if (cleanStr.includes("k")) {
    return val * 1000;
  }
  if (val >= 100000 && !isMonthly) {
    return val / 100000;
  }
  return val;
}

window.filterJobs = function() {
  const searchText = searchInput ? searchInput.value.toLowerCase() : "";
  const typeVal = document.getElementById("typeFilter") ? document.getElementById("typeFilter").value : "";
  const locationVal = document.getElementById("locationSelect") ? document.getElementById("locationSelect").value : "";
  const salaryVal = document.getElementById("salaryFilter") ? document.getElementById("salaryFilter").value : "";

  // Detailed group filters inside collapsible panel
  const selectedLocations = Array.from(document.querySelectorAll('.filter-checkbox[data-filter="location"]:checked')).map(cb => cb.value);

  const filtered = allJobs.filter(job => {
    // 1. Search text
    const matchesSearch = !searchText || 
      job.title.toLowerCase().includes(searchText) || 
      job.company.toLowerCase().includes(searchText) || 
      job.location.toLowerCase().includes(searchText);

    // 2. Type filter select dropdown
    const matchesType = !typeVal || job.type === typeVal;

    // 3. Location Select dropdown or Location checkboxes inside collapsible
    const matchesLocation = (!locationVal || job.location === locationVal) &&
                            (selectedLocations.length === 0 || selectedLocations.includes(job.location));

    // 4. Salary range
    let matchesSalary = true;
    if (salaryVal) {
      const jobSalaryNum = parseSalaryNumeric(job.salary);
      if (salaryVal === "10000") {
        matchesSalary = jobSalaryNum >= 10000;
      } else if (salaryVal === "20000") {
        matchesSalary = jobSalaryNum >= 20000;
      } else {
        const jobLPA = jobSalaryNum < 1000 ? jobSalaryNum : (jobSalaryNum * 12) / 100000;
        matchesSalary = jobLPA >= parseFloat(salaryVal);
      }
    }

    return matchesSearch && matchesType && matchesLocation && matchesSalary;
  });

  renderJobs(filtered);
};

window.clearAllFilters = function() {
  if (searchInput) searchInput.value = "";
  
  const typeFilter = document.getElementById("typeFilter");
  if (typeFilter) typeFilter.value = "";
  
  const locationSelect = document.getElementById("locationSelect");
  if (locationSelect) locationSelect.value = "";
  
  const salaryFilter = document.getElementById("salaryFilter");
  if (salaryFilter) salaryFilter.value = "";
  
  document.querySelectorAll('.filter-checkbox').forEach(cb => cb.checked = false);
  
  filterJobs();
};

// Toggle More Filters Panel Drawer Collapse
window.toggleMoreFilters = function() {
  const panel = document.getElementById("moreFiltersPanel");
  if (panel) {
    panel.classList.toggle("collapsed");
  }
};

// Mobile Sidebar toggle control
window.toggleMobileSidebar = function() {
  const sidebar = document.getElementById("portalSidebar");
  const overlay = document.getElementById("sidebarOverlay");
  if (sidebar) {
    const isActive = sidebar.classList.toggle("active");
    if (overlay) {
      overlay.style.display = isActive ? "block" : "none";
    }
  }
};

// Initial fetch call
fetchJobs();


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


// ❤️ TOGGLE SAVE JOB (CLOUD SYNC)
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
        showToast("❤️ Job Saved to Cloud!");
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


// 💼 APPLY BUTTON MODAL LOGIC
const applyModal = document.getElementById("applyModal");
const closeModal = document.getElementById("closeModal");
const applyForm = document.getElementById("applyForm");
const modalJobTitle = document.getElementById("modalJobTitle");

window.openApplyModal = function(jobId) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || user.role !== "student") {
    alert("Please login as a student to apply for jobs.");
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

if (closeModal) {
  closeModal.addEventListener("click", function() {
    applyModal.style.display = "none";
  });
}

// Close modal when clicking outside of it
window.addEventListener("click", function(event) {
  if (event.target == applyModal) {
    applyModal.style.display = "none";
  }
});

if (applyForm) {
  applyForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("Please login to apply for jobs.");
      window.location.href = "login.html";
      return;
    }

    const applicantName = document.getElementById("applicantName").value;
    const applicantEmail = document.getElementById("applicantEmail").value;
    const portfolioLink = document.getElementById("portfolioLink").value;
    const resumeFile = document.getElementById("resumeUpload").files[0];

    if (!resumeFile) {
      alert("Please upload your resume.");
      return;
    }

    const applicantSkillsStr = document.getElementById("applicantSkills").value || "";
    const applicantSkillsArr = applicantSkillsStr.split(',').map(s => s.trim().toLowerCase()).filter(s => s);

    // Calculate ATS Match Score
    const requiredSkills = currentApplyingJob.requiredSkills || currentApplyingJob.tags || [];
    let matchScore = 0;
    let matchedSkills = [];
    
    if (requiredSkills.length > 0) {
      const lowerReq = requiredSkills.map(s => s.toLowerCase());
      matchedSkills = applicantSkillsArr.filter(skill => lowerReq.includes(skill));
      matchScore = Math.round((matchedSkills.length / lowerReq.length) * 100);
    } else {
      // If no skills required by job, default to 100%
      matchScore = 100;
    }

    const formData = {
      _id: "app_" + Date.now(),
      jobId: currentApplyingJob._id,
      recruiterId: currentApplyingJob.recruiterId,
      studentId: user._id,
      applicantName,
      applicantEmail,
      portfolioLink,
      applicantSkills: applicantSkillsArr,
      matchedSkills,
      matchScore,
      jobTitle: currentApplyingJob.title,
      companyName: currentApplyingJob.company,
      status: "New",
      appliedAt: new Date().toISOString(),
      // Mocking resume file logic since we don't upload
      resumeFileName: resumeFile ? resumeFile.name : ""
    };

    try {
      let applications = JSON.parse(localStorage.getItem("careerConnectApplications")) || [];
      applications.push(formData);
      localStorage.setItem("careerConnectApplications", JSON.stringify(applications));

      applyModal.style.display = "none";
      applyForm.reset();
      
      // We will show a simple alert since showToast might not be defined everywhere perfectly
      alert("🎉 Application Submitted Successfully!");
    } catch (err) {
      alert("Failed to submit application.");
    }
  });
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

// 🌓 THEME TOGGLE (DARK MODE)
(function initTheme() {
  const theme = localStorage.getItem("theme") || "light";
  if (theme === "dark") {
    document.body.classList.add("dark");
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = "☀️";
  }
})();

window.toggleTheme = function() {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = isDark ? "☀️" : "🌙";
};

// --- Notification Logic ---
function loadNotifications() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || user.role !== "student") return;

  const allNotifs = JSON.parse(localStorage.getItem("careerConnectNotifications")) || [];
  const myNotifs = allNotifs.filter(n => n.studentId === user._id);
  
  const unreadCount = myNotifs.filter(n => !n.read).length;
  const badge = document.getElementById("notifBadge");
  if (!badge) return; // Not on a page with notifications

  if (unreadCount > 0) {
    badge.style.display = "block";
  } else {
    badge.style.display = "none";
  }

  const notifList = document.getElementById("notifList");
  if (!notifList) return;

  if (myNotifs.length === 0) {
    notifList.innerHTML = `<div style="padding: 15px; color: #64748b; font-size: 13px; text-align: center;">No new notifications.</div>`;
    return;
  }

  myNotifs.sort((a,b) => new Date(b.date) - new Date(a.date));
  notifList.innerHTML = "";
  myNotifs.forEach(notif => {
    const bg = notif.read ? "#ffffff" : "#f1f5f9";
    const dot = notif.read ? "" : `<span style="display:inline-block; width:8px; height:8px; background:#ef4444; border-radius:50%; margin-right:5px;"></span>`;
    notifList.innerHTML += `
      <div style="padding: 12px 15px; border-bottom: 1px solid #f1f5f9; background: ${bg}; cursor: pointer;" onclick="markAsRead('${notif.id}')">
        <p style="margin: 0; font-size: 13px; color: #1e293b; line-height: 1.4;">${dot}${notif.message}</p>
        <small style="color: #94a3b8; font-size: 11px; margin-top: 5px; display: block;">${new Date(notif.date).toLocaleDateString()}</small>
      </div>
    `;
  });
}

window.toggleNotifications = function() {
  const dropdown = document.getElementById("notifDropdown");
  if (dropdown) {
    dropdown.style.display = dropdown.style.display === "none" ? "block" : "none";
  }
};

window.markAsRead = function(id) {
  let allNotifs = JSON.parse(localStorage.getItem("careerConnectNotifications")) || [];
  const index = allNotifs.findIndex(n => n.id === id);
  if (index !== -1) {
    allNotifs[index].read = true;
    localStorage.setItem("careerConnectNotifications", JSON.stringify(allNotifs));
    loadNotifications();
  }
};

// Initialize notifications and fetch jobs
document.addEventListener("DOMContentLoaded", () => {
  loadNotifications();
  if (typeof fetchJobs === "function") {
    fetchJobs();
  }
});

// ☰ Toggle Hamburger Menu Drawer
window.toggleNavDrawer = function() {
  const drawer = document.getElementById("navDrawer");
  const overlay = document.getElementById("drawerOverlay");
  if (drawer && overlay) {
    drawer.classList.toggle("open");
    overlay.classList.toggle("active");
  }
};

// 🔍 Toggle Collapsible Filter Panel below Search Bar
window.toggleFilterPanel = function() {
  const filterPanel = document.getElementById("filterPanel");
  const filterBtn = document.getElementById("filterToggleBtn");
  if (filterPanel && filterBtn) {
    const isCollapsed = filterPanel.classList.toggle("collapsed");
    filterBtn.classList.toggle("active", !isCollapsed);
  }
};