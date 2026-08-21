// 1. Generación del árbol de estados (Motor de simulación)
const states = [];
let num = 1;
let out = [];

// Estado 0: Reposo
states.push({
  line: 0,
  num: "-",
  out: [],
  desc: "INICIO: El programa está listo para ejecutarse. La memoria está vacía.",
});

// Estado 1: Inicialización
states.push({
  line: 1,
  num: 1,
  out: [],
  desc: "LÍNEA 1: Se declara la variable 'numero' y se inicializa con el valor 1 en la memoria.",
});

// Simulación del bucle
while (num <= 10) {
  // Evaluación de la condición
  states.push({
    line: 2,
    num: num,
    out: [...out],
    desc:
      "LÍNEA 2 (Condición): El motor pregunta, ¿es " +
      num +
      " menor o igual a 10? El resultado es VERDADERO. El flujo ingresa al bucle.",
  });

  // Impresión
  out.push(num);
  states.push({
    line: 3,
    num: num,
    out: [...out],
    desc: "LÍNEA 3 (Ejecución): Se imprime el valor actual de 'numero' en la consola.",
  });

  // Incremento (Medida de seguridad)
  num++;
  states.push({
    line: 4,
    num: num,
    out: [...out],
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
  desc:
    "LÍNEA 2 (Condición de Corte): El motor pregunta, ¿es " +
    num +
    " menor o igual a 10? El resultado es FALSO. Se sale del bloque.",
});

// Finalización
out.push("Fin del bucle");
states.push({
  line: 6,
  num: num,
  out: [...out],
  desc: "LÍNEA 6: El programa continúa su flujo normal después del bloque while.",
});

// 2. Controladores de la interfaz
let currentStep = 0;

const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const stepCounter = document.getElementById("step-counter");
const varNum = document.getElementById("var-num");
const consoleArea = document.getElementById("console");

function updateUI() {
  const state = states[currentStep];

  // Actualizar botones y contador
  btnPrev.disabled = currentStep === 0;
  btnNext.disabled = currentStep === states.length - 1;
  stepCounter.innerText = `Paso: ${currentStep} / ${states.length - 1}`;

  // Actualizar variables en memoria
  varNum.innerText = state.num;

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
}

btnPrev.addEventListener("click", () => {
  if (currentStep > 0) {
    currentStep--;
    updateUI();
  }
});

btnNext.addEventListener("click", () => {
  if (currentStep < states.length - 1) {
    currentStep++;
    updateUI();
  }
});

// Renderizado inicial
updateUI();
