const API = "http://localhost:3000";

let todos = [];
let editingTodoId = null;


// ===============================
// HELPER
// ===============================

function getToken() {
    return localStorage.getItem("todoToken");
}


function authHeaders() {

    return {
        key: getToken()
    };

}


function showMessage(message, error = false) {

    const element = document.getElementById("authMessage");

    element.innerText = message;

    element.style.color =
        error ? "#d92d20" : "#777b8d";

}


function toast(message) {

    const element =
        document.getElementById("toast");

    element.innerText = message;

    element.classList.add("show");

    setTimeout(() => {

        element.classList.remove("show");

    }, 2200);

}


// ===============================
// LOGIN / SIGNUP TABS
// ===============================

document
    .getElementById("loginTab")
    .addEventListener("click", () => {

        document
            .getElementById("loginTab")
            .classList.add("active");

        document
            .getElementById("signupTab")
            .classList.remove("active");


        document
            .getElementById("loginForm")
            .classList.remove("hidden");

        document
            .getElementById("signupForm")
            .classList.add("hidden");

        showMessage("");

    });


document
    .getElementById("signupTab")
    .addEventListener("click", () => {

        document
            .getElementById("signupTab")
            .classList.add("active");

        document
            .getElementById("loginTab")
            .classList.remove("active");


        document
            .getElementById("signupForm")
            .classList.remove("hidden");

        document
            .getElementById("loginForm")
            .classList.add("hidden");

        showMessage("");

    });



// ===============================
// SIGNUP
// ===============================

document
    .getElementById("signupForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        showMessage("Creating your account...");


        try {

            const response =
                await axios.post(
                    `${API}/singup`,
                    {

                        email:
                            document
                                .getElementById("signupEmail")
                                .value,

                        firstName:
                            document
                                .getElementById("firstName")
                                .value,

                        lastName:
                            document
                                .getElementById("lastName")
                                .value,

                        phoneNumber:
                            document
                                .getElementById("phoneNumber")
                                .value,

                        password:
                            document
                                .getElementById("signupPassword")
                                .value

                    }
                );


            showMessage(
                "Account created successfully! Please sign in."
            );


            document
                .getElementById("loginTab")
                .click();


            document
                .getElementById("loginEmail")
                .value =
                document
                    .getElementById("signupEmail")
                    .value;


        }
        catch (error) {

            console.log(error);

            showMessage(
                error.response?.data?.message ||
                "Signup failed.",
                true
            );

        }

    });



// ===============================
// LOGIN
// ===============================

document
    .getElementById("loginForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        showMessage("Signing you in...");


        try {

            const response =
                await axios.post(
                    `${API}/signin`,
                    {

                        email:
                            document
                                .getElementById("loginEmail")
                                .value,

                        password:
                            document
                                .getElementById("loginPassword")
                                .value

                    }
                );


            const token =
                response.data.token;


            // JWT token save
            localStorage.setItem(
                "todoToken",
                token
            );


            showApp();


        }
        catch (error) {

            console.log(error);

            showMessage(
                error.response?.data?.message ||
                "Login failed.",
                true
            );

        }

    });



// ===============================
// SHOW APP
// ===============================

function showApp() {

    document
        .getElementById("authPage")
        .classList.add("hidden");


    document
        .getElementById("appPage")
        .classList.remove("hidden");


    const email =
        document
            .getElementById("loginEmail")
            .value;


    const username =
        email.split("@")[0];


    document
        .getElementById("userName")
        .innerText =
        `Hello, ${username} 👋`;


    document
        .getElementById("avatar")
        .innerText =
        username[0].toUpperCase();


    document
        .getElementById("today")
        .innerText =
        new Date().toLocaleDateString(
            undefined,
            {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric"
            }
        );


    getTodos();

}



// ===============================
// GET TODOS
// ===============================

async function getTodos() {

    try {

        const response =
            await axios.get(
                `${API}/todos`,
                {
                    headers:
                        authHeaders()
                }
            );


        todos =
            response.data.todos || [];


        renderTodos();


    }
    catch (error) {

        console.log(error);


        if (error.response?.status === 403) {

            localStorage.removeItem(
                "todoToken"
            );

            showAuth();

            return;
        }


        toast(
            "Could not load todos."
        );

    }

}



// ===============================
// RENDER TODOS
// ===============================

