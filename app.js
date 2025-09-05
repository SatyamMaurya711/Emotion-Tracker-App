// ===== Select Elements =====
const emojis = document.querySelectorAll(".emotes");
const popupContent = document.querySelector(".popup");
const popupText = document.getElementById("popuptext");
const saveBtn = document.getElementById("savebtn");
const discardBtn = document.getElementById("discardbtn");
const storedMoodsContainer = document.getElementById("storedMoods");
const moodStatsContainer = document.getElementById("moodStats");
const filterBtns = document.querySelectorAll(".filterBtn");

let selectedMood = null;
let currentFilter = "daily";

// Toogle dark mode

// ===== Mood sounds & effects =====
const moodSounds = {
  Happy: "./sounds/happy.mp3",
  Sad: "./sounds/sad.mp3",
  Angry: "./sounds/angry.mp3",
  Frustrated: "./sounds/frustrated.mp3",
  Love: "./sounds/love.mp3",
  Quiet: "./sounds/quiet.mp3",
};

const moodEffects = {
  Happy: "😊",
  Sad: "🌧️",
  Angry: "🔥",
  Frustrated: "💨",
  Love: "💖",
  Quiet: "🌙",
};

// ===== Utility Functions =====
function getMoods() {
  return JSON.parse(localStorage.getItem("moods")) || [];
}
function saveMoods(moods) {
  localStorage.setItem("moods", JSON.stringify(moods));
}

function filterMoods(period) {
  const moods = getMoods();
  const today = new Date();
  let filtered = [];

  if (period === "daily")
    filtered = moods.filter(
      (m) => m.date === today.toISOString().split("T")[0]
    );
  else if (period === "weekly") {
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 6);
    filtered = moods.filter((m) => new Date(m.date) >= weekAgo);
  } else if (period === "monthly") {
    filtered = moods.filter((m) => {
      const d = new Date(m.date);
      return (
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear()
      );
    });
  }
  return filtered;
}

function displayMoods() {
  storedMoodsContainer.innerHTML = "";
  const filtered = filterMoods(currentFilter);
  const today = new Date().toISOString().split("T")[0];

  if (filtered.length === 0) {
    storedMoodsContainer.textContent = "No moods saved yet.";
    moodStatsContainer.innerHTML = "";
    return;
  }

  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
  filtered.forEach((entry) => {
    const div = document.createElement("div");
    div.textContent = `${entry.date}: ${entry.mood} (${entry.name})`;
    if (entry.date === today) div.classList.add("highlight-today");
    storedMoodsContainer.appendChild(div);
  });

  displayMoodStats(filtered);
}

function displayMoodStats(filteredMoods) {
  moodStatsContainer.innerHTML = "";
  if (filteredMoods.length === 0) return;
  const stats = {};
  filteredMoods.forEach((m) => (stats[m.mood] = (stats[m.mood] || 0) + 1));
  Object.keys(stats).forEach((k) => {
    const div = document.createElement("div");
    div.className = "moodStat";
    div.textContent = `${k}: ${stats[k]}`;
    moodStatsContainer.appendChild(div);
  });
}

function playMoodSound(moodName) {
  const audioSrc = moodSounds[moodName];
  if (audioSrc) {
    const audio = new Audio(audioSrc);
    audio.play();
  }
}

function triggerMoodEffect(moodName) {
  const emojiChar = moodEffects[moodName];
  const count = 20;
  for (let i = 0; i < count; i++) {
    const span = document.createElement("span");
    span.textContent = emojiChar;
    if (moodName === "Sad") span.className = "floating-rain";
    else span.className = "floating-emoji";
    span.style.left = Math.random() * window.innerWidth + "px";
    span.style.animationDelay = Math.random() + "s";
    document.body.appendChild(span);
    span.addEventListener("animationend", () => span.remove());
  }
}

// ===== Emoji click =====
emojis.forEach((emoji) => {
  emoji.addEventListener("click", () => {
    const moodEmoji = emoji.childNodes[0].textContent.trim();
    const moodName = emoji.querySelector(".emtheading").textContent;
    const today = new Date().toISOString().split("T")[0];

    selectedMood = { date: today, mood: moodEmoji, name: moodName };

    // Check if mood exists
    const moods = getMoods();
    const exists = moods.find((m) => m.date === today);
    if (exists)
      popupText.textContent = `Update today's mood from ${exists.mood} to ${moodEmoji}?`;
    else popupText.textContent = `Do you want to save ${moodEmoji} for today?`;

    popupContent.classList.add("show");
  });
});

// ===== Save / Discard =====
saveBtn.addEventListener("click", () => {
  const moods = getMoods();
  const todayIndex = moods.findIndex((m) => m.date === selectedMood.date);
  if (todayIndex > -1) moods[todayIndex] = selectedMood;
  else moods.push(selectedMood);
  saveMoods(moods);
  popupContent.classList.remove("show");
  displayMoods();
  playMoodSound(selectedMood.name);
  triggerMoodEffect(selectedMood.name);
});

discardBtn.addEventListener("click", () => {
  popupContent.classList.remove("show");
});

// ===== Filter Buttons =====
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.period;
    displayMoods();
  });
});

// ===== Initial Display =====
displayMoods();
