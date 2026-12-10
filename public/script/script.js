async function carregarCardsPorTipo(tipo, idContainer) {
    const container = document.getElementById(idContainer);
    const template = document.getElementById('template-card');
    
    container.innerHTML = '<div class="loading">Invocando cartas elementais...</div>';
    
    try {
        const resTipo = await fetch(`https://pokeapi.co/api/v2/type/${tipo}`);
        const dadosTipo = await resTipo.json();
        const seisPrimeiros = dadosTipo.pokemon.slice(0, 6);

        const promessas = seisPrimeiros.map(async (item) => {
            const resDetalhes = await fetch(item.pokemon.url);
            return await resDetalhes.json();
        });

        const pokemons = await Promise.all(promessas);
        container.innerHTML = ''; // Limpa a mensagem de loading

        pokemons.forEach(p => {
            // Clona o conteúdo do template
            const clone = template.content.cloneNode(true);

            // Extrai e formata os dados
            const imgUrl = p.sprites.other['official-artwork'].front_default;
            const altura = (p.height / 10).toFixed(1) + ' m';
            const peso = (p.weight / 10).toFixed(1) + ' kg';
            const xpBase = p.base_experience ? p.base_experience.toFixed(1) : 'N/A';
            const quatroMoves = p.moves.slice(0, 4).map(m => m.move.name).join(', ');
            const badges = p.types.map(t => `<span class="badge ${t.type.name}">${t.type.name}</span>`).join('');

            // Preenche os elementos dentro do clone
            const imgElemento = clone.querySelector('.imagem-poke');
            imgElemento.src = imgUrl;
            imgElemento.alt = p.name;

            clone.querySelector('.nome-poke').textContent = p.name;
            clone.querySelector('.altura').textContent = altura;
            clone.querySelector('.peso').textContent = peso;
            clone.querySelector('.xp').textContent = xpBase;
            clone.querySelector('.moves').textContent = quatroMoves;
            clone.querySelector('.tipos').innerHTML = badges; // innerHTML usado para renderizar as tags <span>

            // Adiciona o card preenchido na galeria
            container.appendChild(clone);
        });
    } catch (err) {
        container.innerHTML = '<div class="erro">Falha ao conectar com os servidores da PokéAPI.</div>';
    }
}

const galeria = document.getElementById('galeria-cards');

if (galeria && galeria.dataset.tipo) {
    carregarCardsPorTipo(galeria.dataset.tipo, 'galeria-cards');
}