const form = document.getElementById("request-form");
const messageInput = document.getElementById("message");
const responseBox = document.getElementById("response");
const submitButton = form.querySelector("button");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = messageInput.value.trim();
  if (!message) {
    responseBox.textContent = "Please enter a message.";
    return;
  }

  submitButton.disabled = true;
  responseBox.textContent = "Sending request...";

  try {
    const res = await fetch("/api/process-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();
    responseBox.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    responseBox.textContent = `Request failed: ${error.message}`;
  } finally {
    submitButton.disabled = false;
  }
});
