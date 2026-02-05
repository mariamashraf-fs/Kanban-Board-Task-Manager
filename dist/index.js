/***elemnts */
const addBtn = document.getElementById("add-btn");
const modal = document.getElementById("modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const saveBtn = document.getElementById("save-btn");
const cancelBtn = document.getElementById("cancel-btn");
const taskInput = document.getElementById("task-input");
const taskDesc = document.getElementById("task-desc");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");
const modalTitle = document.getElementById("modal-title");
const dateError = document.getElementById("date-error");
const charCount = document.getElementById("char-count");
const titleError = document.getElementById("title-error");
const todoList = document.getElementById("todo-list");
const inprogressList = document.getElementById("inprogress-list");
const doneList = document.getElementById("done-list");
let tasks = JSON.parse(localStorage.getItem("kanban-tasks") || "[]");
let editingTaskId = null;
let draggedTaskId = null;
/***moniter */
if (taskDesc && charCount) {
    taskDesc.addEventListener("input", () => {
        const currentLength = taskDesc.value.length;
        charCount.innerText = `${currentLength}/500`;
    });
}
if (taskInput) {
    taskInput.addEventListener("input", () => {
        const title = taskInput.value.trim();
        if (title.length >= 3) {
            taskInput.classList.remove("input-error");
            if (titleError) {
                titleError.style.display = "none";
            }
        }
    });
}
/*****notifiction******** */
function showToast(message) {
    let toast = document.getElementById("toast-notification");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast-notification";
        toast.className = "toast-notification";
        document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${message}`;
    toast.classList.add("show");
    setTimeout(() => {
        if (toast)
            toast.classList.remove("show");
    }, 3000);
}
/******time******* */
function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (seconds < 60)
        return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60)
        return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24)
        return `${hours}h ago`;
    return Math.floor(hours / 24) + "d ago";
}
/*****date**** */
function formatDateShort(dateString) {
    if (!dateString)
        return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
/***classify*** */
function getPriorityClass(priority) {
    if (priority === "High")
        return "badge-high";
    if (priority === "Medium")
        return "badge-medium";
    return "badge-low";
}
/***save** */
function saveTasks() {
    localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
}
/******update*** */
window.updateStatus = function (id, newStatus) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
        task.status = newStatus;
        saveTasks();
        renderTasks();
    }
};
/******delete***** */
window.deleteTask = function (id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
};
/****edit***** */
window.openEditModal = function (id) {
    openModal(true, id);
};
/******render***** */
function renderTasks() {
    todoList.innerHTML = "";
    inprogressList.innerHTML = "";
    doneList.innerHTML = "";
    tasks.forEach((task, index) => {
        const taskCard = document.createElement("div");
        taskCard.className = "task-card";
        taskCard.setAttribute("draggable", "true");
        taskCard.setAttribute("data-status", task.status);
        const priorityClass = getPriorityClass(task.priority);
        const shortId = "#" + ("000" + (index + 1)).slice(-3);
        const createdDate = formatDateShort(task.createdAt || new Date().toISOString());
        const timeAgo = formatTimeAgo(task.createdAt || new Date().toISOString());
        const priorityLabel = task.priority === "High" ? "High Priority" : task.priority;
        const doneBadge = task.status === "completed"
            ? `<div class="badge-done"><i class="fa-solid fa-check"></i> DONE</div>`
            : "";
        let buttonsHTML = "";
        if (task.status === "todo") {
            buttonsHTML = `
                <button class="action-btn btn-start" onclick="updateStatus(${task.id}, 'inprogress')">
                    <i class="fa-solid fa-play"></i> Start
                </button>
                <button class="action-btn btn-complete" onclick="updateStatus(${task.id}, 'completed')">
                    <i class="fa-solid fa-check"></i> Complete
                </button>`;
        }
        else if (task.status === "inprogress") {
            buttonsHTML = `
                <button class="action-btn btn-todo" onclick="updateStatus(${task.id}, 'todo')">
                    <i class="fa-solid fa-rotate-left"></i> To Do
                </button>
                <button class="action-btn btn-complete" onclick="updateStatus(${task.id}, 'completed')">
                    <i class="fa-solid fa-check"></i> Complete
                </button>`;
        }
        else {
            buttonsHTML = `
                <button class="action-btn btn-todo" onclick="updateStatus(${task.id}, 'todo')">
                    <i class="fa-solid fa-rotate-left"></i> To Do
                </button>
                <button class="action-btn btn-start" onclick="updateStatus(${task.id}, 'inprogress')">
                    <i class="fa-solid fa-play"></i> Start
                </button>`;
        }
        taskCard.innerHTML = `
            <div class="card-header">
                <span class="task-id">${shortId}</span>
                <div class="header-actions">
                     <button class="icon-btn" onclick="openEditModal(${task.id})"><i class="fa-solid fa-pen"></i></button>
                     <button class="icon-btn" onclick="deleteTask(${task.id})"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>

            <h4 class="task-title">${task.title}</h4>
            ${task.description ? `<p class="task-desc">${task.description}</p>` : ""}

            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <div class="badge ${priorityClass}">
                    ${priorityLabel}
                </div>
                ${doneBadge}
            </div>

            <div class="task-meta">
                <div class="meta-item"><i class="fa-regular fa-calendar"></i> ${createdDate}</div>
                <div class="meta-item"><i class="fa-regular fa-clock"></i> ${timeAgo}</div>
            </div>

            <div class="card-footer">
                ${buttonsHTML}
            </div>
        `;
        taskCard.addEventListener("dragstart", () => (draggedTaskId = task.id));
        if (task.status === "todo")
            todoList.appendChild(taskCard);
        else if (task.status === "inprogress")
            inprogressList.appendChild(taskCard);
        else
            doneList.appendChild(taskCard);
    });
    checkEmptyStates();
    updateCounts();
}
/******model******** */
function openModal(editMode, taskId) {
    modal.classList.remove("hidden");
    const today = new Date().toISOString().split("T")[0];
    taskDate.min = today;
    taskDate.classList.remove("input-error");
    if (dateError)
        dateError.style.display = "none";
    taskInput.classList.remove("input-error");
    if (titleError)
        titleError.style.display = "none";
    if (editMode && taskId) {
        const task = tasks.find((t) => t.id === taskId);
        if (task) {
            taskInput.value = task.title;
            taskDesc.value = task.description || "";
            taskPriority.value = task.priority;
            taskDate.value = task.dueDate;
            const descLength = task.description ? task.description.length : 0;
            if (charCount)
                charCount.innerText = `${descLength}/500`;
            editingTaskId = taskId;
            modalTitle.innerText = "Edit Task";
            saveBtn.innerHTML =
                "<i class='fa-solid fa-floppy-disk'></i> Save Changes";
        }
    }
    else {
        taskInput.value = "";
        taskDesc.value = "";
        taskPriority.value = "Medium";
        taskDate.value = "";
        if (charCount)
            charCount.innerText = "0/500";
        editingTaskId = null;
        modalTitle.innerText = "Create New Task";
        saveBtn.innerHTML = "<i class='fa-solid fa-plus'></i> Add Task";
    }
}
/******save***** */
function saveTaskHandler() {
    const title = taskInput.value.trim();
    const dateValue = taskDate.value;
    if (title.length < 3) {
        taskInput.classList.add("input-error");
        if (titleError) {
            titleError.innerText = "Title must be at least 3 characters";
            titleError.style.display = "block";
        }
        return;
    }
    else {
        taskInput.classList.remove("input-error");
        if (titleError)
            titleError.style.display = "none";
    }
    if (dateValue &&
        new Date(dateValue) < new Date(new Date().setHours(0, 0, 0, 0))) {
        taskDate.classList.add("input-error");
        if (dateError)
            dateError.style.display = "block";
        return;
    }
    else {
        taskDate.classList.remove("input-error");
        if (dateError)
            dateError.style.display = "none";
    }
    const taskData = {
        title,
        description: taskDesc.value.trim(),
        priority: taskPriority.value,
        dueDate: dateValue,
    };
    if (editingTaskId) {
        const task = tasks.find((t) => t.id === editingTaskId);
        if (task)
            Object.assign(task, taskData);
        showToast("Task updated successfully!");
    }
    else {
        tasks.push(Object.assign(Object.assign({ id: Date.now() }, taskData), { createdAt: new Date().toISOString(), status: "todo" }));
        showToast("Task added successfully!");
    }
    saveTasks();
    renderTasks();
    modal.classList.add("hidden");
}
/****check**** */
function checkEmptyStates() {
    const emptyHTML = `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>No tasks yet</p><span>Click + to add one</span></div>`;
    if (!todoList.children.length)
        todoList.innerHTML = emptyHTML;
    if (!inprogressList.children.length)
        inprogressList.innerHTML = emptyHTML;
    if (!doneList.children.length)
        doneList.innerHTML = emptyHTML;
}
/******update*** */
function updateCounts() {
    document.getElementById("todo-count").innerText =
        `${tasks.filter((t) => t.status === "todo").length} tasks`;
    document.getElementById("progress-count").innerText =
        `${tasks.filter((t) => t.status === "inprogress").length} tasks`;
    document.getElementById("done-count").innerText =
        `${tasks.filter((t) => t.status === "completed").length} tasks`;
}
/****events**** */
addBtn.addEventListener("click", () => openModal(false));
closeModalBtn.addEventListener("click", () => modal.classList.add("hidden"));
cancelBtn.addEventListener("click", () => modal.classList.add("hidden"));
saveBtn.addEventListener("click", saveTaskHandler);
const statusMap = {
    "todo-list": "todo",
    "inprogress-list": "inprogress",
    "done-list": "completed",
};
[todoList, inprogressList, doneList].forEach((col) => {
    col.addEventListener("dragover", (e) => {
        e.preventDefault();
    });
    col.addEventListener("drop", () => {
        if (draggedTaskId) {
            const task = tasks.find((t) => t.id === draggedTaskId);
            if (task) {
                task.status = statusMap[col.id];
                saveTasks();
                renderTasks();
            }
        }
    });
});
renderTasks();
//# sourceMappingURL=index.js.map