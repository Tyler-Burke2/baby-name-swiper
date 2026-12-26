// TODO Phase 10: connect frontend to backend: start session, load names, save swipes, hand off, results

// Grab every needed element
const homeSection = document.getElementById("home-section");
const swipeSection = document.getElementById("swipe-section");
const handoffSection = document.getElementById("handoff-section");
const resultsSection = document.getElementById("results-section");
const startButton = document.getElementById("start-button");
const progressText = document.getElementById("progress-text");
const nameText = document.getElementById("name-text");
const genderText = document.getElementById("gender-text");
const passButton = document.getElementById("pass-button");
const likeButton = document.getElementById("like-button");
const playerTwoButton = document.getElementById("player-two-button");
const bothLikedList = document.getElementById("both-liked-list");
const bothPassedList = document.getElementById("both-passed-list");
const splitList = document.getElementById("split-list");
const startOverButton = document.getElementById("start-over-button")

// Only one section will be visible at a time
function showSection(sectionToShow) {
    const sections = [homeSection, swipeSection,handoffSection, resultsSection];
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
const API_BASE = "http://127.0.0.1:5001";

// Ask server to start app, then move sections
async function startApp() {
    const response = await fetch(API_BASE+"/api/sessions", {
        method: "POST"
    });
    const data = await response.json();
    sessionId = data.session_id;
    console.log("App started: ", sessionId);
    showSection(swipeSection);
}

startButton.addEventListener("click", startApp);