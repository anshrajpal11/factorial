const compileBtn = document.getElementById("compile-btn");
const codeEditor = document.getElementById("code-editor");
const languageSelect = document.getElementById("language");
const outputConsole = document.getElementById("output-console");
let pollInterval = null;

compileBtn.addEventListener("click", function () {
  const code = codeEditor.value;
  const langId = languageSelect.value;
  outputConsole.textContent = "Compiling...";
  if (!code.trim()) {
    outputConsole.textContent = "Error: Code is empty.";
    return;
  }
  fetch("https://codequotient.com/api/executeCode", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code, langId }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.error) {
        outputConsole.textContent = "Error: " + data.error;
      } else if (data.codeId) {
        pollForResult(data.codeId);
      } else {
        outputConsole.textContent = "Unknown error.";
      }
    })
    .catch(() => {
      outputConsole.textContent = "Network error.";
    });
});

function pollForResult(codeId) {
  pollInterval = setInterval(() => {
    fetch("https://codequotient.com/api/codeResult/" + codeId)
      .then((res) => res.json())
      .then((result) => {
        if (result.data && (result.data.output || result.data.errors)) {
          clearInterval(pollInterval);
          if (result.data.errors && result.data.errors.trim()) {
            outputConsole.textContent = "Error:\n" + result.data.errors;
          } else {
            outputConsole.textContent = "Output:\n" + result.data.output;
          }
        }
      })
      .catch(() => {
        clearInterval(pollInterval);
        outputConsole.textContent = "Error fetching result.";
      });
  }, 2000);
}
