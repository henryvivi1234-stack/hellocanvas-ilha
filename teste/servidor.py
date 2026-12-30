"""Copia do site para o teste no simulador: o site de verdade pede login. Tambem faz o papel do PC para a Ilha."""
import functools, http.server, json, time
IDS, INICIO = [c * 8 + "-980c-4e5f-a874-33aebb14b5be" for c in "abc"], [0]
def pedido(n):
    """Cada imagem: 6 s de espera, 12 s desenhando. A terceira passou na frente da segunda. No meio, 4 s sem resposta."""
    s = time.time() - INICIO[0] - (0, 98, 80)[n]   # folga para o teste sair do app e voltar
    if s < 6: return {"status": "queued", "ahead": 1}
    return {"status": "running", "percent": int((s - 6) / 12 * 100), "left": round(18 - s), "stage": "Refinando" if n == 2 else "Desenhando", "version": [1, 2]} if s < 18 else {"status": "ok"}
class H(http.server.SimpleHTTPRequestHandler):
    def json(self, d, codigo=200):
        b = json.dumps(d).encode()
        self.send_response(codigo); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        INICIO[0] = time.time(); self.json({"id": IDS[0], "ids": IDS})
    def do_GET(self):
        if self.path.startswith("/v1/jobs/"):
            if self.headers.get("Authorization") != "Bearer " + "x" * 20: return self.json({"error": "codigo"}, 401)
            if 101 < time.time() - INICIO[0] < 107: return self.json({"error": "fora"}, 503)
            self.json(pedido(IDS.index(self.path[9:])))
        elif self.path.startswith("/api/"): self.json({"used": 0, "items": [], "history": [], "active": False})
        else: super().do_GET()
http.server.ThreadingHTTPServer(("127.0.0.1", 8124), functools.partial(H, directory="teste/site")).serve_forever()
