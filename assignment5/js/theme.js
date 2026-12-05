/* بونص: الوضع الليلي / النهاري
   - الزر في الهيدر يبدّل data-theme على <html>
   - الاختيار يتحفظ في localStorage */
const root = document.documentElement;
const toggle = document.getElementById("themeToggle");
const icon = toggle.querySelector("i");

function applyIcon() {
  const dark = root.getAttribute("data-theme") === "dark";
  icon.className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
}

toggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("mudabbir-theme", next);
  applyIcon();
});

applyIcon();
