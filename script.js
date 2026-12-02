const STORAGE_KEY = "task_study_planner_tasks_v1";

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const prioritySelect = document.getElementById("task-priority");
const dueInput = document.getElementById("task-due");
const taskList = document.getElementById("task-list");
const statsEl = document.getElementById("task-stats");
const filterButtons = document.querySelectorAll(".filter-btn");
const sortPriorityBtn = document.getElementById("sort-priority-btn");

const PRIORITY_RANK = {
  high: 3,
  medium: 2,
  low: 1,
};

let tasks = loadTasks();
let currentFilter = "all";
// "none" = σειρά προσθήκης, "desc" = Υψηλή → Χαμηλή, "asc" = Χαμηλή → Υψηλή
let sortOrder = "none";

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateStats() {
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = tasks.length - completedCount;
  statsEl.textContent = `${activeCount} εκκρεμείς · ${completedCount} ολοκληρωμένες`;
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((t) => !t.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((t) => t.completed);
  }
  return tasks;
}

function getSortedTasks(list) {
  if (sortOrder === "none") {
    return list;
  }

  return [...list].sort((a, b) => {
    const diff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    return sortOrder === "desc" ? diff : -diff;
  });
}

function updateSortButtonLabel() {
  if (sortOrder === "desc") {
    sortPriorityBtn.textContent = "Προτεραιότητα: Υψηλή → Χαμηλή";
  } else if (sortOrder === "asc") {
    sortPriorityBtn.textContent = "Προτεραιότητα: Χαμηλή → Υψηλή";
  } else {
    sortPriorityBtn.textContent = "Προτεραιότητα: Κανονική";
  }
}

function renderTasks() {
  const visibleTasks = getSortedTasks(getFilteredTasks());
  taskList.innerHTML = "";

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item priority-${task.priority}${task.completed ? " completed" : ""}`;

    const mainDiv = document.createElement("div");
    mainDiv.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Ολοκλήρωση εργασίας ${task.title}`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
      updateStats();
    });

    const titleSpan = document.createElement("span");
    titleSpan.className = "task-title";
    titleSpan.textContent = task.title;

    mainDiv.append(checkbox, titleSpan);

    if (task.dueDate) {
      const dueSpan = document.createElement("span");
      dueSpan.className = "task-meta";
      dueSpan.textContent = `Έως: ${task.dueDate}`;
      mainDiv.append(dueSpan);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Διαγραφή";
    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks();
      renderTasks();
      updateStats();
    });

    li.append(mainDiv, deleteBtn);
    taskList.append(li);
  });

  updateStats();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;

  const newTask = {
    id: Date.now().toString(),
    title,
    priority: prioritySelect.value,
    dueDate: dueInput.value,
    completed: false,
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();

  form.reset();
  prioritySelect.value = "medium";
  titleInput.focus();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    renderTasks();
  });
});

sortPriorityBtn.addEventListener("click", () => {
  if (sortOrder === "none") {
    sortOrder = "desc";
  } else if (sortOrder === "desc") {
    sortOrder = "asc";
  } else {
    sortOrder = "none";
  }

  updateSortButtonLabel();
  renderTasks();
});

updateSortButtonLabel();
renderTasks();