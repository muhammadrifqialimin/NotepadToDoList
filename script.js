// script.js
document.addEventListener("DOMContentLoaded", function () {
  // Elements
  const taskList = document.getElementById("task-list");
  const newTaskInput = document.getElementById("new-task");
  const addTaskBtn = document.getElementById("add-task-btn");
  const taskCategorySelect = document.getElementById("task-category");
  const taskPrioritySelect = document.getElementById("task-priority");
  const taskDueDateInput = document.getElementById("task-due-date");
  const taskRecurrenceSelect = document.getElementById("task-recurrence");
  const taskAttachmentInput = document.getElementById("task-attachment");
  const categoryList = document.querySelectorAll(".category-list li");
  const newCategoryInput = document.getElementById("new-category");
  const addCategoryBtn = document.getElementById("add-category-btn");
  const totalTasksSpan = document.getElementById("total-tasks");
  const completedTasksSpan = document.getElementById("completed-tasks");
  const pendingTasksSpan = document.getElementById("pending-tasks");
  const searchInput = document.getElementById("search-input");
  const sortSelect = document.getElementById("sort-select");
  const themeBtn = document.getElementById("theme-btn");
  const exportBtn = document.getElementById("export-btn");
  const importBtn = document.getElementById("import-btn");
  const importFileInput = document.getElementById("import-file");
  const shareBtn = document.getElementById("share-btn");
  const shareModal = document.getElementById("share-modal");
  const closeModal = document.querySelectorAll(".close");
  const shareLinkInput = document.getElementById("share-link-input");
  const copyLinkBtn = document.getElementById("copy-link-btn");
  const settingsBtn = document.getElementById("settings-btn");
  const settingsModal = document.getElementById("settings-modal");
  const trashBtn = document.getElementById("trash-btn");
  const trashModal = document.getElementById("trash-modal");
  const focusModeBtn = document.getElementById("focus-mode-btn");
  const cloudSaveBtn = document.getElementById("cloud-save-btn");
  const newTagInput = document.getElementById("new-tag");
  const addTagBtn = document.getElementById("add-tag-btn");
  const tagsContainer = document.getElementById("tags-container");
  const tagSelectorBtn = document.getElementById("tag-selector-btn");
  const tagOptions = document.getElementById("tag-options");
  const filterTagSelect = document.getElementById("filter-tag");
  const viewTabs = document.querySelectorAll(".tab-button");
  const viewPanes = document.querySelectorAll(".view-pane");
  const calendarMonthYear = document.getElementById("calendar-month-year");
  const calendarDays = document.getElementById("calendar-days");
  const prevMonthBtn = document.getElementById("prev-month");
  const nextMonthBtn = document.getElementById("next-month");
  const subtaskPanel = document.getElementById("subtask-panel");
  const closeSubtaskPanel = document.getElementById("close-subtask-panel");
  const newSubtaskInput = document.getElementById("new-subtask");
  const addSubtaskBtn = document.getElementById("add-subtask-btn");
  const subtaskList = document.getElementById("subtask-list");
  const notificationContainer = document.getElementById(
    "notification-container"
  );
  const shortcutsModal = document.getElementById("shortcuts-modal");

  // State
  let tasks = [];
  let categories = ["work", "personal", "shopping"];
  let tags = ["urgent", "important", "home"];
  let activeCategory = "all";
  let activeTagFilter = "all";
  let currentSearchTerm = "";
  let currentSortOption = "date-added";
  let currentView = "list";
  let isDarkMode = false;
  let currentCalendarDate = new Date();
  let currentTaskWithSubtasks = null;
  let dragStartIndex = null;
  let settings = {
    theme: "light",
    fontSize: "medium",
    accentColor: "#3498db",
    density: "compact",
    enableNotifications: true,
    reminderTime: 30,
    dailyDigest: true,
    weeklyReport: false,
    autoBackup: false,
    backupFrequency: "weekly",
  };

  // Initialize the app
  function init() {
    loadFromLocalStorage();
    applySettings();
    renderCategories();
    renderTags();
    renderCalendar();
    renderTasks();
    updateStats();
    setupEventListeners();
    setMinDueDate();
    setupKeyboardShortcuts();
    checkPermissions();

    // Check for due tasks notifications
    checkDueTasks();

    // Set up periodic checks for due tasks
    setInterval(checkDueTasks, 60000); // Check every minute
  }

  // Set minimum due date to today
  function setMinDueDate() {
    const today = new Date().toISOString().split("T")[0];
    taskDueDateInput.min = today;
  }

  // Load data from localStorage
  function loadFromLocalStorage() {
    const savedTasks = localStorage.getItem("todoTasks");
    const savedCategories = localStorage.getItem("todoCategories");
    const savedTags = localStorage.getItem("todoTags");
    const savedSettings = localStorage.getItem("todoSettings");
    const savedTrash = localStorage.getItem("todoTrash");

    if (savedTasks) {
      tasks = JSON.parse(savedTasks);
    } else {
      // Sample tasks
      tasks = [
        {
          id: 1,
          text: "Design the user interface mockups",
          completed: false,
          category: "work",
          priority: "high",
          dueDate: "",
          recurrence: "none",
          attachment: null,
          tags: ["important"],
          subtasks: [
            { id: 101, text: "Research design trends", completed: true },
            { id: 102, text: "Create wireframes", completed: false },
            { id: 103, text: "Design color scheme", completed: false },
          ],
          createdAt: new Date("2023-10-01").getTime(),
          order: 0,
        },
        {
          id: 2,
          text: "Develop the front-end components",
          completed: false,
          category: "work",
          priority: "medium",
          dueDate: "",
          recurrence: "none",
          attachment: null,
          tags: [],
          subtasks: [],
          createdAt: new Date("2023-10-02").getTime(),
          order: 1,
        },
        {
          id: 3,
          text: "Buy milk and eggs",
          completed: false,
          category: "shopping",
          priority: "low",
          dueDate: new Date(new Date().setDate(new Date().getDate() + 1))
            .toISOString()
            .split("T")[0],
          recurrence: "weekly",
          attachment: null,
          tags: ["home"],
          subtasks: [],
          createdAt: new Date("2023-10-03").getTime(),
          order: 2,
        },
        {
          id: 4,
          text: "Call the bank",
          completed: false,
          category: "personal",
          priority: "medium",
          dueDate: new Date(new Date().setDate(new Date().getDate() + 2))
            .toISOString()
            .split("T")[0],
          recurrence: "none",
          attachment: null,
          tags: ["urgent"],
          subtasks: [],
          createdAt: new Date("2023-10-04").getTime(),
          order: 3,
        },
      ];
    }

    if (savedCategories) {
      categories = JSON.parse(savedCategories);
    }

    if (savedTags) {
      tags = JSON.parse(savedTags);
    }

    if (savedSettings) {
      const parsedSettings = JSON.parse(savedSettings);
      settings = { ...settings, ...parsedSettings };
    }

    // Initialize trash if not exists
    if (!localStorage.getItem("todoTrash")) {
      localStorage.setItem("todoTrash", JSON.stringify([]));
    }
  }

  // Save data to localStorage
  function saveToLocalStorage() {
    localStorage.setItem("todoTasks", JSON.stringify(tasks));
    localStorage.setItem("todoCategories", JSON.stringify(categories));
    localStorage.setItem("todoTags", JSON.stringify(tags));
    localStorage.setItem("todoSettings", JSON.stringify(settings));
  }

  // Apply settings to the app
  function applySettings() {
    // Theme
    if (
      settings.theme === "dark" ||
      (settings.theme === "auto" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    ) {
      enableDarkMode();
    } else {
      disableDarkMode();
    }

    // Font size
    document.body.classList.remove("font-small", "font-medium", "font-large");
    document.body.classList.add(`font-${settings.fontSize}`);

    // Density
    document.body.classList.remove(
      "density-comfortable",
      "density-compact",
      "density-spacious"
    );
    document.body.classList.add(`density-${settings.density}`);

    // Accent color
    document.documentElement.style.setProperty(
      "--primary-color",
      settings.accentColor
    );
  }

  // Enable dark mode
  function enableDarkMode() {
    document.body.classList.add("dark-mode");
    themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
    isDarkMode = true;
  }

  // Disable dark mode
  function disableDarkMode() {
    document.body.classList.remove("dark-mode");
    themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
    isDarkMode = false;
  }

  // Toggle theme
  function toggleTheme() {
    if (isDarkMode) {
      disableDarkMode();
      settings.theme = "light";
    } else {
      enableDarkMode();
      settings.theme = "dark";
    }
    saveToLocalStorage();
  }

  // Render categories
  function renderCategories() {
    const categoryListElement = document.getElementById("category-list");

    // Clear existing categories except the first one (All Tasks)
    const allTasksItem = categoryListElement.querySelector(
      'li[data-category="all"]'
    );
    categoryListElement.innerHTML = "";
    categoryListElement.appendChild(allTasksItem);

    // Add other categories
    categories.forEach((category) => {
      const li = document.createElement("li");
      li.textContent = category.charAt(0).toUpperCase() + category.slice(1);
      li.setAttribute("data-category", category);
      li.className = category;

      // Add delete button for custom categories
      if (!["work", "personal", "shopping"].includes(category)) {
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "×";
        deleteBtn.className = "delete-category";
        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteCategory(category);
        });
        li.appendChild(deleteBtn);
      }

      categoryListElement.appendChild(li);
    });

    // Add event listeners to categories
    document.querySelectorAll(".category-list li").forEach((category) => {
      category.addEventListener("click", function () {
        // Remove active class from all categories
        document
          .querySelectorAll(".category-list li")
          .forEach((c) => c.classList.remove("active"));
        // Add active class to clicked category
        this.classList.add("active");
        // Update active category
        activeCategory = this.getAttribute("data-category");
        renderTasks();
      });
    });

    // Update category select in task input
    taskCategorySelect.innerHTML = "";
    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
      taskCategorySelect.appendChild(option);
    });
  }

  // Render tags
  function renderTags() {
    // Render tags container
    tagsContainer.innerHTML = "";
    tags.forEach((tag) => {
      const tagElement = document.createElement("span");
      tagElement.className = "tag";
      tagElement.textContent = tag;
      tagElement.setAttribute("data-tag", tag);
      tagElement.addEventListener("click", function () {
        this.classList.toggle("selected");
        updateTagFilter();
      });
      tagsContainer.appendChild(tagElement);
    });

    // Render tag options for task input
    tagOptions.innerHTML = "";
    tags.forEach((tag) => {
      const tagOption = document.createElement("span");
      tagOption.className = "tag-option";
      tagOption.textContent = tag;
      tagOption.setAttribute("data-tag", tag);
      tagOption.addEventListener("click", function () {
        this.classList.toggle("selected");
      });
      tagOptions.appendChild(tagOption);
    });

    // Render tag filter
    filterTagSelect.innerHTML = '<option value="all">All Tags</option>';
    tags.forEach((tag) => {
      const option = document.createElement("option");
      option.value = tag;
      option.textContent = tag.charAt(0).toUpperCase() + tag.slice(1);
      filterTagSelect.appendChild(option);
    });
  }

  // Update tag filter based on selected tags
  function updateTagFilter() {
    const selectedTags = Array.from(
      document.querySelectorAll(".tag.selected")
    ).map((tag) => tag.getAttribute("data-tag"));
    if (selectedTags.length > 0) {
      activeTagFilter = "selected";
    } else {
      activeTagFilter = filterTagSelect.value;
    }
    renderTasks();
  }

  // Render tasks based on active category, search term, sort option, and tag filter
  function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    // Filter by category
    if (activeCategory !== "all") {
      filteredTasks = filteredTasks.filter(
        (task) => task.category === activeCategory
      );
    }

    // Filter by search term
    if (currentSearchTerm) {
      filteredTasks = filteredTasks.filter(
        (task) =>
          task.text.toLowerCase().includes(currentSearchTerm.toLowerCase()) ||
          (task.tags &&
            task.tags.some((tag) =>
              tag.toLowerCase().includes(currentSearchTerm.toLowerCase())
            ))
      );
    }

    // Filter by tags
    if (activeTagFilter === "selected") {
      const selectedTags = Array.from(
        document.querySelectorAll(".tag.selected")
      ).map((tag) => tag.getAttribute("data-tag"));
      filteredTasks = filteredTasks.filter(
        (task) =>
          task.tags && task.tags.some((tag) => selectedTags.includes(tag))
      );
    } else if (activeTagFilter !== "all") {
      filteredTasks = filteredTasks.filter(
        (task) => task.tags && task.tags.includes(activeTagFilter)
      );
    }

    // Sort tasks
    filteredTasks = sortTasks(filteredTasks);

    if (filteredTasks.length === 0) {
      taskList.innerHTML = '<li class="no-tasks">No tasks found</li>';
      return;
    }

    filteredTasks.forEach((task, index) => {
      const li = document.createElement("li");
      li.className = task.completed ? "completed" : "";
      li.setAttribute("data-id", task.id);
      li.setAttribute("draggable", "true");

      const taskContent = document.createElement("div");
      taskContent.className = "task-content";

      const taskText = document.createElement("div");
      taskText.className = "task-text";
      taskText.textContent = task.text;

      const taskMeta = document.createElement("div");
      taskMeta.className = "task-meta";

      // Category badge
      const categoryBadge = document.createElement("span");
      categoryBadge.className = `task-category ${task.category}-category`;
      categoryBadge.textContent = task.category;
      taskMeta.appendChild(categoryBadge);

      // Priority badge
      if (task.priority && task.priority !== "medium") {
        const priorityBadge = document.createElement("span");
        priorityBadge.className = `task-priority priority-${task.priority}`;
        priorityBadge.textContent = task.priority;
        taskMeta.appendChild(priorityBadge);
      }

      // Due date badge
      if (task.dueDate) {
        const dueDateBadge = document.createElement("span");
        dueDateBadge.className = "task-due-date";
        dueDateBadge.textContent = formatDate(task.dueDate);

        // Add warning class if due date is approaching
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 1 && diffDays >= 0) {
          dueDateBadge.style.backgroundColor = "#e74c3c";
        } else if (diffDays <= 3) {
          dueDateBadge.style.backgroundColor = "#f39c12";
        }

        taskMeta.appendChild(dueDateBadge);
      }

      // Recurrence badge
      if (task.recurrence && task.recurrence !== "none") {
        const recurrenceBadge = document.createElement("span");
        recurrenceBadge.className = "task-recurrence";
        recurrenceBadge.textContent = task.recurrence;
        taskMeta.appendChild(recurrenceBadge);
      }

      // Tags
      if (task.tags && task.tags.length > 0) {
        const taskTags = document.createElement("div");
        taskTags.className = "task-tags";

        task.tags.forEach((tag) => {
          const tagElement = document.createElement("span");
          tagElement.className = "task-tag";
          tagElement.textContent = tag;
          taskTags.appendChild(tagElement);
        });

        taskMeta.appendChild(taskTags);
      }

      // Attachment badge
      if (task.attachment) {
        const attachmentBadge = document.createElement("span");
        attachmentBadge.className = "task-attachment";
        attachmentBadge.textContent = "📎 Attachment";
        attachmentBadge.addEventListener("click", () => {
          if (task.attachment.type.startsWith("image/")) {
            // For images, open in new tab
            window.open(task.attachment.url, "_blank");
          } else {
            // For other files, download
            const a = document.createElement("a");
            a.href = task.attachment.url;
            a.download = task.attachment.name;
            a.click();
          }
        });
        taskMeta.appendChild(attachmentBadge);
      }

      // Subtasks progress
      if (task.subtasks && task.subtasks.length > 0) {
        const completedSubtasks = task.subtasks.filter(
          (st) => st.completed
        ).length;
        const totalSubtasks = task.subtasks.length;
        const subtaskProgress = document.createElement("div");
        subtaskProgress.className = "subtask-progress";
        subtaskProgress.textContent = `${completedSubtasks}/${totalSubtasks} subtasks`;
        taskMeta.appendChild(subtaskProgress);
      }

      taskContent.appendChild(taskText);
      taskContent.appendChild(taskMeta);

      li.innerHTML = `
                <input type="checkbox" ${
                  task.completed ? "checked" : ""
                } data-id="${task.id}">
            `;

      li.appendChild(taskContent);

      const taskActions = document.createElement("div");
      taskActions.className = "task-actions";

      // Subtasks button
      if (task.subtasks && task.subtasks.length > 0) {
        const subtaskBtn = document.createElement("button");
        subtaskBtn.className = "subtask-btn";
        subtaskBtn.innerHTML = '<i class="fas fa-list-check"></i>';
        subtaskBtn.title = "View subtasks";
        subtaskBtn.addEventListener("click", () => openSubtasks(task));
        taskActions.appendChild(subtaskBtn);
      }

      // Edit button
      const editBtn = document.createElement("button");
      editBtn.className = "edit-task";
      editBtn.innerHTML = '<i class="fas fa-edit"></i>';
      editBtn.title = "Edit task";
      editBtn.addEventListener("click", () => editTask(task.id));
      taskActions.appendChild(editBtn);

      // Delete button
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete-task";
      deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
      deleteBtn.title = "Delete task";
      deleteBtn.setAttribute("data-id", task.id);
      taskActions.appendChild(deleteBtn);

      li.appendChild(taskActions);

      taskList.appendChild(li);
    });

    // Add drag and drop event listeners
    setupDragAndDrop();
  }

  // Sort tasks based on current sort option
  function sortTasks(tasksToSort) {
    switch (currentSortOption) {
      case "due-date":
        return tasksToSort.sort((a, b) => {
          if (!a.dueDate && !b.dueDate) return a.order - b.order;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate) || a.order - b.order;
        });
      case "priority":
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return tasksToSort.sort(
          (a, b) =>
            priorityOrder[b.priority] - priorityOrder[a.priority] ||
            a.order - b.order
        );
      case "category":
        return tasksToSort.sort(
          (a, b) => a.category.localeCompare(b.category) || a.order - b.order
        );
      case "date-added":
      default:
        return tasksToSort.sort(
          (a, b) => b.createdAt - a.createdAt || a.order - b.order
        );
    }
  }

  // Format date for display
  function formatDate(dateString) {
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  }

  // Update task statistics
  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const pending = total - completed;

    totalTasksSpan.textContent = total;
    completedTasksSpan.textContent = completed;
    pendingTasksSpan.textContent = pending;

    // Update chart percentages
    const completedPercent =
      total > 0 ? Math.round((completed / total) * 100) : 0;
    const pendingPercent = total > 0 ? Math.round((pending / total) * 100) : 0;
    const progressPercent = 0; // For now, we don't track in-progress separately

    document.getElementById(
      "completed-percent"
    ).textContent = `${completedPercent}%`;
    document.getElementById(
      "progress-percent"
    ).textContent = `${progressPercent}%`;
    document.getElementById(
      "pending-percent"
    ).textContent = `${pendingPercent}%`;

    document.getElementById(
      "completed-chart"
    ).style.width = `${completedPercent}%`;
    document.getElementById(
      "progress-chart"
    ).style.width = `${progressPercent}%`;
    document.getElementById("pending-chart").style.width = `${pendingPercent}%`;

    // Update completion circle in stats view
    const completionProgress = document.getElementById("completion-progress");
    const completionText = document.getElementById("completion-text");

    completionProgress.style.background = `conic-gradient(var(--success-color) ${completedPercent}%, transparent 0%)`;
    completionText.textContent = `${completedPercent}%`;

    // Update charts if they exist
    updateCharts();
  }

  // Update charts in statistics view
  function updateCharts() {
    // Productivity chart (completed tasks per day for the last 7 days)
    const productivityCtx = document
      .getElementById("productivity-chart")
      ?.getContext("2d");
    if (productivityCtx) {
      // This would typically come from your data
      const productivityData = {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [
          {
            label: "Tasks Completed",
            data: [3, 5, 2, 6, 4, 7, 3],
            backgroundColor: "rgba(52, 152, 219, 0.5)",
            borderColor: "rgba(52, 152, 219, 1)",
            borderWidth: 1,
          },
        ],
      };

      new Chart(productivityCtx, {
        type: "bar",
        data: productivityData,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
            },
          },
        },
      });
    }

    // Category distribution chart
    const categoryCtx = document
      .getElementById("category-chart")
      ?.getContext("2d");
    if (categoryCtx) {
      const categoryCounts = {};
      categories.forEach((cat) => {
        categoryCounts[cat] = tasks.filter(
          (task) => task.category === cat
        ).length;
      });

      const categoryData = {
        labels: categories.map(
          (cat) => cat.charAt(0).toUpperCase() + cat.slice(1)
        ),
        datasets: [
          {
            data: categories.map((cat) => categoryCounts[cat]),
            backgroundColor: [
              "rgba(52, 152, 219, 0.7)",
              "rgba(231, 76, 60, 0.7)",
              "rgba(46, 204, 113, 0.7)",
              "rgba(155, 89, 182, 0.7)",
              "rgba(241, 196, 15, 0.7)",
            ],
            borderWidth: 1,
          },
        ],
      };

      new Chart(categoryCtx, {
        type: "doughnut",
        data: categoryData,
        options: {
          responsive: true,
          maintainAspectRatio: false,
        },
      });
    }
  }

  // Add a new task
  function addTask() {
    const text = newTaskInput.value.trim();
    const category = taskCategorySelect.value;
    const priority = taskPrioritySelect.value;
    const dueDate = taskDueDateInput.value;
    const recurrence = taskRecurrenceSelect.value;

    // Get selected tags
    const selectedTags = Array.from(
      document.querySelectorAll(".tag-option.selected")
    ).map((tag) => tag.getAttribute("data-tag"));

    if (text) {
      const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        category: category,
        priority: priority,
        dueDate: dueDate,
        recurrence: recurrence,
        attachment: null,
        tags: selectedTags,
        subtasks: [],
        createdAt: Date.now(),
        order: tasks.length,
      };

      // Handle attachment if any
      if (taskAttachmentInput.files.length > 0) {
        const file = taskAttachmentInput.files[0];
        const reader = new FileReader();

        reader.onload = function (e) {
          newTask.attachment = {
            name: file.name,
            type: file.type,
            url: e.target.result,
          };

          tasks.push(newTask);
          saveToLocalStorage();
          renderTasks();
          updateStats();
          resetTaskForm();
          showNotification("Task added successfully!", "success");
        };

        reader.readAsDataURL(file);
      } else {
        tasks.push(newTask);
        saveToLocalStorage();
        renderTasks();
        updateStats();
        resetTaskForm();
        showNotification("Task added successfully!", "success");
      }
    }
  }

  // Reset task form
  function resetTaskForm() {
    newTaskInput.value = "";
    taskDueDateInput.value = "";
    taskRecurrenceSelect.value = "none";
    taskAttachmentInput.value = "";

    // Clear selected tags
    document.querySelectorAll(".tag-option.selected").forEach((tag) => {
      tag.classList.remove("selected");
    });
  }

  // Add a new category
  function addCategory() {
    const category = newCategoryInput.value.trim().toLowerCase();

    if (category && !categories.includes(category)) {
      categories.push(category);
      saveToLocalStorage();
      renderCategories();
      newCategoryInput.value = "";
      showNotification("Category added successfully!", "success");
    }
  }

  // Delete a category
  function deleteCategory(categoryToDelete) {
    if (["work", "personal", "shopping"].includes(categoryToDelete)) {
      showNotification("Default categories cannot be deleted.", "error");
      return;
    }

    // Check if there are tasks in this category
    const tasksInCategory = tasks.filter(
      (task) => task.category === categoryToDelete
    );
    if (tasksInCategory.length > 0) {
      if (
        !confirm(
          `This category has ${tasksInCategory.length} task(s). Deleting it will move these tasks to "Work" category. Continue?`
        )
      ) {
        return;
      }

      // Move tasks to "Work" category
      tasks.forEach((task) => {
        if (task.category === categoryToDelete) {
          task.category = "work";
        }
      });
    }

    categories = categories.filter((cat) => cat !== categoryToDelete);
    saveToLocalStorage();
    renderCategories();
    renderTasks();
    showNotification("Category deleted successfully!", "success");
  }

  // Add a new tag
  function addTag() {
    const tag = newTagInput.value.trim().toLowerCase();

    if (tag && !tags.includes(tag)) {
      tags.push(tag);
      saveToLocalStorage();
      renderTags();
      newTagInput.value = "";
      showNotification("Tag added successfully!", "success");
    }
  }

  // Toggle task completion
  function toggleTaskCompletion(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      task.completed = !task.completed;

      // Handle recurring tasks
      if (task.completed && task.recurrence !== "none") {
        // Create a new instance of the recurring task
        const newDueDate = calculateNextDueDate(task.dueDate, task.recurrence);
        const newTask = {
          ...task,
          id: Date.now(),
          completed: false,
          dueDate: newDueDate,
          createdAt: Date.now(),
          order: tasks.length,
        };

        tasks.push(newTask);
      }

      saveToLocalStorage();
      renderTasks();
      updateStats();

      if (task.completed) {
        showNotification("Task completed!", "success");
      }
    }
  }

  // Calculate next due date for recurring tasks
  function calculateNextDueDate(currentDueDate, recurrence) {
    if (!currentDueDate) return "";

    const date = new Date(currentDueDate);

    switch (recurrence) {
      case "daily":
        date.setDate(date.getDate() + 1);
        break;
      case "weekly":
        date.setDate(date.getDate() + 7);
        break;
      case "monthly":
        date.setMonth(date.getMonth() + 1);
        break;
    }

    return date.toISOString().split("T")[0];
  }

  // Delete a task (move to trash)
  function deleteTask(taskId) {
    const taskIndex = tasks.findIndex((t) => t.id === taskId);
    if (taskIndex !== -1) {
      const task = tasks[taskIndex];
      tasks.splice(taskIndex, 1);

      // Add to trash
      const trash = JSON.parse(localStorage.getItem("todoTrash") || "[]");
      trash.push({
        ...task,
        deletedAt: Date.now(),
      });
      localStorage.setItem("todoTrash", JSON.stringify(trash));

      saveToLocalStorage();
      renderTasks();
      updateStats();
      showNotification("Task moved to trash", "info");
    }
  }

  // Edit a task
  function editTask(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      // For simplicity, we'll just populate the form with task data
      newTaskInput.value = task.text;
      taskCategorySelect.value = task.category;
      taskPrioritySelect.value = task.priority;
      taskDueDateInput.value = task.dueDate;
      taskRecurrenceSelect.value = task.recurrence;

      // Select tags
      document.querySelectorAll(".tag-option").forEach((tagOption) => {
        if (
          task.tags &&
          task.tags.includes(tagOption.getAttribute("data-tag"))
        ) {
          tagOption.classList.add("selected");
        } else {
          tagOption.classList.remove("selected");
        }
      });

      // Delete the original task
      deleteTask(taskId);

      // Scroll to task input
      newTaskInput.focus();
    }
  }

  // Open subtasks panel for a task
  function openSubtasks(task) {
    currentTaskWithSubtasks = task;
    document.getElementById(
      "subtask-title"
    ).textContent = `Subtasks: ${task.text}`;

    // Render subtasks
    renderSubtasks();

    // Open panel
    subtaskPanel.classList.add("open");
  }

  // Render subtasks
  function renderSubtasks() {
    if (!currentTaskWithSubtasks) return;

    subtaskList.innerHTML = "";

    if (currentTaskWithSubtasks.subtasks.length === 0) {
      subtaskList.innerHTML = '<li class="no-subtasks">No subtasks yet</li>';
      return;
    }

    currentTaskWithSubtasks.subtasks.forEach((subtask) => {
      const li = document.createElement("li");
      li.className = `subtask-item ${subtask.completed ? "completed" : ""}`;

      li.innerHTML = `
                <input type="checkbox" ${
                  subtask.completed ? "checked" : ""
                } data-id="${subtask.id}">
                <span class="subtask-text">${subtask.text}</span>
                <div class="subtask-item-actions">
                    <button class="delete-subtask" data-id="${
                      subtask.id
                    }"><i class="fas fa-trash"></i></button>
                </div>
            `;

      subtaskList.appendChild(li);
    });

    // Add event listeners
    document
      .querySelectorAll('.subtask-item input[type="checkbox"]')
      .forEach((checkbox) => {
        checkbox.addEventListener("change", function () {
          toggleSubtaskCompletion(parseInt(this.getAttribute("data-id")));
        });
      });

    document.querySelectorAll(".delete-subtask").forEach((button) => {
      button.addEventListener("click", function () {
        deleteSubtask(parseInt(this.getAttribute("data-id")));
      });
    });
  }

  // Add a new subtask
  function addSubtask() {
    const text = newSubtaskInput.value.trim();

    if (text && currentTaskWithSubtasks) {
      const newSubtask = {
        id: Date.now(),
        text: text,
        completed: false,
      };

      currentTaskWithSubtasks.subtasks.push(newSubtask);
      saveToLocalStorage();
      renderSubtasks();
      renderTasks(); // Update main task list to show progress
      newSubtaskInput.value = "";
    }
  }

  // Toggle subtask completion
  function toggleSubtaskCompletion(subtaskId) {
    if (!currentTaskWithSubtasks) return;

    const subtask = currentTaskWithSubtasks.subtasks.find(
      (st) => st.id === subtaskId
    );
    if (subtask) {
      subtask.completed = !subtask.completed;
      saveToLocalStorage();
      renderSubtasks();
      renderTasks(); // Update main task list to show progress
    }
  }

  // Delete a subtask
  function deleteSubtask(subtaskId) {
    if (!currentTaskWithSubtasks) return;

    currentTaskWithSubtasks.subtasks = currentTaskWithSubtasks.subtasks.filter(
      (st) => st.id !== subtaskId
    );
    saveToLocalStorage();
    renderSubtasks();
    renderTasks(); // Update main task list to show progress
  }

  // Close subtasks panel
  function closeSubtasksPanel() {
    subtaskPanel.classList.remove("open");
    currentTaskWithSubtasks = null;
  }

  // Render calendar
  function renderCalendar() {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    // Update month and year display
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    calendarMonthYear.textContent = `${monthNames[month]} ${year}`;

    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Clear calendar
    calendarDays.innerHTML = "";

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      const emptyDay = document.createElement("div");
      emptyDay.className = "calendar-day other-month";
      calendarDays.appendChild(emptyDay);
    }

    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayElement = document.createElement("div");
      dayElement.className = "calendar-day";

      // Check if this is today
      const today = new Date();
      if (
        year === today.getFullYear() &&
        month === today.getMonth() &&
        day === today.getDate()
      ) {
        dayElement.classList.add("today");
      }

      // Add day number
      const dayNumber = document.createElement("div");
      dayNumber.className = "calendar-day-number";
      dayNumber.textContent = day;
      dayElement.appendChild(dayNumber);

      // Add tasks for this day
      const dayTasks = document.createElement("div");
      dayTasks.className = "calendar-tasks";

      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        day
      ).padStart(2, "0")}`;
      const tasksForDay = tasks.filter((task) => task.dueDate === dateStr);

      tasksForDay.forEach((task) => {
        const taskElement = document.createElement("div");
        taskElement.className = "calendar-task";
        taskElement.textContent = task.text;
        taskElement.style.backgroundColor = getCategoryColor(task.category);
        dayTasks.appendChild(taskElement);
      });

      dayElement.appendChild(dayTasks);
      calendarDays.appendChild(dayElement);
    }
  }

  // Get color for category
  function getCategoryColor(category) {
    switch (category) {
      case "work":
        return "#3498db";
      case "personal":
        return "#e74c3c";
      case "shopping":
        return "#2ecc71";
      default:
        return "#9b59b6";
    }
  }

  // Navigate to previous month
  function prevMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendar();
  }

  // Navigate to next month
  function nextMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendar();
  }

  // Switch view
  function switchView(view) {
    currentView = view;

    // Update active tab
    viewTabs.forEach((tab) => {
      if (tab.getAttribute("data-view") === view) {
        tab.classList.add("active");
      } else {
        tab.classList.remove("active");
      }
    });

    // Update active pane
    viewPanes.forEach((pane) => {
      if (pane.id === `${view}-view`) {
        pane.classList.add("active");
      } else {
        pane.classList.remove("active");
      }
    });

    // If switching to stats view, update charts
    if (view === "stats") {
      updateCharts();
    }
  }

  // Setup drag and drop for tasks
  function setupDragAndDrop() {
    const taskItems = document.querySelectorAll(".task-list li");

    taskItems.forEach((item) => {
      item.addEventListener("dragstart", function () {
        this.classList.add("dragging");
        dragStartIndex = Array.from(taskItems).indexOf(this);
      });

      item.addEventListener("dragend", function () {
        this.classList.remove("dragging");

        // Update task order in data
        const taskItemsAfterDrag = document.querySelectorAll(".task-list li");
        taskItemsAfterDrag.forEach((item, index) => {
          const taskId = parseInt(item.getAttribute("data-id"));
          const task = tasks.find((t) => t.id === taskId);
          if (task) {
            task.order = index;
          }
        });

        saveToLocalStorage();
      });
    });

    taskList.addEventListener("dragover", function (e) {
      e.preventDefault();
      const afterElement = getDragAfterElement(taskList, e.clientY);
      const draggable = document.querySelector(".dragging");
      if (afterElement == null) {
        taskList.appendChild(draggable);
      } else {
        taskList.insertBefore(draggable, afterElement);
      }
    });
  }

  // Helper function for drag and drop
  function getDragAfterElement(container, y) {
    const draggableElements = [
      ...container.querySelectorAll("li:not(.dragging)"),
    ];

    return draggableElements.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
          return { offset: offset, element: child };
        } else {
          return closest;
        }
      },
      { offset: Number.NEGATIVE_INFINITY }
    ).element;
  }

  // Show notification
  function showNotification(message, type = "info") {
    if (!settings.enableNotifications) return;

    const notification = document.createElement("div");
    notification.className = `notification ${type}`;

    let icon = "info-circle";
    switch (type) {
      case "success":
        icon = "check-circle";
        break;
      case "error":
        icon = "exclamation-circle";
        break;
      case "warning":
        icon = "exclamation-triangle";
        break;
    }

    notification.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;

    notificationContainer.appendChild(notification);

    // Remove notification after 5 seconds
    setTimeout(() => {
      notification.remove();
    }, 5000);

    // Also show browser notification if permitted
    if (type === "error" || type === "warning") {
      showBrowserNotification(message, type);
    }
  }

  // Show browser notification
  function showBrowserNotification(message, type = "info") {
    if (!("Notification" in window)) return;

    if (Notification.permission === "granted") {
      new Notification("To-Do List", {
        body: message,
        icon: "/icon.png",
      });
    }
  }

  // Check for due tasks and show notifications
  function checkDueTasks() {
    if (!settings.enableNotifications) return;

    const now = new Date();
    tasks.forEach((task) => {
      if (task.dueDate && !task.completed) {
        const dueDate = new Date(task.dueDate);
        const diffMs = dueDate - now;
        const diffMins = Math.floor(diffMs / 60000);

        // Check if task is due within the reminder time
        if (diffMins <= settings.reminderTime && diffMins > 0) {
          showNotification(
            `Task "${task.text}" is due in ${diffMins} minutes`,
            "warning"
          );
          showBrowserNotification(
            `Task "${task.text}" is due soon!`,
            "warning"
          );
        }
      }
    });
  }

  // Check and request notification permissions
  function checkPermissions() {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }

  // Export tasks to JSON file
  function exportTasks() {
    const dataStr = JSON.stringify(
      {
        tasks: tasks,
        categories: categories,
        tags: tags,
        settings: settings,
      },
      null,
      2
    );

    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "todo-list-export.json";
    a.click();

    URL.revokeObjectURL(url);
    showNotification("Tasks exported successfully!", "success");
  }

  // Import tasks from JSON file
  function importTasks() {
    importFileInput.click();
  }

  // Handle file import
  function handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const data = JSON.parse(e.target.result);

        if (data.tasks && Array.isArray(data.tasks)) {
          tasks = data.tasks;
        }

        if (data.categories && Array.isArray(data.categories)) {
          categories = data.categories;
        }

        if (data.tags && Array.isArray(data.tags)) {
          tags = data.tags;
        }

        if (data.settings) {
          settings = { ...settings, ...data.settings };
        }

        saveToLocalStorage();
        applySettings();
        renderCategories();
        renderTags();
        renderTasks();
        updateStats();

        showNotification("Tasks imported successfully!", "success");
      } catch (error) {
        showNotification(
          "Error importing tasks. Please check the file format.",
          "error"
        );
      }
    };

    reader.readAsText(file);
    event.target.value = ""; // Reset file input
  }

  // Save to cloud (simulated)
  function saveToCloud() {
    // In a real app, this would connect to a cloud service
    // For now, we'll just simulate the action
    showNotification("Tasks saved to cloud!", "success");
  }

  // Generate shareable link
  function generateShareLink() {
    const dataToShare = {
      tasks: tasks.filter((task) => !task.completed),
      categories: categories,
      tags: tags,
    };

    const encodedData = btoa(JSON.stringify(dataToShare));
    const shareUrl = `${window.location.origin}${window.location.pathname}?shared=${encodedData}`;

    shareLinkInput.value = shareUrl;
    shareModal.style.display = "block";
  }

  // Copy share link to clipboard
  function copyShareLink() {
    shareLinkInput.select();
    document.execCommand("copy");
    showNotification("Link copied to clipboard!", "success");
  }

  // Open trash modal
  function openTrash() {
    const trash = JSON.parse(localStorage.getItem("todoTrash") || "[]");
    const trashList = document.getElementById("trash-list");

    trashList.innerHTML = "";

    if (trash.length === 0) {
      trashList.innerHTML = '<li class="no-trash">Trash is empty</li>';
    } else {
      trash.forEach((item) => {
        const li = document.createElement("li");
        li.className = "trash-item";

        li.innerHTML = `
                    <div class="trash-item-content">
                        <div class="trash-item-text">${item.text}</div>
                        <div class="trash-item-meta">Deleted on ${new Date(
                          item.deletedAt
                        ).toLocaleDateString()}</div>
                    </div>
                    <div class="trash-item-actions">
                        <button class="restore-item" data-id="${
                          item.id
                        }"><i class="fas fa-undo"></i></button>
                        <button class="delete-permanently" data-id="${
                          item.id
                        }"><i class="fas fa-times"></i></button>
                    </div>
                `;

        trashList.appendChild(li);
      });

      // Add event listeners
      document.querySelectorAll(".restore-item").forEach((button) => {
        button.addEventListener("click", function () {
          restoreFromTrash(parseInt(this.getAttribute("data-id")));
        });
      });

      document.querySelectorAll(".delete-permanently").forEach((button) => {
        button.addEventListener("click", function () {
          deletePermanently(parseInt(this.getAttribute("data-id")));
        });
      });
    }

    trashModal.style.display = "block";
  }

  // Restore task from trash
  function restoreFromTrash(taskId) {
    const trash = JSON.parse(localStorage.getItem("todoTrash") || "[]");
    const taskIndex = trash.findIndex((item) => item.id === taskId);

    if (taskIndex !== -1) {
      const task = trash[taskIndex];
      tasks.push({
        ...task,
        order: tasks.length,
      });

      trash.splice(taskIndex, 1);
      localStorage.setItem("todoTrash", JSON.stringify(trash));

      saveToLocalStorage();
      renderTasks();
      updateStats();
      openTrash(); // Refresh trash view
      showNotification("Task restored from trash", "success");
    }
  }

  // Delete task permanently
  function deletePermanently(taskId) {
    const trash = JSON.parse(localStorage.getItem("todoTrash") || "[]");
    const taskIndex = trash.findIndex((item) => item.id === taskId);

    if (taskIndex !== -1) {
      trash.splice(taskIndex, 1);
      localStorage.setItem("todoTrash", JSON.stringify(trash));

      openTrash(); // Refresh trash view
      showNotification("Task permanently deleted", "info");
    }
  }

  // Empty trash
  function emptyTrash() {
    if (
      confirm(
        "Are you sure you want to empty the trash? This action cannot be undone."
      )
    ) {
      localStorage.setItem("todoTrash", JSON.stringify([]));
      openTrash(); // Refresh trash view
      showNotification("Trash emptied", "info");
    }
  }

  // Restore all items from trash
  function restoreAllFromTrash() {
    const trash = JSON.parse(localStorage.getItem("todoTrash") || "[]");

    trash.forEach((item) => {
      tasks.push({
        ...item,
        order: tasks.length,
      });
    });

    localStorage.setItem("todoTrash", JSON.stringify([]));
    saveToLocalStorage();
    renderTasks();
    updateStats();
    openTrash(); // Refresh trash view
    showNotification("All tasks restored from trash", "success");
  }

  // Toggle focus mode
  function toggleFocusMode() {
    document.body.classList.toggle("focus-mode");

    if (document.body.classList.contains("focus-mode")) {
      showNotification("Focus mode enabled", "info");
    } else {
      showNotification("Focus mode disabled", "info");
    }
  }

  // Open settings modal
  function openSettings() {
    // Populate settings form
    document.getElementById("theme-select").value = settings.theme;
    document.getElementById("font-size").value = settings.fontSize;
    document.getElementById("accent-color").value = settings.accentColor;
    document.getElementById("density").value = settings.density;
    document.getElementById("enable-notifications").checked =
      settings.enableNotifications;
    document.getElementById("reminder-time").value = settings.reminderTime;
    document.getElementById("daily-digest").checked = settings.dailyDigest;
    document.getElementById("weekly-report").checked = settings.weeklyReport;
    document.getElementById("auto-backup").checked = settings.autoBackup;
    document.getElementById("backup-frequency").value =
      settings.backupFrequency;

    settingsModal.style.display = "block";
  }

  // Save settings
  function saveSettings() {
    settings.theme = document.getElementById("theme-select").value;
    settings.fontSize = document.getElementById("font-size").value;
    settings.accentColor = document.getElementById("accent-color").value;
    settings.density = document.getElementById("density").value;
    settings.enableNotifications = document.getElementById(
      "enable-notifications"
    ).checked;
    settings.reminderTime = parseInt(
      document.getElementById("reminder-time").value
    );
    settings.dailyDigest = document.getElementById("daily-digest").checked;
    settings.weeklyReport = document.getElementById("weekly-report").checked;
    settings.autoBackup = document.getElementById("auto-backup").checked;
    settings.backupFrequency =
      document.getElementById("backup-frequency").value;

    saveToLocalStorage();
    applySettings();
    settingsModal.style.display = "none";
    showNotification("Settings saved successfully!", "success");
  }

  // Reset settings to defaults
  function resetSettings() {
    if (confirm("Are you sure you want to reset all settings to defaults?")) {
      settings = {
        theme: "light",
        fontSize: "medium",
        accentColor: "#3498db",
        density: "compact",
        enableNotifications: true,
        reminderTime: 30,
        dailyDigest: true,
        weeklyReport: false,
        autoBackup: false,
        backupFrequency: "weekly",
      };

      saveToLocalStorage();
      applySettings();
      settingsModal.style.display = "none";
      showNotification("Settings reset to defaults", "info");
    }
  }

  // Switch settings tab
  function switchSettingsTab(tabName) {
    document.querySelectorAll(".settings-tab").forEach((tab) => {
      if (tab.getAttribute("data-tab") === tabName) {
        tab.classList.add("active");
      } else {
        tab.classList.remove("active");
      }
    });

    document.querySelectorAll(".settings-pane").forEach((pane) => {
      if (pane.id === `${tabName}-pane`) {
        pane.classList.add("active");
      } else {
        pane.classList.remove("active");
      }
    });
  }

  // Setup keyboard shortcuts
  function setupKeyboardShortcuts() {
    document.addEventListener("keydown", function (e) {
      // Ignore if user is typing in an input
      if (
        e.target.tagName === "INPUT" ||
        e.target.tagName === "TEXTAREA" ||
        e.target.isContentEditable
      ) {
        return;
      }

      // Global shortcuts
      switch (e.key) {
        case "a":
        case "A":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            newTaskInput.focus();
          }
          break;
        case "/":
          e.preventDefault();
          searchInput.focus();
          break;
        case "f":
        case "F":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Browser find functionality
          } else {
            e.preventDefault();
            toggleFocusMode();
          }
          break;
        case "?":
          e.preventDefault();
          shortcutsModal.style.display = "block";
          break;
        case "Escape":
          // Close any open modals
          document.querySelectorAll(".modal").forEach((modal) => {
            modal.style.display = "none";
          });
          closeSubtasksPanel();
          break;
      }

      // Ctrl/Cmd + S for save to cloud
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        saveToCloud();
      }
    });
  }

  // Open keyboard shortcuts help
  function openShortcutsHelp() {
    shortcutsModal.style.display = "block";
  }

  // Set up event listeners
  function setupEventListeners() {
    // Add task
    addTaskBtn.addEventListener("click", addTask);
    newTaskInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") addTask();
    });

    // Add category
    addCategoryBtn.addEventListener("click", addCategory);
    newCategoryInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") addCategory();
    });

    // Add tag
    addTagBtn.addEventListener("click", addTag);
    newTagInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") addTag();
    });

    // Tag selector
    tagSelectorBtn.addEventListener("click", function () {
      tagOptions.classList.toggle("show");
    });

    // Close tag selector when clicking outside
    document.addEventListener("click", function (e) {
      if (
        !tagSelectorBtn.contains(e.target) &&
        !tagOptions.contains(e.target)
      ) {
        tagOptions.classList.remove("show");
      }
    });

    // Search
    searchInput.addEventListener("input", function () {
      currentSearchTerm = this.value;
      renderTasks();
    });

    // Sort
    sortSelect.addEventListener("change", function () {
      currentSortOption = this.value;
      renderTasks();
    });

    // Filter by tag
    filterTagSelect.addEventListener("change", function () {
      activeTagFilter = this.value;
      // Clear selected tags in tag container
      document.querySelectorAll(".tag.selected").forEach((tag) => {
        tag.classList.remove("selected");
      });
      renderTasks();
    });

    // Theme toggle
    themeBtn.addEventListener("click", toggleTheme);

    // Export/Import
    exportBtn.addEventListener("click", exportTasks);
    importBtn.addEventListener("click", importTasks);
    importFileInput.addEventListener("change", handleFileImport);

    // Cloud save
    cloudSaveBtn.addEventListener("click", saveToCloud);

    // Share
    shareBtn.addEventListener("click", generateShareLink);

    // Copy link
    copyLinkBtn.addEventListener("click", copyShareLink);

    // Close modals
    closeModal.forEach((closeBtn) => {
      closeBtn.addEventListener("click", function () {
        this.closest(".modal").style.display = "none";
      });
    });

    // Close modal when clicking outside
    window.addEventListener("click", function (event) {
      if (event.target.classList.contains("modal")) {
        event.target.style.display = "none";
      }
    });

    // Task completion and deletion (delegated events)
    taskList.addEventListener("click", function (e) {
      if (e.target.type === "checkbox") {
        const taskId = parseInt(e.target.getAttribute("data-id"));
        toggleTaskCompletion(taskId);
      }

      if (
        e.target.classList.contains("delete-task") ||
        e.target.parentElement.classList.contains("delete-task")
      ) {
        const taskId = parseInt(
          e.target.getAttribute("data-id") ||
            e.target.parentElement.getAttribute("data-id")
        );
        deleteTask(taskId);
      }
    });

    // View tabs
    viewTabs.forEach((tab) => {
      tab.addEventListener("click", function () {
        switchView(this.getAttribute("data-view"));
      });
    });

    // Calendar navigation
    prevMonthBtn.addEventListener("click", prevMonth);
    nextMonthBtn.addEventListener("click", nextMonth);

    // Subtasks
    closeSubtaskPanel.addEventListener("click", closeSubtasksPanel);
    addSubtaskBtn.addEventListener("click", addSubtask);
    newSubtaskInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") addSubtask();
    });

    // Trash
    trashBtn.addEventListener("click", openTrash);
    document
      .getElementById("empty-trash-btn")
      .addEventListener("click", emptyTrash);
    document
      .getElementById("restore-all-btn")
      .addEventListener("click", restoreAllFromTrash);

    // Focus mode
    focusModeBtn.addEventListener("click", toggleFocusMode);

    // Settings
    settingsBtn.addEventListener("click", openSettings);
    document
      .getElementById("save-settings")
      .addEventListener("click", saveSettings);
    document
      .getElementById("reset-settings")
      .addEventListener("click", resetSettings);

    // Settings tabs
    document.querySelectorAll(".settings-tab").forEach((tab) => {
      tab.addEventListener("click", function () {
        switchSettingsTab(this.getAttribute("data-tab"));
      });
    });

    // Backup actions
    document
      .getElementById("backup-now-btn")
      .addEventListener("click", saveToCloud);
    document
      .getElementById("restore-backup-btn")
      .addEventListener("click", importTasks);

    // Keyboard shortcuts help
    document
      .querySelector(".keyboard-shortcuts-hint")
      .addEventListener("click", openShortcutsHelp);
  }

  // Initialize the application
  init();
});
