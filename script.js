
const $ = id => document.getElementById(id);

let score = 0;
let best = Number(localStorage.getItem("ultimateBest")) || 0;
let currentGame = "";
let timer = null;
let gameInterval = null;
let questionIndex = 0;
let quizSeconds = 20;
let answered = false;

$("best-score").textContent = best;

const questions = [
  {q:"كم عدد أيام الأسبوع؟",a:["5","6","7","8"],c:2},
  {q:"ما عاصمة الجزائر؟",a:["وهران","الجزائر","قسنطينة","عنابة"],c:1},
  {q:"كم يساوي 8 × 5؟",a:["35","40","45","50"],c:1},
  {q:"ما الكوكب الأحمر؟",a:["الأرض","المريخ","الزهرة","زحل"],c:1},
  {q:"كم عدد أضلاع المثلث؟",a:["2","3","4","5"],c:1},
  {q:"ما أكبر حيوان بري؟",a:["الأسد","الفيل","الزرافة","الحصان"],c:1},
  {q:"كم يساوي 100 ÷ 10؟",a:["5","10","20","15"],c:1},
  {q:"ما لغة بناء صفحات الويب؟",a:["HTML","Python","C++","Java"],c:0},
  {q:"كم عدد حروف اللغة العربية؟",a:["26","27","28","29"],c:2},
  {q:"ما ناتج 12 + 13؟",a:["20","25","30","35"],c:1}
];

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s =>
    s.classList.remove("active")
  );
  $(id).classList.add("active");
}

function hidePanels() {
  document.querySelectorAll(".game-panel, .result-panel").forEach(p =>
    p.classList.add("hidden")
  );
}

function stopGame() {
  clearInterval(timer);
  clearInterval(gameInterval);
}

function addScore(points) {
  score += points;
  $("score").textContent = score;

  if (score > best) {
    best = score;
    localStorage.setItem("ultimateBest", best);
    $("best-score").textContent = best;
  }
}

function finishGame(message) {
  stopGame();
  hidePanels();
  $("result-panel").classList.remove("hidden");
  $("result-message").textContent = message + " مجموع نقاطك: " + score;
}

function startGame(game) {
  stopGame();
  currentGame = game;
  score = 0;
  $("score").textContent = "0";
  hidePanels();
  showScreen("game-screen");

  const names = {
    runner:"🏃 تحدّي الجري",
    racing:"🏎️ سباق السيارات",
    quiz:"🧠 اختبار الذكاء"
  };

  $("game-title").textContent = names[game];

  if (game === "runner") {
    $("runner-panel").classList.remove("hidden");
    $("runner-overlay").classList.remove("hidden");
    $("runner-player").classList.remove("jump");
  }

  if (game === "racing") {
    $("racing-panel").classList.remove("hidden");
    $("race-overlay").classList.remove("hidden");
    $("race-player").style.left = "calc(50% - 20px)";
  }

  if (game === "quiz") {
    $("quiz-panel").classList.remove("hidden");
    questionIndex = 0;
    showQuestion();
  }
}

document.querySelectorAll(".game-card").forEach(button => {
  button.addEventListener("click", () => {
    startGame(button.dataset.game);
  });
});

$("home-button").onclick = () => {
  stopGame();
  showScreen("home-screen");
};

$("result-home").onclick = () => {
  stopGame();
  showScreen("home-screen");
};

$("retry-button").onclick = () => startGame(currentGame);

// 🏃 لعبة الجري

let runnerActive = false;
let obstaclePosition = 0;
let coinPosition = 0;
let jumping = false;

function startRunner() {
  stopGame();
  score = 0;
  $("score").textContent = "0";
  obstaclePosition = 0;
  coinPosition = 0;
  runnerActive = true;

  $("runner-obstacle").style.right = "-50px";
  $("runner-coin").style.right = "-50px";
  $("runner-overlay").classList.add("hidden");

  gameInterval = setInterval(() => {
    if (!runnerActive) return;

    obstaclePosition += 4;
    coinPosition += 3;

    $("runner-obstacle").style.right = obstaclePosition + "px";
    $("runner-coin").style.right = coinPosition + "px";

    if (obstaclePosition > $("runner-world").clientWidth) {
      obstaclePosition = -50;
      addScore(1);
    }

    if (coinPosition > $("runner-world").clientWidth) {
      coinPosition = -100;
    }

    const player = $("runner-player");
    const obstacle = $("runner-obstacle");

    if (
      obstaclePosition > 35 &&
      obstaclePosition < 90 &&
      !jumping
    ) {
      runnerActive = false;
      finishGame("💥 اصطدمت بالعائق!");
    }

    if (coinPosition > 35 && coinPosition < 90) {
      addScore(5);
      coinPosition = -100;
    }
  }, 35);
}

