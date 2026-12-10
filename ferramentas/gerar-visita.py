#!/usr/bin/env python3
"""Gera as ferramentas que a visitante da turma online usa de verdade durante a visita de 3 dias (/visita/).

  - visita/sprint/  : o timer do sprint, sozinha (sem ranking, sem sala coletiva, sem chat, sem Firebase).
                      Rodadas, alarmes, música, perguntas da prosa, histórico e imagem para os stories funcionam no aparelho.
  - visita/artes/   : o montador de artes para os stories (/artes/montar/), sem senha.

As duas páginas só abrem com uma visita em andamento neste aparelho (/visita/guarda.js).
Rodado junto com ferramentas/gerar-online.py (ou sozinho):
    python3 ferramentas/gerar-visita.py [caminho-do-repo-sprint]
Não edite visita/sprint/index.html nem visita/artes/index.html à mão.
"""
import os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRINT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(os.path.dirname(RAIZ), 'sprint')
DEST = os.path.join(RAIZ, 'visita')

GUARDA = '<script src="/visita/guarda.js"></script>'


def gerar_sprint():
    t = open(os.path.join(SPRINT, 'index.html'), encoding='utf-8').read()
    t = re.sub(r'src="config\.js[^"]*"', 'src="/visita/sprint/config.js"', t)
    # imagens, sons e figurinhas continuam em /sprint/
    t = re.sub(r'<head>', '<head>\n<base href="/sprint/">\n' + GUARDA, t, count=1)
    t = t.replace('<title>', '<title>Visita · ', 1)
    # sem login de integrante nem contagem de uso
    t = re.sub(r'<script src="/acesso\.js"></script>\n?', '', t)
    t = re.sub(r'<script src="/uso\.js"[^>]*></script>\n?', '', t)
    # memória do aparelho separada da das integrantes
    t = t.replace("'arcadia:", "'arcadiaVisita:").replace('"arcadia:', '"arcadiaVisita:').replace('`arcadia:', '`arcadiaVisita:')
    # sem senha, sem ranking e sem sprint coletivo (só quem assina)
    css = ('<style>#gate,#grupoPanel,section[aria-labelledby="hRank"],#salaRow,#colBtn,#grupoBtn{display:none!important}'
           '.visita-faixa{position:relative;z-index:5;margin:10px auto 0;max-width:720px;padding:10px 14px;border-radius:14px;'
           'background:rgba(23,15,51,.82);border:1px solid rgba(214,180,108,.55);color:#f4e8da;font:14px/1.45 "Nunito Sans",system-ui,sans-serif;text-align:center}'
           '.visita-faixa a{color:#e8c98a;font-weight:700}</style>\n</head>')
    assert '</head>' in t
    t = t.replace('</head>', css, 1)
    m = re.search(r'<body[^>]*>', t)
    assert m, 'sprint sem <body>'
    faixa = ('\n<div class="visita-faixa">Você está na visita: o timer é todo seu, sozinha. Ranking, sprint coletivo e chat são só para quem assina. '
             '<a href="/visita/">Voltar à visita</a></div>')
    t = t[:m.end()] + faixa + t[m.end():]
    os.makedirs(os.path.join(DEST, 'sprint'), exist_ok=True)
    open(os.path.join(DEST, 'sprint', 'index.html'), 'w', encoding='utf-8').write(t)


def gerar_artes():
    t = open(os.path.join(RAIZ, 'artes', 'montar', 'index.html'), encoding='utf-8').read()
    t = re.sub(r'<head>', '<head>\n<base href="/artes/montar/">\n' + GUARDA, t, count=1)
    t = re.sub(r'<script src="/acesso\.js"></script>\n?', '', t)
    # sem senha e sem Firebase: o bloco do Firebase sai inteiro
    t, n = re.subn(r'<script>\n\(async function\(\)\{\n  const \$=id=>document\.getElementById\(id\);\n  const LS=.*?\n\}\)\(\);\n</script>\n', '', t, count=1, flags=re.S)
    assert n == 1, 'artes/montar mudou: ajuste a visita'
    t = t.replace('<script src="/uso.js" defer></script>\n', '')
    t = t.replace('<a class="back" href="/artes/">← Artes do clube</a>', '<a class="back" href="/visita/">← Voltar à visita</a>')
    t = t.replace('<p class="foot"><a href="/artes/">Artes do clube</a> · <a href="/sprint/">Sprint de leitura</a></p>',
                  '<p class="foot"><a href="/visita/">Voltar à visita</a> · <a href="/visita/sprint/">Sprint de leitura</a></p>')
    t = t.replace("'arcadia:", "'arcadiaVisita:").replace('"arcadia:', '"arcadiaVisita:')
    os.makedirs(os.path.join(DEST, 'artes'), exist_ok=True)
    open(os.path.join(DEST, 'artes', 'index.html'), 'w', encoding='utf-8').write(t)


def main():
    gerar_sprint()
    gerar_artes()
    print('visita/ gerado: sprint, artes')


if __name__ == '__main__':
    main()
