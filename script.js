const roomGrid = document.getElementById("roomGrid");
const modal = document.getElementById("modal");
const teacherProfilesContainer = document.getElementById("teacherProfiles");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");

let currentRoom = null;

// Sidebar Toggle Logic
sidebarToggle.onclick = () => {
    sidebar.classList.toggle("minimized");
};

// Initialize 16 Rooms (4x4 Grid)
for (let i = 1; i <= 16; i++) {
    const div = document.createElement("div");
    div.className = "room available";
    div.dataset.room = i;
    div.onclick = () => openRoom(i);
    roomGrid.appendChild(div);
    initializeRoom(i);
}

function initializeRoom(room) {
    if (!localStorage.getItem(`room${room}`)) {
        saveRoom(room, { schedules: [] });
    }
    updateRoom(room);
    updateTeacherProfiles();
}

function openRoom(room) {
    currentRoom = room;
    document.getElementById("roomTitle").innerText = `Room ${room} Configuration`;
    modal.style.display = "block";
    clearForm();
    renderScheduleList();
}

function clearForm() {
    document.getElementById("teacher").value = "";
    document.getElementById("subject").value = "";
    document.getElementById("startTime").value = "";
    document.getElementById("endTime").value = "";
    document.getElementById("day").selectedIndex = -1;
}

function closeModal() {
    modal.style.display = "none";
    updateRoom(currentRoom);
}

function saveSchedule() {
    const teacher = document.getElementById("teacher").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const start = document.getElementById("startTime").value;
    const end = document.getElementById("endTime").value;
    const section = document.getElementById("section").value;

    const daySelect = document.getElementById("day");
    const selectedDays = Array.from(daySelect.selectedOptions).map(opt => opt.value);

    if (!teacher || !subject || !start || !end || selectedDays.length === 0) {
        alert("Please complete the form and select at least one day.");
        return;
    }

    const data = getRoom(currentRoom);

    selectedDays.forEach(day => {
        data.schedules.push({
            teacher, subject, day, section, start, end, absent: false
        });
    });

    saveRoom(currentRoom, data);
    clearForm();
    renderScheduleList();
    updateRoom(currentRoom);
    updateTeacherProfiles();
}

function updateRoom(room) {
    const div = document.querySelector(`[data-room="${room}"]`);
    const data = getRoom(room);
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const currentDay = days[now.getDay()];

    let active = data.schedules.find(s => s.day === currentDay && currentTime >= s.start && currentTime <= s.end && !s.absent);

    if (active) {
        div.className = "room occupied";
        div.innerHTML = `<span class="status-badge">OCCUPIED</span><br><strong>Room ${room}</strong><br><small>${active.teacher}</small>`;
    } else {
        div.className = "room available";
        div.innerHTML = `<span class="status-badge">AVAILABLE</span><br><strong>Room ${room}</strong>`;
    }
}

function updateTeacherProfiles() {
    teacherProfilesContainer.innerHTML = "";
    const teachers = {};
    const now = new Date();
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const currentDay = days[now.getDay()];
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    for (let i = 1; i <= 16; i++) {
        const data = getRoom(i);
        data.schedules.forEach(s => {
            if (!teachers[s.teacher]) teachers[s.teacher] = [];
            teachers[s.teacher].push({ ...s, roomNum: i });
        });
    }

    Object.keys(teachers).forEach(name => {
        const active = teachers[name].find(s => s.day === currentDay && currentTime >= s.start && currentTime <= s.end && !s.absent);

        const card = document.createElement("div");
        card.className = "teacher-profile-card";
        card.innerHTML = `
      <div class="profile-circle">${name.charAt(0).toUpperCase()}</div>
      <div class="teacher-info">
        <div class="name-text">${name}</div>
        ${active
                ? `<div class="active-status">📍 Room ${active.roomNum} | ${active.subject}</div>`
                : `<div class="idle-status">Status: No class now</div>`
            }
      </div>
    `;
        teacherProfilesContainer.appendChild(card);
    });
}

function renderScheduleList() {
    const data = getRoom(currentRoom);
    const list = document.getElementById("scheduleList");
    list.innerHTML = data.schedules.length ? "" : "<p class='empty-msg'>No schedules recorded.</p>";

    data.schedules.forEach((s, i) => {
        const div = document.createElement("div");
        div.className = "schedule-item";
        div.innerHTML = `
      <div>
        <strong>${s.subject} (${s.start}-${s.end})</strong><br>
        <small>${s.day} • ${s.teacher}</small>
      </div>
      <span class="delete-btn" onclick="deleteSchedule(${i})">Remove</span>
    `;
        list.appendChild(div);
    });
}

function toggleAbsent() {
    const data = getRoom(currentRoom);
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const currentDay = days[now.getDay()];

    data.schedules.forEach(s => {
        if (s.day === currentDay && currentTime >= s.start && currentTime <= s.end) {
            s.absent = !s.absent;
        }
    });
    saveRoom(currentRoom, data);
    updateRoom(currentRoom);
    updateTeacherProfiles();
}

function deleteSchedule(index) {
    const data = getRoom(currentRoom);
    data.schedules.splice(index, 1);
    saveRoom(currentRoom, data);
    renderScheduleList();
    updateRoom(currentRoom);
    updateTeacherProfiles();
}

function getRoom(r) { return JSON.parse(localStorage.getItem(`room${r}`)) || { schedules: [] }; }
function saveRoom(r, d) { localStorage.setItem(`room${r}`, JSON.stringify(d)); }

setInterval(() => {
    for (let i = 1; i <= 16; i++) updateRoom(i);
    updateTeacherProfiles();
}, 30000);