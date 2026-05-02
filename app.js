const sign_in_btn = document.querySelector("#sign-in-btn");
const sign_up_btn = document.querySelector("#sign-up-btn");
const container = document.querySelector(".container");

// Panel Toggle Logic
sign_up_btn.addEventListener("click", () => {
  container.classList.add("sign-up-mode");
});

sign_in_btn.addEventListener("click", () => {
  container.classList.remove("sign-up-mode");
});

// AJAX Form Handling
document.addEventListener("DOMContentLoaded", () => {
  
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");
  
  const loginError = document.getElementById("login-error");
  const signupMessage = document.getElementById("signup-message");

  // Handle Login
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    
    // Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      loginError.innerText = "Email address must be a valid format.";
      loginError.style.display = "block";
      return;
    }
    if (password.length < 6) {
      loginError.innerText = "Password must be at least 6 characters.";
      loginError.style.display = "block";
      return;
    }
    
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (data.success) {
        window.location.href = "main.html"; // Redirect to chat
      } else {
        loginError.innerText = data.message;
        loginError.style.display = "block";
      }
    } catch (err) {
      console.error(err);
      loginError.innerText = "An error occurred.";
      loginError.style.display = "block";
    }
  });

  // Handle Signup
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = document.getElementById("signup-user").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;
    
    // Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      signupMessage.style.color = "#ff6b6b";
      signupMessage.innerText = "Email address must be a valid format.";
      signupMessage.style.display = "block";
      return;
    }
    if (password.length < 6) {
      signupMessage.style.color = "#ff6b6b";
      signupMessage.innerText = "Password must be at least 6 characters.";
      signupMessage.style.display = "block";
      return;
    }
    
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, email, password })
      });
      const data = await res.json();
      
      if (data.success) {
        signupMessage.style.color = "green";
        signupMessage.innerText = "Registration successful! You can now log in.";
        signupMessage.style.display = "block";
        // Optionally switch to login panel automatically
        setTimeout(() => {
          container.classList.remove("sign-up-mode");
        }, 2000);
      } else {
        signupMessage.style.color = "red";
        signupMessage.innerText = data.message;
        signupMessage.style.display = "block";
      }
    } catch (err) {
      console.error(err);
      signupMessage.style.color = "red";
      signupMessage.innerText = "An error occurred.";
      signupMessage.style.display = "block";
    }
  });

});