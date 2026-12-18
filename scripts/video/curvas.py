#!/usr/bin/env python3
"""Curvas de movimento do estúdio: as mesmas de scripts/video/curvas.js, para medir e testar.

Fonte: Editor de Curvas do dono (presets "Da casa"). Método completo: .agents/skills/framekit/references/curvas.md.

Comandos:
    uv run scripts/video/curvas.py tabela
        forma de cada curva (% do caminho a 10/25/50/75/90% do tempo), pico de velocidade e
        influência para o After Effects.
    uv run scripts/video/curvas.py checar pico --dist 900 --dur 0.6 [--fps 30] [--largura 1080] [--desfoque]
        maior salto de um quadro e se o movimento vai parecer liso; sugere a duração mínima.
    uv run scripts/video/curvas.py grafico pico picoSuave freio --saida curvas.png
        gráfico de valor e de velocidade (o mesmo que o Editor de Curvas mostra).
    uv run scripts/video/curvas.py teste --saida teste.mp4 [--curvas antiga_86 pico picoSuave] [--dist 860] [--dur 0.7]
        vídeo 1080x1920 com uma bola por curva fazendo o mesmo trajeto, para ver lado a lado.

Regra de lisura (ponto de partida, em 06-metodo/regras.md): o maior salto de um quadro fica abaixo de
6% da largura do quadro sem desfoque de movimento e de 15% com desfoque.
"""
from __future__ import annotations

import argparse
import math
import subprocess
import sys
import tempfile
from pathlib import Path

PONTOS = {
    "pico": (0.825, 0, 0.15, 1),
    "picoSuave": (0.695, 0, 0.29, 1),
    "arranque": (1, 0, 0.75, 1),
    "freio": (0.35, 0, 0, 1),
    "geo": (0.37, 0, 0.33, 0.98),
    "easy": (1 / 3, 0, 2 / 3, 1),
    "suave": (0.4, 0, 0.2, 1),
    "entra": (0.42, 0, 1, 1),
    "sai": (0, 0, 0.58, 1),
    "estalo": (0.16, 1, 0.3, 1),
    "passaVolta": (0.34, 1.56, 0.64, 1),
    # curvas antigas do estúdio, só para comparar
    "antiga_86": (0.86, 0, 0.07, 1),
    "antiga_dono": (0.9, 0.2, 0.1, 0.9),
    "antiga_85": (0.85, 0, 0.15, 1),
}
LIMITE_SEM_DESFOQUE = 0.06  # fração da largura do quadro por quadro
LIMITE_COM_DESFOQUE = 0.15


def bezier(x1, y1, x2, y2):
    def b(a, c, s):
        u = 1 - s
        return 3 * u * u * s * a + 3 * u * s * s * c + s ** 3

    def f(p):
        if p <= 0:
            return 0.0
        if p >= 1:
            return 1.0
        lo, hi = 0.0, 1.0
        for _ in range(50):
            m = (lo + hi) / 2
            if b(x1, x2, m) < p:
                lo = m
            else:
                hi = m
        return b(y1, y2, (lo + hi) / 2)

    return f


def curva(nome):
    if nome not in PONTOS:
        sys.exit(f"curva desconhecida: {nome}. Opções: {', '.join(PONTOS)}")
    return bezier(*PONTOS[nome])


def perfil(f, n=600):
    v = [(f((i + 1) / n) - f(i / n)) * n for i in range(n)]
    pk = max(v, key=abs)
    return pk, v.index(pk) / n


def salto_max(f, dur, fps):
    n = max(1, round(dur * fps))
    return max(abs(f((i + 1) / n) - f(i / n)) for i in range(n)), n


def cmd_tabela(_):
    print(f"{'curva':12s} {'pontos':28s} {'% a 10/25/50/75/90':20s} {'pico':>6s} {'onde':>5s}  AE saída/entrada")
    for nome, p in PONTOS.items():
        f = bezier(*p)
        pk, onde = perfil(f)
        forma = "/".join(str(round(f(x) * 100)) for x in (0.1, 0.25, 0.5, 0.75, 0.9))
        ae = f"{p[0] * 100:.1f}% / {(1 - p[2]) * 100:.1f}%"
        pts = "(" + ", ".join(f"{x:g}" for x in p) + ")"
        print(f"{nome:12s} {pts:28s} {forma:20s} {pk:5.2f}x {onde:5.0%}  {ae}")


