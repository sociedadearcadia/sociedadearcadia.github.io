#!/usr/bin/env python3
"""Gera a área online (/online/...) a partir das páginas do presencial.

A área online é uma cópia das páginas das integrantes, com:
  - links internos apontando para /online/...
  - outro projeto do Firebase (online/config.js) e outra lista de integrantes (online/sprint/config.js)
  - chaves do localStorage próprias (para quem usa as duas áreas no mesmo aparelho)
  - Hogwarts sem as datas do presencial (a administração define no painel)

Uso (na raiz do repositório do site, com o repositório do sprint ao lado ou indicado):
    python3 ferramentas/gerar-online.py [caminho-do-repo-sprint]

Não edite nada dentro de online/ à mão, exceto os arquivos em PROPRIOS: o resto é apagado e gerado de novo.
"""
import os, re, shutil, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRINT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(os.path.dirname(RAIZ), 'sprint')
DEST = os.path.join(RAIZ, 'online')

# páginas das integrantes que ganham cópia online (uma pasta nova de integrantes: inclua aqui)
PASTAS = ['integrantes', 'admin', 'leitura', 'agenda', 'livros', 'votacao', 'ideias', 'estante', 'cartas',
          'codigo', 'bingo', 'arcadiana', 'redes', 'artes', 'mensagem', 'guia', 'limpeza', 'hogwarts', 'ingresso', 'jogos', 'lcs', 'meus-dados']
# pastas novas que outras páginas criarem entram sozinhas se estiverem listadas em integrantes/index.html
# pastas que o online NÃO tem 
FORA = {'sprint', 'cadastro', 'titulos'}  # cadastro e titulos: temporários, só presencial
# arquivos de online/ feitos à mão (não são apagados nem gerados)
PROPRIOS = {'config.js', 'sprint/config.js', 'LEIA-ME.md', 'acesso.js', 'admin/acesso/index.html', 'manifest.webmanifest'}
TEXTO = ('.html', '.js', '.css', '.json', '.webmanifest', '.txt', '.md')


def pastas_do_menu():
    """Pastas citadas no menu de integrantes (u:'/pasta/'), para não esquecer páginas novas."""
    try:
        t = open(os.path.join(RAIZ, 'integrantes', 'index.html'), encoding='utf-8').read()
    except OSError:
        return []
    return [p for p in re.findall(r"u:'/([a-z0-9-]+)/", t) if p not in FORA]


def reescrever(t, todas):
    alt = '|'.join(sorted(set(todas) | {'sprint'}, key=len, reverse=True))
    # links e arquivos absolutos das páginas das integrantes -> /online/...
    t = re.sub(r'''(["'`(=,\s])/(%s)(?=[/"'`?#)\s]|$)''' % alt, r'\1/online/\2', t)
    t = re.sub(r'sociedadearcadia\.com\.br/(%s)(?=[/\s"\'`<)]|$)' % alt, r'sociedadearcadia.com.br/online/\1', t)
    # lista de espera e entradas da administração (a página pública /lista-de-espera/ continua uma só)
    t = re.sub(r'(?<!/online)/lista-de-espera/respostas/', '/online/lista-de-espera/respostas/', t)
    t = t.replace('"/config.js"', '"/online/config.js"').replace("'/config.js'", "'/online/config.js'")
    # memória do aparelho separada da do presencial
    t = t.replace("'arcadia:", "'arcadiaOnline:").replace('"arcadia:', '"arcadiaOnline:').replace('`arcadia:', '`arcadiaOnline:')
    t = t.replace("'hogwarts:", "'hogwartsOnline:")
    # app instalado pela turma online abre a Área das integrantes online (online/manifest.webmanifest)
    t = t.replace('href="/manifest.webmanifest"', 'href="/online/manifest.webmanifest"')
    # sons e ícone do alarme ficam só em /sprint/ (o online não tem cópia)
    t = t.replace('/online/sprint/sons/', '/sprint/sons/').replace('/online/sprint/sprint-icone-', '/sprint/sprint-icone-')
    return t


def projeto_online():
    try:
        m = re.search(r'projectId:\s*"([^"]+)"', open(os.path.join(DEST, 'config.js'), encoding='utf-8').read())
        return m.group(1) if m else ''
    except OSError:
        return ''


