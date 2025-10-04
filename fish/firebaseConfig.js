import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDjXNQfaamjkIexqTQ9c1lSxRWC6cvBxQo",
  authDomain: "fishjoygame.firebaseapp.com",
  databaseURL: "https://fishjoygame-default-rtdb.firebaseio.com",
  projectId: "fishjoygame",
  storageBucket: "fishjoygame.appspot.com", // ✅ Sửa dòng này
  messagingSenderId: "542981500711",
  appId: "1:542981500711:web:848cbb3df7d751b256c302"
};

// Khởi tạo app
const app = initializeApp(firebaseConfig);

// Khởi tạo các dịch vụ
const auth = getAuth(app);
const database = getDatabase(app);

// Export
export { app, auth, database };
