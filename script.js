const progressBar = document.getElementById("progress-bar");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const submitNextBtn = document.getElementById("submit-next-btn");
const prevBtn = document.getElementById("prev-btn");
const scoreContainer = document.getElementById("score-container");
const currentScore = document.getElementById("current-score");
const scoreCard = document.getElementById("score-card");
const finalScore = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");

let totalQuestionsIndex;
let questions = [];
let correctAnswers = [];
let wrongAnswers = [];
let answer = "";
let currentQuestionIndex = 0;
let selectedOption = "";
let score = 0;
let isSelected = false;
let answerRecorded = false;

submitNextBtn.innerHTML = "Next Question";

//fetch questions
async function fetchQuestions() {
  try {
    const res = await fetch("./quiz.json");
    if (!res.ok) {
      throw new Error(`Error Message:${res.status}`);
    }
    const data = await res.json();

    //pass the data into the question array
    // questions.push(...data);
    questions = data;
    totalQuestionsIndex = data.length;
    loadQuestions();
  } catch (error) {
    console.log(error);
  }
}

fetchQuestions();

//function that loads questions
function loadQuestions() {
  //check if we've reached the end of questions
  if (currentQuestionIndex >= totalQuestionsIndex) {
    return;
  }

  let currentQuestion = questions[currentQuestionIndex];
  answer = currentQuestion.correctAnswer;
  answerRecorded = false; //reset for new question

  const progressPercent =
    ((currentQuestionIndex + 1) / totalQuestionsIndex) * 100;
  progressBar.style.width = `${progressPercent}%`;

  questionText.innerHTML = ""; //clear existing question
  questionText.innerHTML = `${currentQuestion.question}`;

  optionsContainer.innerHTML = ""; //clear existing options

  currentQuestion.options.forEach((question) => {
    const button = document.createElement("button");
    button.classList.add(
      "option-btn",
      "w-full",
      "text-left",
      "bg-[#121214]",
      "border",
      "p-3",
      "rounded-lg",
      "transition-all",
    );
    button.innerText = `${question}`;

    // 2. CHECK IF THIS BUTTON MATCHES THE ALREADY SAVED ANSWER
    if (question === selectedOption) {
      // If it matches, give it the blue border and white text immediately on load!
      button.classList.add("border-[#3B82F6]", "text-white");
    } else {
      // Otherwise, give it your default dark border and grey text
      button.classList.add(
        "border-[#2D2D34]",
        "text-gray-400",
        "hover:text-white",
      );
    }

    button.addEventListener("click", () => {
      document.querySelectorAll(".option-btn").forEach((button) => {
        button.classList.remove("border-[#3B82F6]"); //blue
        button.classList.add("border-[#2D2D34]"); //default
      });

      button.classList.remove("border-[#2D2D34]"); //default
      button.classList.add("border-[#3B82F6]"); //blue
      selectedOption = question;
      isSelected = true;
      checkAnswer();
    });

    optionsContainer.appendChild(button);
  });
}

//check if an answer has been selected, if yes, stop the rest of the code and if no, continue the code, pick an answer, store it and change the answer recorded to true. so any other click that comes after the first one wont be recorded
function checkAnswer() {
  if (answerRecorded) {
    return; //prevent storing multiple answers for same question
  } else if (answer === selectedOption) {
    //store the correct answers
    correctAnswers.push(answer);
  }
  if (answer !== selectedOption) {
    //store the wrong answers
    wrongAnswers.push(selectedOption);
  }
  answerRecorded = true; //lock this question
}

function nextQuestion() {
  if (!isSelected) {
    alert("Please choose an answer");
    return;
  }
  currentQuestionIndex++;

  //check if quiz is complete
  if (currentQuestionIndex >= totalQuestionsIndex) {
    // showResults();
    // return;

    submitNextBtn.innerText = "Show Results";
  } else {
    submitNextBtn.innerText = "Next Question";
  }

  isSelected = false;
  loadQuestions();
}

function PrevQuestion() {
  if (currentQuestionIndex === 0) {
    return;
  }
  currentQuestionIndex--;
  isSelected = true;
  loadQuestions();
}

function showResults() {
  score = correctAnswers.length;
  scoreCard.classList.remove("hidden");
  scoreCard.querySelector("div").innerHTML =
    `<span id="final-score">${correctAnswers.length}</span> / ${totalQuestionsIndex}`;
  scoreCard.querySelector("#failed-question").innerHTML =
    `You failed ${wrongAnswers.length} questions`;
}

function removeHover() {
  if (currentQuestionIndex === 0) {
    prevBtn.classList.remove("hover:bg-blue-600");
  } else {
    prevBtn.classList.add("hover:bg-blue-600");
  }
}

function changeButtonState() {
  if (
    (submitNextBtn.innerText =
      "Next Question" && currentQuestionIndex >= totalQuestionsIndex)
  ) {
    showResults();
    //  return
  } else {
    nextQuestion();
  }
}

//restart question
function restart() {
  scoreCard.classList.add("hidden");
  currentQuestionIndex = 0;
  correctAnswers = [];
  wrongAnswers = [];
  submitNextBtn.innerText = "Next Question";
  loadQuestions();
}

submitNextBtn.addEventListener("click", changeButtonState);
// submitNextBtn.addEventListener("click", nextQuestion);
prevBtn.addEventListener("click", PrevQuestion);
prevBtn.addEventListener("mouseenter", removeHover);
restartBtn.addEventListener("click", restart);
