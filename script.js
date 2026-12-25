const form = document.getElementById("form");
const input = document.getElementById("input");
const listElement = document.getElementById("listElement");
const counter = document.getElementById("counter");

// Load saved lists, or start with the default ones
let lists = JSON.parse(localStorage.getItem("lists")) || [
  { name: "📝 To do", items: [] },
  { name: "🛒 Shopping", items: [] },
  { name: "📍 Places to visit", items: [] },
  { name: "🎬 Movies to watch", items: [] }
];
let active = 0;

// Active filter: null means "show all"
let filter = null;
const filterButtons = document.querySelectorAll("[data-filter]");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    // Clicking the same filter again turns it off
    filter = filter === button.dataset.filter ? null : button.dataset.filter;
    filterButtons.forEach(p => p.setAttribute("aria-pressed", p.dataset.filter === filter));
    render();
  });
});

function save() {
  localStorage.setItem("lists", JSON.stringify(lists));
}

function showTabs() {
  const tabs = document.getElementById("tabs");
  tabs.innerHTML = "";
  lists.forEach((list, i) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = list.name;
    tab.setAttribute("aria-pressed", i === active);
    tab.addEventListener("click", () => {
      active = i;
      render();
    });
    tabs.append(tab);
  });
}

function render() {
  const items = lists[active].items;
  showTabs();
  document.getElementById("title").textContent = lists[active].name;
  document.getElementById("delete-list").hidden = lists.length === 1;
  listElement.innerHTML = "";

  items.forEach((item, index) => {
    if (filter === "todo" && item.done) return;
    if (filter === "completed" && !item.done) return;

    const row = document.createElement("li");
    if (item.done) row.className = "done";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.setAttribute("aria-label", "Done: " + item.text);
    checkbox.addEventListener("change", () => {
      item.done = checkbox.checked;
      save();
      render();
    });

    const text = document.createElement("span");
    text.textContent = item.text;

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      items.splice(index, 1);
      save();
      render();
    });

    row.append(checkbox, text, remove);
    listElement.append(row);
  });

  const left = items.filter(item => !item.done).length;
  if (items.length === 0) counter.textContent = "This list is empty: add your first item.";
  else if (left === 0) counter.textContent = "All done!";
  else counter.textContent = "Left to do: " + left;
}

form.addEventListener("submit", event => {
  event.preventDefault(); // stop the page from reloading
  const text = input.value.trim();
  if (!text) return;
  lists[active].items.push({ text: text, done: false });
  input.value = "";
  save();
  render();
});

document.getElementById("new-list").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("list-name").value.trim();
  if (!name) return;
  lists.push({ name: name, items: [] });
  active = lists.length - 1;
  event.target.reset();
  save();
  render();
});

// First click asks to confirm, second click deletes
const deleteList = document.getElementById("delete-list");
deleteList.addEventListener("click", () => {
  if (deleteList.textContent === "Delete list") {
    deleteList.textContent = "Are you sure?";
    setTimeout(() => deleteList.textContent = "Delete list", 3000);
    return;
  }
  deleteList.textContent = "Delete list";
  lists.splice(active, 1);
  active = 0;
  save();
  render();
});

render();