def cmd_checar(a):
    f = curva(a.curva)
    frac, n = salto_max(f, a.dur, a.fps)
    px = frac * a.dist
    lim = (LIMITE_COM_DESFOQUE if a.desfoque else LIMITE_SEM_DESFOQUE) * a.largura
    print(f"{a.curva}: {a.dist:g} px em {a.dur:g} s ({n} quadros a {a.fps:g} qps)")
    print(f"maior salto: {px:.0f} px num quadro ({frac:.0%} do caminho) · limite {lim:.0f} px")
    if px <= lim:
        print("OK: liso")
        return 0
    d = a.dur
    while salto_max(f, d, a.fps)[0] * a.dist > lim and d < 10:
        d += 1 / a.fps
    print(f"TRANCO: aumente a duração para ~{d:.2f} s, ligue o desfoque de movimento, "
          f"encurte o caminho ou use uma curva de pico menor (picoSuave, geo)")
    return 1


def cmd_grafico(a):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    fig, (g1, g2) = plt.subplots(2, 1, figsize=(8, 7), facecolor="#1b1b1c")
    for g in (g1, g2):
        g.set_facecolor("#262627")
        g.tick_params(colors="#96969c")
        g.grid(color="#333336")
    t = [i / 400 for i in range(401)]
    for nome in a.curvas:
        f = curva(nome)
        g1.plot(t, [f(x) * 100 for x in t], label=nome)
        g2.plot(t[:-1], [(f(t[i + 1]) - f(t[i])) * 400 for i in range(400)], label=nome)
    g1.set_title("valor (%)", color="#d9d9db")
    g2.set_title("velocidade (× média)", color="#d9d9db")
    g1.legend()
    fig.tight_layout()
    fig.savefig(a.saida, dpi=120)
    print(a.saida)


def cmd_teste(a):
    from PIL import Image, ImageDraw

    W, H, fps = 1080, 1920, 30
    nomes = a.curvas
    fs = [curva(n) for n in nomes]
    ida = round(a.dur * fps)
    pausa = round(0.5 * fps)
    ciclo = 2 * (ida + pausa)
    total = ciclo * 2
    x0 = (W - a.dist) / 2
    linhas = len(nomes)
    with tempfile.TemporaryDirectory() as tmp:
        for q in range(total):
            im = Image.new("RGB", (W, H), (14, 14, 16))
            d = ImageDraw.Draw(im)
            c = q % ciclo
            for i, (nome, f) in enumerate(zip(nomes, fs)):
                y = H * (i + 1) / (linhas + 1)
                if c < ida:
                    p = f(c / ida)
                elif c < ida + pausa:
                    p = 1
                elif c < 2 * ida + pausa:
                    p = 1 - f((c - ida - pausa) / ida)
                else:
                    p = 0
                x = x0 + p * a.dist
                d.line([(x0, y), (x0 + a.dist, y)], fill=(50, 50, 55), width=4)
                d.ellipse([x - 40, y - 40, x + 40, y + 40], fill=(139, 212, 80))
                d.text((x0, y - 90), nome, fill=(200, 200, 205), font_size=44)
            im.save(f"{tmp}/{q:05d}.png")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", f"{tmp}/%05d.png",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", a.saida], check=True)
    for nome, f in zip(nomes, fs):
        frac, _ = salto_max(f, a.dur, fps)
        print(f"{nome:12s} maior salto {frac * a.dist:4.0f} px/quadro")
    print(a.saida)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("tabela", help="forma e pico de cada curva")
    c = sub.add_parser("checar", help="o deslocamento vai parecer liso?")
    c.add_argument("curva")
    c.add_argument("--dist", type=float, required=True, help="distância em px")
    c.add_argument("--dur", type=float, required=True, help="duração em s")
    c.add_argument("--fps", type=float, default=30)
    c.add_argument("--largura", type=float, default=1080, help="largura do quadro em px")
    c.add_argument("--desfoque", action="store_true", help="com desfoque de movimento")
    g = sub.add_parser("grafico", help="gráfico de valor e velocidade")
    g.add_argument("curvas", nargs="+")
    g.add_argument("--saida", default="curvas.png")
    t = sub.add_parser("teste", help="vídeo de comparação")
    t.add_argument("--curvas", nargs="+", default=["antiga_86", "antiga_dono", "pico", "picoSuave"])
    t.add_argument("--dist", type=float, default=860)
    t.add_argument("--dur", type=float, default=0.7)
    t.add_argument("--saida", default="teste-curvas.mp4")
    a = ap.parse_args()
    r = {"tabela": cmd_tabela, "checar": cmd_checar, "grafico": cmd_grafico, "teste": cmd_teste}[a.cmd](a)
    sys.exit(r or 0)


if __name__ == "__main__":
    main()
