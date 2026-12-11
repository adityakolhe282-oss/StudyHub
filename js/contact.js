/* ==========================================================
   StudyHub - contact.js  (Contact form with validation)
   Validates name, email and message, then saves the message
   in localStorage (there is no server in this project).
   ========================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contactForm");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const topicInput = document.getElementById("topic");
  const messageInput = document.getElementById("message");
  const charCount = document.getElementById("charCount");
  const successMsg = document.getElementById("successMsg");

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(input, errorId, message) {
    document.getElementById(errorId).textContent = message;
    input.parentElement.classList.toggle("invalid", message !== "");
    return message === "";
  }

  // Each function returns true when the field is valid
  function checkName() {
    const value = nameInput.value.trim();
    if (value.length < 2) return setError(nameInput, "nameError", "Please enter your name (at least 2 letters).");
    return setError(nameInput, "nameError", "");
  }

  function checkEmail() {
    const value = emailInput.value.trim();
    if (value === "") return setError(emailInput, "emailError", "Please enter your email.");
    if (!EMAIL_PATTERN.test(value)) return setError(emailInput, "emailError", "Please enter a valid email address.");
    return setError(emailInput, "emailError", "");
  }

  function checkMessage() {
    const value = messageInput.value.trim();
    if (value.length < 10) return setError(messageInput, "messageError", "Message must be at least 10 characters.");
    return setError(messageInput, "messageError", "");
  }

  // Live feedback as the user types / leaves a field
  nameInput.addEventListener("blur", checkName);
  emailInput.addEventListener("blur", checkEmail);
  messageInput.addEventListener("blur", checkMessage);
  messageInput.addEventListener("input", function () {
    charCount.textContent = messageInput.value.length;
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    successMsg.classList.add("hidden");

    // Run all checks (don't stop at the first failure)
    const results = [checkName(), checkEmail(), checkMessage()];
    if (results.indexOf(false) !== -1) return;

    const messages = Store.get("messages", []);
    messages.push({
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      topic: topicInput.value,
      message: messageInput.value.trim(),
      date: new Date().toISOString(),
    });
    Store.set("messages", messages);

    form.reset();
    charCount.textContent = "0";
    successMsg.classList.remove("hidden");
    successMsg.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
});
