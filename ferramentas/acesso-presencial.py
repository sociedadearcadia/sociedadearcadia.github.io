"""Coloca a entrada individual (/acesso.js) em todas as páginas das integrantes do presencial.

As páginas de administração, as públicas (home, lista de espera, ingresso, privacidade, visita guiada, sprint aberto,
vencedoras, parceiras) e as de /online/ ficam de fora. Rode depois de criar uma página nova de integrantes:
    python3 ferramentas/acesso-presencial.py
"""
import os, re
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTAS = ['integrantes', 'leitura', 'agenda', 'livros', 'votacao', 'ideias', 'estante', 'cartas', 'codigo', 'bingo',
          'arcadiana', 'redes', 'artes', 'mensagem', 'guia', 'limpeza', 'hogwarts', 'jogos', 'diario', 'desafio',
          'desejos', 'aniversarios', 'cadastro', 'lcs', 'meus-dados', 'titulos']
TAG = '<script src="/acesso.js"></script>'
CFG = '<script src="/config.js"></script>'
n = 0
for p in PASTAS:
    for raiz, dirs, arqs in os.walk(os.path.join(RAIZ, p)):
        rel = os.path.relpath(raiz, RAIZ).replace(os.sep, '/')
        if re.search(r'(^|/)(admin|respostas)(/|$)', rel):
            continue
        for a in arqs:
            if not a.endswith('.html'):
                continue
            f = os.path.join(raiz, a)
            t = open(f, encoding='utf-8').read()
            if TAG in t or CFG not in t:
                continue
            open(f, 'w', encoding='utf-8').write(t.replace(CFG, CFG + '\n' + TAG, 1))
            n += 1
print('acesso.js colocado em', n, 'páginas')
