import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getDatabase, ref, set } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";
import app from './firebaseConfig.js'; // đường dẫn đúng
import { getAuth } from "firebase/auth";

const auth = getAuth(app);

const db = getDatabase();

const level = new URLSearchParams(window.location.search).get("level") || "1";
document.getElementById("level").innerText = level;

const username = sessionStorage.getItem("username");
document.getElementById("user").innerText = username || "Chưa đăng nhập";

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
  }
});

window.saveScore = function(score) {
  const user = auth.currentUser;
  if (!user) return alert("Bạn chưa đăng nhập");

  set(ref(db, 'scores/' + user.uid + '/level_' + level), {
    username: username,
    score: score,
    level: level,
    time: Date.now()
  }).then(() => {
    alert("Lưu điểm thành công!");
  });
}
