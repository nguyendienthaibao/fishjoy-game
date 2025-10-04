// Sửa để thêm LevelManager hoạt động và qua màn đầy đủ

window.sounds = {
  shoot: new Howl({ src: ['assets/sounds/shoot.mp3'] }),
  hit: new Howl({ src: ['assets/sounds/hit.mp3'] }),
  bubble: new Howl({ src: ['assets/sounds/bubble.mp3'] }),
  click: new Howl({ src: ['assets/sounds/click.mp3'] })
};

(function(){

window.onload = function() {
    setTimeout(function() {
        game.load();
    }, 10);
};

var ns = Q.use("fish");

var game = ns.game = {
    container: null,
    width: 480,
    height: 320,
    fps: 60,
    frames: 0,
    params: null,
    events: Q.supportTouch ? ["touchstart", "touchend"] : ["mousedown", "mouseup"],

    fireInterval: 30,
    fireCount: 0
};

var sounds = {
    shoot: new Howl({ src: ['assets/sounds/shoot.mp3'] }),
    hit: new Howl({ src: ['assets/sounds/hit.mp3'] }),
    levelup: new Howl({ src: ['assets/sounds/levelup.mp3'] }),
    bubble: new Howl({ src: ['assets/sounds/bubble.mp3'] })
};

game.load = function(container) {
    var params = this.params = Q.getUrlParams();
    if(params.mode == undefined) params.mode = 2;
    if(params.fps) this.fps = params.fps;
    this.fireInterval = this.fps * 0.5;

    Q.addMeta({name:"viewport", content:"user-scalable=no, initial-scale=1.0, minimum-scale=1, maximum-scale=1"});
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    if(params.width) this.width = Number(params.width) || this.width;
    if(params.height) this.height = Number(params.height) || this.height;

    this.container = container || Q.getDOM("container");
    this.container.style.overflow = "hidden";
    this.container.style.width = this.width + "px";
    this.container.style.height = this.height + "px";
    this.screenWidth = window.innerWidth;
    this.screenHeight = window.innerHeight;

    var div = Q.createDOM("div", {
        innerHTML: "\u0110ang tải game, vui lòng chờ...<br>",
        style: {
            id: "loader",
            position: "absolute",
            width: this.width + "px",
            left: "0px",
            top: (this.height >> 1) + "px",
            textAlign: "center",
            color: "#fff",
            font: Q.isMobile ?  'bold 16px \u0110en' : 'bold 16px Times New Roman',
            textShadow: "0 2px 2px #111"
        }
    });
    this.container.appendChild(div);
    this.loader = div;

    this.hideNavBar();
    if(Q.supportOrientation) {
        window.onorientationchange = function(e) {
            game.hideNavBar();
            if(game.stage) game.stage.updatePosition();
        };
    }

    window.addEventListener("resize", () => {
        game.width = window.innerWidth;
        game.height = window.innerHeight;

        game.container.style.width = game.width + "px";
        game.container.style.height = game.height + "px";

        if (game.stage) {
            game.stage.width = game.width;
            game.stage.height = game.height;
            game.stage.updatePosition?.();

            game.bottom.x = (game.width - game.bottom.width) >> 1;
            game.bottom.y = game.height - game.bottom.height + 2;

            game.fishContainer.width = game.width;
            game.fishContainer.height = game.height;
            game.bg.width = game.width;
            game.bg.height = game.height;
        }
    });

    var imgLoader = new Q.ImageLoader();
    imgLoader.addEventListener("loaded", Q.delegate(this.onLoadLoaded, this));
    imgLoader.addEventListener("complete", Q.delegate(this.onLoadComplete, this));
    imgLoader.load(ns.R.sources);
};

game.onLoadLoaded = function(e) {
    var content = "\u0110ang tải game, vui lòng chờ...<br>(" + Math.round(e.target.getLoadedSize()/e.target.getTotalSize()*100) + "%)";
    this.loader.innerHTML = content;
};

game.onLoadComplete = function(e) {
    e.target.removeAllEventListeners();
    this.init(e.images);
};

game.init = function(images) {
    ns.R.init(images);
    this.startup();
};

game.startup = function() {
     this.container.removeChild(this.loader);
  this.loader = null;

  if(Q.isWebKit && !Q.supportTouch) {
    document.body.style.webkitTouchCallout = "none";
    document.body.style.webkitUserSelect = "none";
    document.body.style.webkitTextSizeAdjust = "none";
    document.body.style.webkitTapHighlightColor = "rgba(0,0,0,0)";
  }

  var context = null;
  if(this.params.mode == 1) {
    var canvas = Q.createDOM("canvas", {id:"canvas", width:this.width, height:this.height, style:{position:"absolute"}});
    this.container.appendChild(canvas);
    this.context = new Q.CanvasContext({canvas:canvas});
  } else {
    this.context = new Q.DOMContext({canvas:this.container});
  }

  this.stage = new Q.Stage({width:this.width, height:this.height, context:this.context, update:Q.delegate(this.update, this)});

  var em = this.evtManager = new Q.EventManager();
  em.registerStage(this.stage, this.events, true, true);

  this.initUI();
  this.initPlayer();

  this.fishManager = new ns.FishManager(this.fishContainer);
  this.fishManager.makeFish();

  this.levelManager = new ns.LevelManager();     // ✅ tạo LevelManager
  this.levelManager.initUI();                    // ✅ gọi initUI sau khi game.stage sẵn sàng

  var timer = this.timer = new Q.Timer(1000 / this.fps);
  timer.addListener(this.stage);
  timer.addListener(Q.Tween);
  timer.start();

  this.showFPS();
};

game.initUI = function() {
    this.bg = new Q.Bitmap({id:"bg", image:ns.R.mainbg, transformEnabled:false});
    this.bg.width = game.width;
    this.bg.height = game.height;

    this.fishContainer = new Q.DisplayObjectContainer({id:"fishContainer", width:this.width, height:this.height, eventChildren:false, transformEnabled:false});
    this.fishContainer.onEvent = function(e) {
        if(e.type == game.events[0] && game.fireCount >= game.fireInterval) {
            game.fireCount = 0;
            game.player.fire({x:e.eventX, y:e.eventY});
        }
    };

    this.bottom = new Q.Bitmap(ns.R.bottombar);
    this.bottom.id = "bottom";
    this.bottom.x = (this.width - this.bottom.width) >> 1;
    this.bottom.y = this.height - this.bottom.height + 2;
    this.bottom.transformEnabled = false;

    this.stage.addChild(this.bg, this.fishContainer, this.bottom);
};

game.initPlayer = function() {
    var coin = Number(this.params.coin) || 10000;
    this.player = new ns.Player({id:"quark", coin:coin});
};

game.update = function(timeInfo) {
    this.frames++;
    this.fireCount++;
    this.fishManager.update();
};

game.showFPS = function() {
    var me = this, fpsContainer = Quark.getDOM("fps");
    if(fpsContainer) {
        setInterval(function() {
            fpsContainer.innerHTML = "FPS:" + me.frames;
            me.frames = 0;
        }, 1000);
    }
};

game.hideNavBar = function() {
    window.scrollTo(0, 1);
};

})();
