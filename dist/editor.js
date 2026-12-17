/* 试验版仅在本地浏览器编辑，一切点击区域跟随实际绘制坐标。 */
function makePlaceholder(){
  var c = document.createElement('canvas');
  c.width = 1080; c.height = 820;
  var g = c.getContext('2d');
  var sky = g.createLinearGradient(0,0,160,810);
  sky.addColorStop(0,'#263c50');sky.addColorStop(.58,'#68929e');sky.addColorStop(1,'#cee6df');
  g.fillStyle=sky;g.fillRect(0,0,c.width,c.height);
  g.fillStyle='#e1f5df99';g.beginPath();g.arc(836,266,83,0,Math.PI*2);g.fill();
  function ridge(color,points){
    g.fillStyle=color;g.beginPath();g.moveTo(0,820);
    for(var i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.lineTo(1080,820);g.closePath();g.fill();
  }
  ridge('#91b9bc',[0,436,125,322,204,406,298,372,548,567,745,421,799,456,933,304,1080,391]);
  ridge('#588793',[0,385,123,456,211,436,404,602,537,611,641,507,701,537,774,494,892,539,1080,326]);
  ridge('#365b6c',[0,473,88,517,192,499,292,590,386,621,507,669,646,623,701,637,799,558,841,574,932,483,1080,438]);
  ridge('#223e52',[0,551,176,632,254,628,444,731,572,749,811,676,901,601,953,612,1080,533]);
  return c;
}

function createCardEditor(state,cv,render){
  'use strict';
  function el(id){return document.getElementById(id);}
  function on(id,fn){el(id).addEventListener('click',fn);}
  function move(id,parent){el(parent).appendChild(el(id));}
  var board=el('board'), work=el('work'), box=el('inlineBox'), caret=el('caret');
  var rects,scale,field='',writer,initial,viewX,viewY,extended=false;
  var measure=document.createElement('canvas').getContext('2d');
  var labels={nickname:'昵称',caption:'文案',identity:'点赞人'};
  var vv=window.visualViewport;
  el('logo').appendChild(document.querySelector('.brand'));
  move('segMode','modes');move('cardPost','photoControls');
  var picker=el('avPicker').querySelector('.errcard');
  var title=document.createElement('h2');title.className='errTitle';title.textContent='发帖人';
  picker.insertBefore(title,picker.firstChild);
  var choices=picker.querySelector('.avopts');
  ['segPoster','posterOfficial','posterCustom'].forEach(function(id){picker.insertBefore(el(id),choices);});
  el('posterCustom').appendChild(choices);
  el('avCancel').textContent='完成';
  move('nickname','controls');
  var preferences=el('preferences');
  function syncAppearance(){
    preferences.classList.toggle('detail',state.mode==='full');
    el('segWm').setAttribute('aria-pressed',String(state.wm));
    el('segNickShadow').setAttribute('aria-pressed',String(state.nickShadow));
    var choices=preferences.querySelectorAll('.choices button');
    for(var i=0;i<choices.length;i++){
      choices[i].setAttribute('aria-pressed',String(choices[i].classList.contains('on')));
    }
  }
  syncAppearance();
  preferences.addEventListener('click',syncAppearance);
  el('modes').addEventListener('click',function(){syncAppearance();viewport();});
  on('closePhoto',function(){el('picture').hidden=true;});
  on('photoHit',function(){if(state.post)el('picture').hidden=false;else el('filePost').click();});
  on('avatarHit',function(){el('avPicker').hidden=false;});
  ['cardPost','cardAvatar'].forEach(function(id){
    el(id).addEventListener('click',function(e){
      if(e.target.closest('.r')){el('picture').hidden=true;el('avPicker').hidden=true;}
    },true);
  });
  el('officialPick').addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();this.click();}});
  el('officialGrid').addEventListener('click',function(e){if(e.target.closest('.chitem'))el('avPicker').hidden=true;});
  ['picture','avPicker'].forEach(function(id){on(id,function(e){if(e.target===this)this.hidden=true;});});

  // 文案编辑时的工具：高亮/话题/预设表情；标记原文保存在 textarea 里，成图再换成贴图
  var emojiToggle=el('emojiToggle'),emojiPicker=el('emojiPicker'),captionTools=el('captionTools');
  if (window.EMOJI_SET && EmojiText.names.length){
    var emojiCss=document.createElement('style');
    emojiCss.textContent='#emojiPicker .emojiItem{background-image:url("'+EMOJI_SET.src+'");background-size:'+(EMOJI_SET.cols*100)+'% '+(EMOJI_SET.rows*100)+'%}';
    document.head.appendChild(emojiCss);
    var stepX=100/(EMOJI_SET.cols-1),stepY=100/(EMOJI_SET.rows-1);
    EmojiText.names.forEach(function(name,idx){
      var b=document.createElement('button');
      b.type='button';b.className='emojiItem';b.title=name;
      b.setAttribute('aria-label','插入表情：'+name);
      b.setAttribute('data-emoji',name);
      b.style.backgroundPosition=(idx%EMOJI_SET.cols*stepX)+'% '+((idx/EMOJI_SET.cols|0)*stepY)+'%';
      emojiPicker.appendChild(b);
    });
  }
  captionTools.hidden=true;
  emojiToggle.hidden=!emojiPicker.children.length;
  function setEmojiOpen(open){
    if(!emojiPicker.children.length)open=false;
    if(emojiPicker.hidden===!open)return;
    emojiPicker.hidden=!open;
    emojiToggle.setAttribute('aria-expanded',String(open));
    if(rects&&field)layout();
  }
  function insertPlain(text,caretOffset){
    if(!field||field!=='caption'||!writer)return;
    var a=snap(writer.selectionStart,'start'),b=snap(writer.selectionEnd,'end');
    var max=writer.maxLength>0?writer.maxLength:120;
    if(writer.value.slice(0,a).length+text.length+writer.value.slice(b).length>max)return;
    setEmojiOpen(false);
    replaceRange(a,b,text,a+caretOffset);
  }
  function insertEmoji(name){
    if(!field||field!=='caption'||!writer)return;
    var token='【'+name+'】';
    var a=snap(writer.selectionStart,'start'),b=snap(writer.selectionEnd,'end');
    var max=writer.maxLength>0?writer.maxLength:120;
    if(writer.value.slice(0,a).length+token.length+writer.value.slice(b).length>max)return;
    replaceRange(a,b,token);
  }
  function boundaries(raw){
    var out=[0],i=0;
    while(i<raw.length){
      var len=EmojiText.tokenLen(raw,i),step=len;
      if(!step){
        var cp=raw.charCodeAt(i);
        step=(cp>=0xD800&&cp<=0xDBFF&&i+1<raw.length)?2:1;
      }
      i+=step;out.push(i);
    }
    return out;
  }
  function replaceRange(start,end,text,caret){
    if(!writer)return;
    if(typeof writer.setRangeText==='function'){
      writer.setRangeText(text,start,end,'end');
    }else{
      writer.value=writer.value.slice(0,start)+text+writer.value.slice(end);
    }
    var pos=typeof caret==='number'?caret:start+text.length;
    writer.setSelectionRange(pos,pos);
    writer.dispatchEvent(new Event('input',{bubbles:true}));
    writer.focus();selection();
  }
  // 表情标记按整枚移动/删除；普通文字保留原生行为
  function handleCaptionKey(e){
    if(!writer||field!=='caption')return false;
    var raw=writer.value,key=e.key;
    if(key==='ArrowLeft'||key==='ArrowRight'){
      var dir=key==='ArrowLeft'?-1:1;
      var a=writer.selectionStart,b=writer.selectionEnd;
      if(typeof a!=='number'||typeof b!=='number')return false;
      var bounds=boundaries(raw);
      if(e.shiftKey){
        var anchor,focus;
        if(a===b){anchor=focus=a;}
        else if(writer.selectionDirection==='backward'){anchor=b;focus=a;}
        else{anchor=a;focus=b;}
        var fi=bounds.indexOf(focus);
        if(fi<0)return false;
        var ti=fi+dir;
        if(ti<0||ti>=bounds.length)return false;
        e.preventDefault();
        var nf=bounds[ti];
        if(nf<anchor)writer.setSelectionRange(nf,anchor,'backward');
        else if(nf>anchor)writer.setSelectionRange(anchor,nf,'forward');
        else writer.setSelectionRange(anchor,anchor);
        selection();
        return true;
      }
      if(a!==b)return false;
      var idx=bounds.indexOf(a);
      if(idx<0)return false;
      var ni=idx+dir;
      if(ni<0||ni>=bounds.length)return false;
      e.preventDefault();
      writer.setSelectionRange(bounds[ni],bounds[ni]);
      selection();
      return true;
    }
    if(key==='Backspace'||key==='Delete'){
      var s=snap(writer.selectionStart,'start'),t=snap(writer.selectionEnd,'end');
      if(s!==t){
        if(s===writer.selectionStart&&t===writer.selectionEnd)return false;
        e.preventDefault();replaceRange(s,t,'');return true;
      }
      if(key==='Backspace'){
        if(s<=0)return false;
        var bounds2=boundaries(raw),gi=bounds2.indexOf(s);
        if(gi<=0)return false;
        var prev=bounds2[gi-1],lenP=EmojiText.tokenLen(raw,prev);
        if(lenP&&prev+lenP===s){e.preventDefault();replaceRange(prev,s,'');return true;}
        return false;
      }
      var lenD=EmojiText.tokenLen(raw,s);
      if(lenD){e.preventDefault();replaceRange(s,s+lenD,'');return true;}
      return false;
    }
    return false;
  }
  on('highlightToggle',function(){insertPlain('<>',1);});
  on('topicToggle',function(){insertPlain('#',1);});
  emojiToggle.addEventListener('click',function(){
    if(field!=='caption')return;
    setEmojiOpen(emojiPicker.hidden);
  });
  emojiPicker.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('button[data-emoji]'):null;
    if(b)insertEmoji(b.getAttribute('data-emoji'));
  });

  function place(node,x,y,w,h){
    node.style.left=x+'px';node.style.top=y+'px';node.style.width=w+'px';node.style.height=h+'px';
  }
  function emojiSize(){
    var r=field&&rects?rects[field]:null;
    return field==='caption'&&r?EmojiText.sizeFor(r[4]):0;
  }
  function width(s){return EmojiText.width(measure,s,emojiSize())*scale;}
  function nextOffset(s,i){
    var len=EmojiText.tokenLen(s,i);
    if(len)return i+len;
    return i+(s.codePointAt(i)>65535?2:1);
  }
  function rows(){
    var info=rects[field], raw=writer.value;
    var offset=raw.length-raw.replace(/^\s+/,'').length;
    measure.font=info[5];
    return info[6].map(function(t,i){
      if(!raw.trim())t='';
      var row={start:offset,t:t,y:i*(info[7]||info[3])*scale};
      offset+=t.length;if(raw.charAt(offset)==='\n')offset++;
      return row;
    });
  }
  function offsetAt(x,y){
    var lines=rows(),height=(rects[field][7]||rects[field][3])*scale;
    var row=lines[Math.max(0,Math.min(lines.length-1,Math.floor(y/height)))];
    var last=0,i=0;
    while(i<row.t.length){
      var next=nextOffset(row.t,i);
      var w=width(row.t.slice(0,next));if(x<(last+w)/2)break;
      last=w;i=next;
    }
    return Math.min(writer.value.length,row.start+i);
  }
  // 表情标记整体选中/跨越；光标落在标记内部时移到最近的边界
  function snap(pos,mode){
    var raw=writer.value,i=0;
    while(i<raw.length){
      var len=EmojiText.tokenLen(raw,i);
      if(len){
        if(pos>i&&pos<i+len){
          if(mode==='start')return i;
          if(mode==='end')return i+len;
          return pos-i<=len/2?i:i+len;
        }
        i+=len;continue;
      }
      i++;
    }
    return pos;
  }
  function selection(){
    if(!field||extended)return;
    var r=rects[field];
    var a=snap(writer.selectionStart,'start'),b=snap(writer.selectionEnd,'end'),lines=rows();
    var fs=r[4]*scale, ranges=el('ranges');ranges.textContent='';caret.hidden=a!==b;
    var point=snap(writer.selectionDirection==='backward'?writer.selectionStart:writer.selectionEnd,'nearest');
    var active=lines[0];
    lines.forEach(function(row){
      if(point>=row.start)active=row;
      var x=Math.max(0,a-row.start),y=Math.min(row.t.length,b-row.start);
      if(y>x){
        var mark=document.createElement('i'),start=width(row.t.slice(0,x));
        place(mark,start,row.y,width(row.t.slice(0,y))-start,fs*1.25);ranges.appendChild(mark);
      }
    });
    var cx=width(active.t.slice(0,Math.max(0,point-active.start)));
    place(caret,Math.min(r[2]*scale-1,cx),active.y,2,fs*1.16);
  }
  function layout(){
    if(!rects)return;
    var wide=state.mode==='full', w=work.clientWidth,h=work.clientHeight;
    if(w<1||h<1)return;
    var space=w<650?12:48;
    var fit=Math.min((w-space)/cv.width,(h-30)/cv.height,(wide?1320:660)/cv.width);
    // 长图允许在编辑区内滚动，保留足够的点按宽度。
    scale=Math.max(fit,Math.min(w-space,wide?360:355)/cv.width);
    var r=rects[field];
    if(field)scale=Math.max(scale,Math.min((w-38)/r[2],18/r[4]));
    // 手机端贴顶显示，不把多余高度居中成卡片头上的空白；桌面端仍保持居中。
    var bw=cv.width*scale,bh=cv.height*scale,ox=Math.max(0,(w-bw)/2),oy=w<650?0:Math.max(0,(h-bh)/2);
    place(board,ox,oy,bw,bh);
    board.classList.toggle('clear',state.bg==='none');board.classList.toggle('land',wide);
    el('addPhoto').hidden=!!state.post;
    Object.keys(rects).forEach(function(key){
      var b=rects[key],extra=b[9]||0,x=(b[0]-extra)*scale,y=b[1]*scale;
      var widthPx=(b[2]+extra)*scale,heightPx=b[3]*scale;
      if(key!=='photo'){
        var minH=wide?26:36;
        if(heightPx<minH){y-=(minH-heightPx)/2;heightPx=minH;}
        if(key==='avatar'&&widthPx<minH){x-=minH-widthPx;widthPx=minH;}
        if(wide){
          var mid=(rects.caption[1]+rects.nickname[1]+rects.nickname[3])*.5*scale;
          var low=(rects.caption[1]+rects.caption[3]+rects.identity[1])*.5*scale;
          if(key==='nickname'||key==='avatar')y=Math.min(y,mid-heightPx);
          if(key==='caption'){y=Math.max(mid,y);heightPx=Math.min(heightPx,low-y);}
          if(key==='identity')y=Math.max(low,y);
        }
      }
      place(el(key+'Hit'),Math.max(0,x),Math.max(0,y),widthPx,heightPx);
    });
    if(!field)return;
    var x=r[0]*scale,y=r[1]*scale,fw=r[2]*scale,fh=r[3]*scale;
    place(box,x,y,fw,fh);
    writer.style.font=r[5].replace(/[\d.]+px/,(r[4]*scale)+'px');
    writer.style.lineHeight=((r[7]||r[3])*scale)+'px';
    measure.font=r[5];
    var raw=writer.value;
    extended=!!r[8] || (field!=='caption'&&width(raw)>fw) || /\n\s*$/.test(raw) || (!raw.trim()&&!!raw);
    box.classList.toggle('extended',extended);
    var tall=Math.min(124,Math.max(50,h*.35));
    var up=y+fh+tall+10>bh;
    box.classList.toggle('up',up);
    writer.style.height=extended?(field==='caption'?tall:42)+'px':'100%';
    el('limit').textContent=raw.length+' / '+writer.maxLength+(r[8]?'  ·  成图已截断':'');
    selection();
    work.scrollLeft=Math.max(0,ox+x+(fw-w)/2);
    var focusY=y+fh/2;
    if(extended)focusY=up?y-tall/2:y+fh+tall/2;
    else if(fh>h*.75)focusY=y+caret.offsetTop+caret.offsetHeight/2;
    work.scrollTop=Math.max(0,oy+focusY-h/2);
  }
  function finish(revert){
    if(!field)return;
    var old=writer;field='';writer=null;
    if(revert){old.value=initial;old.dispatchEvent(new Event('input'));}
    old.blur();old.className='';old.removeAttribute('style');el('controls').appendChild(old);
    box.hidden=true;el('typing').hidden=true;el('tools').hidden=false;
    setEmojiOpen(false);
    document.body.classList.remove('writing');layout();work.scrollLeft=viewX;work.scrollTop=viewY;
  }
  function begin(key,e){
    if(key==='nickname'&&state.poster==='official'){el('officialPick').click();return;}
    field=key;writer=el(key);initial=writer.value;
    viewX=work.scrollLeft;viewY=work.scrollTop;
    var b=board.getBoundingClientRect(),r=rects[key];
    var index=e.detail&&initial?offsetAt(e.clientX-b.left-r[0]*scale,e.clientY-b.top-r[1]*scale):initial.length;
    if(r[8])index=initial.length;
    el('tools').hidden=true;el('typing').hidden=false;el('editing').textContent=labels[key];
    captionTools.hidden=key!=='caption';
    setEmojiOpen(false);
    document.body.classList.add('writing');box.hidden=false;
    box.appendChild(writer);writer.className='writer';writer.setAttribute('aria-label',labels[key]);
    layout();writer.focus();writer.setSelectionRange(index,index);selection();
  }
  Object.keys(labels).forEach(function(key){
    on(key+'Hit',function(e){begin(key,e);});
    var ed=el(key);
    ed.addEventListener('keydown',function(e){
      if(e.isComposing||e.keyCode===229)return;
      if(key==='caption'&&field===key&&!extended&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='Backspace'||e.key==='Delete')){
        if(handleCaptionKey(e))return;
      }
      if(e.key==='Escape'||(e.key==='Enter'&&key!=='caption')){e.preventDefault();finish(e.key==='Escape');}
    });
    ed.addEventListener('click',function(e){
      if(!field||extended||!e.detail||ed.selectionStart!==ed.selectionEnd)return;
      var b=box.getBoundingClientRect(),idx=offsetAt(e.clientX-b.left,e.clientY-b.top);
      ed.setSelectionRange(idx,idx);selection();
    });
    ['keyup','select','input','mouseup','touchend'].forEach(function(ev){ed.addEventListener(ev,selection);});
  });
  document.addEventListener('selectionchange',selection);
  on('finish',function(){finish(false);});
  document.addEventListener('click',function(e){
    if(field&&!box.contains(e.target)&&!el('typing').contains(e.target)&&!el('emojiPicker').contains(e.target)){
      // 先收起当前编辑，再交给所点区域；空白处只收起。
      finish(false);
    }
  },true);
  function viewport(){
    var b=document.body,w=window.innerWidth||0,h=window.innerHeight||0;
    // 手机竖屏进入「展开详情」时，把整个页面逆时针旋转 90° 当横屏用；容器没有方向锁定接口。
    var rot=state.mode==='full'&&w<=560&&h>w;
    b.classList.toggle('rot',rot);
    b.style.position='fixed';
    if(rot){
      b.style.transformOrigin='0 0';
      b.style.transform='rotate(-90deg)';
      b.style.left='0px';
      b.style.top=h+'px';
      b.style.width=h+'px';
      b.style.height=w+'px';
    }else{
      b.style.transform='';
      b.style.transformOrigin='';
      b.style.left='';
      b.style.width='100%';
      b.style.top=(vv?vv.offsetTop:0)+'px';
      b.style.height=(vv?vv.height:h)+'px';
    }
    layout();
  }
  window.addEventListener('resize',viewport);
  if(vv){vv.addEventListener('resize',viewport);vv.addEventListener('scroll',viewport);}
  if(window.ResizeObserver)new ResizeObserver(layout).observe(work);
  viewport();
  return function(data){rects=data;layout();};
}
