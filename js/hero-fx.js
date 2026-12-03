(function () {
  var hero = document.getElementById("top");
  if (!hero) return;

  var params = new URLSearchParams(location.search);
  var testMouse = params.get("fxm");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;

  var fx = document.createElement("div");
  fx.className = "fx";
  fx.setAttribute("aria-hidden", "true");
  document.body.insertBefore(fx, document.body.firstChild);

  function layout() {
    var end = document.querySelector("#features .center");
    var bottom = end ? end.getBoundingClientRect().bottom + window.pageYOffset + 70 : hero.getBoundingClientRect().bottom + window.pageYOffset;
    fx.style.height = Math.round(bottom) + "px";
    fx.style.setProperty("--fx-s", Math.round(bottom * 1.1) + "px");
  }
  layout();

  if (reduce) {
    fx.innerHTML = '<div class="fx-img"></div>';
    return;
  }

  var mouse = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35, power: 0, target: 0 };
  if (testMouse) {
    var tm = testMouse.split(",");
    mouse.x = mouse.tx = parseFloat(tm[0]);
    mouse.y = mouse.ty = parseFloat(tm[1]);
    mouse.power = mouse.target = 1;
  }

  var visible = true;
  function rect() { return fx.getBoundingClientRect(); }
  function checkVisible() {
    var r = rect();
    visible = r.bottom > 0 && r.top < window.innerHeight;
  }

  document.addEventListener("mousemove", function (e) {
    if (testMouse) return;
    var r = rect();
    var nx = (e.clientX - r.left) / r.width;
    var ny = (e.clientY - r.top) / r.height;
    mouse.tx = nx;
    mouse.ty = ny;
    mouse.target = ny >= 0 && ny <= 1 ? 1 : 0;
  });
  document.documentElement.addEventListener("mouseleave", function () { if (!testMouse) mouse.target = 0; });

  var raf = 0;
  var mode = 0;

  function stop() {
    cancelAnimationFrame(raf);
    fx.innerHTML = "";
  }

  function nebula() {
    fx.innerHTML = '<div class="fx-img"></div><canvas class="fx-stars"></canvas>';
    var img = fx.querySelector(".fx-img");
    var cv = fx.querySelector("canvas");
    var ctx = cv.getContext("2d");
    var r = rect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = Math.max(2, Math.round(r.width * dpr));
    var H = Math.max(2, Math.round(r.height * dpr));
    cv.width = W;
    cv.height = H;
    var count = Math.round((r.width < 700 ? 90 : 170) * Math.max(1, r.height / 1250));
    var stars = [];
    for (var i = 0; i < count; i++) {
      var depth = 0.25 + Math.random() * 0.75;
      stars.push({
        x: -0.05 + Math.random() * 1.1,
        y: -0.05 + Math.random() * 1.1,
        d: depth,
        r: (0.5 + Math.random() * 1.5) * depth,
        p: Math.random() * 6.28,
        s: 0.6 + Math.random() * 1.4,
        hue: Math.random() < 0.25 ? 275 : (Math.random() < 0.5 ? 215 : 330)
      });
    }
    var time = 0;
    function frame() {
      raf = requestAnimationFrame(frame);
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      checkVisible();
      if (!visible) return;
      time += 0.016;
      var ox = mouse.x - 0.5, oy = mouse.y - 0.5;
      img.style.transform = "translate3d(" + (ox * 28).toFixed(2) + "px," + (oy * 18).toFixed(2) + "px,0)";
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var x = s.x * W - ox * s.d * 170 * dpr;
        var y = s.y * H - oy * s.d * 115 * dpr;
        var a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.s + s.p));
        ctx.beginPath();
        ctx.fillStyle = "hsla(" + s.hue + ",80%,88%," + a.toFixed(3) + ")";
        ctx.arc(x, y, s.r * dpr, 0, 6.2832);
        ctx.fill();
      }
    }
    frame();
    return true;
  }

  var FRAGMENT = [
    "precision highp float;",
    "uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uPower;",
    "float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
    "float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);",
    "float a=hash(i),b=hash(i+vec2(1.,0.)),c=hash(i+vec2(0.,1.)),d=hash(i+vec2(1.,1.));",
    "return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}",
    "float turb(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*abs(noise(p)*2.-1.);p=m*p;a*=.5;}return v;}",
    "vec3 zones(vec2 uv,float asp){",
    "vec2 P[6];vec3 C[6];",
    "P[0]=vec2(.92,.86);C[0]=vec3(1.,.82,.22);",
    "P[1]=vec2(.90,.16);C[1]=vec3(.25,.58,1.);",
    "P[2]=vec2(.50,.52);C[2]=vec3(.62,.28,1.);",
    "P[3]=vec2(.08,.86);C[3]=vec3(1.,.30,.70);",
    "P[4]=vec2(.10,.14);C[4]=vec3(1.,.20,.26);",
    "P[5]=vec2(.50,.10);C[5]=vec3(.18,.9,.78);",
    "vec3 sum=vec3(0.);float ws=0.;",
    "for(int i=0;i<6;i++){vec2 d=(uv-P[i])*vec2(asp,1.);float w=exp(-dot(d,d)/.16);sum+=C[i]*w;ws+=w;}",
    "return sum/max(ws,.0001);}",
    "void main(){",
    "vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=vec2(uv.x*asp,uv.y)*2.4;float t=uTime*.009;",
    "vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));",
    "vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*1.3),fbm(p+3.*q+vec2(8.3,2.8)-t));",
    "float n=turb(p+2.6*r);",
    "float veins=pow(1.-smoothstep(0.,.5,abs(n-.34)),2.2);",
    "vec3 base=vec3(.025,.025,.07)+vec3(.05,.03,.11)*fbm(p*.6+r);",
    "vec3 faint=vec3(.30,.22,.55)*veins*.16;",
    "vec2 dv=(uv-uMouse)*vec2(asp,1.);float d=length(dv);",
    "float lamp=smoothstep(.27,.0,d);lamp=lamp*lamp*uPower;",
    "vec3 tint=zones(uv,asp);",
    "vec3 lit=tint*veins*lamp*1.2+tint*lamp*lamp*.04;",
    "gl_FragColor=vec4(base+faint+lit,1.);}"
  ].join("\n");

  function turbulence() {
    fx.innerHTML = '<canvas class="fx-turb"></canvas>';
    var cv = fx.querySelector("canvas");
    var gl = cv.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) { fx.innerHTML = ""; return false; }
    var r = rect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
    var W = Math.max(2, Math.round(r.width * dpr));
    var H = Math.max(2, Math.round(r.height * dpr));
    cv.width = W;
    cv.height = H;

    function shader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var vs = shader(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}");
    var fs = shader(gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vs || !fs) { fx.innerHTML = ""; return false; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { fx.innerHTML = ""; return false; }
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRes = gl.getUniformLocation(prog, "uRes");
    var uTime = gl.getUniformLocation(prog, "uTime");
    var uMouse = gl.getUniformLocation(prog, "uMouse");
    var uPower = gl.getUniformLocation(prog, "uPower");
    gl.viewport(0, 0, W, H);
    gl.uniform2f(uRes, W, H);

    var time = params.get("fxt") ? parseFloat(params.get("fxt")) : 40;
    var last = performance.now();
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      mouse.power += (mouse.target - mouse.power) * 0.06;
      mouse.x += (mouse.tx - mouse.x) * 0.14;
      mouse.y += (mouse.ty - mouse.y) * 0.14;
      checkVisible();
      if (!visible) return;
      time += dt;
      gl.uniform1f(uTime, time);
      gl.uniform2f(uMouse, mouse.x, 1 - mouse.y);
      gl.uniform1f(uPower, mouse.power);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    raf = requestAnimationFrame(frame);
    return true;
  }

  var toggle = null;

  function set(m, remember) {
    stop();
    var ok = m === 3 ? turbulence() : nebula();
    if (!ok) { m = 1; nebula(); }
    mode = m;
    if (toggle) {
      toggle.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.m === String(m)); });
    }
    if (remember) {
      try { localStorage.setItem("fxMode", String(m)); } catch (e) {}
    }
  }

  if (fine) {
    toggle = document.createElement("div");
    toggle.className = "fx-toggle";
    toggle.setAttribute("role", "group");
    var lang = "en";
    try { lang = localStorage.getItem("nebuladock-lang") || "en"; } catch (e) {}
    var dict = (window.I18N || {})[lang] || {};
    toggle.innerHTML = '<button type="button" data-m="1" data-i18n="fx.nebula">' + (dict["fx.nebula"] || "Nebula") + '</button><button type="button" data-m="3" data-i18n="fx.turb">' + (dict["fx.turb"] || "Turbulence") + '</button>';
    hero.appendChild(toggle);
    toggle.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) set(parseInt(b.dataset.m, 10), true);
    });
  }

  var saved = 1;
  try { saved = parseInt(localStorage.getItem("fxMode") || "1", 10); } catch (e) {}
  var wanted = params.get("fx") ? parseInt(params.get("fx"), 10) : saved;
  set(fine && wanted === 3 ? 3 : 1, false);

  var resizeTimer = 0;
  function relayout() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      layout();
      set(mode, false);
    }, 200);
  }
  window.addEventListener("resize", relayout);
  window.addEventListener("load", relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();
