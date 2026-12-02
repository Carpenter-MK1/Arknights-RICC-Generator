
(function(){
  'use strict';

  var BASE = 1080;
  var FONT = '"Noto Sans SC","Source Han Sans SC","Noto Sans Hans","PingFang SC","Microsoft YaHei",sans-serif';
  var MONO = 'ui-monospace,"SF Mono",Consolas,"Courier New",monospace';
  var TEAL = '#28dcd9';

  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');

  var state = {
    postSrc: null,
    post: null,
    avatarSrc: null,
    avatar: null,
    nickname: '刀客塔',
    nickColor: 'white',
    nickShadow: false,
    caption: '替换为文案',
    identity: '',
    bg: 'none'
  };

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
    var caption = String(state.caption).trim();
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

    // 头像：直接圆裁贴图，不加白框
    ctx.save();
    ctx.beginPath();
    ctx.arc(avCx, avCy, avD / 2, 0, Math.PI * 2);
    ctx.clip();
    if (state.avatar){
      ctx.drawImage(state.avatar, avCx - avD / 2, avCy - avD / 2, avD, avD);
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
    var nick = String(state.nickname || '').trim();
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
     「仿游戏」不再铺纯色，而是一张灰线稿底图。底图 cover 铺满整个输出画布、
     居中取景，白色卡片叠在中间。底图未解码完时先退回原来的 #949494，
     加载完再重绘一次，不会留下半截空白。 */

  // 内联的底图（WebP，1149×1315）。换成自己的图只要替换这个字符串
  var GAME_BG = 'data:image/webp;base64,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';
  var GAME_BG_FALLBACK = '#949494';

  var bgImg = null;
  var bgLoading = false;

  function drawGameBg(w, h){
    if (!bgImg){
      ctx.fillStyle = GAME_BG_FALLBACK;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    // cover：等比放大到两边都盖满，多出来的部分居中裁掉
    var s = Math.max(w / bgImg.width, h / bgImg.height);
    var dw = bgImg.width * s;
    var dh = bgImg.height * s;
    ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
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

  /* ================= 启动 ================= */

  syncCounter();
  renderEmpty();
  syncSafeTop();
  loadGameBg();
})();
