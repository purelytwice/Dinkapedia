// ---------------------------------------------------------
// SETUP
// ---------------------------------------------------------
const params = new URLSearchParams(window.location.search);
const unitId = params.get("unit");
let lesson = null;

const lessonTitle = document.getElementById("lessonTitle");
const pageTitle = document.getElementById("pageTitle");
const videoSource = document.getElementById("videoSource");
const lessonVideo = document.getElementById("lessonVideo");
const quizContainer = document.querySelector(".quiz-container");
const progressEl = document.getElementById("progress");
const questionEl = document.getElementById("question");
const answerButtonsEl = document.getElementById("answer-buttons");
const nextBtn = document.getElementById("next-btn");

let currentQuestion = 0;
let score = 0;

fetch("../data/lessons.json")
  .then(res => res.json())
  .then(data => {
    lesson = data.categories
      .flatMap(cat => cat.lessons)
      .find(l => l.id === unitId);
    startLesson();
  })
  .catch(() => startLesson()); // lesson stays null -> shows "not found"

function startLesson() {
  if (!lesson) {
    lessonTitle.textContent = "Lesson not found";
    quizContainer.innerHTML = `
      <p>We couldn't find a lesson for "${unitId ?? ""}".</p>
      <a class="btn" style="display:block;text-align:center;margin-top:20px;" href="../learn.html">Back to Learn</a>
    `;
    lessonVideo.remove();
  } else {
    pageTitle.textContent = lesson.title;
    lessonTitle.textContent = lesson.title;
    videoSource.src = "../" + lesson.video;
    lessonVideo.load();

    nextBtn.addEventListener("click", handleNext);
    loadQuestion();
  }
}

// ---------------------------------------------------------
// QUIZ LOGIC
// ---------------------------------------------------------
function loadQuestion() {
  resetState();
  const q = lesson.questions[currentQuestion];

  progressEl.textContent = `Question ${currentQuestion + 1} of ${lesson.questions.length}`;
  questionEl.textContent = q.question;

  q.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.textContent = answer;
    button.classList.add("btn");
    button.addEventListener("click", () => selectAnswer(index));
    answerButtonsEl.appendChild(button);
  });
}

function resetState() {
  nextBtn.style.display = "none";
  answerButtonsEl.innerHTML = "";
}

function selectAnswer(selectedIndex) {
  const q = lesson.questions[currentQuestion];
  const buttons = answerButtonsEl.querySelectorAll("button");

  buttons.forEach((button, index) => {
    button.disabled = true;
    if (index === q.correct) {
      button.classList.add("correct");
    } else if (index === selectedIndex) {
      button.classList.add("incorrect");
    }
  });

  if (selectedIndex === q.correct) {
    score++;
  }

  nextBtn.style.display = "block";
}

function handleNext() {
  currentQuestion++;
  if (currentQuestion < lesson.questions.length) {
    loadQuestion();
  } else {
    showScore();
  }
}

function showScore() {
  progressEl.textContent = "";
  quizContainer.innerHTML = `
    <div class="score-screen">
      <h2>Nice work!</h2>
      <p>You scored ${score} out of ${lesson.questions.length}</p>
      <a class="btn" href="../learn.html">Back to Learn</a>
    </div>
  `;
}