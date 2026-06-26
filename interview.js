const questions = [
  // Amazon (Frontend, Backend, System Design, Behavioral)
  { company: "Amazon", title: "How does JavaScript handle asynchronous operations?", desc: "Explain the Event Loop, Promises, and async/await. Give an example of a situation where you would use Promise.all().", tags: ["JavaScript", "Frontend"] },
  { company: "Amazon", title: "Describe the architecture of a scalable e-commerce checkout system.", desc: "How would you handle high concurrency during sales events? What database technologies would you use for the cart vs orders?", tags: ["System Design", "Backend"] },
  { company: "Amazon", title: "Implement a rate limiter in Python.", desc: "Write code to implement the Token Bucket algorithm. How would you distribute this across multiple servers using Redis?", tags: ["Algorithms", "Python"] },
  { company: "Amazon", title: "What are Leadership Principles and how have you demonstrated them?", desc: "Provide a specific scenario where you demonstrated 'Customer Obsession' or 'Dive Deep'.", tags: ["Behavioral", "Culture"] },
  { company: "Amazon", title: "Find the missing number in an array.", desc: "Given an array containing n distinct numbers taken from 0, 1, 2, ..., n, find the one that is missing from the array.", tags: ["Algorithms", "Data Structures"] },
  { company: "Amazon", title: "Explain the difference between SQL and NoSQL databases.", desc: "When would you choose DynamoDB over RDS for a microservice?", tags: ["Databases", "Backend"] },
  { company: "Amazon", title: "Design Amazon Prime Video.", desc: "Walk through CDN integration, video transcoding pipelines, and user recommendation engines.", tags: ["System Design", "Architecture"] },

  // TCS (Java, OOP, SQL, Basics)
  { company: "TCS", title: "Explain Object-Oriented Programming principles.", desc: "What is Encapsulation, Abstraction, Inheritance, and Polymorphism? Give real-world analogies for each.", tags: ["OOP", "Core Java"] },
  { company: "TCS", title: "How do you handle exceptions in Java?", desc: "Explain checked vs unchecked exceptions. When would you create a custom exception class?", tags: ["Java", "Error Handling"] },
  { company: "TCS", title: "Difference between ArrayList and LinkedList?", desc: "Explain the time complexity of insert, delete, and search operations for both.", tags: ["Data Structures", "Java"] },
  { company: "TCS", title: "What is the difference between TRUNCATE, DELETE, and DROP?", desc: "Explain how these SQL commands affect table structure and data recovery.", tags: ["SQL", "Databases"] },
  { company: "TCS", title: "What are the stages of the SDLC?", desc: "Explain the Software Development Life Cycle phases and the role of QA in each phase.", tags: ["Software Engineering", "SDLC"] },
  { company: "TCS", title: "Explain the concept of multithreading in Java.", desc: "How do you create a thread? What is the difference between the Runnable interface and Thread class?", tags: ["Java", "Concurrency"] },

  // Accenture (SQL, Agile, DevOps, Fullstack)
  { company: "Accenture", title: "What is the difference between an Inner Join and a Left Join?", desc: "Write a SQL query demonstrating both, and explain a business scenario where you would choose a Left Join.", tags: ["SQL", "Data Analytics"] },
  { company: "Accenture", title: "Explain Agile and Scrum methodologies.", desc: "What are the roles in a Scrum team? Walk through a typical two-week sprint cycle.", tags: ["Agile", "Management"] },
  { company: "Accenture", title: "How do you deploy a containerized application to AWS?", desc: "Explain Docker basics and how you would use ECS or EKS to manage the deployment lifecycle.", tags: ["AWS", "DevOps"] },
  { company: "Accenture", title: "What is a RESTful API?", desc: "Explain the principles of REST, HTTP methods (GET, POST, PUT, DELETE), and status codes.", tags: ["Web Concepts", "API"] },
  { company: "Accenture", title: "Explain Dependency Injection in Spring Boot.", desc: "How does the IoC container work? What are the benefits of using @Autowired?", tags: ["Java", "Spring Boot"] },
  { company: "Accenture", title: "How do you perform Unit Testing?", desc: "Explain the structure of a good unit test using JUnit or Jest. What is mocking?", tags: ["Testing", "QA"] },

  // Cognizant (Frontend, Security, Analytics)
  { company: "Cognizant", title: "What are the differences between React and Angular?", desc: "Compare the virtual DOM vs real DOM, unidirectional vs bidirectional data flow.", tags: ["Frontend", "React"] },
  { company: "Cognizant", title: "How do you secure a REST API?", desc: "Explain OAuth 2.0, JWT tokens, and common security threats like CSRF and XSS.", tags: ["Security", "API"] },
  { company: "Cognizant", title: "What are React Hooks?", desc: "Explain useState and useEffect. How do they replace lifecycle methods in class components?", tags: ["React", "Frontend"] },
  { company: "Cognizant", title: "Explain Normalization in Databases.", desc: "What are 1NF, 2NF, and 3NF? Give examples of anomalies avoided by normalization.", tags: ["Databases", "SQL"] },
  { company: "Cognizant", title: "What is CSS Flexbox vs CSS Grid?", desc: "When would you use Flexbox (1D layout) versus CSS Grid (2D layout)?", tags: ["CSS", "Frontend"] },

  // Flipkart (Performance, Optimization, E-commerce algorithms)
  { company: "Flipkart", title: "Optimize a slow-running SQL query on a large table.", desc: "What tools would you use to profile the query? Explain indexing, partition pruning, and execution plans.", tags: ["SQL", "Performance"] },
  { company: "Flipkart", title: "Explain the Redux state management lifecycle.", desc: "How do actions, reducers, and the store interact? When should you use Context API instead of Redux?", tags: ["React", "Redux"] },
  { company: "Flipkart", title: "How do you implement a search auto-complete feature?", desc: "Discuss the data structure (Trie) and how you would debounce API calls to reduce server load.", tags: ["Algorithms", "Frontend"] },
  { company: "Flipkart", title: "What is a Microservices architecture?", desc: "Compare Monolith vs Microservices. How do microservices communicate with each other?", tags: ["Architecture", "Backend"] },
  { company: "Flipkart", title: "Design a scalable shopping cart system.", desc: "How do you handle cart abandonment, inventory locking, and concurrent updates?", tags: ["System Design", "E-commerce"] },
  
  // Extra General Questions covering the "Roles"
  { company: "Google", title: "Reverse a Linked List.", desc: "Write an algorithm to reverse a singly linked list in-place. Time and space complexity?", tags: ["Software Engineer", "Algorithms"] },
  { company: "Goldman Sachs", title: "Explain DCF Valuation.", desc: "Walk me through a Discounted Cash Flow model and how you calculate the WACC.", tags: ["Financial Analyst", "Finance"] },
  { company: "McKinsey", title: "Estimate the market size for electric vehicles in India by 2030.", desc: "Walk through your assumptions, demographic targeting, and calculation logic.", tags: ["Business Analyst", "Consulting"] },
  { company: "HubSpot", title: "How would you market a new B2B SaaS product?", desc: "Explain your inbound marketing strategy, lead generation funnels, and KPIs to track.", tags: ["Sales & Marketing", "Marketing"] }
];

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("questionsContainer");
  const pageTitle = document.getElementById("pageTitle");
  const radioButtons = document.querySelectorAll('input[name="companyFilter"]');
  
  // Read URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  let currentFilter = urlParams.get("company") || "";
  
  // Update radio buttons based on URL param
  if (currentFilter) {
    const matchedRadio = Array.from(radioButtons).find(r => r.value.toLowerCase() === currentFilter.toLowerCase());
    if (matchedRadio) matchedRadio.checked = true;
  }

  function renderQuestions() {
    // Update header based on filter
    if (currentFilter) {
      pageTitle.innerHTML = `${currentFilter} Interview Questions`;
      document.title = `${currentFilter} Interviews - CareerConnect`;
    } else {
      pageTitle.innerHTML = `All Interview Questions`;
      document.title = `Interview Prep - CareerConnect`;
    }

    // Filter questions
    let displayQuestions = questions;
    if (currentFilter) {
      displayQuestions = questions.filter(q => q.company.toLowerCase() === currentFilter.toLowerCase());
    }

    // Render HTML
    if (displayQuestions.length === 0) {
      container.innerHTML = `<p style="text-align:center; color:#64748b; font-size:18px; padding: 40px; background: white; border-radius: 12px; border: 1px solid #e2e8f0;">No questions found for this category yet. Check back soon!</p>`;
      return;
    }

    container.innerHTML = displayQuestions.map((q, index) => `
      <div class="naukri-card">
        <h3 class="naukri-q-title">Q. ${q.title}</h3>
        <div class="naukri-tags">
          <span class="company-tag">${q.company}</span>
          ${q.tags.map(tag => `<span>${tag}</span>`).join('')}
        </div>
        
        <div class="naukri-answer-box" id="answer-${index}">
          <strong>Answer:</strong> ${q.desc}
        </div>
        
        <button class="naukri-toggle-btn" onclick="toggleAnswer(${index})">
          Read Answer &darr;
        </button>
      </div>
    `).join('');
  }

  // Initial render
  renderQuestions();

  // Listen for filter changes
  radioButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
      currentFilter = e.target.value;
      // Update URL without reloading
      const newUrl = currentFilter ? `?company=${currentFilter}` : window.location.pathname;
      window.history.pushState({}, '', newUrl);
      renderQuestions();
    });
  });
});

// Global function for the inline onclick handler
window.toggleAnswer = function(index) {
  const answerBox = document.getElementById(`answer-${index}`);
  const btn = answerBox.nextElementSibling;
  
  if (answerBox.classList.contains('show')) {
    answerBox.classList.remove('show');
    btn.innerHTML = 'Read Answer &darr;';
  } else {
    answerBox.classList.add('show');
    btn.innerHTML = 'Hide Answer &uarr;';
  }
};
