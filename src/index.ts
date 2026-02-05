interface Task {
  id: number;
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High";
  dueDate: string;
  createdAt: string;
  status: "todo" | "inprogress" | "completed";
}
/***elemnts */

const addBtn = document.getElementById("add-btn") as HTMLButtonElement;
const modal = document.getElementById("modal") as HTMLDivElement;
const closeModalBtn = document.getElementById(
  "close-modal-btn",
) as HTMLButtonElement;
const saveBtn = document.getElementById("save-btn") as HTMLButtonElement;
const cancelBtn = document.getElementById("cancel-btn") as HTMLButtonElement;

const taskInput = document.getElementById("task-input") as HTMLInputElement;
const taskDesc = document.getElementById("task-desc") as HTMLTextAreaElement;
const taskPriority = document.getElementById(
  "task-priority",
) as HTMLSelectElement;
const taskDate = document.getElementById("task-date") as HTMLInputElement;
const modalTitle = document.getElementById("modal-title") as HTMLHeadingElement;
const dateError = document.getElementById("date-error") as HTMLElement;
const charCount = document.getElementById("char-count") as HTMLElement;
const titleError = document.getElementById("title-error") as HTMLElement;

const todoList = document.getElementById("todo-list") as HTMLDivElement;
const inprogressList = document.getElementById(
  "inprogress-list",
) as HTMLDivElement;
const doneList = document.getElementById("done-list") as HTMLDivElement;

let tasks: Task[] = JSON.parse(localStorage.getItem("kanban-tasks") || "[]");

let editingTaskId: number | null = null;
let draggedTaskId: number | null = null;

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

function showToast(message: string) {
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
    if (toast) toast.classList.remove("show");
  }, 3000);
}
/******time******* */

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return Math.floor(hours / 24) + "d ago";
}
/*****date**** */

function formatDateShort(dateString: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
/***classify*** */

function getPriorityClass(priority: string): string {
  if (priority === "High") return "badge-high";
  if (priority === "Medium") return "badge-medium";
  return "badge-low"; 
}
/***save** */
function saveTasks(): void {
  localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
}


/******update*** */
(window as any).updateStatus = function (
  id: number,
  newStatus: "todo" | "inprogress" | "completed",
) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.status = newStatus;
    saveTasks();
    renderTasks();
  }
};
/******delete***** */
(window as any).deleteTask = function (id: number) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
};
/****edit***** */
(window as any).openEditModal = function (id: number) {
  openModal(true, id);
};

/******render***** */


function renderTasks(): void {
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
    const createdDate = formatDateShort(
      task.createdAt || new Date().toISOString(),
    );
    const timeAgo = formatTimeAgo(task.createdAt || new Date().toISOString());
    const priorityLabel =
      task.priority === "High" ? "High Priority" : task.priority;
    const doneBadge =
      task.status === "completed"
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
    } else if (task.status === "inprogress") {
      buttonsHTML = `
                <button class="action-btn btn-todo" onclick="updateStatus(${task.id}, 'todo')">
                    <i class="fa-solid fa-rotate-left"></i> To Do
                </button>
                <button class="action-btn btn-complete" onclick="updateStatus(${task.id}, 'completed')">
                    <i class="fa-solid fa-check"></i> Complete
                </button>`;
    } else {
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

    if (task.status === "todo") todoList.appendChild(taskCard);
    else if (task.status === "inprogress") inprogressList.appendChild(taskCard);
    else doneList.appendChild(taskCard);
  });

  checkEmptyStates();
  updateCounts();
}
/******model******** */
function openModal(editMode: boolean, taskId?: number): void {
  modal.classList.remove("hidden");
  const today = new Date().toISOString().split("T")[0];
  taskDate.min = today;
  taskDate.classList.remove("input-error");
  if (dateError) dateError.style.display = "none";
  taskInput.classList.remove("input-error");
 
  if (titleError) titleError.style.display = "none";

  if (editMode && taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      taskInput.value = task.title;
      taskDesc.value = task.description || "";
      taskPriority.value = task.priority;
      taskDate.value = task.dueDate;

      const descLength = task.description ? task.description.length : 0;
      if (charCount) charCount.innerText = `${descLength}/500`;

      editingTaskId = taskId;
      modalTitle.innerText = "Edit Task";
      saveBtn.innerHTML =
        "<i class='fa-solid fa-floppy-disk'></i> Save Changes";
    }
  } else {
    taskInput.value = "";
    taskDesc.value = "";
    taskPriority.value = "Medium";
    taskDate.value = "";

    if (charCount) charCount.innerText = "0/500";

    editingTaskId = null;
    modalTitle.innerText = "Create New Task";
    saveBtn.innerHTML = "<i class='fa-solid fa-plus'></i> Add Task";
  }
}
/******save***** */

function saveTaskHandler(): void {
  const title = taskInput.value.trim();
  const dateValue = taskDate.value;

  if (title.length < 3) {
    taskInput.classList.add("input-error");
    if (titleError) {
      titleError.innerText = "Title must be at least 3 characters";
      titleError.style.display = "block";
    }
    return; 
  } else {
    taskInput.classList.remove("input-error");
    if (titleError) titleError.style.display = "none";
  }

  if (
    dateValue &&
    new Date(dateValue) < new Date(new Date().setHours(0, 0, 0, 0))
  ) {
    taskDate.classList.add("input-error");
    if (dateError) dateError.style.display = "block";
    return;
  } else {
    taskDate.classList.remove("input-error");
    if (dateError) dateError.style.display = "none";
  }

  const taskData = {
    title,
    description: taskDesc.value.trim(),
    priority: taskPriority.value as any,
    dueDate: dateValue,
  };

  if (editingTaskId) {
    const task = tasks.find((t) => t.id === editingTaskId);
    if (task) Object.assign(task, taskData);
    showToast("Task updated successfully!");
  } else {
    tasks.push({
      id: Date.now(),
      ...taskData,
      createdAt: new Date().toISOString(),
      status: "todo",
    });
    showToast("Task added successfully!");
  }

  saveTasks();
  renderTasks();
  modal.classList.add("hidden");
}

/****check**** */

function checkEmptyStates() {
  const emptyHTML = `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>No tasks yet</p><span>Click + to add one</span></div>`;
  if (!todoList.children.length) todoList.innerHTML = emptyHTML;
  if (!inprogressList.children.length) inprogressList.innerHTML = emptyHTML;
  if (!doneList.children.length) doneList.innerHTML = emptyHTML;
}
/******update*** */
function updateCounts() {
  document.getElementById("todo-count")!.innerText =
    `${tasks.filter((t) => t.status === "todo").length} tasks`;
  document.getElementById("progress-count")!.innerText =
    `${tasks.filter((t) => t.status === "inprogress").length} tasks`;
  document.getElementById("done-count")!.innerText =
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
} as const;

[todoList, inprogressList, doneList].forEach((col) => {
  col.addEventListener("dragover", (e) => {
    e.preventDefault();
  });
  col.addEventListener("drop", () => {
    if (draggedTaskId) {
      const task = tasks.find((t) => t.id === draggedTaskId);
      if (task) {
        task.status = statusMap[col.id as keyof typeof statusMap];
        saveTasks();
        renderTasks();
      }
    }
  });
});

renderTasks();
