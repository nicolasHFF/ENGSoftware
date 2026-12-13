# Plataforma de Distribuição Digital de Jogos

**Autor:** Nícolas Henrique de Freitas França – 2024009785
**Disciplina:** ECOT11A – Laboratório de Engenharia de Software I (UNIFEI) – Prof. Edvard

## Descrição
MVP de uma plataforma de jogos digitais online: cadastro/login com confirmação por e-mail simulada, loja por gênero, página do jogo, carrinho, pagamento simulado (Cartão, Pix, Boleto) com limite de 5 minutos, histórico de compras, biblioteca (ordem alfabética, favoritos, baixar/iniciar/desinstalar), avaliações de 0 a 10, restrição por classificação indicativa e reembolso (< 4 h jogadas e < 2 meses).

## Como executar localmente
Não precisa de servidor nem instalação.
1. `git clone [<URL-DO-REPOSITORIO>](https://github.com/nicolasHFF/ENGSoftware)`
2. Abra o arquivo `index.html` no navegador (Chrome, Firefox ou Edge).

## Execução online (GitHub Pages)
Settings → Pages → Branch `main` / pasta `/ (root)`. O site ficará em `https://<usuario>.github.io/<repositorio>/`.

## Como testar
1. Cadastre-se (informe data de nascimento) e faça login; o código de confirmação aparece na tela.
2. Compre um jogo (Cartão: informe 16 dígitos; Pix/Boleto são simulados).
3. Na biblioteca: baixe, inicie (soma tempo de jogo), favorite, avalie ou reembolse.
4. Jogos 12+/14+/16+/18+ exigem idade compatível (RN01).

## Tecnologias
HTML5, CSS3, JavaScript puro; dados em `localStorage`. Diagramas UML em `docs/`.
