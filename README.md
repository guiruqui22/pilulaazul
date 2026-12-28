# pilulaazul V8

Portfólio bilíngue de Felipe com área de trabalho interativa e player local.

## Executar

A versão publicada é estática: hospede estes arquivos diretamente no GitHub Pages. Para testar localmente, rode `python3 -m http.server 8000` nesta pasta e abra http://localhost:8000. O livro de visitas usa Firebase na nuvem; não é necessário servidor Node.

## Visual da V8

A marca pilulaazul 7 e os 16 ícones originais da V7 foram mantidos. Nove desenhos complementam o conjunto nos acessórios, jogos, conquistas e pastas secretas. O diário mostra a contagem de visitas do servidor.

Clique no ícone no topo esquerdo de uma janela para minimizar, maximizar, restaurar ou fechar. A seta azul retorna à janela anterior. A barra de endereço contém um seletor de pastas. Projetos, GitHub, Redes sociais, Certificados, Wishlist e Habilidades oferecem pesquisa local. O Bloco de notas salva neste navegador e permite exportar o texto pelo botão Salvar como.

O botão de ajuda e o ícone do Clippy na barra de tarefas abrem o assistente. A opção Dicas do Clippy em Personalizar controla as aparições automáticas. O acesso manual continua disponível.

## Personalização

O papel Paraíso tem composições diferentes em retrato e paisagem. No menu Iniciar, abra Personalizar para escolher entre seis papéis, ajustar a transparência e a cor do vidro ou desligar as animações. Se você já salvou outro papel na V5, selecione Paraíso para usar o novo cenário. No tema Luna XP, escolha Aero em Conquistas para voltar ao vidro.

O visualizador do player usa 16 faixas de intensidade calculadas a partir dos dez MP3 fornecidos. Toque no título da música para vê-lo no celular. O espectro contém somente níveis de intensidade por banda, calculados a partir dos arquivos fornecidos.

## Interação

Na abertura, clique em Entrar ou pressione Enter para iniciar o player e abrir a página. A tela de entrada é visual, sem senha ou autenticação. Os controles no canto inferior esquerdo alternam o idioma e o som da música.

A página rola como um blog, com navegação fixa e janelas independentes. No celular, toque no título da faixa para expandir o player. Ajuste os sons de interface em Personalizar. Alimente os peixes com um clique no aquário.

Em Bolhas de cristal, mire e clique ou use as setas e espaço. Faça grupos da mesma cor e use as paredes. Em Aero Breaker, controle a raquete com o mouse, toque ou setas, lance a bola e colete bônus verdes. Pressione P para pausar ou retomar com a partida em foco. Os recordes aparecem na sala de jogos e ficam neste navegador. Trocar o idioma mantém o placar e o estado da partida.

O menu Iniciar tem busca em português e inglês, com ou sem acentos. Pressione Enter para abrir a primeira opção. Nos projetos, toque numa captura para abrir a galeria. Use as setas ou deslize para mudar de imagem e toque na lupa para ampliar.

Para conversar sobre um item da wishlist, toque no título. O aplicativo de e-mail vai abrir uma mensagem com o assunto preenchido. A mensagem só é enviada se você confirmar no aplicativo.

## Editar

- `vista.css` e `explorer.js` definem as janelas, os menus, os acessórios e a pesquisa. O arquivo `clippy.js` contém o desenho SVG e as interações do assistente.
- `aero7.css` define o tema base. O arquivo `assets/pilula7.svg` contém a marca. Os cenários novos ficam em `assets` nos arquivos paradise, canopy, biosphere e lagoon em formato WebP.
- `meter.js` desenha o espectro sincronizado com a faixa em reprodução. `levels.js` guarda os dados de intensidade.
- `ui.js` reúne a busca, as listas, os controles do player e a integração com a Media Session do navegador.
- `polish.css` reúne os estilos da tela de entrada, do menu, das janelas, da galeria e dos controles para toque.
- `journal.js` contém o diário e a navegação.
- `login.js` controla a tela de entrada e `gallery.js` controla a galeria. As imagens do VISUS vieram de guiruqui22/visus (comunicador.png e frases.png). Domínio Mundial e Brandão Som são capturas de versões locais de guiruqui22/dominiomundial e guiruqui22/Projeto-DW-I-. A Gravadora Tycoon usa uma capa provisória em CSS.
- `sound.js` sintetiza os efeitos e trata o bloqueio de reprodução automática.
- `ocean.js` e `games.js` desenham o aquário e os jogos no Canvas.
- `data.js` contém os perfis, os projetos, os cursos e a ordem das músicas.
- `apps.js` monta o conteúdo das janelas e controla o áudio. A meta de melhoria do computador aguarda um percentual real.
- `desktop.js` controla as janelas, os gadgets, a barra de tarefas e as preferências.
- `assets` contém as imagens e as dez faixas fornecidas. Verifique as licenças antes de publicar.
- O menu da borboleta abre os acessórios. Para ver a inicialização, escolha Desligar e depois Ligar. A Sala de jogos tem dois jogos, com um atalho escondido na Lixeira. 
- O clique em Entrar solicita a reprodução da última faixa salva. Se o navegador bloquear o áudio, use Ativar som. O menu de três linhas do player contém a fila, o volume, a reprodução aleatória e a repetição de uma faixa. Os controles de mídia do aparelho dependem do suporte do navegador. O disco abre a primeira faixa no Spotify ou pesquisa as outras pelo nome e artista. O link da playlist abre o Spotify fora do portfólio.
- O GitHub consulta a API pública a cada dez minutos. A distribuição considera a linguagem principal de cada repositório. Em caso de indisponibilidade, os dados de três repositórios ficam disponíveis localmente.
- Confira os identificadores das redes, em especial a URL personalizada da Steam.

## Dados

O site usa o Realtime Database do Firebase no namespace `pilulaazul/v1`, preservando os recados publicados e o contador existente. Nenhum dado ou regra do jogo Domínio Mundial foi alterado. As últimas 100 mensagens são exibidas; o contador online é estimado e cada navegador conta uma nova visita após 65 segundos sem sinal. O visitante pode publicar mensagens de até 240 caracteres com intervalo de 30 segundos neste navegador. A moderação é feita pelo administrador no console do Firebase. Notas e preferências ficam no navegador.

## Segredos

A estrela da barra de tarefas abre Conquistas. Cada item pode ser expandido para ler uma pista. O progresso, o desenho do Pixel Paint, o tema e a preferência do assistente são locais a cada navegador.

Depois de desbloquear a Área 07, use Conquistas para voltar a ela pelo atalho. O Controle do menu Iniciar aceita ↑ ↑ ↓ ↓ ← → ← → B A por toque. No computador também é possível digitar a sequência direto na página. A Área 07 oferece um tema inspirado no XP, um desafio de constelação e arquivos de brincadeira. Para retornar ao estilo Aero depois de escolher Luna, abra Conquistas e clique em Aero.

O Clippy aparece em intervalos aleatórios. Digite `clippy` ou `clipe` no terminal para pedir outra pista. A tela azul e o vazamento do aquário são simulações visuais no navegador. Ambas fecham por botão, Esc ou após 12 segundos. Os arquivos da pasta Confidencial são elementos da interface.
