// ============================================================
// 1. Motor de simulación
// ÚNICA FUENTE DE VERDAD: todos los valores mostrados en la
// interfaz (código, tabla, inspector, descripciones) se leen
// desde aquí. Cambiar CONFIG regenera toda la simulación.
// ============================================================
const CONFIG = {
  initialValue: 1, // Valor inicial de 'numero' (LÍNEA 1)
  limit: 5, // Límite del bucle while (LÍNEA 2)
};

const LIMIT_MIN = 1;
const LIMIT_MAX = 30;

function generateStates() {
  const { initialValue, limit } = CONFIG;
  const states = [];
  let num = initialValue;
  let out = [];
  let iteration = 0;

  // Estado 0: Reposo
  states.push({
    line: 0,
    num: "-",
    out: [],
    iteration: null,
    condResult: null,
    desc: "INICIO: El programa está listo para ejecutarse. La memoria está vacía.",
  });

  // Estado 1: Inicialización
  states.push({
    line: 1,
    num: initialValue,
    out: [],
    iteration: null,
    condResult: null,
    desc:
      "LÍNEA 1: Se declara la variable 'numero' y se inicializa con el valor " +
      initialValue +
      " en la memoria.",
  });

  // Simulación del bucle
  while (num <= limit) {
    iteration++;

    // Evaluación de la condición
    states.push({
      line: 2,
      num: num,
      out: [...out],
      iteration: iteration,
      condResult: true,
      desc:
        "LÍNEA 2 (Condición): El motor pregunta, ¿es " +
        num +
        " menor o igual a " +
        limit +
        "? El resultado es VERDADERO. El flujo ingresa al bucle.",
    });

    // Impresión
    out.push(num);
    states.push({
      line: 3,
      num: num,
      out: [...out],
      iteration: iteration,
      condResult: null,
      desc: "LÍNEA 3 (Ejecución): Se imprime el valor actual de 'numero' en la consola.",
    });

    // Incremento (Medida de seguridad)
    num++;
    states.push({
      line: 4,
      num: num,
      out: [...out],
      iteration: iteration,
      condResult: null,
      desc:
        "LÍNEA 4 (Modificación): Se ejecuta 'numero++'. El valor en memoria pasa a ser " +
        num +
        ". Esto evita el Loop Infinito.",
    });
  }

  // Evaluación final que rompe el bucle
  states.push({
    line: 2,
    num: num,
    out: [...out],
    iteration: null,
    condResult: false,
    desc:
      "LÍNEA 2 (Condición de Corte): El motor pregunta, ¿es " +
      num +
      " menor o igual a " +
      limit +
      "? El resultado es FALSO. Se sale del bloque.",
  });

  // Finalización
  out.push("Fin del bucle");
  states.push({
    line: 6,
    num: num,
    out: [...out],
    iteration: null,
    condResult: null,
    desc: "LÍNEA 6: El programa continúa su flujo normal después del bloque while.",
  });

  return states;
}

let states = generateStates();

// ============================================================
// 2. Controladores de la interfaz
// ============================================================
let currentStep = 0;
let playTimer = null;

const SPEEDS = { 0.5: 2000, 1: 1000, 2: 500, 4: 250 };
const ICON_PLAY = "\u25B6 Play";
const ICON_PAUSE = "\u23F8 Pausa";

const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const btnPlay = document.getElementById("btn-play");
const btnReset = document.getElementById("btn-reset");
const speedSelect = document.getElementById("speed-select");
const stepSlider = document.getElementById("step-slider");
const stepCounter = document.getElementById("step-counter");
const varNum = document.getElementById("var-num");
const varLimitInput = document.getElementById("var-limit");
const condBadge = document.getElementById("cond-result");
const consoleArea = document.getElementById("console");
const deskTbody = document.getElementById("desk-tbody");
const tableWrap = document.getElementById("table-wrap");
const codeInit = document.getElementById("code-init");
const codeLimit = document.getElementById("code-limit");
const tableCondLimit = document.getElementById("table-cond-limit");

// Refleja CONFIG en cada lugar de la interfaz donde aparece un valor
function renderConfig() {
  codeInit.innerText = CONFIG.initialValue;
  codeLimit.innerText = CONFIG.limit;
  tableCondLimit.innerText = CONFIG.limit;
  varLimitInput.value = CONFIG.limit;
}

// Regenera la simulación completa a partir de CONFIG
function rebuildSimulation() {
  stopPlayback();
  states = generateStates();
  stepSlider.max = states.length - 1;
  goTo(0);
}

function stopPlayback() {
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
    btnPlay.innerText = ICON_PLAY;
  }
}

