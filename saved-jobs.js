const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "student") {
  alert("Unauthorized access! Please login as a Student.");
  window.location.href = "login.html";
}

// 📌 Render jobs
async function loadSavedJobs() {
  const container = document.getElementById("savedContainer");
  
  try {
    const res = await fetch(`http://localhost:5000/api/users/${user._id}/saved-jobs`);
    const jobs = await res.json();

    container.innerHTML = "";

    if (jobs.length === 0) {
      container.innerHTML = `<p style="text-align:center; color:#666; width:100%; padding:20px;">No saved jobs yet 😢</p>`;
      return;
    }

    jobs.forEach(job => {
      const card = document.createElement("div");
      card.className = "saved-card";

      card.innerHTML = `
        <div class="saved-job-info">
          <h2>${job.title}</h2>
          <p><strong>${job.company}</strong></p>
          <p>${job.location} • ${job.salary}</p>
          <span>${job.type}</span>
        </div>
        <div class="saved-card-actions">
          <a href="jobs.html" class="apply-now-btn">Apply Now</a>
          <button class="remove-btn" onclick="removeSavedJob('${job._id}')">Remove</button>
        </div>
      `;

      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = `<p style="color:red; text-align:center; width:100%;">Failed to load saved jobs from Server.</p>`;
  }
}

// ❌ Remove job (Toggle off)
window.removeSavedJob = async function(jobId) {
  try {
    const res = await fetch(`http://localhost:5000/api/users/${user._id}/saved-jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId })
    });
    
    const data = await res.json();
    if (res.ok) {
      showToast("❌ Removed from Saved Jobs");
      loadSavedJobs(); // Reload the list
    } else {
      alert("Error: " + data.message);
    }
  } catch (err) {
    alert("Server is not reachable.");
  }
};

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

// 🚀 Load on page open
loadSavedJobs();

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