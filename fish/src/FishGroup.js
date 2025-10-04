(function(){

var ns = Q.use("fish");

var FishGroup = ns.FishGroup = { pattens:[] };

FishGroup.setRandomPatten = function(fishes, startX, startY)
{
	var pattens = this.pattens, len = pattens.length;
	var patten = pattens[Math.random()*len >> 0];
	patten(fishes, startX, startY);
};

var HLinePatten = function(fishes, startX, startY)
{
	var len = fishes.length;
	var prev = {x: startX, y: startY, width: 0, height: 0};
	var dir = startX > 0 ? 1 : -1;

	for (var i = 0; i < len; i++)
	{
		var fish = fishes[i];

		// ✅ Tăng khoảng cách cá để dàn trải hơn
		var dx = Math.random() * fish.width + 20 >> 0;  // trước là +20
		var dy = Math.random() * fish.height + 30 >> 0; // trước là +20

		if (Math.random() > 0.5) dy *= -1;

		fish.x = prev.x + dx * dir;
		fish.y = prev.y + dy;
		prev = fish;

		// ✅ Tăng tốc độ cá (nếu hỗ trợ speed)
		if (typeof fish.speed !== 'undefined') {
			fish.speed *= 1.5; // tăng 50% tốc độ
		}
	}
};

// ✅ Thêm pattern khác nếu muốn nhiều hình thức hơn
FishGroup.pattens.push(HLinePatten);

})();