function renderTodos() {

    const list =
        document.getElementById("todoList");


    const empty =
        document.getElementById("emptyMessage");


    list.innerHTML = "";


    document
        .getElementById("totalCount")
        .innerText =
        todos.length;


    if (todos.length === 0) {

        empty.classList.remove(
            "hidden"
        );

        document
            .getElementById("latestTask")
            .innerText = "—";

        return;

    }


    empty.classList.add(
        "hidden"
    );


    document
        .getElementById("latestTask")
        .innerText =
        todos[todos.length - 1].title;


    todos.forEach(todo => {

        const div =
            document.createElement("div");


        div.className = "todo";


        div.innerHTML = `

            <div class="todo-dot"></div>

            <div class="todo-info">

                <div class="todo-title">
                    ${escapeHTML(todo.title)}
                </div>

                <div class="todo-description">
                    ${
                        todo.description
                            ? escapeHTML(todo.description)
                            : "No description"
                    }
                </div>

            </div>


            <div class="todo-actions">

                <button
                    class="action edit-btn">

                    ✎

                </button>


                <button
                    class="action delete delete-btn">

                    ⌫

                </button>

            </div>
        `;


        div
            .querySelector(".edit-btn")
            .addEventListener(
                "click",
                () => openEdit(todo)
            );


        div
            .querySelector(".delete-btn")
            .addEventListener(
                "click",
                () => deleteTodo(todo._id)
            );


        list.appendChild(div);

    });

}



// ===============================
// ADD TODO
// ===============================

document
    .getElementById("addBtn")
    .addEventListener(
        "click",
        addTodo
    );


async function addTodo() {

    const title =
        document
            .getElementById("titleInput")
            .value
            .trim();


    const description =
        document
            .getElementById("descriptionInput")
            .value
            .trim();


    if (!title) {

        toast(
            "Please enter a task title."
        );

        return;

    }


    try {

        await axios.post(
            `${API}/todos`,
            {

                title,
                description

            },
            {

                headers:
                    authHeaders()

            }
        );


        document
            .getElementById("titleInput")
            .value = "";


        document
            .getElementById("descriptionInput")
            .value = "";


        toast(
            "Todo added successfully!"
        );


        getTodos();


    }
    catch (error) {

        console.log(error);

        toast(
            error.response?.data?.message ||
            "Could not create todo."
        );

    }

}



// ===============================
// EDIT TODO
// ===============================

function openEdit(todo) {

    editingTodoId =
        todo._id;


    document
        .getElementById("editTitle")
        .value =
        todo.title;


    document
        .getElementById("editDescription")
        .value =
        todo.description || "";


    document
        .getElementById("editModal")
        .classList
        .remove("hidden");

}



// CLOSE MODAL

document
    .getElementById("closeModal")
    .addEventListener(
        "click",
        () => {

            document
                .getElementById("editModal")
                .classList
                .add("hidden");

        }
    );



// SAVE EDIT

document
    .getElementById("saveEdit")
    .addEventListener(
        "click",
        saveEdit
    );


async function saveEdit() {

    const title =
        document
            .getElementById("editTitle")
            .value
            .trim();


    const description =
        document
            .getElementById("editDescription")
            .value
            .trim();


    if (!title) {

        toast(
            "Title cannot be empty."
        );

        return;

    }


    try {

        await axios.put(
            `${API}/todos/${editingTodoId}`,
            {

                title,
                description

            },
            {

                headers:
                    authHeaders()

            }
        );


        document
            .getElementById("editModal")
            .classList
            .add("hidden");


        toast(
            "Todo updated successfully!"
        );


        getTodos();


    }
    catch (error) {

        console.log(error);

        toast(
            "Could not update todo."
        );

    }

}



// ===============================
// DELETE TODO
// ===============================

async function deleteTodo(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this todo?"
        );


    if (!confirmDelete) {
        return;
    }


    try {

        await axios.delete(
            `${API}/todos/${id}`,
            {

                headers:
                    authHeaders()

            }
        );


        toast(
            "Todo deleted successfully!"
        );


        getTodos();


    }
    catch (error) {

        console.log(error);

        toast(
            "Could not delete todo."
        );

    }

}



// ===============================
// REFRESH
// ===============================

document
    .getElementById("refreshBtn")
    .addEventListener(
        "click",
        getTodos
    );


document
    .getElementById("refreshNav")
    .addEventListener(
        "click",
        getTodos
    );



// ===============================
// LOGOUT
// ===============================

document
    .getElementById("logoutBtn")
    .addEventListener(
        "click",
        () => {

            localStorage.removeItem(
                "todoToken"
            );


            showAuth();

            toast(
                "Logged out successfully."
            );

        }
    );



// ===============================
// SHOW AUTH
// ===============================

function showAuth() {

    document
        .getElementById("appPage")
        .classList
        .add("hidden");


    document
        .getElementById("authPage")
        .classList
        .remove("hidden");

}



// ===============================
// SECURITY
// ===============================

function escapeHTML(text) {

    return String(text)
        .replace(
            /[&<>"']/g,
            function (character) {

                return {

                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#039;"

                }[character];

            }
        );

}



// ===============================
// AUTO LOGIN
// ===============================

if (getToken()) {

    showApp();

}