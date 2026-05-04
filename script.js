let editingId = null;

// ================= LOAD NOTES =================
async function loadNotes() {
  try {
    const res = await fetch("/notes");
    const data = await res.json();

    const container = document.getElementById("notes");

    if (data.length === 0) {
      container.innerHTML = `<div class="not-found">No notes available</div>`;
      return;
    }

    container.innerHTML = data.map(n => `
      <div class="card" onclick="openNote(${n.id})">
        <h2>${n.title || "Untitled"}</h2>
        <span class="date">
          ${new Date(n.updated_at || n.created_at).toDateString()}
        </span>
      </div>
    `).join("");

  } catch (err) {
    console.error("Error loading notes:", err);
  }
}


// ================= OPEN NOTE =================
async function openNote(id) {
  try {
    const res = await fetch(`/notes/${id}`);

    if (!res.ok) {
      alert("Note not found");
      return;
    }

    const note = await res.json();

    document.getElementById("editor").classList.remove("hidden");

    document.getElementById("title").value = note.title;
    document.getElementById("content").value = note.content;

    // View mode
    document.getElementById("title").disabled = true;
    document.getElementById("content").disabled = true;

    editingId = id;

  } catch (err) {
    console.error(err);
  }
}


// ================= ENABLE EDIT =================
function enableEdit() {
  document.getElementById("title").disabled = false;
  document.getElementById("content").disabled = false;
}


// ================= SAVE NOTE =================
async function saveNote() {
  const title = document.getElementById("title").value.trim();
  const content = document.getElementById("content").value.trim();

  if (!title || !content) {
    alert("Fill all fields");
    return;
  }

  try {
    if (editingId) {
      // UPDATE
      await fetch(`/notes/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content })
      });
    } else {
      // CREATE
      await fetch("/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content })
      });
    }

    closeEditor();
    loadNotes();

  } catch (err) {
    console.error(err);
  }
}


// ================= DELETE NOTE =================
async function deleteNote() {
  if (!editingId) return;

  try {
    await fetch(`/notes/${editingId}`, {
      method: "DELETE"
    });

    closeEditor();
    loadNotes();

  } catch (err) {
    console.error(err);
  }
}


// ================= OPEN NEW NOTE =================
function openEditor() {
  editingId = null;

  document.getElementById("editor").classList.remove("hidden");

  document.getElementById("title").value = "";
  document.getElementById("content").value = "";

  document.getElementById("title").disabled = false;
  document.getElementById("content").disabled = false;
}


// ================= CLOSE EDITOR =================
function closeEditor() {
  document.getElementById("editor").classList.add("hidden");
}


// ================= SEARCH =================
async function searchNotes() {
  const q = document.getElementById("search").value.trim();

  const container = document.getElementById("notes");

  // If empty → reload all notes
  if (q === "") {
    loadNotes();
    return;
  }

  try {
    const res = await fetch(`/search?q=${q}`);
    const data = await res.json();

    if (data.length === 0) {
      container.innerHTML = `<div class="not-found">No notes found</div>`;
      return;
    }

    container.innerHTML = data.map(n => `
      <div class="card" onclick="openNote(${n.id})">
        <h2>${n.title || "Untitled"}</h2>
        <span class="date">
          ${new Date(n.updated_at || n.created_at).toDateString()}
        </span>
      </div>
    `).join("");

  } catch (err) {
    console.error(err);
  }
}


// ================= INIT =================
loadNotes();