function jump() {
  if (!runnerActive || jumping) return;

  jumping = true;
  $("runner-player").classList.add("jump");

  setTimeout(() => {
    $("runner-player").classList.remove("jump");
    jumping = false;
  }, 650);
}

$("runner-start").onclick = startRunner;
$("jump-button").onclick = jump;

document.addEventListener("keydown", event => {
  if (event.code === "Space" && currentGame === "runner") {
    event.preventDefault();
    jump();
  }
});

// 🏎️ سباق السيارات

let raceLane = 1;
let trafficPosition = -60;
let raceActive = false;

function moveRace(direction) {
  if (!raceActive) return;

  raceLane = Math.max(0, Math.min(2, raceLane + direction));

  $("race-player").style.left =
    ["27%", "47%", "67%"][raceLane];
}

function startRace() {
  stopGame();
  score = 0;
  $("score").textContent = "0";
  raceLane = 1;
  trafficPosition = -60;
  raceActive = true;

  $("race-player").style.left = "47%";
  $("traffic-car").style.left = "47%";
  $("traffic-car").style.top = "-60px";
  $("race-overlay").classList.add("hidden");

  gameInterval = setInterval(() => {
    trafficPosition += 6;

    $("traffic-car").style.top = trafficPosition + "px";

    if (trafficPosition > 225) {
      trafficPosition = -60;
      const lane = Math.floor(Math.random() * 3);
      $("traffic-car").style.left =
        ["27%", "47%", "67%"][lane];
      addScore(2);
    }

    const trafficLane = ["27%", "47%", "67%"].indexOf(
      $("traffic-car").style.left
    );

    if (
      trafficLane === raceLane &&
      trafficPosition > 175 &&
      trafficPosition < 250
    ) {
      raceActive = false;
      finishGame("💥 انتهى السباق!");
    }
  }, 60);
}

$("race-start").onclick = startRace;
$("left-button").onclick = () => moveRace(-1);
$("right-button").onclick = () => moveRace(1);

// 🧠 اختبار الذكاء

function showQuestion() {
  answered = false;
  quizSeconds = 20;

  const q = questions[questionIndex];

  $("question-count").textContent =
    `السؤال ${questionIndex + 1} من ${questions.length}`;

  $("question-text").textContent = q.q;
  $("quiz-time").textContent = quizSeconds;
  $("quiz-feedback").textContent = "";
  $("timer-fill").style.width = "100%";

  $("next-question").classList.add("hidden");

  $("answers").innerHTML = "";

  q.a.forEach((answer, index) => {
    const button = document.createElement("button");
    button.className = "answer-button";
    button.textContent = answer;

    button.onclick = () => checkAnswer(index, button);

    $("answers").appendChild(button);
  });

  clearInterval(timer);

  timer = setInterval(() => {
    quizSeconds--;
    $("quiz-time").textContent = quizSeconds;
    $("timer-fill").style.width =
      (quizSeconds / 20 * 100) + "%";

    if (quizSeconds <= 0) {
      clearInterval(timer);
      if (!answered) {
        answered = true;
        $("quiz-feedback").textContent = "⏰ انتهى الوقت!";
        $("answers").querySelectorAll("button").forEach(b =>
          b.disabled = true
        );
        $("next-question").classList.remove("hidden");
      }
    }
  }, 1000);
}

function checkAnswer(index, button) {
  if (answered) return;

  answered = true;
  clearInterval(timer);

  const q = questions[questionIndex];

  if (index === q.c) {
    button.classList.add("correct");
    $("quiz-feedback").textContent = "🎉 إجابة صحيحة! +10";
    addScore(10);
  } else {
    button.classList.add("wrong");
    $("quiz-feedback").textContent =
      "❌ إجابة خاطئة! الإجابة الصحيحة: " + q.a[q.c];
  }

  $("answers").querySelectorAll("button").forEach((b, i) => {
    b.disabled = true;
    if (i === q.c) b.classList.add("correct");
  });

  $("next-question").classList.remove("hidden");
}

$("next-question").onclick = () => {
  questionIndex++;

  if (questionIndex >= questions.length) {
    finishGame("🏆 أكملت اختبار الذكاء!");
  } else {
    showQuestion();
  }
};

// دعم لوحة المفاتيح للسباق
document.addEventListener("keydown", event => {
  if (currentGame !== "racing") return;

  if (event.key === "ArrowLeft") moveRace(-1);
  if (event.key === "ArrowRight") moveRace(1);
});
