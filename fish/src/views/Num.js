(function () {
  var ns = Q.use("fish");

  var Num = ns.Num = function (props) {
    this.max = 5; // số chữ số tối đa
    this.gap = 2;
    this.addSign = false;
    this.autoAddZero = false;
    this.src = null;
    this.score = 0;
    this.targetScore = 1000;

    props = props || {};
    Num.superClass.constructor.call(this, props);
    this.id = props.id || Q.UIDUtil.createUID("Num");
    this.eventEnabled = this.eventChildren = false;
    this.autoSize = true;

    this.init();
    this.setValue(this.score);
  };

  Q.inherit(Num, Q.DisplayObjectContainer);

  // Khởi tạo các chữ số hiển thị
  Num.prototype.init = function () {
    this.removeAllChildren();
    var count = this.addSign ? this.max + 1 : this.max;
    for (var i = 0; i < count; i++) {
      // nếu dùng ảnh số
      if (this.src && this.src.image) {
        var rect = this.src[0];
        var n = new Q.Bitmap({
          image: this.src.image,
          rect: rect,
          x: (rect[2] + this.gap) * i,
        });
        this.addChild(n);
      } else {
        // không dùng ảnh, dùng chữ
        var t = new Q.Text({
          font: "24px Arial",
          color: "#FFD700",
          x: (20 + this.gap) * i,
          y: 0,
          text: "0",
        });
        this.addChild(t);
      }
    }
  };

  // Cập nhật giá trị điểm
  Num.prototype.setValue = function (val) {
    this.score = val;
    var str = val.toString();
    if (this.autoAddZero) {
      while (str.length < this.max) str = "0" + str;
    }

    for (var i = 0; i < this.children.length; i++) {
      var char = str.charAt(i - (this.children.length - str.length)) || "";
      var child = this.getChildAt(i);
      if (child instanceof Q.Bitmap && this.src) {
        child.visible = char !== "";
        if (char !== "") child.setRect(this.src[char]);
      } else if (child instanceof Q.Text) {
        child.text = char || "";
      }
    }
  };

  // Hàm cộng điểm
  Num.prototype.addScore = function (val) {
    this.score += val;
    this.setValue(this.score);
  };

  // Hàm reset điểm
  Num.prototype.resetScore = function () {
    this.score = 0;
    this.setValue(this.score);
  };

  // Kiểm tra đạt mục tiêu để qua màn
  Num.prototype.hasReachedTarget = function () {
    return this.score >= this.targetScore;
  };

  // Hàm vẽ thủ công nếu cần
  Num.prototype.draw = function (ctx) {
    for (var i = 0; i < this.children.length; i++) {
      var child = this.getChildAt(i);
      child.draw(ctx);
    }
  };
})();
