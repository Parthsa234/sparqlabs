/* Sparq Labs — motion + interactions (no dependencies) */
(function(){
  "use strict";
  var escH = function(t){ return String(t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var vh = function(){ return window.innerHeight || 800; };

  /* nav */
  var nav = $(".nav");
  var onScroll = function(){ if(nav) nav.classList.toggle("scrolled", window.scrollY > 30); };
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();
  /* resources menu: opens on hover or click, closes after a short grace period */
  var dd = $(".dd");
  if(dd){
    var ddb = $("button", dd), ddT;
    var setDD = function(o){ dd.classList.toggle("open", o); ddb.setAttribute("aria-expanded", String(o)); };
    var hov = function(){ return window.matchMedia("(hover:hover)").matches; };
    ddb.addEventListener("click", function(e){ e.stopPropagation(); setDD(!dd.classList.contains("open")); });
    dd.addEventListener("mouseenter", function(){ if(hov()){ clearTimeout(ddT); setDD(true); } });
    dd.addEventListener("mouseleave", function(){ if(hov()) ddT = setTimeout(function(){ setDD(false); }, 300); });
    document.addEventListener("click", function(e){ if(!dd.contains(e.target)) setDD(false); });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape") setDD(false); });
  }
  var burger = $(".burger"), mnav = $(".mnav");
  if(burger && mnav){
    burger.addEventListener("click", function(){ mnav.hidden = !mnav.hidden; burger.setAttribute("aria-expanded", String(!mnav.hidden)); });
    $$("a", mnav).forEach(function(a){ a.addEventListener("click", function(){ mnav.hidden = true; }); });
  }

  /* rotating headline */
  var rot = $(".rot");
  if(rot){
    var items = $$("span", rot), ri = 0;
    if(items.length){
      items[0].classList.add("on");
      if(!reduce) setInterval(function(){
        var cur = items[ri]; cur.classList.remove("on"); cur.classList.add("out");
        setTimeout(function(){ cur.classList.remove("out"); }, 750);
        ri = (ri+1) % items.length; items[ri].classList.add("on");
      }, 2600);
    }
  }

  /* reveal + counters + bars (resting state always readable) */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting) return;
      var el = e.target;
      el.classList.remove("pre");
      if(el.hasAttribute("data-count")) count(el);
      $$("[data-h]", el).forEach(function(b){ b.style.transform = "scaleY(" + b.getAttribute("data-h") + ")"; });
      if(el.classList.contains("dots-grid")) lightDots(el);
      io.unobserve(el);
    });
  }, {threshold:.12, rootMargin:"0px 0px -30px 0px"}) : null;
  var below = function(el){ return el.getBoundingClientRect().top > vh()*0.92; };
  $$(".rv").forEach(function(el){ if(io && !reduce && below(el)){ el.classList.add("pre"); io.observe(el); } });
  $$("[data-count]").forEach(function(el){ if(io && !reduce && below(el)) io.observe(el); });
  $$(".bars").forEach(function(g){
    var bs = $$("[data-h]", g);
    if(io && !reduce && below(g)){ bs.forEach(function(b){ b.style.transform = "scaleY(0)"; }); io.observe(g); }
    else bs.forEach(function(b){ b.style.transform = "scaleY(" + b.getAttribute("data-h") + ")"; });
  });
  $$(".dots-grid").forEach(function(g){ if(io && !reduce && below(g)){ io.observe(g); } else lightDots(g, true); });
  function lightDots(g, instant){
    var cells = $$("i", g), n = parseInt(g.getAttribute("data-on")||"0",10);
    var order = cells.map(function(_,k){return k;}).sort(function(a,b){ return ((a*37)%cells.length) - ((b*37)%cells.length); });
    order.slice(0,n).forEach(function(k,j){
      var c = cells[k];
      if(instant || reduce) c.classList.add("on");
      else setTimeout(function(){ c.classList.add("on"); }, j*35);
      if(j % 3 === 0) c.classList.add("t");
    });
  }
  function count(el){
    var end = parseFloat(el.getAttribute("data-count")), dec = parseInt(el.getAttribute("data-dec")||"0",10);
    var node = el.firstChild; if(!node || node.nodeType !== 3) return;
    var pre = el.getAttribute("data-pre") || "";
    var t0 = null;
    (function step(t){
      if(!t0) t0 = t; var p = Math.min(1,(t-t0)/1500), e = 1-Math.pow(1-p,3), v = end*e;
      node.nodeValue = pre + (dec ? v.toFixed(dec) : (end >= 1000 ? Math.round(v).toLocaleString("en-US") : Math.round(v)));
      if(p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  /* scroll-driven word reveal */
  var rws = $$(".reveal-words");
  rws.forEach(function(el){
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), texts = [], n;
    while((n = walker.nextNode())) texts.push(n);
    texts.forEach(function(t){
      if(!t.nodeValue.trim()) return;
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function(part){
        if(!part) return;
        if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    el._w = $$(".w, .pic", el);
  });
  function paintWords(){
    rws.forEach(function(el){
      var r = el.getBoundingClientRect(), H = vh();
      var p = reduce ? 1 : Math.max(0, Math.min(1, (H*0.88 - r.top) / (r.height + H*0.35)));
      var on = Math.round(el._w.length * p);
      el._w.forEach(function(w,k){ w.classList.toggle("on", k < on); });
    });
  }
  if(rws.length){ window.addEventListener("scroll", function(){ requestAnimationFrame(paintWords); }, {passive:true}); window.addEventListener("resize", paintWords); paintWords(); }

  /* spotlight on dark blocks */
  $$(".spot").forEach(function(c){
    c.addEventListener("pointermove", function(e){
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX-r.left) + "px"); c.style.setProperty("--my", (e.clientY-r.top) + "px");
    });
  });

  /* tab groups: [data-tabs] > [data-tab] buttons + [data-panel] panels */
  $$("[data-tabs]").forEach(function(group){
    var btns = $$("[data-tab]", group).filter(function(b){ return b.closest("[data-tabs]") === group; });
    var panels = $$("[data-panel]", group).filter(function(p){ return p.closest("[data-tabs]") === group; });
    var auto = parseInt(group.getAttribute("data-auto")||"0",10), timer = null, idx = 0;
    var pg = $(".pg", group);
    function show(k, user){
      idx = k;
      btns.forEach(function(b,j){
        b.classList.toggle("on", j===k); b.classList.toggle("done", j<k);
        b.setAttribute("aria-selected", String(j===k));
        if(auto) b.style.setProperty("--dur", auto + "ms");
        var bar = $(".bar", b); if(bar){ bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
      });
      var id = btns[k].getAttribute("data-tab");
      panels.forEach(function(p){ p.hidden = p.getAttribute("data-panel") !== id; });
      if(pg){ var a = btns[0].getBoundingClientRect(), b2 = btns[k].getBoundingClientRect(); pg.style.width = Math.max(0, b2.left - a.left) + "px"; }
      group.dispatchEvent(new CustomEvent("tabchange", {detail:{index:k,id:id}}));
      if(user && timer){ clearInterval(timer); timer = null; }
    }
    btns.forEach(function(b,j){ b.addEventListener("click", function(){ show(j, true); }); });
    show(0);
    if(auto && !reduce){
      var start = function(){ if(!timer) timer = setInterval(function(){ show((idx+1) % btns.length); }, auto); };
      if(io){ var o = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ start(); o.disconnect(); } }); }, {threshold:.25}); o.observe(group); }
      else start();
    }
    window.addEventListener("resize", function(){ if(pg) show(idx); });
  });

  /* hub connectors */
  $$(".hub-grid").forEach(function(grid){
    var svg = $(".hub-svg", grid), core = $(".hub-core", grid), nodes = $$(".hnode", grid);
    if(!svg || !core) return;
    function draw(){
      var g = grid.getBoundingClientRect(), c = core.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + g.width + " " + g.height);
      svg.innerHTML = nodes.map(function(n){
        var r = n.getBoundingClientRect(), left = r.left + r.width/2 < c.left;
        var x1 = (left ? r.right : r.left) - g.left, y1 = r.top + r.height/2 - g.top;
        var x2 = (left ? c.left : c.right) - g.left, y2 = Math.min(Math.max(y1, c.top - g.top + 40), c.bottom - g.top - 40);
        var mx = (x1 + x2)/2;
        return '<path data-for="' + n.getAttribute("data-tab") + '" class="' + (n.classList.contains("on") ? "on" : "") + '" d="M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2 + '"/>';
      }).join("");
    }
    draw(); window.addEventListener("resize", draw);
    var host = grid.closest("[data-tabs]"); if(host) host.addEventListener("tabchange", function(){ setTimeout(draw, 20); });
  });

  /* VSL: click-to-load Vimeo (keeps the page light; falls back to a link) */
  $$("[data-vsl]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var frame = btn.closest(".vsl-frame"), src = btn.getAttribute("data-vsl");
      var ifr = document.createElement("iframe");
      ifr.src = src + (src.indexOf("?") > -1 ? "&" : "?") + "autoplay=1";
      ifr.title = "Sparq Labs video overview";
      ifr.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
      ifr.setAttribute("allowfullscreen", "");
      frame.appendChild(ifr); btn.remove();
    });
  });

  /* screenshot carousel */
  $$("[data-shots]").forEach(function(box){
    var imgs = $$(".stage img", box), caps = JSON.parse(box.getAttribute("data-shots")), k = 0, t = null;
    var ttl = $(".cap2 b", box), sub = $(".cap2 span", box), ct = $(".ctn", box);
    function go(n){
      k = (n + imgs.length) % imgs.length;
      imgs.forEach(function(im,j){ im.classList.toggle("on", j===k); });
      if(ttl) ttl.textContent = caps[k][0]; if(sub) sub.textContent = caps[k][1];
      if(ct) ct.textContent = String(k+1).padStart(2,"0") + " / " + String(imgs.length).padStart(2,"0");
    }
    $$("[data-step]", box).forEach(function(b){ b.addEventListener("click", function(){ go(k + parseInt(b.getAttribute("data-step"),10)); if(t){clearInterval(t); t=null;} }); });
    go(0);
    if(!reduce) t = setInterval(function(){ go(k+1); }, 4500);
  });

  /* forms (no real submission inside the page) */
  $$("form[data-book]").forEach(function(f){
    f.addEventListener("submit", function(e){
      e.preventDefault();
      var inp = $("input", f), msg = f.nextElementSibling && f.nextElementSibling.classList.contains("form-msg") ? f.nextElementSibling : null;
      var v = (inp && inp.value || "").trim();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){
        if(msg){ msg.style.color = "#FF8A8D"; msg.textContent = "Enter your work email so we know who to expect."; msg.hidden = false; }
        if(inp) inp.focus(); return;
      }
      if(msg){ msg.style.color = ""; msg.innerHTML = "Thanks. Pick a time on Nish's calendar: <a href=\"https://cal.com/shrinishkarsh/sparq-labs-discovery-call\" target=\"_blank\" rel=\"noopener\">cal.com/shrinishkarsh/sparq-labs-discovery-call</a>"; msg.hidden = false; }
    });
  });

  /* copy */
  $$("[data-copy]").forEach(function(b){
    b.addEventListener("click", function(){
      var txt = b.getAttribute("data-copy");
      var done = function(){ b.textContent = "Copied"; setTimeout(function(){ b.textContent = "Copy"; }, 1600); };
      var sel = function(){ try{ var r = document.createRange(); r.selectNodeContents(b.parentNode.firstElementChild); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }catch(e){} };
      try{ navigator.clipboard.writeText(txt).then(done, sel); }catch(e){ sel(); }
    });
  });

  /* filters */
  $$("[data-filter]").forEach(function(bar){
    var target = $(bar.getAttribute("data-filter")); if(!target) return;
    $$("button", bar).forEach(function(b){
      b.addEventListener("click", function(){
        $$("button", bar).forEach(function(x){ x.classList.toggle("on", x===b); });
        var k = b.getAttribute("data-k");
        $$("[data-k]", target).forEach(function(it){ it.hidden = !(k === "all" || it.getAttribute("data-k").split(" ").indexOf(k) > -1); });
      });
    });
  });

  /* labs: mailbox calculator */
  if($("#mb-vol")){
    var vol = $("#mb-vol"), per = $("#mb-per");
    var calc = function(){
      var v = +vol.value, p = +per.value, inb = Math.ceil(v/p), dom = Math.ceil(inb/3);
      $("#mb-vol-o").textContent = v.toLocaleString("en-US"); $("#mb-per-o").textContent = p;
      $("#mb-in").textContent = inb; $("#mb-dom").textContent = dom;
      var d = new Date(); d.setDate(d.getDate()+14); $("#mb-date").textContent = d.toLocaleDateString("en-GB",{day:"numeric",month:"short"});
    };
    vol.addEventListener("input", calc); per.addEventListener("input", calc); calc();
  }
  /* labs: copy checker */
  if($("#ckinput")){
    var ck = $("#ckinput"), spam = ["free","guarantee","act now","limited time","click here","100%","buy now","risk-free","urgent","winner","cash","no obligation"];
    var sc = function(){
      var t = ck.value, low = t.toLowerCase(), words = (t.match(/\b[\w'-]+\b/g)||[]).length;
      var hits = spam.filter(function(w){ return low.indexOf(w) > -1; }), links = (t.match(/https?:\/\//g)||[]).length, s = 100;
      if(words > 125) s -= Math.min(30, Math.round((words-125)/4)); if(words < 25) s -= 15;
      s -= hits.length*12 + links*10; s = Math.max(0, Math.min(100, s));
      $("#ck-ring").style.setProperty("--v", s); $("#ck-score").textContent = s;
      $("#ck-words").textContent = words + " words";
      $("#ck-spam").textContent = hits.length ? "Spam words: " + hits.join(", ") : "No spam words found";
      $("#ck-links").textContent = links + (links === 1 ? " link" : " links");
    };
    ck.addEventListener("input", sc); sc();
  }
  /* labs: DNS builder */
  if($("#dnsdom")){
    var dm = $("#dnsdom"), pv = $("#dnsprov"), pl = $("#dnspol");
    var esc = function(s){ return s.replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); };
    var bd = function(){
      var d = esc((dm.value.trim() || "yourbrandhq.com").replace(/^https?:\/\//,"").replace(/\/.*$/,""));
      var inc = pv.value === "google" ? "include:_spf.google.com" : "include:spf.protection.outlook.com";
      $("#dns-out").innerHTML = "<em>TXT</em>  " + d + "\nv=spf1 " + inc + " ~all\n\n<em>TXT</em>  _dmarc." + d + "\nv=DMARC1; p=" + pl.value + "; rua=mailto:dmarc@" + d + "; fo=1";
    };
    [dm,pv,pl].forEach(function(x){ x.addEventListener("input", bd); }); bd();
  }

  /* blog covers */
  $$("canvas[data-seed]").forEach(function(cv){
    var seed = parseInt(cv.getAttribute("data-seed"),10) || 1;
    var rnd = function(){ seed = (seed*16807) % 2147483647; return seed/2147483647; };
    var ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio||1), w = cv.clientWidth || 380, h = cv.clientHeight || 170;
    cv.width = w*dpr; cv.height = h*dpr; ctx.scale(dpr,dpr);
    var g = ctx.createLinearGradient(0,0,w,h); g.addColorStop(0,"#05070D"); g.addColorStop(1,"#0F1A33");
    ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = "rgba(255,255,255,.05)";
    for(var x=0;x<w;x+=28){ ctx.beginPath(); ctx.moveTo(x+.5,0); ctx.lineTo(x+.5,h); ctx.stroke(); }
    for(var y=0;y<h;y+=28){ ctx.beginPath(); ctx.moveTo(0,y+.5); ctx.lineTo(w,y+.5); ctx.stroke(); }
    ["rgba(46,119,252,.95)","rgba(36,187,187,.8)","rgba(255,255,255,.25)"].forEach(function(col,l){
      ctx.beginPath(); var py = h*(.4 + rnd()*.35);
      for(var px=0;px<=w;px+=10){ py += (rnd()-.53)*12; py = Math.max(20, Math.min(h-14, py)); px ? ctx.lineTo(px,py) : ctx.moveTo(px,py); }
      ctx.strokeStyle = col; ctx.lineWidth = l ? 1.4 : 2.2; ctx.stroke();
    });
    for(var k=0;k<8;k++){ ctx.beginPath(); ctx.arc(rnd()*w, 26+rnd()*(h-46), 2+rnd()*2, 0, 7); ctx.fillStyle = k%2 ? "#24BBBB" : "#2E77FC"; ctx.fill(); }
  });

  /* blog post: reading progress, active TOC, copy link */
  var rb = $(".readbar i"), art = $("article.prose");
  if(rb && art){
    var heads = $$("h2[id]", art), links = $$(".toc a");
    var prog = function(){
      var r = art.getBoundingClientRect(), H = vh();
      var p = Math.max(0, Math.min(1, (H*0.3 - r.top) / (r.height - H*0.5)));
      rb.style.transform = "scaleX(" + p + ")";
      var cur = null; heads.forEach(function(h){ if(h.getBoundingClientRect().top < 140) cur = h.id; });
      links.forEach(function(a){ a.classList.toggle("on", a.getAttribute("href") === "#" + cur); });
    };
    window.addEventListener("scroll", function(){ requestAnimationFrame(prog); }, {passive:true}); prog();
  }
  $$("[data-copylink]").forEach(function(b){
    b.addEventListener("click", function(){
      var done = function(){ b.textContent = "Link copied"; setTimeout(function(){ b.textContent = "Copy link"; }, 1600); };
      try{ navigator.clipboard.writeText(location.href.split("#")[0]).then(done, function(){ b.textContent = location.href.split("#")[0]; }); }catch(e){ b.textContent = location.href.split("#")[0]; }
    });
  });

  /* labs: cold email generator (signal-led 3-step sequence, runs in the browser) */
  if($("#g-out")){
    var gf = $("#g-first"), gc = $("#g-co"), gs = $("#g-sig"), go = $("#g-offer"), gout = $("#g-out"), seq = [];
    var SIG = {
      hiring:["saw {co} is hiring SDRs right now","Most teams scaling an SDR desk spend the first quarter ramping reps before a meeting lands."],
      funding:["congrats on the raise at {co}","After a round, the board usually wants pipeline faster than a new sales team can ramp."],
      leader:["saw {co} just brought in a new sales leader","New sales leaders get about 90 days to show pipeline, usually before the team is built."],
      crm:["noticed {co} is moving to a new CRM","A CRM switch is the one moment outbound data, routing and reporting can be rebuilt cleanly."],
      visit:["noticed someone from {co} was looking at our pricing","Usually that means outbound is on the list but nobody owns it yet."]
    };
    var gen = function(){
      var f = escH(gf.value.trim() || "there"), co = escH(gc.value.trim() || "your team"), of = escH(go.value.trim() || "done-for-you outbound");
      var sg = SIG[gs.value], open = sg[0].replace("{co}", co);
      seq = [
        ["Email 1 · day 0", "quick question, " + f, "Hi " + f + ", " + open + ".\n\n" + sg[1] + " We run " + of + ", so pipeline starts in week one.\n\nWorth a 15-minute look next week?"],
        ["LinkedIn note · day 1", "", "Hi " + f + ", " + open + ". I work on outbound for B2B teams at this stage. Happy to connect."],
        ["Email 2 · day 3", "re: quick question, " + f, "Hi " + f + ", the reason I asked: teams in " + co + "'s position usually lose a quarter building outbound in-house. We launch in three days and you take the calls.\n\nShould I send over how it would work for " + co + "?"],
        ["LinkedIn note · day 5", "", "Thanks for connecting, " + f + ". Sent a short note by email on " + co + "'s outbound. No pressure either way."],
        ["Email 3 · day 7", "close the loop?", "Hi " + f + ", I'll leave it here. If outbound becomes a priority for " + co + ", reply with \"later\" and I'll check back next quarter."]
      ];
      gout.innerHTML = seq.map(function(x){ return '<div class="mail"><div class="from"><span>' + x[0] + '</span>' + (x[1] ? '<span>Subject: ' + x[1] + '</span>' : '<span class="info">linkedin</span>') + '</div><p>' + x[2] + '</p></div>'; }).join("");
    };
    [gf,gc,gs,go].forEach(function(x){ x.addEventListener("input", gen); }); gen();
    $("#g-csv").addEventListener("click", function(){
      var b = this, q = function(v){ return '"' + String(v).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/"/g,'""') + '"'; };
      var csv = "step,subject,body\n" + seq.map(function(x){ return [x[0],x[1],x[2]].map(q).join(","); }).join("\n");
      var done = function(){ b.firstChild.nodeValue = "Copied CSV"; setTimeout(function(){ b.firstChild.nodeValue = "Copy as CSV"; }, 1600); };
      try{ navigator.clipboard.writeText(csv).then(done, function(){}); }catch(e){}
    });
  }
})();
