
// ======================================
// API CONFIGURATION
// ======================================

const API_URL = "http://localhost:5000/api/users";

// ======================================
// DOM ELEMENTS
// ======================================

const userForm = document.getElementById("userForm");
const userFormSection = document.getElementById("userFormSection");

const usersTableBody = document.getElementById("usersTableBody");

const totalUsers = document.getElementById("totalUsers");
const apiStatus = document.getElementById("apiStatus");
const operations = document.getElementById("operations");

const notification = document.getElementById("notification");

const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const ageInput = document.getElementById("age");

// ======================================
// APPLICATION STATE
// ======================================

let users = [];
let editingUserId = null;
let successfulOperations = 0;


// ======================================
// NOTIFICATION FUNCTION
// ======================================

function showNotification(message, type = "success") {

    notification.textContent = message;

    notification.className = `notification show ${type}`;

    setTimeout(() => {
        notification.className = "notification";
    }, 3500);
}


// ======================================
// API REQUEST FUNCTION
// ======================================

async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}


// ======================================
// GET ALL USERS
// ======================================

async function getUsers() {

    usersTableBody.innerHTML = `
        <tr>
            <td colspan="5" class="empty-state">
                Loading users...
            </td>
        </tr>
    `;

    try {

        const response = await apiRequest(API_URL);

        users = response?.data;

        renderUsers();

        totalUsers.textContent = users?.length;

        apiStatus.textContent = "Online";

        apiStatus.style.color = "#16a34a";

    } catch (error) {

        usersTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

        apiStatus.textContent = "Offline";

        apiStatus.style.color = "#dc2626";

        showNotification(error?.message, "error");
    }
}


// ======================================
// DISPLAY USERS DYNAMICALLY
// ======================================

function renderUsers() {

    totalUsers.textContent = users?.length;

    if (users?.length === 0) {

        usersTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No users found. Add your first user.
                </td>
            </tr>
        `;

        return;
    }

    usersTableBody.innerHTML = users?.map(user => {

        const initials = String(user.name)
            .trim()
            .charAt(0)
            .toUpperCase();

        return `
            <tr>

                <td>#${user.id}</td>

                <td>
                    <div class="user-info">

                        <div class="user-avatar">
                            ${escapeHTML(initials)}
                        </div>

                        <span class="user-name">
                            ${escapeHTML(user.name)}
                        </span>

                    </div>
                </td>

                <td>${escapeHTML(user.email)}</td>

                <td>${user.age}</td>

                <td>
                    <div class="action-buttons">

                        <button
                            class="edit-btn"
                            data-action="edit"
                            data-id="${user.id}">
                            Edit
                        </button>

                        <button
                            class="delete-btn"
                            data-action="delete"
                            data-id="${user.id}">
                            Delete
                        </button>

                    </div>
                </td>

            </tr>
        `;

    }).join("");
}


// Escape user-provided text before inserting it into HTML
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// ======================================
// SHOW FORM
// ======================================

function showForm() {

    userFormSection.classList.add("active");

    nameInput.focus();
}


// ======================================
// CLOSE FORM
// ======================================

function closeForm() {

    userFormSection.classList.remove("active");

    userForm.reset();

    editingUserId = null;

    formTitle.textContent = "Add New User";

    submitBtn.textContent = "Save User";
}


// ======================================
// CREATE OR UPDATE USER
// ======================================

userForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const userData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        age: Number(ageInput.value)
    };

    if (!userData.name || !userData.email || !Number.isInteger(userData.age) || userData.age < 1) {
        showNotification("Please enter valid user details.", "error");
        return;
    }

    try {

        submitBtn.disabled = true;
        submitBtn.textContent = "Saving...";

        let response;

        // UPDATE USER
        if (editingUserId !== null) {

            response = await apiRequest(
                `${API_URL}/${editingUserId}`,
                {
                    method: "PUT",
                    body: JSON.stringify(userData)
                }
            );

            showNotification(response.message);

        }

        // CREATE USER
        else {

            response = await apiRequest(API_URL, {
                method: "POST",
                body: JSON.stringify(userData)
            });

            showNotification(response.message);

        }

        successfulOperations++;

        operations.textContent = successfulOperations;

        closeForm();

        await getUsers();

    } catch (error) {

        showNotification(error.message, "error");

    } finally {

        submitBtn.disabled = false;

        submitBtn.textContent =
            editingUserId !== null ? "Update User" : "Save User";
    }

});


// ======================================
// EDIT USER
// ======================================

function editUser(id) {

    const user = users.find(user => user.id === id);

    if (!user) {
        showNotification("User not found.", "error");
        return;
    }

    editingUserId = id;

    nameInput.value = user.name;

    emailInput.value = user.email;

    ageInput.value = user.age;

    formTitle.textContent = "Update User";

    submitBtn.textContent = "Update User";

    showForm();

}


// ======================================
// DELETE USER
// ======================================

async function deleteUser(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this user?"
    );

    if (!confirmed) return;

    try {

        const response = await apiRequest(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );

        successfulOperations++;

        operations.textContent = successfulOperations;

        showNotification(response.message);

        await getUsers();

    } catch (error) {

        showNotification(error.message, "error");

    }
}


// ======================================
// TABLE ACTION EVENTS
// ======================================

usersTableBody.addEventListener("click", (event) => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const action = button.dataset.action;

    if (action === "edit") {
        editUser(id);
    }

    if (action === "delete") {
        deleteUser(id);
    }

});


// ======================================
// BUTTON EVENTS
// ======================================

document.getElementById("addUserBtn")
    .addEventListener("click", () => {

        closeForm();

        showForm();

    });


document.getElementById("closeFormBtn")
    .addEventListener("click", closeForm);


document.getElementById("cancelBtn")
    .addEventListener("click", closeForm);


document.getElementById("refreshBtn")
    .addEventListener("click", getUsers);


// ======================================
// INITIALIZE APPLICATION
// ======================================

getUsers();
