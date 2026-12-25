"use strict";

(function () {
  const section = document.getElementById("introduction-experience");
  if (!section) return;

  const number = section.querySelector(".introduction-fact-number");
  const label = section.querySelector("p");

  // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Date
  const startDate = new Date(2024, 9, 1);
  const today = new Date();

  let years = today.getFullYear() - startDate.getFullYear();
  if (today.getMonth() < startDate.getMonth()) {
    years--;
  }

  number.textContent = years;
  label.textContent =
    years >= 2 ? "années d'expériences" : "année d'expériences";
})();
