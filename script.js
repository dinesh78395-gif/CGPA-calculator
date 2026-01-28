document.addEventListener("DOMContentLoaded", () => {
  /* =========================
     THEME TOGGLE (ADDED)
     ========================= */

  const themeToggleBtn = document.getElementById("themeToggle");
  const root = document.documentElement;

  if (themeToggleBtn) {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme) {
      root.setAttribute("data-theme", savedTheme);
      themeToggleBtn.textContent =
        savedTheme === "dark" ? "☀️ Light" : "🌙 Dark";
    }

    themeToggleBtn.addEventListener("click", () => {
      const isDark = root.getAttribute("data-theme") === "dark";

      root.setAttribute("data-theme", isDark ? "light" : "dark");
      localStorage.setItem("theme", isDark ? "light" : "dark");

      themeToggleBtn.textContent = isDark ? "🌙 Dark" : "☀️ Light";
    });
  }

  /* =========================
     CGPA CALCULATOR LOGIC
     ========================= */

  const coursesContainer = document.getElementById("coursesContainer");
  const addRowBtn = document.getElementById("addRowBtn");
  const calculateBtn = document.getElementById("calculateBtn");
  const resetBtn = document.getElementById("resetBtn");
  const cgpaValueEl = document.getElementById("cgpaValue");
  const totalCreditsEl = document.getElementById("totalCredits");
  const cgpaForm = document.getElementById("cgpaForm");
  const quoteTextEl = document.getElementById("quoteText");
  const quoteAuthorEl = document.getElementById("quoteAuthor");
  const newQuoteBtn = document.getElementById("newQuoteBtn");

  const gradePointsMap = {
    O: 10,
    "A+": 9,
    A: 8,
    "B+": 7,
    B: 6,
    C: 5,
    F: 0,
  };

  const motivationalQuotes = [
    { text: "Your GPA is a metric. Your potential is not.", author: "Classic GPA Studio" },
    { text: "Small, disciplined efforts today become big wins on your transcript.", author: "Unknown" },
    { text: "Don’t chase perfection. Chase consistent improvement.", author: "James Clear (paraphrased)" },
    { text: "You are allowed to be both proud of how far you’ve come and hungry for more.", author: "Classic GPA Studio" },
    { text: "A single bad grade can’t define you unless you let it.", author: "Unknown" },
    { text: "Study like your future self is watching.", author: "Classic GPA Studio" },
    { text: "Progress over pressure. Show up, even on the slow days.", author: "Unknown" },
  ];

  function setRandomQuote() {
    const random = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    quoteTextEl.textContent = random.text;
    quoteAuthorEl.textContent = `— ${random.author}`;
  }

  function createCourseRow(initialIndex) {
    const row = document.createElement("div");
    row.className = "course-row";

    row.innerHTML = `
      <div class="field">
        <input type="text" name="courseName" placeholder="Course ${initialIndex + 1}" autocomplete="off" />
      </div>
      <div class="field">
        <input type="number" name="credits" min="0" step="0.5" placeholder="4" autocomplete="off" />
      </div>
      <div class="field">
        <select name="grade">
          <option value="">Grade</option>
          ${Object.keys(gradePointsMap)
            .map((grade) => `<option value="${grade}">${grade}</option>`)
            .join("")}
        </select>
      </div>
      <button type="button" class="remove-row-btn" aria-label="Remove course">✕</button>
    `;

    row.querySelector(".remove-row-btn").addEventListener("click", () => {
      if (coursesContainer.children.length > 1) {
        row.remove();
        renumberPlaceholders();
      }
    });

    return row;
  }

  function renumberPlaceholders() {
    Array.from(coursesContainer.children).forEach((row, index) => {
      const input = row.querySelector('input[name="courseName"]');
      if (input) input.placeholder = `Course ${index + 1}`;
    });
  }

  function resetFieldErrors() {
    coursesContainer
      .querySelectorAll(".field input, .field select")
      .forEach((f) => f.classList.remove("field-error"));
  }

  function markError(field) {
    field.classList.add("field-error");
  }

  function calculateCGPA(event) {
    event.preventDefault();
    resetFieldErrors();

    let totalWeightedPoints = 0;
    let totalCredits = 0;
    let hasValidRow = false;

    Array.from(coursesContainer.children).forEach((row) => {
      const creditInput = row.querySelector('input[name="credits"]');
      const gradeSelect = row.querySelector('select[name="grade"]');

      const credits = parseFloat(creditInput.value);
      const grade = gradeSelect.value;

      if (!creditInput.value && !grade) return;

      let valid = true;

      if (Number.isNaN(credits) || credits <= 0) {
        markError(creditInput);
        valid = false;
      }

      if (!grade || !(grade in gradePointsMap)) {
        markError(gradeSelect);
        valid = false;
      }

      if (!valid) return;

      hasValidRow = true;
      totalCredits += credits;
      totalWeightedPoints += gradePointsMap[grade] * credits;
    });

    if (!hasValidRow || totalCredits === 0) {
      cgpaValueEl.textContent = "—";
      totalCreditsEl.textContent = "0";
      return;
    }

    const cgpa = totalWeightedPoints / totalCredits;

    animateNumber(
      cgpaValueEl,
      parseFloat(cgpaValueEl.textContent) || 0,
      parseFloat(cgpa.toFixed(2)),
      600,
      2
    );

    totalCreditsEl.textContent = totalCredits.toString();

    cgpaValueEl.classList.remove("result-highlight");
    void cgpaValueEl.offsetWidth;
    cgpaValueEl.classList.add("result-highlight");
  }

  function animateNumber(el, from, to, duration, decimals = 2) {
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (from + (to - from) * eased).toFixed(decimals);
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  function resetForm() {
    coursesContainer.innerHTML = "";
    for (let i = 0; i < 3; i++) coursesContainer.appendChild(createCourseRow(i));
    cgpaValueEl.textContent = "—";
    totalCreditsEl.textContent = "0";
    resetFieldErrors();
  }

  addRowBtn?.addEventListener("click", () => {
    coursesContainer.appendChild(createCourseRow(coursesContainer.children.length));
    renumberPlaceholders();
  });

  resetBtn?.addEventListener("click", resetForm);
  cgpaForm?.addEventListener("submit", calculateCGPA);
  newQuoteBtn?.addEventListener("click", setRandomQuote);

  resetForm();
  setRandomQuote();
});