def com_acesso(t):
    """Entrada com Google + aprovação (online/acesso.js) logo depois do config."""
    t = t.replace('<script src="/acesso.js"></script>\n', '').replace('<script src="/acesso.js"></script>', '')  # o do presencial
    if '/online/acesso.js' in t:
        return t
    for cfg in ('<script src="/online/config.js"></script>', '<script src="/online/sprint/config.js"></script>'):
        if cfg in t:
            return t.replace(cfg, cfg + '\n<script src="/online/acesso.js"></script>', 1)
    return t


def textos_online(t):
    """Textos do online: sem oficinas. A página de ideias vira "Ideias de atividades" (atividade online ou encontro extra)."""
    t = t.replace("n:'Ideias de encontros',d:'Sugira oficinas e encontros extras'", "n:'Ideias de atividades',d:'Sugira desafios, competições e encontros extras'")
    t = t.replace("n:'Ideias de encontros',d:'Aprovar ou recusar ideias'", "n:'Ideias de atividades',d:'Aprovar ou recusar ideias'")
    t = t.replace('Ideias de encontros', 'Ideias de atividades')
    t = t.replace('<div class="cab"><div><p class="lbl">Oficinas e encontros extras</p><h2>Ideias de atividades</h2>', '<div class="cab"><div><p class="lbl">Atividades online e encontros extras</p><h2>Ideias de atividades</h2>')
    t = t.replace('Para sugerir uma oficina ou um encontro extra.', 'Para sugerir uma atividade online (desafio, competição, dinâmica) ou um encontro extra.')
    t = t.replace('Marque se é <b>Oficina</b> ou <b>Encontro extra</b>.', 'Marque se é <b>Atividade online</b> ou <b>Encontro extra</b>.')
    t = t.replace('você participa da organização do encontro.</p>', 'você participa da organização.</p>')
    t = t.replace('<a href="/online/ideias/">encontros</a>', '<a href="/online/ideias/">atividades</a>')
    t = t.replace('Encontros extras, oficinas e LCs não contam', 'Encontros extras e LCs não contam')
    t = t.replace('<option>Reunião on-line</option>', '<option>Reunião online</option>')
    t = t.replace('<a href="/lista-de-espera/?m=presencial">Entre na lista de espera</a>', '<a href="/lista-de-espera/?m=online">Quero fazer parte</a>')
    return t


def ideias_online(rel, t):
    """Página de ideias no online: em vez de oficina, atividade online (desafio, competição...). O valor salvo continua 'oficina'."""
    if not rel.startswith('ideias/'):
        return t
    R = [("TIPOS={oficina:'Oficina',extra:'Encontro extra'}", "TIPOS={oficina:'Atividade online',extra:'Encontro extra'}"),
         ('<p class="lbl">Oficinas e encontros extras</p>', '<p class="lbl">Atividades online e encontros extras</p>'),
         ('<span class="tag t-oficina">Oficina</span>', '<span class="tag t-oficina">Atividade online</span>'),
         ('Tem uma ideia de <b>oficina</b> ou de <b>encontro extra</b>? Mande aqui.',
          'Tem uma ideia de <b>atividade online</b> (desafio, competição, dinâmica) ou de <b>encontro extra</b>? Mande aqui.'),
         ('organização do encontro', 'organização da atividade'),
         ('Sugerir um encontro', 'Sugerir uma atividade'),
         ('Tipo de encontro<div', 'Tipo de atividade<div'),
         ('value="oficina" required>Oficina</label>', 'value="oficina" required>Atividade online</label>'),
         ('Título do encontro<input', 'Título da atividade<input'),
         ("'Marque se é oficina ou encontro extra'", "'Marque se é atividade online ou encontro extra'"),
         ("'Escreva o título do encontro'", "'Escreva o título da atividade'"),
         ('organização deste encontro', 'organização desta atividade')]
    for a, b in R:
        t = t.replace(a, b)
    return t


