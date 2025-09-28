const todoInput = document.getElementById("todo-input");
const dueDateInput = document.getElementById("due-date-input");
const todoList = document.getElementById("todo-list");
const dateError = document.getElementById("date-error");
const form = document.getElementById("todo-form");
const undoBtn = document.getElementById("undo-btn");
const redoBtn = document.getElementById("redo-btn");

let history = [];
let currentIndex = -1;

// Disable past dates
const currentDate = new Date().toISOString().split("T")[0];
dueDateInput.min = currentDate;

// Load saved todos
document.addEventListener("DOMContentLoaded", () => {
  getLocalTodos();
  saveHistory();
});

// Add todo
form.addEventListener("submit", addTodo);

function addTodo(e) {
  e.preventDefault();
  const todoText = todoInput.value.trim();
  const dueDate = dueDateInput.value;

  if (!todoText) return;

  const today = new Date().toISOString().split("T")[0];
  if (dueDate && dueDate < today) {
    dateError.textContent = "⚠ Date cannot be before today!";
    return;
  } else {
    dateError.textContent = "";
  }

  const todo = createTodoElement(todoText, dueDate);
  todoList.appendChild(todo);

  saveLocalTodos({ text: todoText, due: dueDate, completed: false });
  saveHistory();

  todoInput.value = "";
  dueDateInput.value = "";
}

// Create todo element
function createTodoElement(text, due, completed = false) {
  const li = document.createElement("li");

  const span = document.createElement("span");
  span.textContent = `${text} ${due ? `(Due: ${due})` : ""}`;
  if (completed) span.classList.add("completed");
  li.appendChild(span);

  const actions = document.createElement("div");
  actions.classList.add("actions");

  const completeBtn = document.createElement("button");
  completeBtn.textContent = "Complete";
  completeBtn.classList.add("complete-btn");
  completeBtn.addEventListener("click", () => {
    span.classList.toggle("completed");
    updateLocalTodos(text, due, span.classList.contains("completed"));
    saveHistory();
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.classList.add("delete-btn");
  deleteBtn.addEventListener("click", () => {
    li.remove();
    removeLocalTodos(text, due);
    saveHistory();
  });

  actions.appendChild(completeBtn);
  actions.appendChild(deleteBtn);
  li.appendChild(actions);

  return li;
}

// Undo/Redo functionality
undoBtn.addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex--;
    todoList.innerHTML = history[currentIndex];
    restoreEventListeners();
    updateUndoRedoButtons();
  }
});

redoBtn.addEventListener("click", () => {
  if (currentIndex < history.length - 1) {
    currentIndex++;
    todoList.innerHTML = history[currentIndex];
    restoreEventListeners();
    updateUndoRedoButtons();
  }
});

function saveHistory() {
  history = history.slice(0, currentIndex + 1);
  history.push(todoList.innerHTML);
  currentIndex++;
  updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
  undoBtn.disabled = currentIndex <= 0;
  redoBtn.disabled = currentIndex >= history.length - 1;
}

function restoreEventListeners() {
  document.querySelectorAll(".complete-btn").forEach(btn =>
    btn.addEventListener("click", () => {
      const li = btn.closest("li");
      const span = li.querySelector("span");
      span.classList.toggle("completed");
      saveHistory();
    })
  );

  document.querySelectorAll(".delete-btn").forEach(btn =>
    btn.addEventListener("click", () => {
      const li = btn.closest("li");
      li.remove();
      saveHistory();
    })
  );
}

// LocalStorage
function saveLocalTodos(todo) {
  let todos = localStorage.getItem("todos")
    ? JSON.parse(localStorage.getItem("todos"))
    : [];
  todos.push(todo);
  localStorage.setItem("todos", JSON.stringify(todos));
}

function getLocalTodos() {
  let todos = localStorage.getItem("todos")
    ? JSON.parse(localStorage.getItem("todos"))
    : [];
  todos.forEach(todo => {
    const todoElement = createTodoElement(todo.text, todo.due, todo.completed);
    todoList.appendChild(todoElement);
  });
}

function updateLocalTodos(text, due, completed) {
  let todos = JSON.parse(localStorage.getItem("todos"));
  todos = todos.map(t =>
    t.text === text && t.due === due ? { ...t, completed } : t
  );
  localStorage.setItem("todos", JSON.stringify(todos));
}

function removeLocalTodos(text, due) {
  let todos = JSON.parse(localStorage.getItem("todos"));
  todos = todos.filter(t => !(t.text === text && t.due === due));
  localStorage.setItem("todos", JSON.stringify(todos));
}
