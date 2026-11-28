// Flashcard demo
const words = [
  { de: "der Apfel", vi: "quả táo", tag: "der · Danh từ" },
  { de: "die Freundschaft", vi: "tình bạn", tag: "die · Danh từ" },
  { de: "das Brötchen", vi: "bánh mì nhỏ", tag: "das · Danh từ" },
  { de: "lernen", vi: "học", tag: "Động từ" },
  { de: "gemütlich", vi: "ấm cúng, dễ chịu", tag: "Tính từ" },
  { de: "Wie geht's?", vi: "Bạn khoẻ không?", tag: "Câu giao tiếp" },
];

let index = 0;
let flipped = false;
const card = document.getElementById("flashcard");
const wordEl = document.getElementById("fc-word");
const tagEl = document.getElementById("fc-tag");
const hintEl = document.getElementById("fc-hint");

function render() {
  const w = words[index];
  tagEl.textContent = w.tag;
  wordEl.textContent = flipped ? w.vi : w.de;
  hintEl.textContent = flipped ? w.de : "Chạm để xem nghĩa";
}

card.addEventListener("click", () => {
  flipped = !flipped;
  render();
});

document.getElementById("fc-next").addEventListener("click", () => {
  index = (index + 1) % words.length;
  flipped = false;
  render();
});

// Signup form (front-end only for now)
const form = document.getElementById("signup-form");
const msg = document.getElementById("form-msg");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.textContent = "Email chưa hợp lệ, bạn kiểm tra lại nhé.";
    return;
  }
  msg.textContent = "Danke! Bạn đã có tên trong danh sách chờ. 🎉";
  form.reset();
});

document.getElementById("year").textContent = new Date().getFullYear();
