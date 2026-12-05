// 1) Active nav link on scroll: the link of the section currently on screen gets .active
const sections = document.querySelectorAll("section[id]");
const links = document.querySelectorAll(".nav-link");

function setActive(id) {
  links.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === "#" + id);
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
sections.forEach((s) => observer.observe(s));
setActive("hero");

// 2) Close the side menu when a link inside it is clicked
const toggle = document.getElementById("menu-toggle");
document.querySelectorAll(".side-link, .side-cta").forEach((a) => {
  a.addEventListener("click", () => (toggle.checked = false));
});
