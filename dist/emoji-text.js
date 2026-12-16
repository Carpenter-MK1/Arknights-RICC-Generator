/* 文案里的预设表情标记：【表情名】。
   只有名称在本地表情表里、括号完整的标记才当表情；其余文字照常排版。
   文案输入仍是原生 textarea，标记以可删除的原文保存，Canvas 输出时逐枚换成图集贴图。 */
(function(){
  'use strict';
  var SET = window.EMOJI_SET || null;
  var names = SET && SET.names ? SET.names : [];
  var index = {};
  for (var i = 0; i < names.length; i++) index[names[i]] = i;

  // 从 s[i] 开始若是合法表情标记，返回它的原文长度；否则返回 0
  function tokenLen(s, i){
    if (!names.length || s.charAt(i) !== '【') return 0;
    var j = s.indexOf('】', i + 1);
    if (j < 0) return 0;
    var name = s.slice(i + 1, j);
    return Object.prototype.hasOwnProperty.call(index, name) ? j + 1 - i : 0;
  }

  // 表情图尺寸：略大于字身，视觉上跟正文等高
  function sizeFor(fs){ return names.length && fs > 0 ? Math.round(fs * 1.22) : 0; }

  // 切成排版单位：表情标记整体算一个单位，其余按 Unicode 码点
  function atoms(s){
    var out = [], i = 0;
    while (i < s.length){
      var len = tokenLen(s, i);
      if (len){
        out.push({ t: s.slice(i, i + len), e: index[s.slice(i + 1, i + len - 1)] });
        i += len;
        continue;
      }
      var cp = s.charCodeAt(i);
      var n = (cp >= 0xD800 && cp <= 0xDBFF && i + 1 < s.length) ? 2 : 1;
      out.push({ t: s.slice(i, i + n), e: -1 });
      i += n;
    }
    return out;
  }

  // 一行原文的宽度：普通文字照常量，表情标记按图宽算
  function width(g, s, emojiSize){
    if (!emojiSize || emojiSize <= 0 || !names.length) return g.measureText(String(s)).width;
    var w = 0, buf = '', i = 0;
    while (i < s.length){
      var len = tokenLen(s, i);
      if (len){
        if (buf){ w += g.measureText(buf).width; buf = ''; }
        w += emojiSize;
        i += len;
        continue;
      }
      buf += s.charAt(i);
      i++;
    }
    if (buf) w += g.measureText(buf).width;
    return w;
  }

  var img = null, ready = false, wait = [];
  if (SET && SET.src){
    img = new Image();
    img.onload = function(){
      ready = true;
      var list = wait;
      wait = [];
      for (var k = 0; k < list.length; k++) list[k]();
    };
    img.onerror = function(){ img = null; };
    img.src = SET.src;
  }

  // 图集就绪后回调（用于重绘）
  function onReady(fn){
    if (ready) fn();
    else if (img) wait.push(fn);
  }

  /* 画一行含表情的原文，返回行尾 x。
     g.font / fillStyle 由调用方设好；baseline 只用 'top' 与 'alphabetic' 两种，
     对应正文在简略小卡（top）和展开详情（alphabetic）的基线。 */
  function draw(g, s, x, y, fs, emojiSize, baseline){
    if (!emojiSize || emojiSize <= 0 || !names.length){
      g.fillText(s, x, y);
      return x + g.measureText(s).width;
    }
    var buf = '';
    var dy = baseline === 'top' ? 0.5 * fs - 0.51 * emojiSize : -0.38 * fs - 0.51 * emojiSize;
    var i = 0;
    while (i < s.length){
      var len = tokenLen(s, i);
      if (len){
        if (buf){ g.fillText(buf, x, y); x += g.measureText(buf).width; buf = ''; }
        if (ready && img){
          var idx = index[s.slice(i + 1, i + len - 1)];
          var col = idx % SET.cols, row = Math.floor(idx / SET.cols);
          g.drawImage(img, col * SET.cell, row * SET.cell, SET.cell, SET.cell, x, y + dy, emojiSize, emojiSize);
        }
        x += emojiSize;
        i += len;
        continue;
      }
      buf += s.charAt(i);
      i++;
    }
    if (buf){ g.fillText(buf, x, y); x += g.measureText(buf).width; }
    return x;
  }

  window.EmojiText = {
    names: names,
    tokenLen: tokenLen,
    sizeFor: sizeFor,
    atoms: atoms,
    width: width,
    draw: draw,
    onReady: onReady
  };
})();
