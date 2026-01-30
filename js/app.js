// new 2026-01-29
const roomList = document.getElementById("roomList");

fetch("data/demo-rooms.json")
  .then(res => res.json())
  .then(data => {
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