document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDisplay = document.getElementById('errorMessage');

    try {
        // Use the full URL to avoid path confusion
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            sessionStorage.setItem('isLoggedIn', 'true');
            window.location.href = 'index.html'; // Goes to http://localhost:3000/index.html
        } else {
            errorDisplay.style.display = 'block';
            errorDisplay.textContent = data.message || "Invalid Credentials";
        }
    } catch (err) {
        console.error("Login error:", err);
        alert("Server connection failed. Make sure the terminal says 'Server running'!");
    }
});