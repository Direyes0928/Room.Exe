// original 2026-01-29
const canvas = document.getElementById("roomCanvas");

// new 2026-01-29
let currentRoom = null;
let draggedEl = null;
let offsetX = 0;
let offsetY = 0;
let currentItemIndex = null;

// new 2026-01-29
const STORAGE_KEY = "roomexe-room";

// new 2026-01-29
const params = new URLSearchParams(window.location.search);
const roomId = params.get("room");

// new 2026-01-29
const editRoomBtn = document.getElementById("editRoomBtn");
const editPanel = document.getElementById("editPanel");
const themeSelect = document.getElementById("themeSelect");
const wallpaperSelect = document.getElementById("wallpaperSelect");

// new 2026-01-29
const addTextBtn = document.getElementById("addTextBtn");
const fontSelect = document.getElementById("fontSelect");
const textColorSelect = document.getElementById("textColorSelect");

// new 2026-01-29
const addTextModal = document.getElementById("addTextModal");
const textInput = document.getElementById("textInput");
const addTextOk = document.getElementById("addTextOk");
const addTextCancel = document.getElementById("addTextCancel");

// new 2026-01-29
let originalAddTextOk;

// new 2026-01-29
const itemMenuModal = document.getElementById("itemMenuModal");
const itemMenuOptions = document.getElementById("itemMenuOptions");
const itemMenuClose = document.getElementById("itemMenuClose");

// toggle edit panel
if (editRoomBtn) {
  editRoomBtn.onclick = () => {
    if (editPanel) editPanel.classList.toggle("hidden");
  };
}

// hide edit UI when viewing other people's rooms
if (roomId) {
  if (editRoomBtn) editRoomBtn.style.display = "none";
  if (editPanel) editPanel.style.display = "none";
}


// decide which room to load
if (roomId) {
  // viewing another room
  fetch("data/demo-rooms.json")
    .then(res => res.json())
    .then(data => {
      currentRoom = data.rooms.find(r => r.id === roomId);
      // new 2026-01-29 (SAFE)
      if (currentRoom) {
        if (!currentRoom.theme) currentRoom.theme = "neon";
        if (!currentRoom.wallpaper) currentRoom.wallpaper = "none";
        if (!currentRoom.wallpaperImage) currentRoom.wallpaperImage = "";
      }
      renderRoom(currentRoom);
    });
} else {
  // viewing MY room
  const savedRoom = localStorage.getItem(STORAGE_KEY);


  if (savedRoom) {
    currentRoom = JSON.parse(savedRoom);
    // new 2026-01-29 (SAFE)
    if (currentRoom) {
      if (!currentRoom.theme) currentRoom.theme = "neon";
      if (!currentRoom.wallpaper) currentRoom.wallpaper = "none";
      if (!currentRoom.wallpaperImage) currentRoom.wallpaperImage = "";
    }
    renderRoom(currentRoom);
  } else {
    fetch("data/demo-rooms.json")
      .then(res => res.json())
      .then(data => {
        currentRoom = data.rooms[0];
        // new 2026-01-29 (SAFE)
        if (currentRoom) {
          if (!currentRoom.theme) currentRoom.theme = "neon";
          if (!currentRoom.wallpaper) currentRoom.wallpaper = "none";
          if (!currentRoom.wallpaperImage) currentRoom.wallpaperImage = "";
        }
        renderRoom(currentRoom);
      });
  }
}

// new 2026-01-29 — next room bar for public rooms
const nextRoomBtn = document.getElementById("nextRoomBtn");
const nextRoomBar = document.getElementById("nextRoomBar");
const roomTitle = document.getElementById("roomTitle");

if (roomId) {
  // viewing public room
  if (nextRoomBar) nextRoomBar.style.display = "flex";
  if (roomTitle) roomTitle.textContent = "Room";

  fetch("data/demo-rooms.json")
    .then(res => res.json())
    .then(data => {
      if (!nextRoomBtn) return;
      nextRoomBtn.onclick = () => {
        const rooms = data.rooms.filter(r => r.id !== roomId);
        const randomIndex = Math.floor(Math.random() * rooms.length);
        const randomRoom = rooms[randomIndex];
        window.location.href = "room.html?room=" + randomRoom.id;
      };
    });
}

