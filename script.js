const STORAGE_KEY = "personal-productivity-tracker-v1";

const readSavedState = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (error) {
    console.warn("Could not read saved planner data:", error);
    return {};
  }
};

const savedState = readSavedState();
const tasks = Array.isArray(savedState.tasks) ? savedState.tasks : [];
const blocks = Array.isArray(savedState.blocks) ? savedState.blocks : [];

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const blockForm = document.getElementById("blockForm");
const timeline = document.getElementById("timeline");
const focusScore = document.getElementById("focusScore");
const focusHelp = document.getElementById("focusHelp");
const deepWork = document.getElementById("deepWork");
const recovery = document.getElementById("recovery");
const intentions = document.getElementById("intentions");
const saveReflection = document.getElementById("saveReflection");
const saveStatus = document.getElementById("saveStatus");
const sampleDay = document.getElementById("sampleDay");
const newDay = document.getElementById("newDay");

const reflectionFields = {
  wins: document.getElementById("wins"),
  stuck: document.getElementById("stuck"),
  next: document.getElementById("next"),
};

const savedReflection = savedState.reflection || {};
Object.entries(reflectionFields).forEach(([key, field]) => {
  field.value = typeof savedReflection[key] === "string" ? savedReflection[key] : "";
});

const persistState = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      tasks,
      blocks,
      reflection: Object.fromEntries(
        Object.entries(reflectionFields).map(([key, field]) => [key, field.value])
      ),
    }));
    return true;
  } catch (error) {
    console.error("Could not save planner data:", error);
    return false;
  }
};

const setSaveStatus = (message) => {
  saveStatus.textContent = message;
};

const formatMinutes = (minutes) => {
  const safeMinutes = Math.max(0, Number(minutes) || 0);
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  if (!hours) return `${mins}m`;
  if (!mins) return `${hours}h`;
  return `${hours}h ${mins}m`;
};

const createTag = (text, className = "") => {
  const tag = document.createElement("span");
  tag.className = `tag ${className}`.trim();
  tag.textContent = text;
  return tag;
};

const createEmptyState = (message) => {
  const empty = document.createElement("p");
  empty.className = "empty-state";
  empty.textContent = message;
  return empty;
};

const renderTasks = () => {
  taskList.replaceChildren();
  if (!tasks.length) {
    taskList.append(createEmptyState("No tasks yet. Add one above to get started."));
  }

  tasks.forEach((task, index) => {
    const item = document.createElement("div");
    item.className = "task-item";
    item.setAttribute("aria-label", `Task: ${task.title}`);

    const meta = document.createElement("div");
    meta.className = "task-meta";
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;

    const tags = document.createElement("div");
    tags.className = "tags";
    tags.append(
      createTag(formatMinutes(task.minutes)),
      createTag(`${task.energy} energy`, task.energy),
      createTag(`P${task.priority}`, `priority-${task.priority}`)
    );
    meta.append(title, tags);

    const actions = document.createElement("div");
    actions.className = "actions";
    const doneBtn = document.createElement("button");
    doneBtn.className = "ghost";
    doneBtn.type = "button";
    doneBtn.textContent = task.done ? "Undo" : "Done";
    doneBtn.setAttribute("aria-label", `${task.done ? "Mark incomplete" : "Mark complete"}: ${task.title}`);
    doneBtn.addEventListener("click", () => {
      task.done = !task.done;
      renderTasks();
      updateStats();
    });

    const removeBtn = document.createElement("button");
    removeBtn.className = "solid";
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", `Remove task: ${task.title}`);
    removeBtn.addEventListener("click", () => {
      tasks.splice(index, 1);
      renderTasks();
      updateStats();
    });

    actions.append(doneBtn, removeBtn);
    if (task.done) {
      item.classList.add("is-complete");
      title.classList.add("is-complete");
    }
    item.append(meta, actions);
    taskList.append(item);
  });

  if (!persistState()) setSaveStatus("Storage unavailable — changes may not be saved.");
};

const renderBlocks = () => {
  timeline.replaceChildren();
  if (!blocks.length) {
    timeline.append(createEmptyState("No time blocks yet. Plan a focus session or a break."));
  }

  blocks.forEach((block, index) => {
    const item = document.createElement("div");
    item.className = `block-item ${block.type}`.trim();
    const meta = document.createElement("div");
    meta.className = "block-meta";
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = block.title;
    const tags = document.createElement("div");
    tags.className = "tags";
    tags.append(createTag(formatMinutes(block.minutes)), createTag(block.type));
    meta.append(title, tags);

    const actions = document.createElement("div");
    actions.className = "actions";
    const removeBtn = document.createElement("button");
    removeBtn.className = "solid";
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", `Remove time block: ${block.title}`);
    removeBtn.addEventListener("click", () => {
      blocks.splice(index, 1);
      renderBlocks();
      updateStats();
    });
    actions.append(removeBtn);
    item.append(meta, actions);
    timeline.append(item);
  });

  if (!persistState()) setSaveStatus("Storage unavailable — changes may not be saved.");
};

