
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
    nickShadow: true,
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
    ctx.fillText('先上传一张动态图', 430, 270);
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
    var margin = 84 * k;          // 灰底模式下的外边距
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
      ctx.fillStyle = '#949494';
      ctx.fillRect(0, 0, outW, outH);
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

    mTitle.textContent = mode === 'rect' ? '裁切动态图' : '裁切头像';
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
    var node = buildThumb(c, 'thumb', '动态图', c.width + ' × ' + c.height, function(){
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

  document.getElementById('btnNickShadow').addEventListener('click', function(){
    state.nickShadow = !state.nickShadow;
    this.classList.toggle('on', state.nickShadow);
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

  document.getElementById('btnPng').addEventListener('click', function(){
    if (!state.post){ toast('先上传一张动态图'); return; }

    var mt = miniToolApi();
    if (!mt){ toast('当前环境不支持保存到相册'); return; }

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
      if (ok) toast(msg, 4000);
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
})();