// new 2026-01-29 — per-room notes when viewing a public room
const noteBar = document.getElementById("noteBar");
const noteList = document.getElementById("noteList");
const sendNoteBtn = document.getElementById("sendNoteBtn");
const noteInput = document.getElementById("noteInput");

if (roomId) {
  if (noteBar) noteBar.style.display = "flex";

  const NOTE_KEY = "roomexe-notes-" + roomId;

  function loadNotes() {
    const saved = localStorage.getItem(NOTE_KEY);
    if (!saved) return;

    const notes = JSON.parse(saved);
    if (!noteList) return;
    noteList.innerHTML = "";

    notes.forEach(text => {
      const div = document.createElement("div");
      div.className = "note";
      div.textContent = text;
      noteList.appendChild(div);
    });
  }

  if (sendNoteBtn && noteInput) {
    sendNoteBtn.onclick = () => {
      const text = noteInput.value.trim();
      if (!text) return;

      let notes = [];
      const saved = localStorage.getItem(NOTE_KEY);
      if (saved) notes = JSON.parse(saved);

      notes.push(text);
      localStorage.setItem(NOTE_KEY, JSON.stringify(notes));

      noteInput.value = "";
      loadNotes();
    };
  }

  loadNotes();
}

  // new 2026-01-29 (ULTRA SAFE)
  function applyRoomStyle(room) {
    if (!canvas || !room) return;


    canvas.className = "room";


    if (room.theme) {
      canvas.classList.add("theme-" + room.theme);
    }


    if (room.wallpaper && room.wallpaper !== "none" && room.wallpaper !== "custom") {
      canvas.classList.add("wallpaper-" + room.wallpaper);
      canvas.style.backgroundImage = "";
    }


    if (room.wallpaper === "custom" && room.wallpaperImage) {
      canvas.classList.add("wallpaper-custom");
      canvas.style.backgroundImage = `url(${room.wallpaperImage})`;
    }


    if (typeof themeSelect !== "undefined" && themeSelect) {
      themeSelect.value = room.theme || "neon";
    }


    if (typeof wallpaperSelect !== "undefined" && wallpaperSelect) {
      wallpaperSelect.value = room.wallpaper || "none";
    }
  }

  // original 2026-01-29
  function renderRoom(room) {
    applyRoomStyle(room);
  canvas.innerHTML = "";

  room.objects.forEach((obj, index) => {
    const el = document.createElement("div");
    el.classList.add("room-object", obj.type);
    el.style.left = obj.x + "px";
    el.style.top = obj.y + "px";

    // new 2026-01-29
    el.dataset.index = index;
    el.style.backgroundColor = obj.containerColor || "";

    if (obj.type === "note") {
      el.textContent = obj.text;
    }

    if (obj.type === "poster") {
      const img = document.createElement("img");
      img.src = obj.src;

      // new 2026-01-29
      img.draggable = false;

      el.appendChild(img);
    }

    if (obj.type === "song") {
      el.textContent = "🎵 " + obj.label;
      el.onclick = () => window.open(obj.url, "_blank");
    }

    // new 2026-01-29
    if (obj.type === "text") {
      el.textContent = obj.text;
      el.contentEditable = true;
      el.classList.add("text-object", "font-" + (obj.font || "mono"));
      el.style.color = obj.color || "white";

      if (obj.text.startsWith('http')) {
        el.onclick = () => window.open(obj.text, "_blank");
        el.style.cursor = "pointer";
      } else {
        el.onclick = null;
        // keep cursor grab from CSS
      }

      el.oninput = () => {
        currentRoom.objects[index].text = el.textContent;
        saveRoom();
      };
    }

    // new 2026-01-29
    el.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      currentItemIndex = index;
      showItemMenu(obj);
    });

    // new 2026-01-29
    // only allow dragging when viewing your own room (no roomId in URL)
    if (!roomId) {
      el.addEventListener("mousedown", startDrag);
    }

    canvas.appendChild(el);
  });
}

// new 2026-01-29
function startDrag(e) {
  e.preventDefault(); // stops text/image drag

  draggedEl = e.currentTarget;

  const rect = draggedEl.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();

  offsetX = e.clientX - rect.left;
  offsetY = e.clientY - rect.top;

  document.addEventListener("mousemove", onDrag);
  document.addEventListener("mouseup", stopDrag);
}

