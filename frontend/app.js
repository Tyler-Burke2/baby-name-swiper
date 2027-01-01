// Working Title: Baby - frontend logic
// Two players swipe through the same names on one device, backend stores results
// Screens: home, swipe, handoff, results

// Grab every needed element
const homeSection = document.getElementById("home-section");
const swipeSection = document.getElementById("swipe-section");
const handoffSection = document.getElementById("handoff-section");
const revealSection = document.getElementById("reveal-section");
const resultsSection = document.getElementById("results-section");
const loadingText = document.getElementById("loading-text");
const startButton = document.getElementById("start-button");
const progressText = document.getElementById("progress-text");
const nameText = document.getElementById("name-text");
const genderText = document.getElementById("gender-text");
const passButton = document.getElementById("pass-button");
const likeButton = document.getElementById("like-button");
const playerTwoButton = document.getElementById("player-two-button");
const revealButton = document.getElementById("reveal-button");
const bothLikedList = document.getElementById("both-liked-list");
const bothPassedList = document.getElementById("both-passed-list");
const splitList = document.getElementById("split-list");
const startOverButton = document.getElementById("start-over-button")
const bothLikedCount = document.getElementById("both-liked-count");
const bothPassedCount = document.getElementById("both-passed-count");
const splitCount = document.getElementById("split-count");
const progressFill = document.getElementById("progress-fill");

// Only one section will be visible at a time
function showSection(sectionToShow) {
    const sections = [homeSection, swipeSection,handoffSection, resultsSection,revealSection];
    for (const section of sections) {
        section.classList.add("hidden");
    }
    sectionToShow.classList.remove("hidden");
}

// Define variables for the following functions
let sessionId = null;
let names = [];
let currentIndex = 0;
let currentPlayer = 1;
// Guards against double taps saving the same name twice
let saving = false;
const API_BASE = window.location.hostname === "127.0.0.1"
    ? "http://127.0.0.1:5001"
    : "https://baby-name-swiper-zie0.onrender.com";

// Ask server to start app, then move sections
async function startApp() {
    loadingText.classList.remove("hidden");
    startButton.disabled = true;
    const response = await fetch(API_BASE+"/api/sessions", {
        method: "POST"
    });
    const data = await response.json();
    sessionId = data.session_id;
    console.log("App started: ", sessionId);
    await loadNames();
    loadingText.classList.add("hidden");
    startButton.disabled = false;
    showName();
    showSection(swipeSection);
}

startButton.addEventListener("click", startApp);

async function loadNames() {
    const response = await fetch(API_BASE + "/api/names");
    names = await response.json();
    // Fisher-Yates shuffle so that boy and girl names are mixed every time
    for (let i = names.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = names[i];
        names[i] = names[j];
        names[j] = temp;
    }
    console.log("names loaded:", names.length)
}

function showName() {
    const name = names[currentIndex];
    nameText.textContent = name.name;
    nameText.style.color = name.gender === "Female" ? "var(--pink)" : "var(--navy)";
    genderText.textContent = name.gender;
    progressText.textContent = "Name " + (currentIndex + 1) + " of " + names.length;
    progressFill.style.width = ((currentIndex + 1) / names.length * 100) + "%";
}

async function saveSwipe(liked) {
    // Ignores extra clicks while a save is still taking place
    if (saving) return;
    saving = true;
    const name = names[currentIndex];
    await fetch(API_BASE + "/api/swipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            session_id: sessionId,
            name_id: name.name_id,
            liked: liked,
            player_number: currentPlayer,
        })
    });
    currentIndex = currentIndex + 1
    if (currentIndex < names.length) {
        showName();
    } else if (currentPlayer === 1) {
        showSection(handoffSection);
    } else {
        showSection(revealSection);
    }
    saving = false;
}

likeButton.addEventListener("click", function() { saveSwipe(true); });
passButton.addEventListener("click", function() { saveSwipe(false); });
revealButton.addEventListener("click", showResults);

function startPlayerTwo() {
    currentPlayer = 2;
    currentIndex = 0;
    showName();
    showSection(swipeSection);
}

playerTwoButton.addEventListener("click", startPlayerTwo);

function fillList(listElement, nameList) {
    listElement.innerHTML = "";
    for (const name of nameList) {
        const li = document.createElement("li");
        li.textContent = name.name + " (" + name.gender + ")";
        listElement.appendChild(li);
    }
}

async function showResults() {
    const response = await fetch(API_BASE + "/api/results/" + sessionId);
    const data = await response.json();
    fillList(bothLikedList, data.both_liked)
    fillList(bothPassedList, data.both_passed)
    fillList(splitList, data.split)
    bothLikedCount.textContent = data.both_liked.length;
    bothPassedCount.textContent = data.both_passed.length;
    splitCount.textContent = data.split.length;
    showSection(resultsSection);
}

function startOver() {
    sessionId = null;
    currentIndex = 0;
    currentPlayer = 1;
    showSection(homeSection);
}

startOverButton.addEventListener("click", startOver);

// -- Card Dragging --
// Card follows the pointer; past 100px flies off screen and saves the swipe
// Buttons are still there as a backup
let startX = 0;
const nameCard = document.getElementById("name-card");
let dragging = false;

nameCard.addEventListener("pointerdown", (event) => {
    dragging = true;
    startX = event.clientX;
    // Keep receiving pointer events even when off the card
    nameCard.setPointerCapture(event.pointerId);
})

nameCard.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    // Safety net: if pointerup was missed, reset instead of leaving the card stuck somewhere it shouldn't be
    if (event.buttons === 0) {
        dragging = false;
        nameCard.style.transform = "";
        return;
    }
    const moved = event.clientX - startX;
    nameCard.style.transform = `translateX(${moved}px) rotate(${moved / 40}deg)`;
});

nameCard.addEventListener("pointerup", (event) => {
    dragging = false;
    const moved = event.clientX - startX;
    if (moved > 75) {
        nameCard.style.transform = "translateX(600px) rotate(15deg)";
        setTimeout(async () => {
            await saveSwipe(true);
            nameCard.style.transition = "none";
            nameCard.style.transform = "";
            void nameCard.style.offsetWidth;
            nameCard.style.transition = "";
        }, 100);
    }
    else if (moved < -75) {
        nameCard.style.transform = "translateX(-600px) rotate(-15deg)";
        setTimeout(async () => {
            await saveSwipe(false);
            nameCard.style.transform = "none";
            nameCard.style.transform = "";
            void nameCard.offsetWidth;
            nameCard.style.transform = "";
        }, 100);
    }
    else {
        nameCard.style.transform = "";
    }
});

nameCard.addEventListener("pointercancel", () => {
    dragging = false;
    nameCard.style.transform = "";
})

fetch(`${API_BASE}/hello`).catch(() => {});

document.addEventListener("keydown", (event) => {
    if (swipeSection.classList.contains("hidden")) return;
    if (event.key === "ArrowRight") saveSwipe(true);
    if (event.key === "ArrowLeft") saveSwipe(false);
});