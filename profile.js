const user = JSON.parse(localStorage.getItem("user"));
if (!user) {
  alert("Unauthorized access! Please login.");
  window.location.href = "login.html";
}

let dbUser = {};

// --- Fetch User Profile ---
async function fetchProfile() {
  try {
    const res = await fetch(`http://localhost:5000/api/users/${user._id}`);
    dbUser = await res.json();
    renderProfile(dbUser);
  } catch (err) {
    console.error("Failed to load user profile", err);
    showToast("Using local profile data.");
    renderProfile(dbUser); // Render using local data fallback
  }
}

// --- Render Profile ---
function renderProfile(data) {
  document.getElementById("displayName").textContent = data.name || "Anonymous User";
  document.getElementById("displayRole").textContent = (data.role || "student").toUpperCase();
  document.getElementById("displayEmail").textContent = data.email || "";
  
  // Bio
  document.getElementById("displayBio").textContent = data.bio || "Write something about yourself!";
  
  // Education
  document.getElementById("displayEducation").textContent = data.education || "Not specified";
  
  // Phone
  document.getElementById("displayPhone").textContent = data.phone || "Not specified";

  // Skills
  const skillsContainer = document.getElementById("displaySkills");
  skillsContainer.innerHTML = "";
  
  if (data.skills && data.skills.length > 0) {
    data.skills.forEach(skill => {
      if (skill.trim()) {
        const span = document.createElement("span");
        span.textContent = skill.trim();
        skillsContainer.appendChild(span);
      }
    });
  } else {
    skillsContainer.innerHTML = `<p style="font-size: 13.5px; color:#888;">No skills added yet.</p>`;
  }
}

// --- Edit Modal Controls ---
const modal = document.getElementById("profileModal");

window.openEditModal = function() {
  document.getElementById("editName").value = dbUser.name || "";
  document.getElementById("editBio").value = dbUser.bio || "";
  document.getElementById("editSkills").value = dbUser.skills ? dbUser.skills.join(", ") : "";
  document.getElementById("editEducation").value = dbUser.education || "";
  document.getElementById("editPhone").value = dbUser.phone || "";
  
  modal.style.display = "block";
};

window.closeEditModal = function() {
  modal.style.display = "none";
};

// Close modal when clicking outside of it
window.addEventListener("click", function(event) {
  if (event.target == modal) {
    closeEditModal();
  }
});

// --- Handle Form Submission ---
const form = document.getElementById("profileForm");
form.addEventListener("submit", async function(e) {
  e.preventDefault();

  const name = document.getElementById("editName").value.trim();
  const bio = document.getElementById("editBio").value.trim();
  const skillsInput = document.getElementById("editSkills").value;
  const education = document.getElementById("editEducation").value.trim();
  const phone = document.getElementById("editPhone").value.trim();

  // Split skills by comma and trim whitespace
  const skills = skillsInput.split(",")
    .map(s => s.trim())
    .filter(s => s.length > 0);

  const updateData = { name, bio, skills, education, phone };

  try {
    const res = await fetch(`http://localhost:5000/api/users/${user._id}/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updateData)
    });

    const result = await res.json();
    if (res.ok) {
      // Sync local storage user details
      const updatedUserSession = { ...user, name: result.user.name };
      localStorage.setItem("user", JSON.stringify(updatedUserSession));
      
      closeEditModal();
      showToast("🎉 Profile updated successfully!");
      fetchProfile(); // Reload dynamic content
    } else {
      alert("Error: " + result.message);
    }
  } catch (err) {
    console.warn("Server is not reachable. Saving profile locally.");
    
    // Fallback to local storage
    const updatedUserSession = { ...user, ...updateData };
    localStorage.setItem("user", JSON.stringify(updatedUserSession));
    
    // Update the local dbUser variable
    dbUser = updatedUserSession;
    
    closeEditModal();
    showToast("🎉 Profile updated locally!");
    renderProfile(dbUser); // Reload dynamic content immediately
  }
});

// --- Toast alert helper ---
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

// --- Theme Setup ---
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

// Initial Fetch
fetchProfile();
