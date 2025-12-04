import type { LevelConfig } from './types';

export const levels: LevelConfig[] = [
    // FASE 1: Comandos Básicos e Argumentos (1-3)
    {
        id: 'level-1',
        name: '1. Primeiros Passos',
        width: 5,
        height: 5,
        layout: ['#####', '#S..#', '#...#', '#..E#', '#####'],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Chegue ao quadrado vermelho (E)',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 4, maxSteps: 6 },
            twoStars: { maxLines: 6, maxSteps: 10 },
        },
        hint: 'Use o comando robo.mover() para andar para frente.',
        solution: `robo.mover()
robo.mover()
robo.virar_direita()
robo.mover()
robo.mover()`,
    },
    {
        id: 'level-2',
        name: '2. Argumentos Numéricos',
        width: 6,
        height: 5,
        layout: ['######', '#S...#', '#....#', '#...E#', '######'],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Use robo.mover(3) para chegar ao fim',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 4, maxSteps: 8 },
            twoStars: { maxLines: 6, maxSteps: 12 },
        },
        hint: 'Você pode passar um número para o comando mover, como robo.mover(3).',
        solution: `robo.mover(3)
robo.virar_direita()
robo.mover(2)`,
    },
    {
        id: 'level-3',
        name: '3. Coleta Simples',
        width: 6,
        height: 5,
        layout: ['######', '#S...#', '#.#..#', '#...E#', '######'],
        items: [{ x: 3, y: 2, item: { id: 'gear-1', type: 'gear' } }],
        objectives: [
            { type: 'collect_all', description: 'Colete a engrenagem' },
            { type: 'reach_goal', description: 'Chegue ao final' },
        ],
        starCriteria: {
            threeStars: { maxLines: 8, maxSteps: 10 },
            twoStars: { maxLines: 12, maxSteps: 15 },
        },
        hint: 'Mova-se até a engrenagem, colete-a e depois vá para a saída.',
        solution: `robo.mover(2)
robo.virar_direita()
robo.mover()
robo.coletar()
robo.mover()
robo.virar_esquerda()
robo.mover()`,
    },

    // FASE 2: Loops (4-6)
    {
        id: 'level-4',
        name: '4. Introdução a Loops',
        width: 5,
        height: 5,
        layout: ['#####', '#S..#', '###.#', '#E..#', '#####'],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Use um loop para contornar a parede',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 6, maxSteps: 10 },
            twoStars: { maxLines: 8, maxSteps: 15 },
        },
        hint: 'Use um loop "for" para repetir os movimentos de andar e virar.',
        solution: `robo.mover(2)
for i in range(2):
  robo.virar_direita()
  robo.mover(2)`,
    },
    {
        id: 'level-5',
        name: '5. Repetição Eficiente',
        width: 7,
        height: 3,
        layout: ['#######', '#S...E#', '#######'],
        objectives: [
            { type: 'reach_goal', description: 'Use loop para andar 5 casas' },
        ],
        starCriteria: {
            threeStars: { maxLines: 2, maxSteps: 5 },
            twoStars: { maxLines: 4, maxSteps: 10 },
        },
        hint: 'Use um loop para andar um passo de cada vez, ou use mover(4).',
        solution: `for i in range(4):
  robo.mover()`,
    },
    {
        id: 'level-6',
        name: '6. Padrões Repetitivos',
        width: 6,
        height: 6,
        layout: ['######', '#S...#', '#.#.#.', '#.#.#.', '#...E#', '######'],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Identifique o padrão e use loops',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 4, maxSteps: 12 },
            twoStars: { maxLines: 8, maxSteps: 20 },
        },
        theme: 'ice',
        hint: 'Observe que o padrão "andar, virar, andar, virar" se repete.',
        solution: `robo.virar_direita()
for i in range(2):
  robo.mover(3)
  robo.virar_esquerda()`,
    },

    // FASE 3: Condicionais e Sensores (7-10)
    {
        id: 'level-7',
        name: '7. Sensores Básicos',
        width: 6,
        height: 4,
        layout: ['######', '#S#.E#', '#....#', '######'],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Use o sensor para detectar o obstáculo e desvie',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 10, maxSteps: 15 },
            twoStars: { maxLines: 15, maxSteps: 25 },
        },
        theme: 'ice',
        hint: 'Use "if robo.frente_bloqueada():" para verificar se há uma parede.',
        solution: `if robo.frente_bloqueada():
  robo.virar_direita()
  robo.mover()
  robo.virar_esquerda()
  robo.mover(3)
  robo.virar_esquerda()
  robo.mover()
else:
  robo.mover(3)`,
    },
    {
        id: 'level-8',
        name: '8. Decisões Inteligentes',
        width: 5,
        height: 5,
        layout: ['#####', '#S..#', '###.#', '#E..#', '#####'],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Verifique se o caminho está livre antes de andar',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 6, maxSteps: 12 },
            twoStars: { maxLines: 10, maxSteps: 20 },
        },
        theme: 'ice',
        hint: 'Verifique se a frente está bloqueada para decidir quando virar.',
        solution: `robo.mover(2)
if robo.frente_bloqueada():
  robo.virar_direita()
  robo.mover(2)
  robo.virar_direita()
  robo.mover(2)`,
    },
    {
        id: 'level-9',
        name: '9. Busca de Itens',
        width: 5,
        height: 5,
        layout: [
            '#####',
            '#S.I#', // I = Item (representado visualmente, mas aqui é só chão com item)
            '#...#',
            '#..E#',
            '#####',
        ],
        items: [{ x: 3, y: 1, item: { id: 'battery-9', type: 'battery' } }],
        objectives: [
            {
                type: 'collect_all',
                description: 'Use if robo.tem_item(): para coletar',
            },
            { type: 'reach_goal', description: 'Chegue ao final' },
        ],
        starCriteria: {
            threeStars: { maxLines: 7, maxSteps: 15 },
            twoStars: { maxLines: 12, maxSteps: 25 },
        },
        theme: 'ice',
        hint: 'Ande até o item e use "if robo.tem_item():" para coletá-lo.',
        solution: `robo.mover(2)
if robo.tem_item():
  robo.coletar()
robo.virar_direita()
robo.mover(2)`,
    },
    {
        id: 'level-10',
        name: '10. O Labirinto Cego',
        width: 7,
        height: 7,
        layout: [
            '#######',
            '#S....#',
            '#.###.#',
            '#.#...#',
            '#.#.###',
            '#...E.#',
            '#######',
        ],
        objectives: [
            { type: 'reach_goal', description: 'Navegue usando sensores' },
        ],
        starCriteria: {
            threeStars: { maxLines: 10, maxSteps: 30 },
            twoStars: { maxLines: 20, maxSteps: 50 },
        },
        theme: 'ice',
        hint: 'Use um loop e verifique a cada passo se a frente está bloqueada.',
        solution: `# Navigate using sensors only
for i in range(10):
  if robo.frente_bloqueada():
    robo.virar_direita()
  else:
    robo.mover()`,
    },

    // FASE 4: Funções e Desafios (11-15)
    {
        id: 'level-11',
        name: '11. Minha Primeira Função',
        width: 6,
        height: 6,
        layout: ['######', '#....#', '#S##.#', '#....#', '#.##E#', '######'],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Crie def pular_parede(): para reutilizar código',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 8, maxSteps: 20 },
            twoStars: { maxLines: 15, maxSteps: 30 },
        },
        theme: 'factory',
        hint: 'Defina uma função "pular_parede" que faz o robô contornar um obstáculo.',
        solution: `def pular_parede():
  robo.virar_direita()
  robo.mover()
  robo.virar_esquerda()
  robo.mover(2)
  robo.virar_esquerda()
  robo.mover()
  robo.virar_direita()

robo.virar_direita()
robo.mover(3)
pular_parede()
robo.mover()
pular_parede()`,
    },
    {
        id: 'level-12',
        name: '12. Escadaria Funcional',
        width: 6,
        height: 6,
        layout: ['######', '#S...#', '##...#', '###..#', '####E#', '######'],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Defina uma função para subir degraus',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 8, maxSteps: 25 },
            twoStars: { maxLines: 15, maxSteps: 40 },
        },
        theme: 'factory',
        hint: 'Crie uma função para o movimento de "degrau" (frente, direita, frente, esquerda).',
        solution: `def degrau():
  robo.mover()
  robo.virar_direita()
  robo.mover()
  robo.virar_esquerda()

degrau()
degrau()
degrau()`,
    },
    {
        id: 'level-13',
        name: '13. Coleta Automatizada',
        width: 5,
        height: 5,
        layout: ['#####', '#S.I#', '#I.I#', '#I.E#', '#####'],
        items: [
            { x: 3, y: 1, item: { id: 'g1', type: 'gear' } },
            { x: 1, y: 2, item: { id: 'g2', type: 'gear' } },
            { x: 3, y: 2, item: { id: 'g3', type: 'gear' } },
            { x: 1, y: 3, item: { id: 'g4', type: 'gear' } },
        ],
        objectives: [
            {
                type: 'collect_all',
                description: 'Crie uma função para verificar e coletar',
            },
            { type: 'reach_goal', description: 'Chegue ao final' },
        ],
        starCriteria: {
            threeStars: { maxLines: 10, maxSteps: 30 },
            twoStars: { maxLines: 20, maxSteps: 50 },
        },
        theme: 'factory',
        hint: 'Use uma função para verificar se há itens à frente e coletá-los.',
        solution: `# Solução Nível 13 - Coleta otimizada
def verificar_e_coletar():
  if robo.tem_item():
    robo.coletar()

for i in range(4):
  robo.mover()
  verificar_e_coletar()
  robo.virar_direita()
  robo.mover()
  verificar_e_coletar()
  robo.virar_esquerda()
`,
    },
    {
        id: 'level-14',
        name: '14. Algoritmo de Busca',
        width: 8,
        height: 8,
        layout: [
            '########',
            '#S.....#',
            '#.####.#',
            '#.#..#.#',
            '#.#.##.#',
            '#.#....#',
            '#...E..#',
            '########',
        ],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Combine loops, sensores e funções',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 15, maxSteps: 40 },
            twoStars: { maxLines: 25, maxSteps: 60 },
        },
        theme: 'factory',
        hint: 'Use a regra da mão direita: se a direita estiver livre, vire à direita e ande. Se não, se a frente estiver livre, ande. Senão, vire à esquerda.',
        solution: `# Right-hand wall follower algorithm
for i in range(8):
    if robo.direita_livre():
        robo.virar_direita()
        robo.mover()
    elif robo.frente_bloqueada():
        robo.virar_esquerda()
    else:
        robo.mover()`,
    },
    {
        id: 'level-15',
        name: '15. O Grande Desafio',
        width: 10,
        height: 10,
        layout: [
            '##########',
            '#S.......#',
            '#.###.##.#',
            '#.#...#..#',
            '#.#.###.##',
            '#.#.#....#',
            '#...#.##.#',
            '#.###....#',
            '#.....E..#',
            '##########',
        ],
        objectives: [
            { type: 'reach_goal', description: 'Mostre tudo o que aprendeu!' },
        ],
        starCriteria: {
            threeStars: { maxLines: 20, maxSteps: 60 },
            twoStars: { maxLines: 40, maxSteps: 100 },
        },
        theme: 'factory',
        hint: 'Um algoritmo de seguir a parede (direita) deve funcionar aqui.',
        solution: `# Right-hand wall follower algorithm
for i in range(12):
    if robo.direita_livre():
        robo.virar_direita()
        robo.mover()
    elif robo.frente_bloqueada():
        robo.virar_esquerda()
    else:
        robo.mover()`,
    },
    // FASE 5: Lógica Avançada (16-20) - Fábrica
    {
        id: 'level-16',
        name: '16. O Zigue-Zague',
        width: 7,
        height: 7,
        layout: [
            '#######',
            '#S....#',
            '#####.#',
            '#.....#',
            '#.#####',
            '#....E#',
            '#######',
        ],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Use loops aninhados para navegar',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 13, maxSteps: 20 },
            twoStars: { maxLines: 18, maxSteps: 30 },
        },
        theme: 'factory',
        hint: 'Use loops aninhados: um loop para cada linha e outro para o movimento dentro da linha.',
        solution: `# Zigue-zague usando apenas loops
# Linha 1: direita
for i in range(4):
  robo.mover()

# Vira e desce
robo.virar_direita()
robo.mover(2)
robo.virar_direita()

# Linha 2: esquerda  
for i in range(4):
  robo.mover()

# Vira e desce
robo.virar_esquerda()
robo.mover(2)
robo.virar_esquerda()

# Linha 3: direita
for i in range(4):
  robo.mover()`,
    },
    {
        id: 'level-17',
        name: '17. O Classificador',
        width: 6,
        height: 6,
        layout: ['######', '#S.I.#', '#.##.#', '#....#', '#.##E#', '######'],
        items: [{ x: 3, y: 1, item: { id: 'g17', type: 'gear' } }],
        objectives: [
            { type: 'collect_all', description: 'Colete apenas se necessário' },
            { type: 'reach_goal', description: 'Chegue ao final' },
        ],
        starCriteria: {
            threeStars: { maxLines: 8, maxSteps: 15 },
            twoStars: { maxLines: 12, maxSteps: 25 },
        },
        theme: 'factory',
        hint: 'Verifique se há um item antes de tentar coletar.',
        solution: `for i in range(3):
  if robo.tem_item():
    robo.coletar()
  robo.mover()
robo.virar_direita()
robo.mover(4)`,
    },
    {
        id: 'level-18',
        name: '18. Escolha Binária',
        width: 9,
        height: 7,
        layout: [
            '#########',
            '#S.#...E#',
            '#....#.##',
            '###..#..#',
            '#......#',
            '#.######',
            '#########',
        ],
        objectives: [
            { type: 'reach_goal', description: 'Decida o caminho mais curto' },
        ],
        starCriteria: {
            threeStars: { maxLines: 10, maxSteps: 10 },  // Caminho otimizado
            twoStars: { maxLines: 15, maxSteps: 18 },    // Caminho alternativo
        },
        theme: 'factory',
        hint: 'Dois caminhos se abrem. Escolha com sabedoria!',
        solution: `# Caminho otimizado
robo.mover()
robo.virar_direita()
robo.mover()
robo.virar_esquerda()
robo.mover(2)
robo.virar_esquerda()
robo.mover()
robo.virar_direita()
robo.mover(4)`,
    },
    {
        id: 'level-19',
        name: '19. Linha de Montagem',
        width: 8,
        height: 4,
        layout: ['########', '#S.I.I.#', '#.....E#', '########'],
        items: [
            { x: 3, y: 1, item: { id: 'b19a', type: 'battery' } },
            { x: 5, y: 1, item: { id: 'b19b', type: 'battery' } },
        ],
        objectives: [
            { type: 'collect_all', description: 'Colete todas as baterias' },
            { type: 'reach_goal', description: 'Chegue ao final' },
        ],
        starCriteria: {
            threeStars: { maxLines: 8, maxSteps: 20 },
            twoStars: { maxLines: 12, maxSteps: 30 },
        },
        theme: 'factory',
        hint: 'Crie uma função para andar e verificar itens.',
        solution: `def checar():
  robo.mover()
  if robo.tem_item():
    robo.coletar()

for i in range(5):
  checar()

robo.virar_direita()
robo.mover()
robo.virar_direita()
robo.mover(5)`,
    },
    {
        id: 'level-20',
        name: '20. Montagem Completa',
        width: 8,
        height: 8,
        layout: [
            '########',
            '#S.....#',
            '#.####.#',
            '#.#..#.#',
            '#....#.#',
            '#.####.#',
            '#.....E#',
            '########',
        ],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Navegue pelo complexo industrial',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 12, maxSteps: 40 },
            twoStars: { maxLines: 20, maxSteps: 60 },
        },
        theme: 'factory',
        hint: 'Use a regra da mão direita para percorrer o labirinto.',
        solution: `# Navegação direta otimizada
robo.mover(5)
robo.virar_direita()
robo.mover()
robo.virar_esquerda()
robo.mover()
robo.virar_esquerda()
robo.mover(3)
robo.virar_direita()
robo.mover(3)
robo.virar_direita()
robo.mover(4)`,
    },

    // FASE 6: Otimização (21-25) - Deserto
    {
        id: 'level-21',
        name: '21. Tempestade de Areia',
        width: 6,
        height: 6,
        layout: ['######', '#S...#', '#....#', '#....#', '#...E#', '######'],
        objectives: [
            { type: 'reach_goal', description: 'Atravesse o deserto aberto' },
        ],
        starCriteria: {
            threeStars: { maxLines: 4, maxSteps: 10 },
            twoStars: { maxLines: 6, maxSteps: 15 },
        },
        theme: 'desert',
        hint: 'O caminho é livre, basta andar.',
        solution: `robo.mover(3)
robo.virar_direita()
robo.mover(3)`,
    },
    {
        id: 'level-22',
        name: '22. Busca no Oásis',
        width: 7,
        height: 7,
        layout: [
            '#######',
            '#S.I..#',
            '#..#..#',
            '#..I..#',
            '#..#..#',
            '#..I.E#',
            '#######',
        ],
        items: [
            { x: 3, y: 1, item: { id: 'w22a', type: 'battery' } },
            { x: 3, y: 3, item: { id: 'w22b', type: 'battery' } },
            { x: 3, y: 5, item: { id: 'w22c', type: 'battery' } },
        ],
        objectives: [
            {
                type: 'collect_all',
                description: 'Colete água (baterias) no caminho',
            },
            { type: 'reach_goal', description: 'Chegue ao final' },
        ],
        starCriteria: {
            threeStars: { maxLines: 10, maxSteps: 25 },
            twoStars: { maxLines: 15, maxSteps: 35 },
        },
        theme: 'desert',
        hint: 'Crie uma função para ir até o item, coletar e voltar.',
        solution: `robo.mover(2)
robo.coletar()
robo.virar_direita()
robo.mover(2)
robo.coletar()
robo.mover(2)
robo.coletar()
robo.virar_esquerda()
robo.mover(2)`,
    },
    {
        id: 'level-23',
        name: '23. Buggy das Dunas',
        width: 8,
        height: 5,
        layout: ['########', '#S.#...#', '#..#.#.#', '#....#E#', '########'],
        objectives: [
            { type: 'reach_goal', description: 'Desvie das dunas (paredes)' },
        ],
        starCriteria: {
            threeStars: { maxLines: 8, maxSteps: 20 },
            twoStars: { maxLines: 12, maxSteps: 30 },
        },
        theme: 'desert',
        hint: 'Use sensores para desviar das dunas.',
        solution: `robo.mover()
robo.virar_direita()
robo.mover(2)
robo.virar_esquerda()
robo.mover(2)
robo.virar_esquerda()
robo.mover(2)
robo.virar_direita()
robo.mover(2)
robo.virar_direita()
robo.mover(2)`,
    },
    {
        id: 'level-24',
        name: '24. Caça ao Tesouro',
        width: 6,
        height: 6,
        layout: ['######', '#S.I.#', '#I...#', '#...I#', '#.E..#', '######'],
        items: [
            { x: 3, y: 1, item: { id: 't24a', type: 'gear' } },
            { x: 1, y: 2, item: { id: 't24b', type: 'gear' } },
            { x: 4, y: 3, item: { id: 't24c', type: 'gear' } },
        ],
        objectives: [
            { type: 'collect_all', description: 'Colete todos os tesouros' },
            { type: 'reach_goal', description: 'Chegue ao final' },
        ],
        starCriteria: {
            threeStars: { maxLines: 12, maxSteps: 30 },
            twoStars: { maxLines: 18, maxSteps: 45 },
        },
        theme: 'desert',
        hint: 'Planeje uma rota que passe por todos os itens.',
        solution: `robo.mover(2)
robo.coletar()
robo.virar_direita()
robo.mover()
robo.virar_direita()
robo.mover(2)
robo.coletar()
robo.virar_esquerda()
robo.mover()
robo.virar_esquerda()
robo.mover(3)
robo.coletar()
robo.virar_direita()
robo.mover()
robo.virar_direita()
robo.mover(2)`,
    },
    {
        id: 'level-25',
        name: '25. Miragem',
        width: 9,
        height: 9,
        layout: [
            '#########',
            '#S......#',
            '#.#####.#',
            '#.#...#.#',
            '#.#.#.#.#',
            '#.#...#.#',
            '#.#####.#',
            '#......E#',
            '#########',
        ],
        objectives: [
            { type: 'reach_goal', description: 'Não se perca na miragem' },
        ],
        starCriteria: {
            threeStars: { maxLines: 15, maxSteps: 50 },
            twoStars: { maxLines: 25, maxSteps: 80 },
        },
        theme: 'desert',
        hint: 'Siga a parede externa.',
        solution: `robo.mover(6)
robo.virar_direita()
robo.mover(6)`,
    },

    // FASE 7: O Núcleo (26-30) - Misto/Final
    {
        id: 'level-26',
        name: '26. O Desafio',
        width: 8,
        height: 8,
        layout: [
            '########',
            '#S.....#',
            '#.####.#',
            '#....#.#',
            '####.#.#',
            '#....#.#',
            '#.####E#',
            '########',
        ],
        objectives: [
            {
                type: 'reach_goal',
                description: 'Supere o desafio do labirinto',
            },
        ],
        starCriteria: {
            threeStars: { maxLines: 12, maxSteps: 40 },
            twoStars: { maxLines: 20, maxSteps: 60 },
        },
        theme: 'factory',
        hint: 'Use a regra da mão direita.',
        solution: `robo.mover(5)
robo.virar_direita()
robo.mover(2)
robo.virar_direita()
robo.mover(5)
robo.virar_esquerda()
robo.mover(2)
robo.virar_esquerda()
robo.mover(5)
robo.virar_direita()
robo.mover()`,
    },
    {
        id: 'level-27',
        name: '27. Porta Lógica',
        width: 7,
        height: 7,
        layout: [
            '#######',
            '#S....#',
            '#.###.#',
            '#.#...#',
            '#.#.###',
            '#...E.#',
            '#######',
        ],
        objectives: [{ type: 'reach_goal', description: 'Use sua lógica' }],
        starCriteria: {
            threeStars: { maxLines: 10, maxSteps: 30 },
            twoStars: { maxLines: 15, maxSteps: 45 },
        },
        theme: 'factory',
        hint: 'Continue usando a regra da mão direita.',
        solution: `robo.mover(4)
robo.virar_direita()
robo.mover(2)
robo.virar_direita()
robo.mover(2)
robo.virar_esquerda()
robo.mover(2)
robo.virar_esquerda()
robo.mover()`,
    },
    {
        id: 'level-28',
        name: '28. Recursão Simulada',
        width: 6,
        height: 6,
        layout: [
            '######',
            '#S...#',
            '#.##.#',
            '#....#',
            '#.##.#',
            '#...E#',
            '######',
        ],
        objectives: [
            { type: 'reach_goal', description: 'Padrões dentro de padrões' },
        ],
        starCriteria: {
            threeStars: { maxLines: 8, maxSteps: 25 },
            twoStars: { maxLines: 12, maxSteps: 40 },
        },
        theme: 'ice',
        hint: 'Navegue pelo labirinto.',
        solution: `robo.mover(3)
robo.virar_direita()
robo.mover(2)
robo.virar_direita()
robo.mover(3)
robo.virar_esquerda()
robo.mover(2)
robo.virar_esquerda()
robo.mover(3)`,
    },
    {
        id: 'level-29',
        name: '29. A Obra Prima',
        width: 10,
        height: 10,
        layout: [
            '##########',
            '#S..#....#',
            '#.#.#.##.#',
            '#.#...#..#',
            '#.#####.##',
            '#........#',
            '##.#####.#',
            '#..#...#.#',
            '#....#..E#',
            '##########',
        ],
        objectives: [
            { type: 'reach_goal', description: 'Um labirinto complexo' },
        ],
        starCriteria: {
            threeStars: { maxLines: 25, maxSteps: 80 },
            twoStars: { maxLines: 40, maxSteps: 120 },
        },
        theme: 'desert',
        hint: 'Este é um labirinto complexo. A regra da mão direita pode funcionar, mas cuidado com loops.',
        solution: `robo.mover(2)
robo.virar_direita()
robo.mover(2)
robo.virar_esquerda()
robo.mover(2)
robo.virar_esquerda()
robo.mover(2)
robo.virar_direita()
robo.mover(3)
robo.virar_direita()
robo.mover(2)
robo.virar_direita()
robo.mover()
robo.virar_esquerda()
robo.mover(2)
robo.virar_esquerda()
robo.mover()
robo.virar_direita()
robo.mover(3)`,
    },
    {
        id: 'level-30',
        name: '30. Graduação',
        width: 12,
        height: 12,
        layout: [
            '############',
            '#S.........#',
            '#.########.#',
            '#.#......#.#',
            '#.#.####.#.#',
            '#.#.#..#.#.#',
            '#.#.#.##.#.#',
            '#.#.#....#.#',
            '#.#.######.#',
            '#.#........#',
            '#.########.#',
            '#.........E#',
            '############',
        ],
        objectives: [{ type: 'reach_goal', description: 'O desafio final!' }],
        starCriteria: {
            threeStars: { maxLines: 30, maxSteps: 100 },
            twoStars: { maxLines: 50, maxSteps: 150 },
        },
        theme: 'factory',
        hint: 'É uma espiral. Apenas siga em frente e vire quando necessário.',
        solution: `robo.mover(9)
robo.virar_direita()
robo.mover(9)
robo.virar_direita()
robo.mover(9)
robo.virar_esquerda()
robo.mover()
robo.virar_esquerda()
robo.mover(9)`,
    },
];
