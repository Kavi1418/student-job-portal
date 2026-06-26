document.getElementById('postJobForm').addEventListener('submit', function(e) {
  e.preventDefault();

  // 1. Gather Data
  const title = document.getElementById('jobTitle').value.trim();
  const company = document.getElementById('companyName').value.trim();
  const location = document.getElementById('location').value.trim();
  const type = document.getElementById('jobType').value;
  const salary = parseInt(document.getElementById('salary').value, 10);

  // Generate a random ID
  const jobId = "job_" + Date.now();

  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.role !== 'recruiter') {
    alert("You must be logged in as a recruiter to post jobs.");
    return;
  }

  const newJob = {
    _id: jobId,
    title,
    company,
    location,
    salary,
    type,
    postedAt: new Date().toISOString(),
    recruiterId: user._id
  };

  // 2. Fetch Existing DB
  let dbJobs = JSON.parse(localStorage.getItem('careerConnectJobs'));
  
  // If no DB exists yet, wait for jobs.js to seed, or seed it now. 
  // It's safer to just initialize an empty array if somehow they visit this page first.
  if (!dbJobs) {
    dbJobs = [];
  }

  // 3. Insert New Job (At the end. jobs.js reverses it on load to show newest first, 
  // or we can push it to the beginning. Let's push to end so the DB array grows naturally)
  dbJobs.push(newJob);

  // 4. Save back to LocalStorage
  localStorage.setItem('careerConnectJobs', JSON.stringify(dbJobs));

  // 5. Show Success and Redirect
  const successMessage = document.getElementById('successMessage');
  successMessage.style.display = 'block';
  
  // Disable submit button
  document.querySelector('.submit-btn').disabled = true;
  document.querySelector('.submit-btn').innerText = "Posting...";

  setTimeout(() => {
    window.location.href = 'jobs.html';
  }, 2000);

});