def ajustes(rel, t):
    """Ajustes que só valem para o online."""
    t = ideias_online(rel, textos_online(t))
    # Quem ganhou é uma página pública só (fora de /online/); a administração online publica na turma online
    t = t.replace("u:'/vencedoras/admin/'", "u:'/vencedoras/admin/?turma=online'")
    if rel.endswith('.html') and '/admin/' not in '/' + rel and not rel.startswith(('ingresso/', 'lista-de-espera/respostas/')):
        t = com_acesso(t)
    if rel == 'hogwarts/hg.js':
        # turma online: o Salão faz parte do clube (sem senha nem código pessoal). A conta aprovada já identifica a integrante;
        # o id dela no Salão é o uid, e o nome vem do pedido de acesso aprovado (membros/{uid}).
        t, n = re.subn(r"  /\* 2\) senha do Salão.*?  const pid=ses\.pid;LS\.set\('pid',pid\);",
            "  /* 2) turma online: a conta aprovada entra direto no Salão (conta, nome, casa e datas pedidos de uma vez) */\n"
            "  const pega=r=>r.get().catch(()=>null);\n"
            "  let [m0,p0,...pre]=await Promise.all([pega(db.collection('membros').doc(uid)),pega(db.collection('hgPessoas').doc(uid)),\n"
            "    pega(db.collection('hgPerfis').doc(uid)),pega(db.collection('hgConfig').doc('datas')),pega(db.collection('hgConfig').doc('geral'))]);\n"
            "  const md=m0&&m0.exists?m0.data():null;\n"
            "  if(!md||!md.email)throw new Error('sem-acesso');\n"
            "  const nomeM=String(md.nome||'');let pessoa=p0&&p0.exists?p0.data():null;\n"
            "  /* primeira vez no Salão: cria o registro; as outras leituras precisavam dele, então são refeitas */\n"
            "  if(!pessoa||pessoa.nome!==nomeM){await db.collection('hgPessoas').doc(uid).set({nome:nomeM,em:Date.now()});if(!pessoa)pre=null;pessoa={nome:nomeM}}\n"
            "  const pid=uid;LS.set('pid',pid);", t, count=1, flags=re.S)
        assert n == 1, 'hg.js mudou: ajuste a entrada do Salão online'
        # sem datas do presencial: tudo começa fechado ("Em breve") até a administração salvar as datas
        t = re.sub(r'const DATAS_PADRAO=\{.*?\};', lambda m: re.sub(r'T\([^)]*\)', '0', m.group(0)), t, count=1, flags=re.S)
        t = t.replace("if(!a&&ini==='coruja')return{antes:true,txt:'Em breve',aberta:false};",
                      "if(!a)return{antes:true,txt:'Em breve',aberta:false};")
    # turma online: nada presencial e nada copiado do presencial (lista de livros e agenda começam vazias)
    if rel == 'ingresso/index.html':
        # turma online: sem perguntas de encontro presencial
        t = t.replace('.so-online{display:none!important}\n', '', 1)
        t = t.replace('</head>', '<style>.presencial{display:none!important}</style>\n</head>', 1)
        t = t.replace('placeholder="Campo Grande / MS"', 'placeholder="Cidade / UF"')
    if rel == 'hogwarts/hg.js':
        # a casa escolhida no pedido de acesso (membros/{uid}.casa) já vale no Salão: não pergunta de novo
        a = "return{db,uid,pid,nome:pessoa.nome,casa:perf&&perf.exists?perf.data().casa:null,datas,geral}"
        assert a in t, 'hg.js mudou: ajuste a casa do online'
        t = t.replace(a, "let casa=perf&&perf.exists?perf.data().casa:null;\n  if(!casa){try{const c=md.casa||'';if(c&&CASAS[c]){await db.collection('hgPerfis').doc(pid).set({nome:pessoa.nome,casa:c,em:Date.now()});casa=c}}catch(e){console.warn('casa',e)}}\n  return{db,uid,pid,nome:pessoa.nome,casa,datas,geral}")
    if rel == 'hogwarts/chapeu/index.html':
        t = t.replace('saia e entre com o seu código</a>', 'saia e entre com a sua conta</a>')
    if rel == 'livros/lista-inicial.js':
        t = '/* Turma online: a lista começa vazia e cresce com as indicações das integrantes. */\nwindow.LISTA_INICIAL = [];\n'
    if rel == 'agenda/admin/index.html':
        t = re.sub(r'const DEZEMBRO=\[.*?\];\n', 'const DEZEMBRO=[];\n', t, count=1, flags=re.S)
        t = t.replace('<label>Local<input type="text" id="local" maxlength="80" placeholder="Salão particular"></label>',
                      '<label>Local<input type="text" id="local" maxlength="80" placeholder="Chamada de vídeo"></label>')
        t = t.replace('<label>Endereço <small>Vazio = a confirmar</small>', '<label>Link da chamada <small>Vazio = a confirmar</small>')
        t = t.replace("' · endereço a confirmar'", "' · link a confirmar'")
    if rel == 'agenda/index.html':
        t = t.replace("'https://maps.google.com/?q='+encodeURIComponent(e.endereco)", "(/^https?:/i.test(e.endereco)?e.endereco:'https://'+e.endereco)")
        t = t.replace('Endereço a confirmar', 'Link a confirmar')
    if rel == 'agenda/comum.js':
        t = t.replace("'Endereço a confirmar.'", "'Link a confirmar.'")
    if rel == 'votacao/admin/index.html':
        t = t.replace('<small>Dia do encontro presencial.</small>', '<small>Dia do encontro online.</small>')
        t = t.replace('</head>', '<style>.presencial{display:none!important}</style>\n</head>', 1)
    if rel == 'lcs/admin/index.html':
        # Salão de Hogwarts no online: sem as datas do presencial
        t = t.replace("estado:'aberta',inicio:'2026-11-25',fim:'2026-12-27',", "estado:'aberta',inicio:'',fim:'',")
    if rel == 'hogwarts/admin/index.html':
        t = re.sub(r"\n  if\(!\(await lista\('hgEncontros'\)\)\.length\)\{[^\n]*", '', t, count=1)
    if rel == 'admin/index.html':
        # lista de espera do online: só na administração online (Firebase do online)
        t = t.replace("u:'/lista-de-espera/respostas/'", "u:'/online/lista-de-espera/respostas/'")
        # turma online: o acesso das integrantes entra no processo de entrada, logo depois do formulário de ingresso
        a = "u:'/online/ingresso/respostas/',c:1},\n"
        assert a in t, 'admin/index.html mudou: ajuste o lugar do acesso online'
        if "u:'/online/admin/acesso/'" not in t:  # o presencial já tem a linha (vira /online/admin/acesso/ na cópia)
            t = t.replace(a, a + "      {ic:'conselho',n:'Acesso das integrantes',d:'3. Aprovar pedidos de entrada e remover acessos',u:'/online/admin/acesso/'},\n", 1)
        t = t.replace("d:'3. Colar ou atualizar o texto do Código'", "d:'4. Colar ou atualizar o texto do Código'")
        t = t.replace("d:'Na ordem do processo: interesse, ingresso e combinados'", "d:'Na ordem do processo: interesse, ingresso, acesso e combinados'")
        pid = projeto_online()
        if pid:
            t = t.replace('console.firebase.google.com/project/sprint-arcadia/', 'console.firebase.google.com/project/%s/' % pid)
        t = t.replace('<h1>Administração presencial</h1>', '<h1>Administração online</h1>')
    if rel == 'integrantes/index.html':
        t = t.replace('<h1>Área das integrantes</h1>', '<h1>Área das integrantes</h1><p class="lbl" style="margin-top:6px">Online</p>')
        t = t.replace('<h2 style="margin-top:6px">Senha do clube</h2>', '<h2 style="margin-top:6px">Senha do clube online</h2>')
        t = t.replace('É a mesma senha do sprint.', 'É a senha das integrantes online, a mesma do sprint online.')
    # Atualize seu cadastro (/cadastro/) é temporário e só do presencial: some do online
    if rel in ('integrantes/index.html', 'admin/index.html'):
        t, n = re.subn(r"\n[^\n]*u:'/cadastro/(respostas/)?'[^\n]*", '', t)
        assert n == (1 if rel == 'admin/index.html' else 0), rel + ': ajuste a retirada do Atualize seu cadastro'
    # etiqueta das páginas de administração: no online diz "Administração online"
    t = t.replace('">Administração presencial</p>', '">Administração online</p>')
    if rel.endswith('.html'):
        t = t.replace('href="/lista-de-espera/"', 'href="/lista-de-espera/?m=online"')
        t = t.replace('<title>', '<title>Online · ', 1)
    return t


