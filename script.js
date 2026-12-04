"use strict";

const CHARS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?"
};

const passwordInput = document.getElementById("password");
const copyBtn = document.getElementById("copyBtn");
const lengthSlider = document.getElementById("length");
const lengthVal = document.getElementById("lengthVal");
const generateBtn = document.getElementById("generateBtn");
const status = document.getElementById("status");

const checkboxes = {
  upper: document.getElementById("upper"),
  lower: document.getElementById("lower"),
  numbers: document.getElementById("numbers"),
  symbols: document.getElementById("symbols")
};

// Usa Web Crypto e rejeição para evitar viés na escolha dos caracteres.
function randomInt(max) {
  if (!Number.isInteger(max) || max < 1 || max > 0x100000000) {
    throw new RangeError("Limite aleatório inválido.");
  }

  const range = 0x100000000;
  const limit = range - (range % max);
  const values = new Uint32Array(1);
  let value;

  do {
    crypto.getRandomValues(values);
    value = values[0];
  } while (value >= limit);

  return value % max;
}

function generatePassword() {
  const selectedSets = Object.entries(checkboxes)
    .filter(([, checkbox]) => checkbox.checked)
    .map(([key]) => CHARS[key]);

  // Mantém pelo menos um conjunto selecionado.
  if (selectedSets.length === 0) {
    checkboxes.lower.checked = true;
    selectedSets.push(CHARS.lower);
    status.textContent = "Selecione ao menos um tipo de caractere.";
  } else {
    status.textContent = "";
  }

  const length = Number.parseInt(lengthSlider.value, 10);
  const allChars = selectedSets.join("");
  const result = selectedSets.map(set => set[randomInt(set.length)]);

  while (result.length < length) {
    result.push(allChars[randomInt(allChars.length)]);
  }

  // Fisher-Yates para embaralhar a senha.
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }

  passwordInput.value = result.join("");
  copyBtn.textContent = "Copiar";
}

lengthSlider.addEventListener("input", () => {
  lengthVal.textContent = lengthSlider.value;
  generatePassword();
});

Object.values(checkboxes).forEach(checkbox => {
  checkbox.addEventListener("change", generatePassword);
});

generateBtn.addEventListener("click", generatePassword);

copyBtn.addEventListener("click", async () => {
  if (!passwordInput.value) return;

  try {
    await navigator.clipboard.writeText(passwordInput.value);
    status.textContent = "Senha copiada para a área de transferência.";
    copyBtn.textContent = "Copiado!";
  } catch {
    // Alternativa para contextos em que a Clipboard API não está disponível.
    passwordInput.focus();
    passwordInput.select();
    const copied = document.execCommand("copy");
    status.textContent = copied
      ? "Senha copiada para a área de transferência."
      : "Não foi possível copiar automaticamente. Selecione e copie a senha.";
    copyBtn.textContent = copied ? "Copiado!" : "Copiar";
  }

  window.setTimeout(() => {
    copyBtn.textContent = "Copiar";
  }, 1500);
});

// Gera uma senha ao abrir a página.
generatePassword();
