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
declare const addBtn: HTMLButtonElement;
declare const modal: HTMLDivElement;
declare const closeModalBtn: HTMLButtonElement;
declare const saveBtn: HTMLButtonElement;
declare const cancelBtn: HTMLButtonElement;
declare const taskInput: HTMLInputElement;
declare const taskDesc: HTMLTextAreaElement;
declare const taskPriority: HTMLSelectElement;
declare const taskDate: HTMLInputElement;
declare const modalTitle: HTMLHeadingElement;
declare const dateError: HTMLElement;
declare const charCount: HTMLElement;
declare const titleError: HTMLElement;
declare const todoList: HTMLDivElement;
declare const inprogressList: HTMLDivElement;
declare const doneList: HTMLDivElement;
declare let tasks: Task[];
declare let editingTaskId: number | null;
declare let draggedTaskId: number | null;
/*****notifiction******** */
declare function showToast(message: string): void;
/******time******* */
declare function formatTimeAgo(dateString: string): string;
/*****date**** */
declare function formatDateShort(dateString: string): string;
/***classify*** */
declare function getPriorityClass(priority: string): string;
/***save** */
declare function saveTasks(): void;
/******render***** */
declare function renderTasks(): void;
/******model******** */
declare function openModal(editMode: boolean, taskId?: number): void;
/******save***** */
declare function saveTaskHandler(): void;
/****check**** */
declare function checkEmptyStates(): void;
/******update*** */
declare function updateCounts(): void;
declare const statusMap: {
    readonly "todo-list": "todo";
    readonly "inprogress-list": "inprogress";
    readonly "done-list": "completed";
};
//# sourceMappingURL=index.d.ts.map