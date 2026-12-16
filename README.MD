#  Cards Pokémon TCG — Especificação de Requisitos e Regras de Negócio

Este documento formaliza o levantamento completo de requisitos funcionais, não funcionais e regras de negócio aplicados ao desenvolvimento da aplicação web de cartas colecionáveis Pokémon consumindo dados dinâmicos da **PokéAPI**.


#  Cards Pokémon TCG — Especificação de Requisitos e Regras de Negócio (Da PokéAPI)

Aplicação web de cartas colecionáveis inspiradas no Pokémon TCG alimentada dinamicamente pela PokéAPI, oferecendo catálogo paginado, busca com debounce, filtros por tipo e geração, ordenação, visualização detalhada (com cadeia evolutiva, variantes visuais e golpes), favoritos e gestão local de deck, sustentados por cache de requisições, tratamento de falhas com fallback, acessibilidade, responsividade e tipagem estrita isolando as regras de domínio da interface. Como regras de negócio, a aplicação normaliza o HP base e calcula o custo de recuo de forma determinística, utiliza o tipo primário (e eventual secundário) para definir identidade visual, fraquezas e resistências, seleciona golpes fixos com custo de energia derivado do poder, classifica o estágio evolutivo (Básica, Estágio 1 ou Estágio 2) a partir da cadeia da espécie, higieniza textos e identificadores externos e valida a montagem de decks com limite padrão de até 4 cópias por carta e 60 cartas no total.
---


##  1. Requisitos Funcionais (RF)


Descrevem as funcionalidades, comportamentos e interações que o sistema deve oferecer ao usuário final.