function startPlayback() {
  if (currentStep >= states.length - 1) currentStep = 0;
  btnPlay.innerText = ICON_PAUSE;
  playTimer = setInterval(() => {
    if (currentStep < states.length - 1) {
      currentStep++;
      updateUI();
    } else {
      stopPlayback();
    }
  }, SPEEDS[speedSelect.value]);
}

function togglePlayback() {
  if (playTimer) {
    stopPlayback();
  } else {
    startPlayback();
  }
}

function goTo(step) {
  currentStep = Math.max(0, Math.min(states.length - 1, step));
  updateUI();
}

function stepPrev() {
  stopPlayback();
  goTo(currentStep - 1);
}

function stepNext() {
  stopPlayback();
  goTo(currentStep + 1);
}

function resetSim() {
  stopPlayback();
  goTo(0);
}

function renderCondBadge(state) {
  if (state.condResult === true) {
    condBadge.textContent = "VERDADERO";
    condBadge.className = "cond-badge badge-true";
  } else if (state.condResult === false) {
    condBadge.textContent = "FALSO";
    condBadge.className = "cond-badge badge-false";
  } else {
    condBadge.className = "cond-badge hidden";
  }
}

function renderDeskTable() {
  deskTbody.innerHTML = states
    .slice(0, currentStep + 1)
    .map((s, i) => {
      const cond =
        s.condResult === true
          ? '<span class="cell-true">VERDADERO</span>'
          : s.condResult === false
            ? '<span class="cell-false">FALSO</span>'
            : "&mdash;";
      const salida = s.out.length ? s.out.join(", ") : "&mdash;";
      return (
        '<tr class="' +
        (i === currentStep ? "row-current" : "") +
        '">' +
        "<td>" +
        i +
        "</td>" +
        "<td>" +
        (s.iteration ?? "&mdash;") +
        "</td>" +
        "<td>" +
        s.num +
        "</td>" +
        "<td>" +
        cond +
        "</td>" +
        "<td>" +
        salida +
        "</td>" +
        "</tr>"
      );
    })
    .join("");
  tableWrap.scrollTop = tableWrap.scrollHeight;
}

function updateUI() {
  const state = states[currentStep];

  // Actualizar botones, contador y slider
  btnPrev.disabled = currentStep === 0;
  btnNext.disabled = currentStep === states.length - 1;
  stepCounter.innerText = `Paso: ${currentStep} / ${states.length - 1}`;
  stepSlider.value = currentStep;

  // Actualizar variables en memoria
  varNum.innerText = state.num;
  renderCondBadge(state);

  // Actualizar consola y explicación
  let consoleHTML = state.out
    .map((o) => `<div class="console-log">> ${o}</div>`)
    .join("");
  consoleHTML += `<div class="console-desc">// ANÁLISIS DEDUCTIVO:<br>// ${state.desc}</div>`;
  consoleArea.innerHTML = consoleHTML;

  // Auto-scroll
  consoleArea.scrollTop = consoleArea.scrollHeight;

  // Actualizar resaltado de código
  document
    .querySelectorAll(".code-line")
    .forEach((el) => el.classList.remove("active"));
  if (state.line > 0) {
    const activeLine = document.getElementById("line-" + state.line);
    if (activeLine) activeLine.classList.add("active");
  }

  // Actualizar tabla de prueba de escritorio
  renderDeskTable();
}

// ============================================================
// 3. Eventos
// ============================================================
btnPrev.addEventListener("click", stepPrev);
btnNext.addEventListener("click", stepNext);
btnPlay.addEventListener("click", togglePlayback);
btnReset.addEventListener("click", resetSim);

// Edición del límite del bucle: valida, actualiza CONFIG y regenera todo
varLimitInput.addEventListener("change", () => {
  const v = parseInt(varLimitInput.value, 10);
  if (isNaN(v)) {
    varLimitInput.value = CONFIG.limit;
    return;
  }
  CONFIG.limit = Math.min(LIMIT_MAX, Math.max(LIMIT_MIN, v));
  renderConfig();
  rebuildSimulation();
});

// Cambio de velocidad durante la reproducción
speedSelect.addEventListener("change", () => {
  if (playTimer) {
    stopPlayback();
    startPlayback();
  }
});

// Slider para saltar a cualquier paso
stepSlider.addEventListener("input", () => {
  stopPlayback();
  goTo(Number(stepSlider.value));
});

// Atajos de teclado: ← → navegar, Espacio play/pausa, R reiniciar
document.addEventListener("keydown", (e) => {
  const tag = e.target.tagName;
  if (tag === "INPUT" || tag === "SELECT") return;
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    stepPrev();
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    stepNext();
  } else if (e.key === " ") {
    if (tag === "BUTTON") return;
    e.preventDefault();
    togglePlayback();
  } else if (e.key.toLowerCase() === "r") {
    resetSim();
  }
});

// Renderizado inicial
stepSlider.max = states.length - 1;
renderConfig();
updateUI();
