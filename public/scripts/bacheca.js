document.addEventListener("DOMContentLoaded", () => {
  const board = document.getElementById("board");
  const fileInput = document.getElementById("fileInput");
  const addImageBtn = document.getElementById("addImageBtn");
  const clearBtn = document.getElementById("clearBtn");

  // Carica le note salvate
  let notes = JSON.parse(localStorage.getItem("notes")) || [];
  notes.forEach(n => addNote(n.src, n.x, n.y));

  // Incolla immagine (Ctrl+V)
  document.addEventListener("paste", (e) => {
    const items = e.clipboardData.items;
    for (let item of items) {
      if (item.type.includes("image")) {
        const file = item.getAsFile();
        const reader = new FileReader();
        reader.onload = (event) => addNote(event.target.result);
        reader.readAsDataURL(file);
      }
    }
  });

  // Carica immagine dal file picker
  addImageBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => addNote(event.target.result);
    reader.readAsDataURL(file);
  });

  // Svuota la bacheca
  clearBtn.addEventListener("click", () => {
    if (confirm("Sei sicuro di voler cancellare tutto?")) {
      localStorage.removeItem("notes");
      board.innerHTML = "";
      notes = [];
    }
  });

  // Aggiungi nota alla bacheca
  function addNote(imgSrc, x = 100, y = 100) {
    const note = document.createElement("div");
    note.className = "note";
    note.style.left = `${x}px`;
    note.style.top = `${y}px`;

    const img = document.createElement("img");
    img.src = imgSrc;
    note.appendChild(img);

    board.appendChild(note);
    makeDraggable(note);

    notes.push({ src: imgSrc, x, y });
    saveNotes();
  }

  // Drag & Drop
  function makeDraggable(el) {
    let isDragging = false, offsetX, offsetY;

    el.addEventListener("mousedown", (e) => {
      isDragging = true;
      offsetX = e.offsetX;
      offsetY = e.offsetY;
      el.style.zIndex = Date.now();
    });

    document.addEventListener("mouseup", () => isDragging = false);

    document.addEventListener("mousemove", (e) => {
      if (isDragging) {
        el.style.left = e.pageX - offsetX + "px";
        el.style.top = e.pageY - offsetY + "px";
        updatePosition(el);
      }
    });
  }

  // Aggiorna posizione della nota e salva
  function updatePosition(el) {
    const index = [...board.children].indexOf(el);
    if (index >= 0 && notes[index]) {
      notes[index].x = parseInt(el.style.left);
      notes[index].y = parseInt(el.style.top);
      saveNotes();
    }
  }

  // Salva note in localStorage
  function saveNotes() {
    localStorage.setItem("notes", JSON.stringify(notes));
  }
});