// new 2026-01-29
function onDrag(e) {
  if (!draggedEl) return;

  const canvasRect = canvas.getBoundingClientRect();

  let x = e.clientX - canvasRect.left - offsetX;
  let y = e.clientY - canvasRect.top - offsetY;

  // new 2026-01-29 — keep inside room
  x = Math.max(0, Math.min(x, canvas.clientWidth - draggedEl.offsetWidth));
  y = Math.max(0, Math.min(y, canvas.clientHeight - draggedEl.offsetHeight));

  draggedEl.style.left = x + "px";
  draggedEl.style.top = y + "px";
}

// new 2026-01-29
function stopDrag() {
  if (!draggedEl) return;

  const index = draggedEl.dataset.index;

  currentRoom.objects[index].x = parseInt(draggedEl.style.left);
  currentRoom.objects[index].y = parseInt(draggedEl.style.top);

  saveRoom();

  draggedEl = null;

  document.removeEventListener("mousemove", onDrag);
  document.removeEventListener("mouseup", stopDrag);
}

// new 2026-01-29
function saveRoom() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(currentRoom));
}
// new 2026-01-29 — guarded button handlers
const addNoteBtn = document.getElementById("addNoteBtn");
if (addNoteBtn) {
  addNoteBtn.onclick = () => {
    const text = prompt("Note text?");
    if (!text) return;

    currentRoom.objects.push({
      type: "note",
      text: text,
      x: 40,
      y: 40
    });

    saveRoom();
    renderRoom(currentRoom);
  };
}

const addPosterBtn = document.getElementById("addPosterBtn");
if (addPosterBtn) {
  addPosterBtn.onclick = () => {
    const url = prompt("Image URL?");
    if (!url) return;

    currentRoom.objects.push({
      type: "poster",
      src: url,
      x: 80,
      y: 80
    });

    saveRoom();
    renderRoom(currentRoom);
  };
}

const addSongBtn = document.getElementById("addSongBtn");
if (addSongBtn) {
  addSongBtn.onclick = () => {
    const label = prompt("Song label?");
    const url = prompt("Song link?");
    if (!label || !url) return;

    currentRoom.objects.push({
      type: "song",
      label: label,
      url: url,
      x: 120,
      y: 120
    });

    saveRoom();
    renderRoom(currentRoom);
  };
}

// new 2026-01-29 — theme & wallpaper selectors (guarded)
if (themeSelect && wallpaperSelect) {
  themeSelect.onchange = () => {
    if (!currentRoom) return;
    currentRoom.theme = themeSelect.value;
    saveRoom();
    renderRoom(currentRoom);
  };

  wallpaperSelect.onchange = () => {
    if (!currentRoom) return;
    currentRoom.wallpaper = wallpaperSelect.value;
    saveRoom();
    renderRoom(currentRoom);
  };
}

// new 2026-01-29 (SAFE)
const wallpaperUpload = document.getElementById("wallpaperUpload");


if (wallpaperUpload) {
  wallpaperUpload.onchange = (e) => {
    if (!currentRoom) return;


    const file = e.target.files[0];
    if (!file) return;


    const reader = new FileReader();


    reader.onload = () => {
      if (!currentRoom) return;


      currentRoom.wallpaper = "custom";
      currentRoom.wallpaperImage = reader.result;
      saveRoom();
      renderRoom(currentRoom);
    };


    reader.readAsDataURL(file);
  };
}

// new 2026-01-29
if (addTextBtn) {
  addTextBtn.onclick = () => {
    if (!currentRoom) return;
    if (addTextModal) addTextModal.classList.remove("hidden");
    if (textInput) textInput.focus();
  };
}

// new 2026-01-29
function addNewText() {
  if (!currentRoom) return;
  const text = textInput ? textInput.value.trim() : "";
  if (!text) return;

  const newText = {
    type: "text",
    text: text,
    x: 120,
    y: 120,
    font: fontSelect ? fontSelect.value : "mono",
    color: textColorSelect ? textColorSelect.value : "white"
  };

  currentRoom.objects.push(newText);
  saveRoom();
  renderRoom(currentRoom);
  if (addTextModal) addTextModal.classList.add("hidden");
  if (textInput) textInput.value = "";
}

// new 2026-01-29
if (addTextOk) {
  originalAddTextOk = addNewText;
  addTextOk.onclick = addNewText;
}

