
(function(){
  'use strict';

  var BASE = 1080;
  var FONT = '"RD Sans","Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  var MONO = 'ui-monospace,"SF Mono",Consolas,"Courier New",monospace';
  var TEAL = '#28dcd9';

  // 输入框留空时，卡片上仍然显示这两个默认值
  var DEFAULT_NICK = '刀客塔';
  var DEFAULT_CAPTION = '敏捷的棕色沃尔珀越过懒惰佩洛';

  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');

  var state = {
    postSrc: null,
    post: null,
    avatarSrc: null,
    avatar: null,
    nickname: '',
    nickColor: 'white',
    nickShadow: false,
    caption: '',
    identity: '',
    bg: 'none'
  };

  /* ================= 默认头像 =================
     用户没选头像时用它，代替原来的深灰圆 + 首字母 */

  var DEFAULT_AVATAR = 'data:image/webp;base64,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';
  var defaultAvatar = null;

  function loadDefaultAvatar(){
    var im = new Image();
    im.onload = function(){
      defaultAvatar = im;
      if (state.post) renderCard();
    };
    im.src = DEFAULT_AVATAR;
  }

  /* ================= 工具 ================= */

  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }

  function roundRect(c, x, y, w, h, r){
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function wrapText(text, maxW, font){
    ctx.font = font;
    var out = [];
    var paras = String(text || '').split('\n');
    for (var p = 0; p < paras.length; p++){
      var para = paras[p];
      if (!para){ out.push(''); continue; }
      var line = '';
      for (var i = 0; i < para.length; i++){
        var ch = para[i];
        if (ctx.measureText(line + ch).width > maxW && line){
          out.push(line);
          line = ch;
        } else {
          line += ch;
        }
      }
      out.push(line);
    }
    return out;
  }

  function clipLines(lines, max, font, maxW){
    if (lines.length <= max) return lines;
    var out = lines.slice(0, max);
    ctx.font = font;
    var last = out[max - 1];
    while (last.length > 1 && ctx.measureText(last + '…').width > maxW){
      last = last.slice(0, -1);
    }
    out[max - 1] = last + '…';
    return out;
  }

  // 末行垂直渐隐：文字画在离屏层上，用 destination-out 从上往下擦，
  // 上半截保留、下半截融进白底。只擦文字本身，不动底下的白底
  function drawFadeLine(text, x, y, maxW, font, fs, k){
    var lw = Math.max(1, Math.ceil(maxW));
    var lh = Math.max(1, Math.ceil(fs * 1.5));
    var layer = document.createElement('canvas');
    layer.width = lw;
    layer.height = lh;
    var lc = layer.getContext('2d');
    lc.font = font;
    lc.fillStyle = '#2b2b2b';
    lc.textBaseline = 'top';
    lc.fillText(text, 0, 0);

    lc.globalCompositeOperation = 'destination-out';
    // 字形实测占 y=0.04fs ~ 0.98fs。按亮度的反推值定 stop：
    // 亮 99 → 擦 26%，亮 190 → 擦 69%（(L-43)/212）。
    // 即：往下 1/4 处到 26%，底部停在 69%，不彻底溶进白底
    var g = lc.createLinearGradient(0, fs * 0.04, 0, fs * 0.98);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.25, 'rgba(0,0,0,.264)');
    g.addColorStop(0.55, 'rgba(0,0,0,.45)');
    g.addColorStop(1, 'rgba(0,0,0,.715)');
    lc.fillStyle = g;
    lc.fillRect(0, 0, lw, lh);

    ctx.drawImage(layer, x, y);
  }

  /* ================= 点赞图标（path 取自 点赞-02.svg / 点赞-03.svg） =================
     viewBox 0 0 95.22 93.27，圆心 (47.61, 46.635)，外圆直径 62.04。
     直接用 Path2D + nonzero 填充：源文件的子路径绕向已把圆内图形做成镂空，
     与 Illustrator 导出一致，不需要 evenodd */

  var LIKE_CX = 47.61, LIKE_CY = 46.635, LIKE_D = 62.04;

  var LIKE_ON_COLOR = '#52bec0';    // 已赞图标（源 SVG fill）
  var LIKE_OFF_COLOR = '#a1a0a1';   // 未赞图标（源 SVG fill）

  // 已赞：实心圆 + 反白点赞图形
  var D_LIKE_ON = 'M47.61,15.61c-17.13,0-31.02,13.89-31.02,31.02s13.89,31.02,31.02,31.02,31.02-13.89,31.02-31.02-13.89-31.02-31.02-31.02ZM58.85,54.77h-9.23c-.19.14-.36.27-.56.42-3.15,2.34-6.45,4.64-9.79,6.82l-2.9-4.44c3.25-2.13,6.46-4.36,9.53-6.64,3.03-2.25,3.63-2.86,4.11-3.78.66-1.26,1.92-4.96-.09-6.93-.87-.85-2.24-1.32-3.66-1.25-1.36.06-2.56.6-3.29,1.46-.77.91-1.08,2.29-.85,3.71.29,1.74,1.35,3.28,2.92,4.22l-2.73,4.54c-2.9-1.74-4.87-4.62-5.42-7.89-.49-2.97.24-5.88,2.02-7.99,1.67-1.98,4.26-3.2,7.09-3.33,2.91-.15,5.69.87,7.62,2.76,3.89,3.81,2.8,9.43,1.37,12.58h3.85v5.76ZM60.27,35.3c-1.45,0-2.62-1.17-2.62-2.62s1.17-2.62,2.62-2.62,2.62,1.17,2.62,2.62-1.17,2.62-2.62,2.62Z';

  // 未赞：圆环 + 实心点赞图形
  var D_LIKE_OFF = [
    'M53.63,36.44c-1.93-1.89-4.71-2.91-7.62-2.76-2.83.13-5.41,1.35-7.09,3.33-1.78,2.11-2.52,5.02-2.02,7.99.54,3.28,2.52,6.15,5.42,7.89l2.73-4.54c-1.56-.94-2.63-2.48-2.92-4.22-.23-1.41.08-2.8.85-3.71.73-.86,1.92-1.39,3.29-1.46,1.42-.07,2.79.4,3.66,1.25,2.01,1.97.75,5.67.09,6.93-.48.92-1.08,1.53-4.11,3.78-3.07,2.28-6.27,4.51-9.53,6.64l2.9,4.44c3.34-2.19,6.64-4.48,9.79-6.82.2-.15.37-.28.56-.42h9.23v-5.76h-3.85c1.43-3.14,2.52-8.76-1.37-12.58Z',
    'M60.27,30.06c-1.45,0-2.62,1.17-2.62,2.62s1.17,2.62,2.62,2.62,2.62-1.17,2.62-2.62-1.17-2.62-2.62-2.62Z',
    'M47.61,15.61c-17.13,0-31.02,13.89-31.02,31.02s13.89,31.02,31.02,31.02,31.02-13.89,31.02-31.02-13.89-31.02-31.02-31.02ZM47.61,74.16c-15.18,0-27.52-12.35-27.52-27.52s12.35-27.52,27.52-27.52,27.52,12.35,27.52,27.52-12.35,27.52-27.52,27.52Z'
  ];

  var PATH_ON = null, PATH_OFF = null;

  function likePath(on){
    if (on){
      if (!PATH_ON) PATH_ON = new Path2D(D_LIKE_ON);
      return PATH_ON;
    }
    if (!PATH_OFF){
      PATH_OFF = new Path2D();
      for (var i = 0; i < D_LIKE_OFF.length; i++) PATH_OFF.addPath(new Path2D(D_LIKE_OFF[i]));
    }
    return PATH_OFF;
  }

  // d = 圆形外径目标尺寸；等比缩放后圆心落在 (cx, cy)
  function drawLikeIcon(c, cx, cy, d, on){
    var s = d / LIKE_D;
    c.save();
    c.translate(cx, cy);
    c.scale(s, s);
    c.translate(-LIKE_CX, -LIKE_CY);
    c.fillStyle = on ? LIKE_ON_COLOR : LIKE_OFF_COLOR;
    c.fill(likePath(on));
    c.restore();
  }

  /* ================= 渲染 ================= */

  function renderEmpty(){
    cv.width = 860;
    cv.height = 540;
    cv.style.maxWidth = '620px';
    cv.style.height = 'auto';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0f1318';
    ctx.fillRect(0, 0, 860, 540);
    ctx.fillStyle = '#4b5666';
    ctx.font = '400 28px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('先上传一张配图', 430, 270);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function renderCard(){
    var post = state.post;
    if (!post){ renderEmpty(); return; }
    cv.style.maxWidth = '';
    cv.style.height = '';

    // 输出宽度下限：小图按整数倍放大到 MIN_OUT_W 再渲染。
    // 文字与图标是矢量，放大后依然锐利；底图细节仍取决于原图，不会凭空多出来
    var MIN_OUT_W = 1440;
    var up = Math.max(1, MIN_OUT_W / post.width);
    var cardW = Math.round(post.width * up);
    var imgH = Math.round(post.height * up);
    var k = cardW / BASE;

    /* ---- 版式尺寸（全部按卡片宽 1080 设计，再乘 k） ---- */
    var padX = 33 * k;            // 文案与点赞行的左右内边距（原 66k 的一半）
    var picH = Math.round(70 * k); // 顶部 Pic. 白条高度（取整，避免照片底边落在半像素上）
    var picFont = Math.max(10, Math.round(33 * k));
    var cardR = 34 * k;           // 卡片圆角
    var margin = 96 * k;          // 仿游戏模式下卡片四周留出的底图宽度
    var fadeH = Math.round(58 * k);  // 照片底部淡出成白的高度（原 175k 的三分之一）

    var avD = 118 * k;            // 头像直径
    var avInset = 46 * k;         // 头像距照片左上
    var nameFs = Math.max(10, Math.round(43 * k));
    var nameFont = '700 ' + nameFs + 'px ' + FONT;

    // 字号按「一行正好 25 个汉字」反推：汉字 advance = 1em，可用宽 / 25 即字号。
    // 向下取整，保证第 26 个字一定放不下
    var capFs = Math.max(10, Math.floor((cardW - padX * 2) / 25));
    var capFont = '500 ' + capFs + 'px ' + FONT;
    var capLineH = Math.round(capFs * 1.564);   // 沿用原 61/39 的行高比
    var capMaxLines = 2;

    var idD = 99 * k;             // 点赞图标外径
    var idFs = Math.max(10, Math.round(41 * k));
    var idFont = '700 ' + idFs + 'px ' + FONT;

    /* ---- 先量文案，才能定高度 ---- */
    var caption = String(state.caption).trim() || DEFAULT_CAPTION;
    var capLines = [];
    var capTruncated = false;
    if (caption){
      var allLines = wrapText(caption, cardW - padX * 2, capFont);
      capTruncated = allLines.length > capMaxLines;
      capLines = capTruncated
        ? clipLines(allLines, capMaxLines, capFont, cardW - padX * 2)
        : allLines;
    }

    var capTop = Math.round(picH + imgH + 34 * k);
    var capBlockH = capLines.length ? capLines.length * capLineH : 0;

    var idTop = Math.round(capTop + capBlockH + (capLines.length ? 52 * k : 0));
    var cardH = Math.round(idTop + idD + 40 * k);

    /* ---- 画布尺寸 ---- */
    var withBg = state.bg === 'gray';
    var off = withBg ? Math.round(margin) : 0;
    var outW = Math.round(cardW + off * 2);
    var outH = Math.round(cardH + off * 2);

    if (cv.width !== outW || cv.height !== outH){
      cv.width = outW;
      cv.height = outH;
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, outW, outH);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    if (withBg){
      drawGameBg(outW, outH);
    }

    ctx.save();
    ctx.translate(off, off);

    // 卡片圆角裁剪
    ctx.save();
    roundRect(ctx, 0, 0, cardW, cardH, cardR);
    ctx.clip();

    // 白底
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cardW, cardH);

    // 照片
    ctx.drawImage(post, 0, picH, cardW, imgH);

    // 照片底部淡出成白
    var fy = picH + imgH - fadeH;
    var fade = ctx.createLinearGradient(0, fy, 0, picH + imgH);
    fade.addColorStop(0, 'rgba(255,255,255,0)');
    fade.addColorStop(0.38, 'rgba(255,255,255,.48)');
    fade.addColorStop(0.72, 'rgba(255,255,255,.86)');
    fade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, fy, cardW, fadeH);

    // 顶部 Pic. 条
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cardW, picH);
    ctx.font = Math.round(picFont) + 'px ' + MONO;
    ctx.fillStyle = '#949494';
    ctx.textBaseline = 'middle';
    ctx.fillText('Pic.', 34 * k, picH / 2 + 1 + 5 * k);
    ctx.textBaseline = 'alphabetic';

    // 头像（白描边圆 + 图）
    var avCx = avInset + avD / 2;
    var avCy = picH + avInset + avD / 2;

    // 头像：直接圆裁贴图，不加白框。没上传时用内置的默认头像
    var avSrc = state.avatar || defaultAvatar;
    ctx.save();
    ctx.beginPath();
    ctx.arc(avCx, avCy, avD / 2, 0, Math.PI * 2);
    ctx.clip();
    if (avSrc){
      ctx.drawImage(avSrc, avCx - avD / 2, avCy - avD / 2, avD, avD);
    } else {
      ctx.fillStyle = '#3c3f46';
      ctx.fillRect(avCx - avD / 2, avCy - avD / 2, avD, avD);
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 ' + Math.round(avD * 0.42) + 'px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(state.nickname || 'A').trim().charAt(0).toUpperCase(), avCx, avCy + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
    ctx.restore();

    // 昵称（压在照片上）：颜色与阴影/描边可独立关掉
    var nick = String(state.nickname || '').trim() || DEFAULT_NICK;
    if (nick){
      var isBlack = state.nickColor === 'black';
      var hasFx = state.nickShadow;
      var nx = avCx + avD / 2 + 20 * k;
      var ny = avCy + 1;

      ctx.font = nameFont;
      ctx.textBaseline = 'middle';

      if (hasFx){
        if (isBlack){
          // 黑字：白色描边衬底，深色图上才读得出
          ctx.lineWidth = 6 * k;
          ctx.strokeStyle = 'rgba(255,255,255,.92)';
          ctx.lineJoin = 'round';
          ctx.strokeText(nick, nx, ny);
        } else {
          // 白字：黑色投影
          ctx.shadowColor = 'rgba(0,0,0,.42)';
          ctx.shadowBlur = 10 * k;
          ctx.shadowOffsetY = 1 * k;
        }
      }

      ctx.fillStyle = isBlack ? '#141414' : '#ffffff';
      ctx.fillText(nick, nx, ny);

      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.textBaseline = 'alphabetic';
    }

    // 文案（在白底上）：只在占两行时，对末行套垂直渐隐。单行保持全实
    if (capLines.length){
      ctx.font = capFont;
      ctx.textBaseline = 'top';
      for (var i = 0; i < capLines.length; i++){
        var ly = capTop + i * capLineH;
        var isLast = (i === capLines.length - 1);
        if (isLast && capLines.length > 1){
          drawFadeLine(capLines[i], padX, ly, cardW - padX * 2, capFont, capFs, k);
        } else {
          ctx.fillStyle = '#2b2b2b';
          ctx.fillText(capLines[i], padX, ly);
        }
      }
      ctx.textBaseline = 'alphabetic';
    }

    // 点赞行：有文案 → 已赞图标 + 文案；无文案 → 未赞图标 +「点赞」
    var idR = idD / 2;
    var idCx = padX + idR;
    var idCy = idTop + idR;

    var likeText = String(state.identity || '').trim();
    var liked = likeText.length > 0;

    drawLikeIcon(ctx, idCx, idCy, idD, liked);

    ctx.font = idFont;
    ctx.fillStyle = liked ? LIKE_ON_COLOR : LIKE_OFF_COLOR;
    ctx.textBaseline = 'middle';
    ctx.fillText(liked ? likeText : '点赞', idCx + idR + 30 * k, idCy + 1);
    ctx.textBaseline = 'alphabetic';

    ctx.restore(); // 结束圆角裁剪

    // 卡片描边（让白卡在透明底上也有边界）
    roundRect(ctx, 0.5, 0.5, cardW - 1, cardH - 1, cardR);
    ctx.strokeStyle = 'rgba(0,0,0,.08)';
    ctx.lineWidth = Math.max(1, k);
    ctx.stroke();

    ctx.restore();
  }

  /* ================= 仿游戏底图 =================
     「仿游戏」铺一张灰线稿底图：按画布宽度等比缩放，底边贴住画布底边。
     卡片变高时画布跟着变高，底图盖不到的部分在**上方**露出，用 #939393 兜底；
     卡片变矮时底边对齐，顶部超出的那截落到画布外，被自然裁掉。 */

  // 内联的底图（WebP）。换成自己的图只要替换这个字符串
  var GAME_BG = 'data:image/webp;base64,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';
  var GAME_BG_PAD = '#939393';   // 底图盖不到的地方（上方空档）的填充色

  var bgImg = null;
  var bgLoading = false;

  function drawGameBg(w, h){
    // 先铺兜底色：底图还没解码完时看到的就是它，解码完再覆盖上去
    ctx.fillStyle = GAME_BG_PAD;
    ctx.fillRect(0, 0, w, h);

    if (!bgImg) return;

    var dh = bgImg.height * (w / bgImg.width);
    var y = h - dh;

    // y > 0：底图比画布矮，顶部留出的空档保持兜底色
    // y < 0：底图比画布高，顶部超出的部分落在画布外，被画布边缘裁掉
    ctx.drawImage(bgImg, 0, y, w, dh);
  }

  function loadGameBg(){
    if (bgLoading || bgImg) return;
    bgLoading = true;
    var im = new Image();
    im.onload = function(){
      bgImg = im;
      bgLoading = false;
      if (state.post && state.bg === 'gray') renderCard();
    };
    im.onerror = function(){
      bgImg = null;
      bgLoading = false;
    };
    im.src = GAME_BG;
  }

  /* ================= 文件读取 ================= */

  function readImage(file){
    return new Promise(function(resolve, reject){
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function(){
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = function(){
        URL.revokeObjectURL(url);
        reject(new Error('decode failed'));
      };
      img.src = url;
    });
  }

  function thumbDataURL(canvas, maxW){
    var scale = Math.min(1, maxW / canvas.width);
    var t = document.createElement('canvas');
    t.width = Math.max(1, Math.round(canvas.width * scale));
    t.height = Math.max(1, Math.round(canvas.height * scale));
    var c = t.getContext('2d');
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, t.width, t.height);
    c.drawImage(canvas, 0, 0, t.width, t.height);
    return t.toDataURL('image/jpeg', 0.72);
  }

  /* ================= 裁切器 ================= */

  var modal = document.getElementById('modal');
  var mstage = document.getElementById('mstage');
  var mcrop = document.getElementById('mcrop');
  var mctx = mcrop.getContext('2d');
  var cf = document.getElementById('cf');
  var mTitle = document.getElementById('mTitle');
  var mSub = document.getElementById('mSub');
  var mTip = document.getElementById('mTip');

  var crop = {
    mode: 'rect',
    img: null,
    onDone: null,
    rect: { x: 0, y: 0, w: 1, h: 1 },
    zoom: 1,
    dx: 0,
    dy: 0,
    imgRect: null,
    sw: 0,
    sh: 0,
    dpr: 1,
    circleD: 0,
    drag: null
  };

  function fitContain(iw, ih, sw, sh){
    var s = Math.min(sw / iw, sh / ih);
    var w = iw * s, h = ih * s;
    return { x: (sw - w) / 2, y: (sh - h) / 2, w: w, h: h, scale: s };
  }

  function layoutCrop(){
    var sw = mstage.clientWidth;
    var sh = mstage.clientHeight;
    if (!sw || !sh || !crop.img) return;

    crop.sw = sw;
    crop.sh = sh;
    crop.dpr = Math.min(2, window.devicePixelRatio || 1);

    mcrop.width = Math.round(sw * crop.dpr);
    mcrop.height = Math.round(sh * crop.dpr);
    mcrop.style.width = sw + 'px';
    mcrop.style.height = sh + 'px';

    crop.imgRect = fitContain(crop.img.width, crop.img.height, sw, sh);
    crop.circleD = Math.min(sw, sh) * 0.80;

    if (crop.mode === 'circle') clampPan();
    drawCropCanvas();
    updateFrame();
  }

  function clampPan(){
    var baseS = Math.max(crop.circleD / crop.img.width, crop.circleD / crop.img.height);
    var s = baseS * crop.zoom;
    var mx = Math.max(0, (crop.img.width * s - crop.circleD) / 2);
    var my = Math.max(0, (crop.img.height * s - crop.circleD) / 2);
    crop.dx = clamp(crop.dx, -mx, mx);
    crop.dy = clamp(crop.dy, -my, my);
  }

  function drawCropCanvas(){
    var dpr = crop.dpr;
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mctx.clearRect(0, 0, crop.sw, crop.sh);

    if (crop.mode === 'rect'){
      var ir = crop.imgRect;
      mctx.drawImage(crop.img, ir.x, ir.y, ir.w, ir.h);
    } else {
      var baseS = Math.max(crop.circleD / crop.img.width, crop.circleD / crop.img.height);
      var s = baseS * crop.zoom;
      var dw = crop.img.width * s;
      var dh = crop.img.height * s;
      var cx = crop.sw / 2, cy = crop.sh / 2;
      mctx.drawImage(crop.img, cx - dw / 2 + crop.dx, cy - dh / 2 + crop.dy, dw, dh);
    }
  }

  function updateTip(){
    if (!crop.img) return;
    if (crop.mode === 'rect'){
      var w = Math.round(crop.rect.w * crop.img.width);
      var h = Math.round(crop.rect.h * crop.img.height);
      mTip.textContent = '裁切结果 ' + w + ' × ' + h + ' 像素';
    } else {
      mTip.textContent = '输出为正方形 · 双指捏合或滚轮缩放，拖动调整位置';
    }
  }

  function updateFrame(){
    if (crop.mode === 'rect'){
      var ir = crop.imgRect, r = crop.rect;
      cf.classList.remove('circle');
      cf.style.left = (ir.x + r.x * ir.w) + 'px';
      cf.style.top = (ir.y + r.y * ir.h) + 'px';
      cf.style.width = (r.w * ir.w) + 'px';
      cf.style.height = (r.h * ir.h) + 'px';
    } else {
      var d = crop.circleD;
      cf.classList.add('circle');
      cf.style.left = ((crop.sw - d) / 2) + 'px';
      cf.style.top = ((crop.sh - d) / 2) + 'px';
      cf.style.width = d + 'px';
      cf.style.height = d + 'px';
    }
    updateTip();
  }

  function openCrop(mode, img, onDone){
    crop.mode = mode;
    crop.img = img;
    crop.onDone = onDone;
    crop.rect = { x: 0, y: 0, w: 1, h: 1 };
    crop.zoom = 1;
    crop.dx = 0;
    crop.dy = 0;
    crop.drag = null;

    mTitle.textContent = mode === 'rect' ? '裁切配图' : '裁切头像';
    mSub.textContent = mode === 'rect'
      ? '拖动四边或四角调整范围，拖动框内可整体移动'
      : '拖动图片调整位置，双指捏合或滚轮缩放';

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function(){
      requestAnimationFrame(layoutCrop);
    });
  }

  function closeCrop(){
    modal.hidden = true;
    document.body.style.overflow = '';
    pts = {}; pinch = null;
    crop.img = null;
    crop.drag = null;
  }

  /* ---- 指针输入：单指/单点拖拽 + 双指捏合缩放 ---- */
  var pts = {};        // pointerId -> {x, y}
  var pinch = null;    // { d0, z0 }

  function twoDist(){
    var a = [];
    for (var k in pts) a.push(pts[k]);
    if (a.length < 2) return 0;
    var dx = a[0].x - a[1].x;
    var dy = a[0].y - a[1].y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function onPointerDown(e){
    if (!crop.img) return;

    pts[e.pointerId] = { x: e.clientX, y: e.clientY };

    // 第二根手指落下 → 转入捏合缩放，放弃正在进行的单指拖拽
    if (Object.keys(pts).length === 2 && crop.mode === 'circle'){
      crop.drag = null;
      cf.style.cursor = '';
      pinch = { d0: twoDist(), z0: crop.zoom };
      return;
    }
    if (Object.keys(pts).length >= 2) return;   // 多指在场，不响应单指逻辑

    if (crop.mode === 'circle'){
      crop.drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, dx0: crop.dx, dy0: crop.dy };
      try { mstage.setPointerCapture(e.pointerId); } catch (err) {}
      cf.style.cursor = 'grabbing';
      return;
    }

    var h = e.target && e.target.getAttribute ? e.target.getAttribute('data-h') : null;
    var ir = crop.imgRect;
    crop.drag = {
      kind: h ? 'resize' : 'move',
      h: h,
      sx: e.clientX,
      sy: e.clientY,
      r0: { x: crop.rect.x, y: crop.rect.y, w: crop.rect.w, h: crop.rect.h },
      ir: { w: ir.w, h: ir.h }
    };
    try { mstage.setPointerCapture(e.pointerId); } catch (err) {}
  }

  function onPointerMove(e){
    if (pts[e.pointerId]) pts[e.pointerId] = { x: e.clientX, y: e.clientY };

    // 捏合缩放：按两指距离比例改 zoom
    if (pinch){
      var dist = twoDist();
      if (pinch.d0 > 0 && dist > 0){
        crop.zoom = clamp(pinch.z0 * (dist / pinch.d0), 1, 4);
        clampPan();
        drawCropCanvas();
      }
      return;
    }

    var dg = crop.drag;
    if (!dg) return;

    if (dg.kind === 'pan'){
      crop.dx = dg.dx0 + (e.clientX - dg.sx);
      crop.dy = dg.dy0 + (e.clientY - dg.sy);
      clampPan();
      drawCropCanvas();
      return;
    }

    var dx = (e.clientX - dg.sx) / dg.ir.w;
    var dy = (e.clientY - dg.sy) / dg.ir.h;
    var minW = 48 / dg.ir.w;
    var minH = 48 / dg.ir.h;

    if (dg.kind === 'move'){
      crop.rect.x = clamp(dg.r0.x + dx, 0, 1 - dg.r0.w);
      crop.rect.y = clamp(dg.r0.y + dy, 0, 1 - dg.r0.h);
    } else {
      var x0 = dg.r0.x, y0 = dg.r0.y;
      var x1 = dg.r0.x + dg.r0.w, y1 = dg.r0.y + dg.r0.h;
      if (dg.h.indexOf('w') >= 0) x0 = clamp(x0 + dx, 0, x1 - minW);
      if (dg.h.indexOf('e') >= 0) x1 = clamp(x1 + dx, x0 + minW, 1);
      if (dg.h.indexOf('n') >= 0) y0 = clamp(y0 + dy, 0, y1 - minH);
      if (dg.h.indexOf('s') >= 0) y1 = clamp(y1 + dy, y0 + minH, 1);
      crop.rect = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    updateFrame();
  }

  function onPointerUp(e){
    delete pts[e.pointerId];
    if (Object.keys(pts).length < 2) pinch = null;
    if (!crop.drag) return;
    crop.drag = null;
    cf.style.cursor = '';
    try { mstage.releasePointerCapture(e.pointerId); } catch (err) {}
  }

  mstage.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  mstage.addEventListener('wheel', function(e){
    if (modal.hidden || crop.mode !== 'circle') return;
    e.preventDefault();
    crop.zoom = clamp(crop.zoom * (e.deltaY < 0 ? 1.08 : 0.926), 1, 4);
    clampPan();
    drawCropCanvas();
  }, { passive: false });

  window.addEventListener('resize', function(){
    if (!modal.hidden && crop.img) layoutCrop();
  });

  document.getElementById('mCancel').addEventListener('click', closeCrop);

  document.getElementById('mOk').addEventListener('click', function(){
    if (!crop.img){ closeCrop(); return; }
    var result = null;

    if (crop.mode === 'rect'){
      var r = crop.rect;
      var sx = Math.round(r.x * crop.img.width);
      var sy = Math.round(r.y * crop.img.height);
      var sw = Math.max(1, Math.round(r.w * crop.img.width));
      var sh = Math.max(1, Math.round(r.h * crop.img.height));
      sw = Math.min(sw, crop.img.width - sx);
      sh = Math.min(sh, crop.img.height - sy);

      var c = document.createElement('canvas');
      c.width = sw;
      c.height = sh;
      c.getContext('2d').drawImage(crop.img, sx, sy, sw, sh, 0, 0, sw, sh);
      result = c;
    } else {
      var D = crop.circleD;
      var baseS = Math.max(D / crop.img.width, D / crop.img.height);
      var s = baseS * crop.zoom;
      var size = D / s;
      var left = crop.img.width / 2 - (D / 2 + crop.dx) / s;
      var top = crop.img.height / 2 - (D / 2 + crop.dy) / s;

      var S = clamp(Math.round(size), 160, 1024);
      var c2 = document.createElement('canvas');
      c2.width = S;
      c2.height = S;
      var g = c2.getContext('2d');
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, S, S);
      g.drawImage(crop.img, left, top, size, size, 0, 0, S, S);
      result = c2;
    }

    var cb = crop.onDone;
    closeCrop();
    if (cb) cb(result);
  });

  /* ================= 卡片 ================= */

  var cardPost = document.getElementById('cardPost');
  var cardAvatar = document.getElementById('cardAvatar');
  var filePost = document.getElementById('filePost');
  var fileAvatar = document.getElementById('fileAvatar');

  function buildThumb(canvas, cls, name, sizeText, recropFn, replaceFn){
    var wrap = document.createElement('div');
    wrap.className = 'thumb-wrap';

    var img = document.createElement('img');
    img.className = cls;
    img.src = thumbDataURL(canvas, cls === 'thumb' ? 260 : 130);
    wrap.appendChild(img);

    var meta = document.createElement('div');
    meta.className = 'thumb-meta';

    var n = document.createElement('div');
    n.className = 'n';
    n.textContent = name;
    meta.appendChild(n);

    var s = document.createElement('div');
    s.className = 's';
    s.textContent = sizeText;
    meta.appendChild(s);

    var row = document.createElement('div');
    row.className = 'r-row';

    var r = document.createElement('span');
    r.className = 'r';
    r.textContent = '重新裁切';
    r.addEventListener('click', function(ev){
      ev.stopPropagation();
      recropFn();
    });
    row.appendChild(r);

    var r2 = document.createElement('span');
    r2.className = 'r';
    r2.textContent = '更换图片';
    r2.addEventListener('click', function(ev){
      ev.stopPropagation();
      replaceFn();
    });
    row.appendChild(r2);

    meta.appendChild(row);
    wrap.appendChild(meta);
    return wrap;
  }

  function applyPost(){
    var c = state.post;
    var node = buildThumb(c, 'thumb', '配图', c.width + ' × ' + c.height, function(){
      openCrop('rect', state.postSrc, function(result){
        state.post = result;
        applyPost();
        renderCard();
      });
    }, function(){
      filePost.click();
    });
    cardPost.innerHTML = '';
    cardPost.appendChild(node);
    cardPost.appendChild(filePost);
    cardPost.classList.add('has');
  }

  function applyAvatar(){
    var c = state.avatar;
    var node = buildThumb(c, 'thumb-round', '头像', c.width + ' × ' + c.height, function(){
      openCrop('circle', state.avatarSrc, function(result){
        state.avatar = result;
        applyAvatar();
        renderCard();
      });
    }, function(){
      fileAvatar.click();
    });
    cardAvatar.innerHTML = '';
    cardAvatar.appendChild(node);
    cardAvatar.appendChild(fileAvatar);
    cardAvatar.classList.add('has');
  }

  cardPost.addEventListener('click', function(e){
    if (e.target.classList.contains('r')) return;
    filePost.click();
  });

  cardAvatar.addEventListener('click', function(e){
    if (e.target.classList.contains('r')) return;
    fileAvatar.click();
  });

  filePost.addEventListener('change', function(){
    var f = filePost.files && filePost.files[0];
    if (!f) return;
    readImage(f).then(function(img){
      state.postSrc = img;
      openCrop('rect', img, function(result){
        state.post = result;
        applyPost();
        renderCard();
      });
    }).catch(function(){ toast('这张图读不出来，换一张试试'); });
    filePost.value = '';
  });

  fileAvatar.addEventListener('change', function(){
    var f = fileAvatar.files && fileAvatar.files[0];
    if (!f) return;
    readImage(f).then(function(img){
      state.avatarSrc = img;
      openCrop('circle', img, function(result){
        state.avatar = result;
        applyAvatar();
        renderCard();
      });
    }).catch(function(){ toast('头像读不出来，换一张试试'); });
    fileAvatar.value = '';
  });

  /* ================= 输入 ================= */

  document.getElementById('nickname').addEventListener('input', function(e){
    state.nickname = e.target.value;
    renderCard();
  });

  var capEl = document.getElementById('caption');
  var counterEl = document.getElementById('counter');
  function syncCounter(){ counterEl.textContent = capEl.value.length + ' / 120'; }

  capEl.addEventListener('input', function(e){
    state.caption = e.target.value;
    syncCounter();
    renderCard();
  });

  document.getElementById('identity').addEventListener('input', function(e){
    state.identity = e.target.value;
    renderCard();
  });

  document.getElementById('segNickColor').addEventListener('click', function(e){
    var btn = e.target.closest('button');
    if (!btn) return;
    var v = btn.getAttribute('data-c');
    if (!v || v === state.nickColor) return;
    state.nickColor = v;
    Array.prototype.forEach.call(this.querySelectorAll('button'), function(b){
      b.classList.toggle('on', b === btn);
    });
    renderCard();
  });

  document.getElementById('segNickShadow').addEventListener('click', function(e){
    var btn = e.target.closest('button');
    if (!btn) return;
    var v = btn.getAttribute('data-s') === 'on';
    if (v === state.nickShadow) return;
    state.nickShadow = v;
    Array.prototype.forEach.call(this.querySelectorAll('button'), function(b){
      b.classList.toggle('on', b === btn);
    });
    renderCard();
  });

  document.getElementById('segBg').addEventListener('click', function(e){
    var btn = e.target.closest('button');
    if (!btn) return;
    var v = btn.getAttribute('data-bg');
    if (!v || v === state.bg) return;
    state.bg = v;
    Array.prototype.forEach.call(this.querySelectorAll('button'), function(b){
      b.classList.toggle('on', b === btn);
    });
    renderCard();
  });

  /* ================= 导出 ================= */

  /* ================= 保存到相册 =================
     容器相册接口调用有三条路：success/fail 回调、返回 Promise、两者都不给。
     这里同时接回调和 Promise，先到先算；两条都没响应用 8 秒超时兜住，
     避免用户点了以后永远拿不到结果。
     失败原因一律原样带出来，不再折叠成「未知错误」。 */

  function miniToolApi(){
    var xhs = window.xhs;
    var mt = xhs && xhs.miniTool;
    return mt && typeof mt.saveImageToPhotosAlbum === 'function' ? mt : null;
  }

  // 错误对象形态不确定：{errMsg} / Error 实例 / 字符串 / 数字，都要能读出人话
  function errText(e){
    if (e === undefined || e === null || e === '') return '无返回内容';
    if (typeof e === 'string') return e;
    if (typeof e === 'number' || typeof e === 'boolean') return String(e);

    var msg = '';
    if (e.errMsg) msg = String(e.errMsg);
    else if (e.message) msg = String(e.message);
    else if (e.msg) msg = String(e.msg);

    var code = (e.errCode !== undefined && e.errCode !== null) ? e.errCode : e.code;
    if (msg){
      return (code !== undefined && code !== null) ? (msg + '（错误码 ' + code + '）') : msg;
    }

    try {
      var j = JSON.stringify(e);
      if (j && j !== '{}' && j !== '[]') return j;
    } catch (x){}

    return Object.prototype.toString.call(e);
  }

  // 把对象打成一行看结构，太长就截断
  function clip(v, n){
    var t;
    if (typeof v === 'string') t = v;
    else {
      try { t = JSON.stringify(v); } catch (e){ t = Object.prototype.toString.call(v); }
    }
    t = String(t === undefined ? 'undefined' : t);
    return t.length > n ? (t.slice(0, n) + '…') : t;
  }

  // 相册权限被拒要单独提示，否则用户只会一遍遍重试
  function isAuthFail(t){
    return /deny|denied|authoriz|permission|not\s*allowed|权限|授权|拒绝/i.test(t);
  }

  function callApi(mt, name, params, cb, timeoutMs){
    var settled = false;
    var timer = null;

    function once(ok, payload){
      if (settled) return;
      settled = true;
      if (timer){ clearTimeout(timer); timer = null; }
      cb(ok, payload);
    }

    var arg = {};
    var k;
    for (k in params){
      if (Object.prototype.hasOwnProperty.call(params, k)) arg[k] = params[k];
    }
    arg.success = function(res){ once(true, res); };
    arg.fail = function(err){ once(false, err); };
    arg.complete = function(){};

    var ret;
    try {
      ret = mt[name](arg);
    } catch (e){
      once(false, e);
      return;
    }

    if (ret && typeof ret.then === 'function'){
      ret.then(function(res){ once(true, res); }, function(err){ once(false, err); });
    }

    var wait = timeoutMs || 8000;
    timer = setTimeout(function(){
      once(false, { errMsg: name + ':fail 容器无响应，' + (wait / 1000) + ' 秒内既没有回调也没有返回结果' });
    }, wait);
  }

  /* ================= 保存到相册 =================
     容器对单个 bridge 参数的体积有上限，超了返回 invalid parameter; reason=too_large。
     关键点：writeTempFile 之后传给相册的是临时文件路径（几十字节），
     体积限制就不再适用。所以优先把图落成临时文件，尽量保住 PNG 无损；
     只有 writeTempFile 这条路过不去，才降 JPEG 直接传 data URI。 */

  var MAX_B64 = 900 * 1024;   // 直传 data URI 时的体积红线（保守值，容器真实上限未公开）

  // 最近一次真正交给相册的那份图：writeTempFile 的路径，或直传时的 data URI。
  // 发布笔记直接复用它，和相册里存的保证是同一张
  var lastSavedUrl = '';

  function kbOf(s){ return Math.round(String(s).length / 1024); }
  function sizeDesc(){ return cv.width + ' × ' + cv.height; }

  // 只有体积类失败才值得降质量重试，权限、参数格式之类降了也白降
  function isSizeFail(t){
    return /too_large|too\s*large|exceed|size|limit|large|过大|超限|超过/i.test(t);
  }

  function saveToAlbum(mt, done){
    var png;
    try {
      png = cv.toDataURL('image/png');
    } catch (e){
      done(false, '生成图片数据失败：' + errText(e));
      return;
    }
    if (!png || png.indexOf('data:image') !== 0){
      done(false, '生成图片数据异常，返回值不是 data URI');
      return;
    }

    var hasTemp = typeof mt.writeTempFile === 'function';

    // 尝试顺序：无损优先 → 走临时文件 → 实在不行才把大 base64 直接塞给相册
    var plan = [];
    if (hasTemp){
      plan.push({ via: 'temp', q: -1, name: 'PNG（无损）' });
      plan.push({ via: 'temp', q: 0.85, name: 'JPEG q0.85' });
    } else if (png.length <= MAX_B64){
      plan.push({ via: 'direct', q: -1, name: 'PNG（无损）' });
    }
    plan.push({ via: 'direct', q: 0.85, name: 'JPEG q0.85' });
    plan.push({ via: 'direct', q: 0.70, name: 'JPEG q0.70' });

    var idx = 0;
    var trail = [];

    function giveUp(reason){
      done(false, '保存失败：' + reason + '\n\n图片：' + sizeDesc()
        + '\n尝试记录：\n' + trail.join('\n'));
    }

    function putToAlbum(filePath, entry){
      callApi(mt, 'saveImageToPhotosAlbum', { filePath: filePath }, function(ok, res){
        if (ok){
          lastSavedUrl = filePath;
          done(true, '已保存到相册 ' + sizeDesc());
          return;
        }
        var t = errText(res);
        if (isAuthFail(t)){
          done(false, '相册权限未开启：请到系统「设置」里允许本应用访问相册，再点一次保存。\n\n' + t);
          return;
        }
        trail.push(entry + ' → 相册失败：' + t);
        if (!isSizeFail(t)){
          // 不是体积问题，换格式也没用，直接收手
          giveUp(t);
          return;
        }
        next();
      });
    }

    function next(){
      if (idx >= plan.length){
        giveUp('下面每种方式都被拒绝了');
        return;
      }

      var step = plan[idx++];
      var dataUrl;
      try {
        dataUrl = (step.q < 0) ? png : cv.toDataURL('image/jpeg', step.q);
      } catch (e){
        trail.push('· ' + step.name + '：生成数据失败 ' + errText(e));
        next();
        return;
      }

      var entry = '· ' + step.name + '，' + kbOf(dataUrl) + ' KB';

      if (step.via !== 'temp'){
        putToAlbum(dataUrl, entry + '（直传 data URI）');
        return;
      }

      // 几百 KB 到几 MB 的 base64 跨 bridge 传输可能很慢，不能按 8 秒判死
      callApi(mt, 'writeTempFile', { data: dataUrl }, function(ok, res){
        if (!ok){
          var et = errText(res);
          trail.push(entry + ' → writeTempFile 失败：' + et);
          if (!isSizeFail(et)){
            // 临时文件能力本身有问题，跳过剩余 temp 步骤
            while (idx < plan.length && plan[idx].via === 'temp') idx++;
          }
          next();
          return;
        }
        var fp = res && (res.filePath || (res.data && res.data.filePath));
        if (!fp){
          trail.push(entry + ' → writeTempFile 未返回 filePath：' + clip(res, 160));
          next();
          return;
        }
        trail.push(entry + ' → writeTempFile 成功，路径 ' + clip(fp, 60));
        putToAlbum(fp, entry + '（临时文件）');
      }, 20000);
    }

    next();
  }

  /* ================= 保存出错弹窗 =================
     失败一律走弹窗而不是 toast：toast 只能看不能选，
     而这类信息是要截给作者排查的，必须能复制。 */

  var errboxEl = document.getElementById('errbox');
  var errMsgEl = document.getElementById('errMsg');

  function showSaveError(msg){
    errMsgEl.textContent = msg;
    errboxEl.hidden = false;
  }

  function closeSaveError(){
    errboxEl.hidden = true;
  }

  /* 保存成功同样用弹窗：落进相册这件事 toast 一闪就没了，
     用户不一定看清，事后还要回相册翻一遍确认。 */
  var okboxEl = document.getElementById('okbox');

  function showSaveOk(){
    okboxEl.hidden = false;
  }

  document.getElementById('okClose').addEventListener('click', function(){
    okboxEl.hidden = true;
  });

  /* ================= 发布为小红书笔记 =================
     容器里才有 postNote。普通浏览器（包括手机浏览器打开网页版）没有 window.xhs，
     按钮保持 hidden，不会出现一个点了没反应的入口。
     postNote 的参数表里没有携带小工具入口的字段，文档也要求「表中未声明的字段不要传」，
     标题不预填；正文只放一行说明和三个话题，内容由用户自己决定。 */

  var publishBtn = document.getElementById('okPublish');

  // 发布时预填的正文。话题在真机上识别不成可点标签，这里就按普通文本写，
  // 不再指望平台把它解析成话题
  var NOTE_CONTENT = '（别忘了生成激励话题，爽吃海猫大米：'
    + '#明日方舟 #明日方舟创作者应援计划 #星星不愿入睡）';

  function postNoteApi(){
    var xhs = window.xhs;
    var mt = xhs && xhs.miniTool;
    return mt && typeof mt.postNote === 'function' ? mt : null;
  }

  if (postNoteApi()) publishBtn.hidden = false;

  function publishNote(){
    var mt = postNoteApi();
    if (!mt) return;

    var btn = publishBtn;
    if (btn.disabled) return;

    var oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '正在准备…';

    function restore(){
      btn.disabled = false;
      btn.textContent = oldText;
    }

    function go(url){
      // 唤起成功后发布页会盖住小工具，这里把弹窗收掉，用户回来不会看到旧的
      callApi(mt, 'postNote', {
        pageType: 'photo_publish',
        content: NOTE_CONTENT,
        mediaInfo: { image_resources: [{ url: url }] }
      }, function(ok, res){
        restore();
        if (ok){
          okboxEl.hidden = true;
          return;
        }
        toast('没能打开发布页：' + errText(res), 5000);
      }, 15000);
    }

    // 刚保存到相册时已经把图落成文件了，直接拿那份过去，
    // 不再重新编码一遍——省一次 PNG 编码和一次写盘，也保证两处是同一张图
    if (lastSavedUrl){
      go(lastSavedUrl);
      return;
    }

    // 兜底：没记录到相册那次的来源（比如走了别的保存路径），现场生成一份
    var png;
    try {
      png = cv.toDataURL('image/png');
    } catch (e){
      restore();
      toast('图片数据生成失败：' + errText(e), 4000);
      return;
    }

    if (typeof mt.writeTempFile === 'function'){
      callApi(mt, 'writeTempFile', { data: png }, function(ok, res){
        var path = ok && res && (res.filePath || res.tempFilePath);
        go(path || png);
      }, 20000);
    } else {
      go(png);
    }
  }

  publishBtn.addEventListener('click', publishNote);

  function copyPlain(text){
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'readonly');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;';
    document.body.appendChild(ta);

    var ok = false;
    try {
      ta.focus();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
    } catch (e){
      ok = false;
    }
    document.body.removeChild(ta);

    if (ok) return true;

    // execCommand 不可用时试现代剪贴板接口（需安全上下文）
    if (navigator.clipboard && navigator.clipboard.writeText){
      try {
        navigator.clipboard.writeText(text);
        return true;
      } catch (e2){}
    }
    return false;
  }

  document.getElementById('errCopy').addEventListener('click', function(){
    if (errboxEl.hidden) return;
    var t = errMsgEl.textContent || '';
    if (copyPlain(t)){
      closeSaveError();
      toast('报错信息已复制', 2600);
      return;
    }
    // 复制不出来就别关窗：用户点这个按钮就是要拿到这段话
    toast('自动复制没成功，请长按上面的文字手动复制', 5200);
  });

  /* ================= 浏览器下载（PC） =================
     没有容器相册接口时走这条：toBlob 编码成 PNG，挂一个带 download 的 <a> 点一下，
     落点由浏览器的下载设置决定。浏览器不会回报下载是否真的落地，
     所以这里只以「已触发下载」算成功。
     手机自带浏览器基本不认 download 属性，点了会直接打开图片，属于可接受的退化。 */

  function stamp(){
    var d = new Date();
    function p(n){ return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate())
      + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }

  function downloadInBrowser(){
    var btn = document.getElementById('btnPng');
    var oldHTML = btn.innerHTML;

    function restore(){
      btn.disabled = false;
      btn.innerHTML = oldHTML;
    }

    btn.disabled = true;
    btn.textContent = '正在导出…';

    function save(blob){
      restore();
      if (!blob){
        showSaveError('导出失败：浏览器没能把画布编码成 PNG');
        return;
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'pic-card-' + stamp() + '.png';
      document.body.appendChild(a);
      try {
        a.click();
      } catch (e){
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
        showSaveError('浏览器拒绝触发下载：' + errText(e));
        return;
      }
      setTimeout(function(){
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 1500);
      showSaveOk();
    }

    try {
      renderCard();
    } catch (e){
      restore();
      showSaveError('生成图片数据失败：' + errText(e));
      return;
    }

    if (typeof cv.toBlob === 'function'){
      cv.toBlob(save, 'image/png');
      return;
    }

    // 极老的浏览器没有 toBlob，退回 data URI
    var uri;
    try {
      uri = cv.toDataURL('image/png');
    } catch (e2){
      restore();
      showSaveError('生成图片数据失败：' + errText(e2));
      return;
    }
    var bin = atob(uri.split(',')[1]);
    var buf = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    save(new Blob([buf], { type: 'image/png' }));
  }

  document.getElementById('btnPng').addEventListener('click', function(){
    if (!state.post){ toast('先上传一张配图'); return; }

    var mt = miniToolApi();
    if (!mt){ downloadInBrowser(); return; }

    var btn = this;
    if (btn.disabled) return;

    var oldHTML = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = '正在保存…';
    // 先清掉上一次的记录，免得这次失败后发布按钮拿到过期的那张图
    lastSavedUrl = '';

    var finished = false;
    function done(ok, msg){
      if (finished) return;
      finished = true;
      btn.disabled = false;
      btn.innerHTML = oldHTML;
      if (ok) showSaveOk();
      else showSaveError(msg);
    }

    try {
      renderCard();
      saveToAlbum(mt, done);
    } catch (e){
      done(false, '保存过程出错：' + errText(e));
    }
  });

  /* ================= 提示 ================= */

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg, ms){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, ms || 2000);
  }

  /* ================= 顶部安全区 =================
     容器是沉浸式的（viewport-fit=cover），页面会铺到状态栏下面，
     所以必须自己把内容让出来。取值规则按小工具文档：
     内容顶部 = max(safeArea.top, 可见宿主按钮的 bottom)，再加 8px 呼吸位，
     不额外叠加 statusBarHeight（文档明确说明无需叠加）。 */

  function isVisibleRect(r){
    return !!r && typeof r.width === 'number' && typeof r.height === 'number' && r.width > 0 && r.height > 0;
  }

  function applyWindowInfo(info){
    if (!info || typeof info !== 'object') return;

    var safe = info.safeArea;
    var mb = info.menuButtons;

    // 两样都没给说明这份快照没有可用数据，宁可保留 CSS 兜底，也不要用 0 覆盖掉
    var hasSafe = !!safe && typeof safe.top === 'number' && isFinite(safe.top);
    var hasMenu = !!mb && typeof mb === 'object';
    if (!hasSafe && !hasMenu) return;

    var top = hasSafe ? safe.top : 0;
    mb = mb || {};
    // 优先用胶囊矩形；没有胶囊时退回实际返回的 back / me / share
    var rects = isVisibleRect(mb.capsule)
      ? [mb.capsule]
      : [mb.back, mb.me, mb.share];

    var i;
    for (i = 0; i < rects.length; i++){
      if (isVisibleRect(rects[i]) && typeof rects[i].bottom === 'number' && isFinite(rects[i].bottom)){
        if (rects[i].bottom > top) top = rects[i].bottom;
      }
    }

    if (top < 0) top = 0;
    // 有避让需求时留 8px 呼吸位；本来就是 0 就不要凭空加
    document.documentElement.style.setProperty('--safe-top', (top > 0 ? Math.round(top + 8) : 0) + 'px');
  }

  function syncSafeTop(){
    var xhs = window.xhs;
    var mt = xhs && xhs.miniTool;
    if (!mt || typeof mt.getWindowInfo !== 'function') return;

    var r;
    try {
      r = mt.getWindowInfo();
    } catch (e){
      return;
    }

    if (r && typeof r.then === 'function'){
      r.then(applyWindowInfo, function(){});
    } else {
      applyWindowInfo(r);
    }
  }

  /* ================= 字体加载 =================
     canvas 用文字画图时，字体没就绪会先按回退字体画上去，之后不会自动重画。
     这里主动把两个字重拉起来，加载完再重绘一次。 */

  function watchFonts(){
    if (!document.fonts || typeof document.fonts.load !== 'function') return;
    var a, b;
    try {
      a = document.fonts.load('500 16px "RD Sans"');
      b = document.fonts.load('700 16px "RD Sans"');
    } catch (e){
      return;
    }
    if (!a || !b || typeof a.then !== 'function') return;
    // 任一字重就绪就重画一次，两个都到了再补一次
    function again(){ renderCard(); }
    a.then(again, function(){});
    b.then(again, function(){});
  }

  /* ================= 启动 ================= */

  syncCounter();
  renderEmpty();
  syncSafeTop();
  loadGameBg();
  loadDefaultAvatar();
  watchFonts();
})();