**RF01 (Referência):** A página de cada tipo elemental deve consultar o endpoint de tipos da PokéAPI e renderizar dinamicamente pelo menos 6 cartas de personagens pertencentes àquela categoria.
**RF02 — Navegação entre Tipos Elementais:** O menu principal de navegação deve permitir ao usuário alternar entre as páginas de diferentes tipos elementais (ex: Fogo, Água, Planta, Elétrico, Psíquico, Dragão) mantendo o estado ativo destacado no menu e sem links quebrados.
**RF03 — Feedback Visual de Carregamento (Loading):** Durante as requisições assíncronas à PokéAPI, o sistema deve exibir um indicador visual de carregamento (spinner, barra de progresso ou skeleton cards) até que todas as cartas estejam prontas para exibição.
**RF04 — Tratamento de Falhas de Conexão:** Caso a PokéAPI esteja indisponível, exceda o tempo limite (timeout) ou retorne erro HTTP (ex: 404, 500), a aplicação deve capturar a exceção e exibir uma mensagem amigável de erro acompanhada de um botão "Tentar novamente".
**RF05 — Exibição de Atributos na Carta:** Cada carta renderizada deve apresentar a imagem oficial do Pokémon, seu nome, número formatado na Pokédex (#001), tipo(s) elemental(is), altura, peso e estatísticas base principais (HP, Ataque e Defesa).
**RF06 — Consulta Individual de Detalhes:** Para cada Pokémon listado na categoria selecionada, o sistema deve consultar o endpoint específico (/pokemon/{id ou nome}) para obter suas imagens e atributos físicos/estatísticos detalhados.
**RF07 — Busca Dinâmica por Nome ou Número:** A interface deve disponibilizar um campo de pesquisa que permita filtrar em tempo real as cartas exibidas na tela pelo nome do Pokémon ou pelo seu número na Pokédex.
**RF08 — Carregamento Sob Demanda ("Carregar Mais"):** O sistema deve oferecer um botão ao final da grade de cartas para carregar lotes adicionais de Pokémon do mesmo tipo elemental sem recarregar a página inteira.
**RF09 — Modal de Detalhes Expandidos:** Ao clicar sobre uma carta, o sistema deve abrir uma janela modal exibindo informações complementares do Pokémon, como habilidades (abilities), experiência base, velocidade (Speed) e ataques especiais.
**RF10 — Sistema de Cartas Favoritas:** O usuário deve poder marcar/desmarcar cartas como favoritas (ícone de estrela ou coração), persistindo essa seleção localmente no navegador (localStorage) entre sessões.


---


##  2. Requisitos Não Funcionais (RNF)


Definem critérios de qualidade, arquitetura, desempenho, usabilidade e restrições técnicas do projeto.


**RNF01 (Referência):** A listagem de cartas colecionáveis deve ser responsiva, exibindo 3 colunas em telas Desktop, 2 colunas em Tablets e 1 coluna em Smartphones através de CSS Grid ou Flexbox.
**RNF02 — HTML Semântico e Acessibilidade:** A estrutura das páginas deve utilizar tags semânticas do HTML5 (<header>, <nav>, <main>, <section>, <article>, <footer>), contraste adequado de cores e atributos alt descritivos nas imagens para leitores de tela.
**RNF03 — Desempenho e Requisições Paralelas:** O consumo múltiplo de Pokémon deve utilizar requisições assíncronas paralelas (Promise.all com fetch e async/await) para reduzir o tempo total de carregamento e evitar o bloqueio da interface.
**RNF04 — Identidade Visual Temática:** A estilização das cartas e dos cabeçalhos deve refletir a identidade visual do Pokémon TCG, aplicando paletas de cores, bordas e gradientes dinâmicos de acordo com o tipo elemental ativo.
**RNF05 — Compatibilidade Multi-Navegador:** A aplicação deve manter pleno funcionamento e fidelidade visual nas versões atuais dos principais navegadores (Google Chrome, Mozilla Firefox, Microsoft Edge e Safari).
**RNF06 — Armazenamento em Cache Local:** Os dados já consultados na PokéAPI devem ser armazenados temporariamente em memória ou sessionStorage para evitar requisições repetidas ao alternar rapidamente entre abas já visitadas.
**RNF07 — Componentização e Organização de Código:** O código-fonte deve separar claramente responsabilidades entre estrutura (HTML), estilização modular (CSS) e lógica de consumo de API/DOM (JavaScript ES6+).
**RNF08 — Tempo de Resposta da Interface:** Interações locais do usuário (como filtrar cartas já carregadas, abrir modais ou favoritar) devem responder em menos de 200 milissegundos.


---


##  3. Regras de Negócio (RN)


Estabelecem critérios lógicos, validações e transformações obrigatórias sobre os dados manipulados pelo sistema.


**RN01 (Referência):** Como a PokéAPI devolve a altura em decímetros e o peso em hectogramas, o sistema deve obrigatoriamente converter esses dados dividindo-os por 10 (exibindo metros e quilogramas nas cartas).
**RN02 — Padronização Textual de Nomes:** Todos os nomes de Pokémon, tipos e habilidades recebidos em minúsculas pela API devem ser formatados com a primeira letra em maiúscula (Capitalize) ou totalmente em caixa alta (UPPERCASE), removendo hífens desnecessários quando aplicável.
**RN03 — Fallback de Imagem Ausente:** Caso um Pokémon não possua a arte oficial em alta resolução (official-artwork), o sistema deve aplicar fallback automático para o sprite frontal padrão (front_default) ou uma imagem padrão local, impedindo ícones de imagem quebrada.
**RN04 — Limitação de Lote Inicial:** A renderização inicial de cada página elemental deve carregar exatamente um lote controlado de cartas (mínimo de 6 e máximo de 12 por página inicial) para garantir estabilidade visual e evitar limite de requisições (rate limit) na API.
**RN05 — Formatação do Número da Pokédex:** O identificador numérico (id) do Pokémon deve ser exibido com preenchimento de zeros à esquerda até 3 dígitos (ex: 1 torna-se #001, 25 torna-se #025, 150 torna-se #150).
**RN06 — Filtro de Formas Alternativas Inválidas:** Pokémon com IDs acima de 10000 (variantes de teste ou formas especiais sem dados completos na PokéAPI) devem ser filtrados ou validados antes da renderização para evitar cartas com atributos nulos.
**RN07 — Prioridade de Estilização por Tipo Primário:** Quando um Pokémon possuir dois tipos elementais (ex: Fogo e Voador), a cor de fundo predominante da carta deve obedecer ao tipo da página atual ou ao primeiro tipo listado no array types da API.
**RN08 — Sanitização de Entrada na Busca:** O campo de busca deve ignorar espaços em branco extras nas extremidades (trim()) e realizar comparação insensível a letras maiúsculas e minúsculas (toLowerCase()).
