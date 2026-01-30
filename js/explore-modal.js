// new 2026-01-30
const roomList = document.getElementById("roomList");
const randomBtn = document.getElementById("randomRoomBtn"); // may be null if button removed
const modal = document.getElementById("rouletteModal");
const modalBox = modal.querySelector(".modal-box");

function showModalSearching(){
  modal.classList.remove("hidden");
  modalBox.innerHTML = `<div class="dice" aria-hidden>🎲</div><p>searching for rooms…</p>`;
}

function showModalList(rooms){
  let html = `<h3>Available Rooms</h3><div class="room-list">`;
  rooms.forEach(r => {
    html += `
      <div class="room-card" data-id="${r.id}">
        <h3>${r.name}</h3>
        <p>${r.objects.length} objects</p>
      </div>`;
  });
  html += `</div><button class="close-btn" id="closeModalBtn">Close</button>`;
  modalBox.innerHTML = html;

  // wire up clicks inside modal
  modal.querySelectorAll('.room-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      window.location.href = `room.html?room=${id}`;
    });
  });

  document.getElementById('closeModalBtn').onclick = () => modal.classList.add('hidden');
}

showModalSearching();

fetch("data/demo-rooms.json")
  .then(res => res.json())
  .then(data => {
    const rooms = data.rooms || [];

    // fill page list
    rooms.forEach(room => {
      const card = document.createElement("div");
      card.className = "room-card";
      card.innerHTML = `
        <h3>${room.name}</h3>
        <p>${room.objects.length} objects</p>
      `;
      card.onclick = () => window.location.href = `room.html?room=${room.id}`;
      roomList.appendChild(card);
    });

    // after we have rooms, show them in modal (replace searching)
    showModalList(rooms);

    // roulette button (only if present)
    if (randomBtn) {
      randomBtn.onclick = () => {
        showModalSearching();
        const randomIndex = Math.floor(Math.random() * rooms.length);
        const randomRoom = rooms[randomIndex];
        setTimeout(() => {
          window.location.href = "room.html?room=" + randomRoom.id;
        }, 1200);
      };
    }
  })
  .catch(err => {
    modalBox.innerHTML = `<p>Could not load rooms. Try again later.</p><button class="close-btn" id="closeModalBtn">Close</button>`;
    document.getElementById('closeModalBtn').onclick = () => modal.classList.add('hidden');
    console.error(err);
  });
