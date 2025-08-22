document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('register-form');

    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault(); // Stop the form from reloading the page

        const name = event.target.name.value;
const email = event.target.email.value;
const password = event.target.password.value;

try {
    const response = await fetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }), // Send all three fields
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error);

    alert('Registration successful! Please log in.');
    window.location.href = '/login.html'; // Redirect to login

        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    });
});