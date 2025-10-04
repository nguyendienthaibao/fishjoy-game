(function () {
  var ns = Q.use("fish");

  var LevelManager = ns.LevelManager = function () {
    this.level = 1;
    this.score = 0;
    this.totalScore = 0;
    this.goal = 100;
    this.timerElement = null;
    this.level5Interval = null;

    // ✅ Gán nickname từ localStorage tại thời điểm khởi tạo
    const nickname = localStorage.getItem("nickname") || "Người chơi ẩn danh";
    const user = firebase.auth().currentUser;
    if (user) {
      localStorage.setItem("uid", user.uid);
    }

    this.nickname = nickname;
  };

  LevelManager.prototype.initUI = function () {
    this.timerElement = document.createElement("div");
    this.timerElement.id = "level-timer";
    this.timerElement.style.position = "absolute";
    this.timerElement.style.top = "10px";
    this.timerElement.style.right = "20px";
    this.timerElement.style.color = "white";
    this.timerElement.style.font = "bold 20px Arial";
    this.timerElement.style.display = "none";
    document.body.appendChild(this.timerElement);
  };

  LevelManager.prototype.addScore = function (points) {
    this.score += points;
    this.totalScore += points;

    console.log("Điểm hiện tại:", this.score, "Tổng:", this.totalScore, "Mục tiêu:", this.goal);

    if (this.level < 5 && this.score >= this.goal) {
      alert("🎯 Bạn đã qua màn!");
      this.level++;
      this.goal += 50;
      this.score = 0;
      this.nextLevel();
    }
  };

  LevelManager.prototype.nextLevel = function () {
    console.log("Đang vào màn:", this.level);

    if (this.level === 5) {
      this.startLevel5Timer();
    }
  };

  LevelManager.prototype.startLevel5Timer = function () {
    if (this.timerElement) {
      this.timerElement.style.display = "block";
      let countdown = 60;
      this.timerElement.textContent = `⏳ Thời gian còn lại: ${countdown}s`;

      const interval = setInterval(() => {
        countdown--;
        if (countdown <= 0) {
          clearInterval(interval);
          this.endLevel5();
        } else {
          this.timerElement.textContent = `⏳ Thời gian còn lại: ${countdown}s`;
        }
      }, 1000);

      this.level5Interval = interval;
    }
  };

  LevelManager.prototype.endLevel5 = function () {
    if (this.timerElement) {
      this.timerElement.style.display = "none";
    }

    alert("🎉 Bạn đã hoàn thành Level 5!");

    // ✅ Lấy nickname và uid mới nhất từ localStorage
    const nickname = localStorage.getItem("nickname") || "Người chơi ẩn danh";
    const uid = localStorage.getItem("uid") || null;

    const highscoresRef = firebase.database().ref("highscores");
    const newEntry = {
      uid: uid,
      nickname: nickname,
      score: this.totalScore,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    };

    highscoresRef.push(newEntry)
      .then(() => {
        console.log("✅ Đã lưu điểm lên Firebase:", newEntry);
        this.showLeaderboard();
      })
      .catch((error) => {
        console.error("❌ Lỗi lưu điểm:", error);
        alert("Lỗi khi lưu điểm, vui lòng kiểm tra kết nối mạng.");
      });
  };

  LevelManager.prototype.showLeaderboard = function () {
    const leaderboardDiv = document.createElement("div");
    leaderboardDiv.style.position = "absolute";
    leaderboardDiv.style.top = "100px";
    leaderboardDiv.style.left = "50%";
    leaderboardDiv.style.transform = "translateX(-50%)";
    leaderboardDiv.style.background = "rgba(0,0,0,0.7)";
    leaderboardDiv.style.color = "white";
    leaderboardDiv.style.padding = "20px";
    leaderboardDiv.style.borderRadius = "10px";
    leaderboardDiv.style.textAlign = "center";
    leaderboardDiv.innerHTML = "<h2>🏆 Bảng Xếp Hạng</h2><p>Đang tải dữ liệu...</p>";

    document.body.appendChild(leaderboardDiv);

    const scoresRef = firebase.database().ref("highscores").orderByChild("score").limitToLast(10);

    scoresRef.once("value")
      .then((snapshot) => {
        if (snapshot.exists()) {
          const scores = [];
          snapshot.forEach((childSnapshot) => {
            scores.unshift(childSnapshot.val());
          });

          leaderboardDiv.innerHTML = "<h2>🏆 Bảng Xếp Hạng</h2><ol>" +
            scores.map((entry) => `<li>${entry.nickname} - ${entry.score} điểm</li>`).join("") +
            "</ol>";
        } else {
          leaderboardDiv.innerHTML = "<h2>🏆 Bảng Xếp Hạng</h2><p>Chưa có dữ liệu!</p>";
        }
      })
      .catch((error) => {
        leaderboardDiv.innerHTML = `<p>Lỗi tải dữ liệu: ${error.message}</p>`;
      });
  };

})();