// new 2026-01-29
if (addTextCancel) {
  addTextCancel.onclick = () => {
    if (addTextModal) addTextModal.classList.add("hidden");
    if (textInput) textInput.value = "";
  };
}

// new 2026-01-29
function showItemMenu(obj) {
  if (!itemMenuOptions) return;
  itemMenuOptions.innerHTML = "";

  // common options
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete Item";
  deleteBtn.onclick = () => {
    if (currentItemIndex !== null) {
      currentRoom.objects.splice(currentItemIndex, 1);
      saveRoom();
      renderRoom(currentRoom);
    }
    if (itemMenuModal) itemMenuModal.classList.add("hidden");
  };
  itemMenuOptions.appendChild(deleteBtn);

  const colorBtn = document.createElement("button");
  colorBtn.textContent = "Change Container Color";
  colorBtn.onclick = () => {
    const color = prompt("Enter color (e.g., red, #ff0000):", obj.containerColor || "");
    if (color) {
      currentRoom.objects[currentItemIndex].containerColor = color;
      saveRoom();
      renderRoom(currentRoom);
    }
    if (itemMenuModal) itemMenuModal.classList.add("hidden");
  };
  itemMenuOptions.appendChild(colorBtn);

  if (obj.type === "text") {
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit Text";
    editBtn.onclick = () => {
      if (textInput) textInput.value = obj.text;
      if (addTextModal) addTextModal.classList.remove("hidden");
      if (textInput) textInput.focus();
      if (addTextOk) {
        addTextOk.textContent = "Save";
        addTextOk.onclick = () => {
          const text = textInput ? textInput.value.trim() : "";
          if (text) {
            currentRoom.objects[currentItemIndex].text = text;
            saveRoom();
            renderRoom(currentRoom);
          }
          if (addTextModal) addTextModal.classList.add("hidden");
          if (textInput) textInput.value = "";
          addTextOk.textContent = "Add";
          addTextOk.onclick = originalAddTextOk;
        };
      }
      if (itemMenuModal) itemMenuModal.classList.add("hidden");
    };
    itemMenuOptions.appendChild(editBtn);
  } else if (obj.type === "poster") {
    const changeBtn = document.createElement("button");
    changeBtn.textContent = "Change Image";
    changeBtn.onclick = () => {
      const url = prompt("New image URL:", obj.src);
      if (url) {
        currentRoom.objects[currentItemIndex].src = url;
        saveRoom();
        renderRoom(currentRoom);
      }
      if (itemMenuModal) itemMenuModal.classList.add("hidden");
    };
    itemMenuOptions.appendChild(changeBtn);
  } else if (obj.type === "note") {
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit Note";
    editBtn.onclick = () => {
      const text = prompt("Edit note:", obj.text);
      if (text !== null) {
        currentRoom.objects[currentItemIndex].text = text;
        saveRoom();
        renderRoom(currentRoom);
      }
      if (itemMenuModal) itemMenuModal.classList.add("hidden");
    };
    itemMenuOptions.appendChild(editBtn);
  } else if (obj.type === "song") {
    const editLabelBtn = document.createElement("button");
    editLabelBtn.textContent = "Edit Label";
    editLabelBtn.onclick = () => {
      const label = prompt("Edit label:", obj.label);
      if (label) {
        currentRoom.objects[currentItemIndex].label = label;
        saveRoom();
        renderRoom(currentRoom);
      }
      if (itemMenuModal) itemMenuModal.classList.add("hidden");
    };
    itemMenuOptions.appendChild(editLabelBtn);

    const editUrlBtn = document.createElement("button");
    editUrlBtn.textContent = "Edit URL";
    editUrlBtn.onclick = () => {
      const url = prompt("Edit URL:", obj.url);
      if (url) {
        currentRoom.objects[currentItemIndex].url = url;
        saveRoom();
        renderRoom(currentRoom);
      }
      if (itemMenuModal) itemMenuModal.classList.add("hidden");
    };
    itemMenuOptions.appendChild(editUrlBtn);
  }

  if (itemMenuModal) itemMenuModal.classList.remove("hidden");
}

// new 2026-01-29
if (itemMenuClose) {
  itemMenuClose.onclick = () => {
    if (itemMenuModal) itemMenuModal.classList.add("hidden");
  };
}