const updateStats = () => {
  const plannedMinutes = tasks.reduce((sum, task) => sum + task.minutes, 0);
  const doneMinutes = tasks.reduce((sum, task) => sum + (task.done ? task.minutes : 0), 0);
  const deepMinutes = blocks.filter((block) => block.type === "focus")
    .reduce((sum, block) => sum + block.minutes, 0);
  const recoveryMinutes = blocks.filter((block) => block.type === "recovery")
    .reduce((sum, block) => sum + block.minutes, 0);
  const weightedPlanned = tasks.reduce((sum, task) => sum + task.minutes * ({high:1,medium:.7,low:.4}[task.energy] || 0), 0);
  const weightedDone = tasks.reduce((sum, task) => sum + (task.done ? task.minutes * ({high:1,medium:.7,low:.4}[task.energy] || 0) : 0), 0);
  const score = weightedPlanned ? Math.round(weightedDone / weightedPlanned * 100) : 0;

  focusScore.textContent = score;
  intentions.textContent = tasks.length;
  deepWork.textContent = `${(deepMinutes / 60).toFixed(1)}h`;
  recovery.textContent = `${(recoveryMinutes / 60).toFixed(1)}h`;

  if (!tasks.length) focusHelp.textContent = "Plan tasks to calculate.";
  else if (doneMinutes === plannedMinutes) focusHelp.textContent = "All tasks done. Nice.";
  else focusHelp.textContent = `${formatMinutes(doneMinutes)} completed today.`;
};

const addTask = (task) => {
  tasks.push(task);
  renderTasks();
  updateStats();
};

const addBlock = (block) => {
  blocks.push(block);
  renderBlocks();
  updateStats();
};

const hasPlan = () => tasks.length > 0 || blocks.length > 0;

const resetDay = () => {
  if (hasPlan() && !window.confirm("Start a new day? This clears the current tasks and time blocks. Your saved reflection will stay.")) return;
  tasks.splice(0, tasks.length);
  blocks.splice(0, blocks.length);
  renderTasks();
  renderBlocks();
  updateStats();
  setSaveStatus("New day started. Your reflection was kept.");
};

const loadSample = () => {
  if (hasPlan() && !window.confirm("Load the sample day? This replaces your current tasks and time blocks.")) return;
  tasks.splice(0, tasks.length);
  blocks.splice(0, blocks.length);
  addTask({title:"Plan the day's priorities",minutes:30,energy:"high",priority:"1",done:true});
  addTask({title:"Focused learning session",minutes:90,energy:"high",priority:"1",done:false});
  addTask({title:"Review notes and follow-ups",minutes:30,energy:"medium",priority:"2",done:false});
  addBlock({title:"Deep work session",minutes:90,type:"focus"});
  addBlock({title:"Lunch and reset",minutes:45,type:"recovery"});
  addBlock({title:"Team or class meeting",minutes:30,type:"meeting"});
  updateStats();
  setSaveStatus("Sample day loaded. Add your own details anytime.");
};

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(taskForm);
  const title = String(data.get("taskTitle") || "").trim();
  const minutes = Number(data.get("taskDuration"));
  if (!title || !Number.isFinite(minutes) || minutes < 10) return;
  addTask({title,minutes,energy:data.get("taskEnergy"),priority:data.get("taskPriority"),done:false});
  taskForm.reset();
  taskForm.querySelector("#taskTitle").focus();
});

blockForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(blockForm);
  const title = String(data.get("blockTitle") || "").trim();
  const minutes = Number(data.get("blockDuration"));
  if (!title || !Number.isFinite(minutes) || minutes < 10) return;
  addBlock({title,minutes,type:data.get("blockType")});
  blockForm.reset();
  blockForm.querySelector("#blockTitle").focus();
});

saveReflection.addEventListener("click", () => {
  const hasReflection = Object.values(reflectionFields).some((field) => field.value.trim());
  if (!persistState()) {
    setSaveStatus("Could not save. Check your browser storage settings.");
    return;
  }
  setSaveStatus(hasReflection ? `Saved at ${new Date().toLocaleTimeString()}.` : "Reflection cleared and saved.");
});

sampleDay.addEventListener("click", loadSample);
newDay.addEventListener("click", resetDay);

renderTasks();
renderBlocks();
updateStats();
if (savedState.tasks || savedState.blocks || savedState.reflection) {
  setSaveStatus("Your last saved day was restored on this browser.");
}