def copiar_pasta(p, todas):
    origem = os.path.join(RAIZ, p)
    for dirpath, _, arquivos in os.walk(origem):
        for a in arquivos:
            src = os.path.join(dirpath, a)
            rel = os.path.relpath(src, RAIZ)
            if rel.replace(os.sep, '/') in PROPRIOS:  # o online tem a sua própria versão (ex.: admin/acesso)
                continue
            dst = os.path.join(DEST, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if a.endswith(TEXTO):
                t = open(src, encoding='utf-8').read()
                t = ajustes(rel.replace(os.sep, '/'), reescrever(t, todas))
                open(dst, 'w', encoding='utf-8').write(t)
            else:
                shutil.copyfile(src, dst)


def gerar_sprint(todas):
    """O sprint online usa as imagens e sons do /sprint/ (base href) e a lista/Firebase do online."""
    t = open(os.path.join(SPRINT, 'index.html'), encoding='utf-8').read()
    t = re.sub(r'src="config\.js[^"]*"', 'src="/online/sprint/config.js"', t)
    t = reescrever(t, todas)
    # depois de reescrever: senão o base vira /online/sprint/, onde não há imagens nem sons
    t = re.sub(r'<head>', '<head>\n<base href="/sprint/">', t, count=1)
    t = t.replace('<title>', '<title>Online · ', 1)
    t = com_acesso(t)
    # no online a conta é Google (aprovada pela administração): não troca por uma anônima
    t = t.replace("    firebase.initializeApp(fb);\n    const cred=await firebase.auth().signInAnonymously();",
                  "    if(!firebase.apps.length)firebase.initializeApp(fb);\n    const cred={user:firebase.auth().currentUser||(await firebase.auth().signInAnonymously()).user};")
    t = t.replace('<h3>Sprint das integrantes</h3>', '<h3>Sprint das integrantes online</h3>')
    # chamada pelo Google Meet (link salvo em /online/admin/acesso/), sem Daily
    a = "if(SALA_MEET||/^https:\\/\\/[a-z0-9-]+\\.daily\\.co\\/[\\w-]+$/i.test(SALA)){$('salaRow').hidden=false}"
    assert a in t, 'sprint mudou: ajuste o botão do Meet'
    t = t.replace(a, "if(SALA_MEET){$('salaRow').hidden=false;$('salaBtn').textContent='Abrir a chamada no Google Meet'}")
    t = t.replace("else if(!b&&$('salaBox').hidden)$('salaBtn').textContent='Entrar na sala de vídeo';", "else if(!b&&$('salaBox').hidden&&!SALA_MEET)$('salaBtn').textContent='Entrar na sala de vídeo';")
    t = textos_online(t)
    t = t.replace('Senha do clube<input id="gateInput"', 'Senha do clube online<input id="gateInput"')
    os.makedirs(os.path.join(DEST, 'sprint'), exist_ok=True)
    open(os.path.join(DEST, 'sprint', 'index.html'), 'w', encoding='utf-8').write(t)


def gerar_respostas(todas):
    """Respostas da lista de espera do online: mesma página, lida do Firebase do online (só a administração online vê)."""
    t = open(os.path.join(RAIZ, 'lista-de-espera', 'respostas', 'index.html'), encoding='utf-8').read()
    t = ajustes('lista-de-espera/respostas/index.html', reescrever(t, todas))
    os.makedirs(os.path.join(DEST, 'lista-de-espera', 'respostas'), exist_ok=True)
    open(os.path.join(DEST, 'lista-de-espera', 'respostas', 'index.html'), 'w', encoding='utf-8').write(t)


def limpar():
    if not os.path.isdir(DEST):
        return
    for dirpath, dirs, arquivos in os.walk(DEST, topdown=False):
        for a in arquivos:
            rel = os.path.relpath(os.path.join(dirpath, a), DEST).replace(os.sep, '/')
            if rel not in PROPRIOS:
                os.remove(os.path.join(dirpath, a))
        if dirpath != DEST and not os.listdir(dirpath):
            os.rmdir(dirpath)


def main():
    todas = list(dict.fromkeys(PASTAS + [p for p in pastas_do_menu() if os.path.isdir(os.path.join(RAIZ, p))]))
    limpar()
    for p in todas:
        copiar_pasta(p, todas)
    gerar_sprint(todas)
    gerar_respostas(todas)
    print('online/ gerado:', ', '.join(todas + ['sprint']))
    # ferramentas da visita de 3 dias (/visita/sprint/ e /visita/artes/) também vêm do sprint e de /artes/montar/
    import importlib.util; sys.dont_write_bytecode = True
    s = importlib.util.spec_from_file_location('gerar_visita', os.path.join(RAIZ, 'ferramentas', 'gerar-visita.py'))
    gv = importlib.util.module_from_spec(s); s.loader.exec_module(gv); gv.SPRINT = SPRINT; gv.main()


if __name__ == '__main__':
    main()
