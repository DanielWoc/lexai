/* Acceso a LexAi: puerta con clave.
   Aquí NO están las claves, solo sus huellas (SHA-256 con sal, 20000 rondas).
   Para agregar, cambiar o quitar una clave, pídaselo a Claude: se regenera la lista de huellas.
   Es una medida disuasoria: el sitio vive en un servidor estático (GitHub Pages). */
(function(){
  var A = {
    sal: "7cccc5aed6f06685",
    rondas: 20000,
    huellas: [
    "1d62fad477b20741921af7d0e89faed6068b1bb4d0b5cef9fd526b030591b046",
    "c89714f18a75b21d9743bc964cd5512d0fe9db1a47cccbb69631a52625ccdeb3",
    "ee096679b67c8ae06ec687a896fbc1ade1a27c27df65e790c7fc1ae218f7e276",
    "aa51f1d6d3b2b42df514202f700849b52d2345a2887c9d1b320821e646d1b67a",
    "cc83cea1738ce2096cd1559b73531b0d037d1bd5328cd80854d31d415b273714",
    "64fcbdac2dedce90acf83478832dac65eea75765a78659feb6a6fd155280cc17",
    "619c8ff94e1ec56524d7b198977f2b90103e2cbda145b8f9e334125e63b119b6"
    ]
  };
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var W = new Array(64);
  function sha256(txt){
    var s = unescape(encodeURIComponent(txt)), l = s.length, i, j;
    var n = ((l + 9 + 63) >> 6) << 4, m = new Array(n);
    for (i = 0; i < n; i++) m[i] = 0;
    for (i = 0; i < l; i++) m[i >> 2] |= s.charCodeAt(i) << (24 - (i % 4) * 8);
    m[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
    m[n - 1] = l * 8;
    var h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    for (j = 0; j < n; j += 16){
      var a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],k=h[7];
      for (i = 0; i < 64; i++){
        if (i < 16) W[i] = m[j + i] | 0;
        else {
          var x = W[i-15], y = W[i-2];
          W[i] = (((x>>>7)|(x<<25)) ^ ((x>>>18)|(x<<14)) ^ (x>>>3)) + W[i-16] + (((y>>>17)|(y<<15)) ^ ((y>>>19)|(y<<13)) ^ (y>>>10)) + W[i-7] | 0;
        }
        var t1 = k + (((e>>>6)|(e<<26)) ^ ((e>>>11)|(e<<21)) ^ ((e>>>25)|(e<<7))) + ((e & f) ^ (~e & g)) + K[i] + W[i] | 0;
        var t2 = (((a>>>2)|(a<<30)) ^ ((a>>>13)|(a<<19)) ^ ((a>>>22)|(a<<10))) + ((a & b) ^ (a & c) ^ (b & c)) | 0;
        k = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0;
      }
      h[0]=h[0]+a|0; h[1]=h[1]+b|0; h[2]=h[2]+c|0; h[3]=h[3]+d|0; h[4]=h[4]+e|0; h[5]=h[5]+f|0; h[6]=h[6]+g|0; h[7]=h[7]+k|0;
    }
    var out = "";
    for (i = 0; i < 8; i++) out += ("00000000" + (h[i] >>> 0).toString(16)).slice(-8);
    return out;
  }
  function normalizar(k){
    k = String(k || "");
    if (k.normalize) k = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return k.toUpperCase().replace(/[^A-Z0-9]/g, "");
  }
  function huella(k){
    var x = sha256(A.sal + ":" + normalizar(k));
    for (var i = 1; i < A.rondas; i++) x = sha256(x + A.sal);
    return x;
  }
  var LLAVE = "lexai.acceso", guardada = null;
  try { guardada = localStorage.getItem(LLAVE); } catch (e) {}
  if (guardada && A.huellas.indexOf(guardada) >= 0) document.documentElement.classList.remove("cerrado");
  else if (guardada) { try { localStorage.removeItem(LLAVE); } catch (e) {} }
  window.LEXAI_ACCESO = {
    sha256: sha256,
    probar: function(k){
      if (!normalizar(k)) return false;
      var h = huella(k);
      if (A.huellas.indexOf(h) < 0) return false;
      try { localStorage.setItem(LLAVE, h); } catch (e) {}
      document.documentElement.classList.remove("cerrado");
      return true;
    }
  };
})();
