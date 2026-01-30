// new 2026-01-29
const roomList = document.getElementById("roomList");
const randomBtn = document.getElementById("randomRoomBtn");
const modal = document.getElementById("rouletteModal");

// new 2026-01-29
if (!roomList || !randomBtn || !modal) {
  console.warn("Explore page elements not found.");
} else {
  fetch("data/demo-rooms.json")
    .then(res => res.json())
    .then(data => {

      // new 2026-01-29 — roulette button
      randomBtn.onclick = () => {
        modal.classList.remove("hidden");

        const rooms = data.rooms;
        const randomIndex = Math.floor(Math.random() * rooms.length);
        const randomRoom = rooms[randomIndex];

        setTimeout(() => {
          window.location.href = "room.html?room=" + randomRoom.id;
        }, 2000);
      };

      // new 2026-01-29 — list rooms
      data.rooms.forEach(room => {
        const card = document.createElement("div");
        card.className = "room-card";

        card.innerHTML = `
          <h3>${room.name}</h3>
          <p>${room.objects.length} objects</p>
        `;

        card.onclick = () => {
          window.location.href = "room.html?room=" + room.id;
        };

        roomList.appendChild(card);
      });
    });
}