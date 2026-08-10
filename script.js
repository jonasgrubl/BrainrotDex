/* ============================================================================
   BRAINROTDEX — script.js
   ============================================================================
   Este arquivo é o "cérebro" do site (ironicamente 🧠). Ele faz tudo que
   é DINÂMICO: ler o banco de dados, montar os cards na tela, responder a
   cliques, guardar favoritos, pesquisar, trocar o tema, etc.

   Se você é iniciante, aqui vão alguns conceitos que vão aparecer MUITO
   neste arquivo:

   - `const nome = valor;`
       Cria uma "caixa" chamada "nome" que guarda um "valor". Diferente
       de "let", uma const NÃO PODE ser reatribuída depois (mas se for
       um array ou objeto, o CONTEÚDO de dentro ainda pode mudar).

   - `function nomeDaFuncao(parametro){ ... }`
       Cria um "bloco de instruções reutilizável" chamado nomeDaFuncao.
       Toda vez que você escreve `nomeDaFuncao(algumaCoisa)` em outro
       lugar do código, o JavaScript executa tudo que está dentro dela.

   - `document.getElementById("meuId")`
       Vai até o HTML e procura o elemento que tem `id="meuId"`,
       trazendo ele para o JavaScript poder ler ou modificar.

   - `elemento.addEventListener("click", funcao)`
       Diz ao navegador: "quando o usuário CLICAR neste elemento,
       execute esta função". Isso é a base de toda interatividade.

   - Template strings: `` `texto ${variavel} mais texto` ``
       Um jeito de misturar texto fixo com o valor de variáveis, usando
       crases (`) em vez de aspas normais, e colocando a variável
       dentro de ${ }.

   O arquivo está dividido em 7 blocos, nesta ordem:
     1) Banco de dados      → onde ficam os brainrots (os "dados")
     2) Utilidades           → funçõezinhas de apoio, reaproveitáveis
     3) Estado                → favoritos e tema, guardados no localStorage
     4) Renderização          → funções que criam o HTML dinamicamente
     5) Pesquisa + autocomplete
     6) Roteamento            → troca entre as "páginas" (views)
     7) Inicialização         → o que roda quando o site abre
   ============================================================================ */


/* ============================================================================
   1) BANCO DE DADOS
   ----------------------------------------------------------------------------
   BRAINROTS é um ARRAY (uma "lista") de OBJETOS. Cada objeto representa
   UM brainrot, com várias propriedades (nome, imagem, categoria...).

   Pense em cada objeto como uma "ficha de cadastro": tem campos fixos
   (nome, categoria, raridade...) e cada brainrot preenche esses campos
   com valores diferentes.

   Para ADICIONAR um novo brainrot no site, basta copiar um objeto
   inteiro (do { até o }), colar antes do "];" no final da lista, e
   trocar os valores. Não precisa mexer em mais NADA — todas as telas
   (populares, ranking, busca, ficha) são geradas automaticamente a
   partir desta lista.

   Campo "imagem": pode ser um emoji (ex: "🦈") OU um link de foto
   (ex: "https://site.com/foto.png") — a função renderImagem(), lá na
   seção 2, decide sozinha qual dos dois é e mostra do jeito certo.

   Campo "status": é um OBJETO DENTRO DO OBJETO (por isso as chaves { }
   duplas). Cada atributo vai de 0 a 100 e alimenta as barrinhas de
   progresso na ficha de detalhes.

   Campo "relacionados": é um array de TEXTOS (nomes), não os objetos
   completos — o código busca o objeto de cada nome na hora de exibir
   (veja a função encontrarPorNome, na seção 2).
   ============================================================================ */
const BRAINROTS = [
  {
    nome: "Tralalero Tralala",
    imagem: "https://preview.redd.it/what-kind-of-shark-is-tralalero-tralala-supposed-to-be-v0-xfl0obnc6vif1.jpeg?auto=webp&s=073addb1cb928df2a0e42e83dca15e30011989ce",
    categoria: "Aquático",
    raridade: "Lendário",
    descricao: "Um tubarão de tênis que patrulha as ruas cantando sua própria trilha sonora sem parar. Ninguém sabe por que ele usa Nike, mas ninguém questiona.",
    habilidade: "Canta a frase 'Tralalero Tralala' em loop infinito, hipnotizando quem ouvir três vezes seguidas. Também corre em terra firme mais rápido do que deveria ser fisicamente possível para um tubarão.",
    origem: "Avistado pela primeira vez em uma calçada italiana, calçando tênis que ninguém sabe de onde tirou.",
    caracteristicas: ["Usa tênis", "Anda em terra", "Canta sem parar", "Ignora as leis da física"],
    status: { brainrot: 88, insanidade: 76, velocidade: 82, aura: 70, poder: 60 },
    relacionados: ["Bombardiro Crocodilo", "Cappuccino Assassino"],
    popularidade: 98
  },
  {
    nome: "Esok Sekolah",
    imagem: "https://static.wikia.nocookie.net/stealabr/images/5/5a/Screenshot_2025-10-04_at_2.51.03_PM.png/revision/latest/scale-to-width-down/250?cb=20251004215222",
    categoria: "Escolar",
    raridade: "Lendário",
    descricao: "Uma criatura misteriosa que aparece quando a diversão está acabando para lembrar a todos da pior frase possível: amanhã tem escola.",
    habilidade: "Invoca uma aura escolar que faz qualquer pessoa perder instantaneamente a vontade de continuar jogando.",
    origem: "Dizem que nasceu na noite de domingo, exatamente quando alguém percebeu que o fim de semana acabou.",
    caracteristicas: ["Aparece aos domingos", "Odeia fins de semana", "Invoca tristeza", "Lembra da escola"],
    status: { brainrot: 99, insanidade: 91, velocidade: 70, aura: 93, poder: 85 },
    relacionados: ["Tung Tung Sahur", "Brr Brr Patapim", "Tralalero Tralala"],
    popularidade: 96
},
{
    nome: "La Vaca Saturno Saturnita",
    imagem: "https://cdn.wikioasis.org/italianbrainrotwiki/6/62/Saturno_Saturnita.png",
    categoria: "Espacial",
    raridade: "Mítica",
    descricao: "Uma vaca cósmica que possui um planeta inteiro orbitando ao redor de seu corpo.",
    habilidade: "Invoca pequenos anéis de Saturno para esmagar qualquer coisa em seu caminho.",
    origem: "Descoberta flutuando no espaço enquanto procurava um pasto.",
    caracteristicas: ["Vaca espacial", "Possui anéis", "Flutua", "Cosmica"],
    status: { brainrot: 97, insanidade: 95, velocidade: 68, aura: 99, poder: 96 },
    relacionados: ["Girafa Celestre", "Frigo Camelo"],
    popularidade: 95
},
{
    nome: "Cocofanto Elefanto",
    imagem: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThDbF2eMSm_lOdffYer8Lf0LSD3wgJ2s5cpYtCMugDsw&s=10",
    categoria: "Terrestre",
    raridade: "Raro",
    descricao: "Um elefante coberto por uma casca de coco que insiste em viver como se fosse uma fruta tropical.",
    habilidade: "Arremessa cocos pela tromba com uma força completamente desproporcional.",
    origem: "Nasceu quando um elefante caiu dentro de uma plantação de cocos.",
    caracteristicas: ["Elefante", "Usa coco", "Forte", "Tropical"],
    status: { brainrot: 84, insanidade: 78, velocidade: 58, aura: 73, poder: 90 },
    relacionados: ["Frigo Camelo", "Chipanzini Bananini"],
    popularidade: 84
},
{
    nome: "Ta Ta Ta Sahur",
    imagem: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRtAty7_4Ib2bmF16q7tM0318Thbs1lbJo4FPLYbRiC8ijjjoMQ4HFRnw&s=10",
    categoria: "Noturno",
    raridade: "Raro",
    descricao: "Uma criatura que só aparece de madrugada para anunciar que o sahur está chegando.",
    habilidade: "Seu grito pode ser ouvido a quilômetros de distância e acorda qualquer pessoa.",
    origem: "Surgiu durante o primeiro sahur de uma cidade italiana completamente despreparada.",
    caracteristicas: ["Noturno", "Barulhento", "Acorda pessoas", "Anda de madrugada"],
    status: { brainrot: 87, insanidade: 82, velocidade: 71, aura: 84, poder: 73 },
    relacionados: ["Tung Tung Sahur", "Bobrito Bandito"],
    popularidade: 86
},
{
    nome: "Trulimero Trulichina",
    imagem: "https://static.wikia.nocookie.net/plants-vs-brainro-ts/images/9/96/Trulimero_Trulicina_Original.jpg/revision/latest?cb=20251019064416",
    categoria: "Místico",
    raridade: "Épico",
    descricao: "Uma criatura misteriosa que aparece do nada repetindo seu próprio nome como se estivesse anunciando sua chegada.",
    habilidade: "Cria ilusões sonoras que fazem qualquer pessoa ouvir 'Trulimero Trulichina' de todos os lados.",
    origem: "Dizem que nasceu de uma gravação italiana que foi reproduzida ao contrário.",
    caracteristicas: ["Misterioso", "Fala sozinho", "Cria ilusões", "Aparece do nada"],
    status: { brainrot: 91, insanidade: 88, velocidade: 74, aura: 92, poder: 79 },
    relacionados: ["Tralalero Tralala", "Lirili Larila"],
    popularidade: 89
},
{
    nome: "Frulli Frulla",
    imagem: "https://cdn.wikioasis.org/italianbrainrotwiki/6/6c/FrulliFrolla.jpeg",
    categoria: "Aéreo",
    raridade: "Raro",
    descricao: "Um pássaro completamente desnecessário que passa o dia voando em círculos enquanto grita seu próprio nome.",
    habilidade: "Gira tão rápido no ar que cria pequenos tornados.",
    origem: "Encontrado girando sobre uma praça italiana durante três horas seguidas.",
    caracteristicas: ["Voa", "Gira sem parar", "Faz barulho", "Cria tornados"],
    status: { brainrot: 79, insanidade: 83, velocidade: 94, aura: 61, poder: 72 },
    relacionados: ["Bombombini Gusini", "Girafa Celestre"],
    popularidade: 82
},
  {
    nome: "Brr Esteh Patipum",
    imagem: "https://static.wikia.nocookie.net/stealabr/images/f/fe/Brr_es_Teh_Patipum.webp/revision/latest/scale-to-width-down/250?cb=20250822214327",
    categoria: "Deserto",
    raridade: "Secréto",
    descricao: "Um suco no deserto que encanta as pessoas que as veem.",
    habilidade: "Encantar as pessoas.",
    origem: "Avistado pela primeira vez no Deserto do Saara.",
    caracteristicas: ["Enorme", "Anda na areia", "Encanta",],
    status: { brainrot: 90, insanidade: 86, velocidade: 67, aura: 99, poder: 91 },
    relacionados: ["Brr Brr Patapim", "Lirili Larila"],
    popularidade: 99
  },
  {
    nome: "Bombardiro Crocodilo",
    imagem: "https://upload.wikimedia.org/wikipedia/commons/3/3f/Bombardiro_Crocodillo.jpg",
    categoria: "Aéreo",
    raridade: "Mítico",
    descricao: "Metade jacaré, metade avião de guerra. Sobrevoa regiões inteiras espalhando caos e um cheiro estranho de querosene com escamas.",
    habilidade: "Faz bombardeios de puro caos sonoro: seu rugido de motor consegue derrubar sinal de wi-fi em um raio de 3 quarteirões.",
    origem: "Nasceu de uma fusão nunca explicada entre um hangar abandonado e um pântano.",
    caracteristicas: ["Voa", "Escamas metálicas", "Som de motor", "Territorial"],
    status: { brainrot: 95, insanidade: 90, velocidade: 74, aura: 88, poder: 93 },
    relacionados: ["Tralalero Tralala", "Tung Tung Tung Sahur"],
    popularidade: 96
  },
  {
    nome: "Tung Tung Tung Sahur",
    imagem: "https://cdn.wikioasis.org/italianbrainrotwiki/thumb/f/fa/Tung_tung_tung_sahur.png/250px-Tung_tung_tung_sahur.png",
    categoria: "Ritual",
    raridade: "Épico",
    descricao: "Um bastão de madeira ambulante que percorre as ruas antes do amanhecer batendo tambor sem nenhuma piedade pelos vizinhos que estão dormindo.",
    habilidade: "Cada batida do tambor reduz a paciência de quem escuta em 10%. Se alguém chegar a 0%, começa a repetir o nome dele sem controle.",
    origem: "Baseado em tradições de acordar a vizinhança para o Sahur, só que ninguém pediu para ele continuar batendo o dia inteiro.",
    caracteristicas: ["De madeira", "Rítmico", "Incansável", "Aparece de madrugada"],
    status: { brainrot: 80, insanidade: 85, velocidade: 40, aura: 65, poder: 55 },
    relacionados: ["Bombardiro Crocodilo", "Brr Brr Patapim"],
    popularidade: 89
  },
  {
    nome: "Brr Brr Patapim",
    imagem: "https://cdn.wikioasis.org/italianbrainrotwiki/thumb/d/d5/Brr_brr_patapim_without_text.jpeg/300px-Brr_brr_patapim_without_text.jpeg",
    categoria: "Floresta",
    raridade: "Raro",
    descricao: "Metade árvore, metade macaco, 100% imprevisível. Vive escondido na floresta e só aparece para repetir seu próprio nome com convicção total.",
    habilidade: "Camufla-se perfeitamente entre as árvores até que alguém baixe a guarda — então solta um 'Brr Brr Patapim' que ecoa por toda a floresta.",
    origem: "Surgiu em uma floresta densa onde ninguém consegue explicar como uma árvore ganhou pernas.",
    caracteristicas: ["Camuflagem", "Vive na floresta", "Casco de madeira", "Ecoa"],
    status: { brainrot: 70, insanidade: 60, velocidade: 55, aura: 50, poder: 45 },
    relacionados: ["Tung Tung Tung Sahur", "Lirili Larila"],
    popularidade: 77
  },
  {
    nome: "Lirili Larila",
    imagem: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQc95H7p7eF8yJ-wIwPx2xv3ojQhUozr2x3w2GQ8gjwA&s=10",
    categoria: "Deserto",
    raridade: "Épico",
    descricao: "Um elefante cactos com pernas finas demais para o próprio corpo, que atravessa o deserto flutuando de forma inexplicável.",
    habilidade: "Cada passo levanta uma nuvem de areia hipnótica que faz qualquer um esquecer o que estava fazendo há 5 segundos.",
    origem: "Encontrado vagando por dunas onde a temperatura e a lógica derretem juntas.",
    caracteristicas: ["Pernas finas", "Cheio de espinhos", "Flutua", "Vive no deserto"],
    status: { brainrot: 84, insanidade: 72, velocidade: 48, aura: 91, poder: 58 },
    relacionados: ["Brr Brr Patapim", "Chimpanzini Bananini"],
    popularidade: 85
  },
  {
    nome: "Chimpanzini Bananini",
    imagem: "https://cdn.wikioasis.org/italianbrainrotwiki/5/50/Chimpanzini_Bananino.png",
    categoria: "Selva",
    raridade: "Incomum",
    descricao: "Metade chimpanzé, metade banana, inteiramente comprometido com a bagunça. Adora balançar de galho em galho jogando cascas em quem passar embaixo.",
    habilidade: "Consegue se transformar em uma casca de banana escorregadia quando ameaçado, fazendo qualquer perseguidor escorregar instantaneamente.",
    origem: "Nasceu em uma plantação de bananas que foi atingida por um raio muito específico.",
    caracteristicas: ["Escorregadio", "Ágil", "Barulhento", "Adora bananas"],
    status: { brainrot: 65, insanidade: 58, velocidade: 77, aura: 40, poder: 38 },
    relacionados: ["Lirili Larila", "Ballerina Cappuccina"],
    popularidade: 82
  },
  {
    nome: "Ballerina Cappuccina",
    imagem: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Ballerina_Cappuccina.png/250px-Ballerina_Cappuccina.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail",
    categoria: "Café",
    raridade: "Raro",
    descricao: "Uma xícara de cappuccino que aprendeu balé clássico e agora se apresenta em qualquer superfície plana disponível, derramando espuma dramaticamente.",
    habilidade: "Executa pirotuetes perfeitos que espalham espuma de leite em um raio de 2 metros, deixando tudo com cheiro de café por horas.",
    origem: "Surgiu em uma cafeteria durante uma apresentação de balé que ninguém tinha pedido.",
    caracteristicas: ["Dança", "Derrama espuma", "Aroma de café", "Elegante"],
    status: { brainrot: 68, insanidade: 55, velocidade: 62, aura: 78, poder: 30 },
    relacionados: ["Chimpanzini Bananini", "Cappuccino Assassino"],
    popularidade: 74
  },
  {
    nome: "Trulimero Trulichina",
    imagem: "",
    categoria: "Místico",
    raridade: "Épico",
    descricao: "Uma criatura misteriosa que aparece do nada repetindo seu próprio nome como se estivesse anunciando sua chegada.",
    habilidade: "Cria ilusões sonoras que fazem qualquer pessoa ouvir 'Trulimero Trulichina' de todos os lados.",
    origem: "Dizem que nasceu de uma gravação italiana que foi reproduzida ao contrário.",
    caracteristicas: ["Misterioso", "Fala sozinho", "Cria ilusões", "Aparece do nada"],
    status: { brainrot: 91, insanidade: 88, velocidade: 74, aura: 92, poder: 79 },
    relacionados: ["Tralalero Tralala", "Lirili Larila"],
    popularidade: 89
},
  {
    nome: "Cappuccino Assassino",
    imagem: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Cappucino_assasino.webp/330px-Cappucino_assasino.webp.png",
    categoria: "Café",
    raridade: "Épico",
    descricao: "O primo sombrio da Ballerina Cappuccina. Uma xícara de café que decidiu que balé é para os fracos e prefere resolver as coisas com estilo assassino.",
    habilidade: "Aparece silenciosamente atrás de quem está sem cafeína e devolve a energia à força — literalmente jogando café quente de susto.",
    origem: "Nasceu na mesma cafeteria da Ballerina, mas em um turno da madrugada muito mais tenso.",
    caracteristicas: ["Silencioso", "Cafeinado", "Estiloso", "Imprevisível"],
    status: { brainrot: 79, insanidade: 81, velocidade: 66, aura: 60, poder: 71 },
    relacionados: ["Ballerina Cappuccina", "Tralalero Tralala"],
    popularidade: 80
  },
  {
    nome: "Trippi Troppi",
    imagem: "https://cdn.wikioasis.org/italianbrainrotwiki/2/26/Trippi_TroppiFISH.jpeg",
    categoria: "Aquático",
    raridade: "Comum",
    descricao: "Um peixinho que nada em círculos repetindo seu próprio nome sem nunca se cansar. Simples, mas estranhamente cativante.",
    habilidade: "Nada em padrões hipnóticos que fazem qualquer aquário parecer mais interessante do que realmente é.",
    origem: "Encontrado em praticamente qualquer corpo d'água que tenha uma vibe estranha demais.",
    caracteristicas: ["Nada em círculos", "Repetitivo", "Pequeno", "Curioso"],
    status: { brainrot: 40, insanidade: 35, velocidade: 50, aura: 30, poder: 20 },
    relacionados: ["Tralalero Tralala", "Frigo Camelo"],
    popularidade: 55
  },
  {
    nome: "Frigo Camelo",
    imagem: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8_tlYxfq0lH4d808Kt7dNoVlnBoXHJU2OWBIJImh-d1UA247zbv2WLws1&s=10",
    categoria: "Deserto",
    raridade: "Incomum",
    descricao: "Metade camelo, metade geladeira industrial. Guarda comida gelada nas corcovas e viaja pelo deserto mantendo tudo em temperatura perfeita.",
    habilidade: "Abre uma das corcovas e libera uma nuvem de ar congelado capaz de derrubar a temperatura de uma sala inteira em segundos.",
    origem: "Fruto de uma travessia no deserto onde alguém definitivamente precisava de bebidas geladas.",
    caracteristicas: ["Refrigerado", "Resistente ao calor", "Prático", "Zumbe baixinho"],
    status: { brainrot: 58, insanidade: 44, velocidade: 30, aura: 52, poder: 48 },
    relacionados: ["Trippi Troppi", "Lirili Larila"],
    popularidade: 61
  },
  {
    nome: "Bombombini Gusini",
    imagem: "https://static.wikia.nocookie.net/stealabr/images/4/44/Original_image.webp/revision/latest?cb=20250926012117",
    categoria: "Aéreo",
    raridade: "Lendário",
    descricao: "Um ganso equipado com um canhão embutido no peito. Ninguém entende como ele passou pela inspeção de aves, mas aqui está ele.",
    habilidade: "Dispara rajadas de puro caos sonoro sempre que alguém se aproxima demais do seu território, sem aviso prévio.",
    origem: "Avistado guardando um lago comum como se fosse uma base militar secreta.",
    caracteristicas: ["Armado", "Territorial", "Barulhento", "Impossível de ignorar"],
    status: { brainrot: 86, insanidade: 79, velocidade: 63, aura: 74, poder: 89 },
    relacionados: ["Bombardiro Crocodilo", "Cappuccino Assassino"],
    popularidade: 90
  },
  {
    nome: "Girafa Celeste",
    imagem: "https://cdn.wikioasis.org/italianbrainrotwiki/9/95/Giraffa_Celeste.png",
    categoria: "Espacial",
    raridade: "Mítico",
    descricao: "Uma girafa tão alta que seu pescoço atravessa a atmosfera. Passa o tempo observando as estrelas e ocasionalmente comendo uma nuvem.",
    habilidade: "Consegue prever o clima da semana toda apenas espiando por cima das nuvens, mas se recusa a compartilhar a informação.",
    origem: "Ninguém sabe ao certo — alguns dizem que ela sempre esteve lá, olhando por cima de tudo.",
    caracteristicas: ["Gigantesca", "Observadora", "Serena", "Alcança o espaço"],
    status: { brainrot: 92, insanidade: 66, velocidade: 20, aura: 97, poder: 64 },
    relacionados: ["Lirili Larila", "Bombombini Gusini"],
    popularidade: 87
  }
];

/* RARITY_COLORS "traduz" o texto da raridade (ex: "Lendário") para a
   variável CSS certa (ex: "var(--r-lendario)"). É um OBJETO usado como
   "dicionário": a chave é o nome da raridade, o valor é a cor.
   Assim, no resto do código, sempre que precisarmos da cor de um
   brainrot, fazemos: RARITY_COLORS[b.raridade] */
const RARITY_COLORS = {
  "Comum":    "var(--r-comum)",
  "Incomum":  "var(--r-incomum)",
  "Raro":     "var(--r-raro)",
  "Épico":    "var(--r-epico)",
  "Lendário": "var(--r-lendario)",
  "Mítico":   "var(--r-mitico)"
};


/* ============================================================================
   2) UTILIDADES
   ----------------------------------------------------------------------------
   Funções pequenas e genéricas, que várias outras partes do código usam.
   Separar essas "ferramentinhas" em funções próprias evita repetir a
   mesma lógica várias vezes (isso se chama "DRY" — Don't Repeat Yourself).
   ============================================================================ */

// Deixa um texto "neutro" para comparar na busca: tudo minúsculo e sem
// acento. Assim "Tralalero" e "tralálero" são considerados iguais.
function normalizar(txt){
  return txt
    .toLowerCase()                        // "Tralalero" -> "tralalero"
    .normalize("NFD")                     // separa a letra do acento (é -> e + ́)
    .replace(/[\u0300-\u036f]/g, "");     // remove só os acentos (a "letrinha" continua)
}
// Essa é a técnica padrão em JavaScript para "tirar acento" de um texto:
// primeiro decompõe as letras acentuadas em (letra + sinal de acento
// separado), depois usa uma expressão regular para apagar só os sinais.

// Procura, dentro do array BRAINROTS, o objeto cujo nome bate EXATAMENTE
// com o texto recebido (ignorando maiúsculas/minúsculas e acentos).
// Retorna o objeto encontrado, ou null se não achar nada.
function encontrarPorNome(nome){
  const alvo = normalizar(nome.trim());
  // .trim() remove espaços em branco do início/fim (ex: "  Tralalero  " -> "Tralalero")
  return BRAINROTS.find(b => normalizar(b.nome) === alvo) || null;
  // .find() percorre o array e devolve o PRIMEIRO item que satisfizer a
  // condição (a função dentro dos parênteses). Se nenhum satisfizer,
  // .find() devolve "undefined" — por isso usamos "|| null" no final,
  // pra sempre termos "null" (e não "undefined") quando não encontrar.
}

// Transforma um nome em um "slug": tudo minúsculo, sem acento e com
// espaços virando hífen. Ex: "Tung Tung Tung Sahur" -> "tung-tung-tung-sahur"
// Usamos isso para colocar o brainrot atual na URL (depois do #), permitindo
// que o usuário compartilhe o link direto daquela ficha.
function slugify(nome){
  return normalizar(nome).replace(/\s+/g, "-");
  // \s+ significa "um ou mais espaços em branco seguidos" — troca tudo por um único hífen.
}

// Caminho inverso do slugify: dado um slug vindo da URL, encontra o
// brainrot correspondente.
function porSlug(slug){
  return BRAINROTS.find(b => slugify(b.nome) === slug) || null;
}

// Decide COMO mostrar o campo "imagem" de um brainrot:
//   - Se o valor parecer um link de internet (começa com "http://" ou
//     "https://") OU um caminho de arquivo terminando em .png/.jpg/.jpeg/
//     .gif/.webp/.svg → cria uma tag <img> de verdade.
//   - Caso contrário (é só um emoji, tipo "🦈") → mostra como texto normal
//     dentro de um <span>.
// Parâmetros:
//   valor      = o conteúdo do campo "imagem" (emoji OU link)
//   nomeAlt    = o nome do brainrot, usado no atributo alt="" da imagem
//                (importante para acessibilidade — leitores de tela leem isso)
//   className  = a classe CSS a aplicar (ex: "card-emoji" nos cards
//                pequenos, "ficha-emoji" na página de detalhes)
function renderImagem(valor, nomeAlt, className){
  // Expressão regular 1: /^https?:\/\//i
  //   ^        -> começo do texto
  //   https?   -> "http" seguido de um "s" OPCIONAL (o "?" torna o "s" opcional)
  //   :\/\/    -> os dois pontos e as duas barras de "://" (barra precisa de \ na frente)
  //   /i       -> ignora maiúsculas/minúsculas (HTTP também seria aceito)
  //
  // Expressão regular 2: /\.(png|jpe?g|gif|webp|svg)$/i
  //   \.                          -> um ponto literal
  //   (png|jpe?g|gif|webp|svg)    -> uma dessas extensões (o "|" significa "ou")
  //   $                           -> precisa estar no FINAL do texto
  const pareceLink = /^https?:\/\//i.test(valor) || /\.(png|jpe?g|gif|webp|svg)$/i.test(valor);
  // .test() é um método de expressão regular que retorna true/false.

  if(pareceLink){
    // Monta a tag <img> como texto (template string) e devolve pronta
    // para ser inserida no HTML.
    //
    // O atributo onerror é um "plano B": se o link estiver quebrado ou
    // a imagem sair do ar, o navegador tenta carregar, FALHA, e então
    // executa esse pedacinho de JavaScript ali dentro — que troca a
    // <img> quebrada por um <span> com 🖼️, evitando o "ícone de foto
    // quebrada" feio que os navegadores mostram por padrão.
    return `<img
      src="${valor}"
      alt="${nomeAlt}"
      class="${className} ${className}--foto"
      onerror="this.onerror=null; this.replaceWith(Object.assign(document.createElement('span'), {className:'${className}', textContent:'🖼️'}));"
    />`;
  }

  // Se não for link, é emoji — devolve um span simples, como sempre foi.
  return `<span class="${className}">${valor}</span>`;
}


/* ============================================================================
   3) ESTADO — FAVORITOS E TEMA
   ----------------------------------------------------------------------------
   "Estado" é a informação que o site PRECISA LEMBRAR entre uma ação e
   outra (e até entre visitas diferentes!). Aqui usamos o localStorage,
   que é uma "gaveta" de armazenamento que o navegador disponibiliza
   para cada site. Tudo que a gente guarda ali continua salvo mesmo se
   o usuário fechar a aba, desligar o computador e voltar dias depois.

   IMPORTANTE: o localStorage só guarda TEXTO (strings). Por isso,
   quando queremos guardar uma LISTA de favoritos (um array), primeiro
   convertemos ela pra texto com JSON.stringify(), e quando formos LER
   de volta, convertemos o texto de volta pra array com JSON.parse().
   ============================================================================ */

// Nomes das "gavetas" que vamos usar dentro do localStorage. Usar
// constantes (em vez de escrever a string toda vez) evita erros de
// digitação bobos, tipo escrever "brainrotdex_favoritos" errado em um
// lugar só.
const LS_FAV = "brainrotdex_favoritos";
const LS_THEME = "brainrotdex_theme";

// Lê a lista de favoritos salva no navegador. Se não existir nada
// ainda (primeira visita) ou o conteúdo estiver corrompido, devolve
// uma lista vazia em vez de quebrar o site.
function getFavoritos(){
  try{
    // localStorage.getItem(chave) lê o texto guardado; JSON.parse
    // transforma esse texto de volta em array de verdade.
    return JSON.parse(localStorage.getItem(LS_FAV)) || [];
  }catch(e){
    // Se getItem devolver algo que não é um JSON válido, JSON.parse
    // lançaria um erro — o bloco try/catch "pega" esse erro e, em vez
    // de travar o site, simplesmente devolve uma lista vazia.
    return [];
  }
}

// Salva a lista de favoritos no localStorage (convertendo o array
// para texto antes, com JSON.stringify).
function salvarFavoritos(lista){
  localStorage.setItem(LS_FAV, JSON.stringify(lista));
}

// Verifica se um brainrot específico (pelo nome) já está nos favoritos.
function isFavorito(nome){
  return getFavoritos().includes(nome);
  // .includes() verifica se um valor existe dentro de um array,
  // devolvendo true ou false.
}

// Adiciona OU remove um brainrot dos favoritos (dependendo se ele já
// estava lá ou não) — por isso o nome "alternar" (como um interruptor).
function alternarFavorito(nome){
  let favs = getFavoritos();
  // Usamos "let" (não "const") porque esta variável vai ser
  // REATRIBUÍDA logo abaixo, dentro do "if".

  if(favs.includes(nome)){
    // Já é favorito -> remove da lista.
    // .filter() cria um NOVO array só com os itens que passarem no
    // teste — aqui, "todos os nomes DIFERENTES do que queremos remover".
    favs = favs.filter(f => f !== nome);
  }else{
    // Ainda não é favorito -> adiciona no fim da lista.
    favs.push(nome);
  }

  salvarFavoritos(favs);
}

// Roda uma vez, quando a página carrega: olha o que está salvo no
// localStorage e, se o tema salvo for "light", já deixa o site no
// modo claro (em vez de sempre abrir escuro e "piscar" pro claro).
function aplicarTemaSalvo(){
  const tema = localStorage.getItem(LS_THEME);
  if(tema === "light"){
    document.body.classList.add("light");
    // .classList.add("light") adiciona a classe CSS "light" na tag <body>.
    // É essa classe que ativa todo o bloco "body.light{ ... }" do CSS.
    document.getElementById("themeIcon").textContent = "☀️";
    // .textContent troca o TEXTO de dentro de um elemento — aqui,
    // troca o emoji da lua pelo emoji do sol.
  }
}

// Executado quando o usuário clica no botão de tema (🌙/☀️ no
// cabeçalho). Alterna entre claro e escuro E salva a escolha.
function alternarTema(){
  document.body.classList.toggle("light");
  // .classList.toggle("light") é um "interruptor": se a classe "light"
  // não existir no body, ele ADICIONA; se já existir, ele REMOVE.
  const claro = document.body.classList.contains("light");
  // .classList.contains() verifica se aquela classe está presente
  // AGORA (depois do toggle acima), devolvendo true ou false.

  document.getElementById("themeIcon").textContent = claro ? "☀️" : "🌙";
  // Isso é um "operador ternário": condição ? valorSeVerdadeiro : valorSeFalso
  // Funciona como um "if/else" resumido em uma linha só.

  localStorage.setItem(LS_THEME, claro ? "light" : "dark");
  // Salva a escolha atual, para lembrar na próxima visita.
}


/* ============================================================================
   4) RENDERIZAÇÃO
   ----------------------------------------------------------------------------
   "Renderizar" significa "transformar dados em HTML visível na tela".
   Todas as funções deste bloco fazem basicamente a mesma receita:
     1) pegar um ou mais objetos de brainrot (dados "crus")
     2) montar um pedaço de HTML com esses dados dentro (usando template
        strings, com crases e ${ })
     3) inserir esse HTML dentro de alguma <div> vazia que já existe no
        index.html (usando .innerHTML ou .appendChild)
   ============================================================================ */

// Cria e devolve o elemento HTML (<article>) de UM card de brainrot.
// Essa função é usada em VÁRIOS lugares: populares, todos, favoritos e
// relacionados — sempre que precisamos mostrar um "cartão clicável" de
// um brainrot, chamamos criarCard(b).
function criarCard(b){
  // "b" aqui é o objeto do brainrot (ex: o objeto do Tralalero Tralala).
  // O nome "b" é só uma abreviação de "brainrot" para deixar o código
  // mais curto — poderia se chamar qualquer coisa.

  const cor = RARITY_COLORS[b.raridade] || "var(--lime)";
  // Busca a cor certa no "dicionário" RARITY_COLORS. Se por algum
  // motivo a raridade não existir ali (erro de digitação, por
  // exemplo), usa o lima como cor padrão de segurança.

  const fav = isFavorito(b.nome);
  // true ou false — se ESTE brainrot específico já está favoritado.

  const mediaStatus = Math.round(
    (b.status.brainrot + b.status.insanidade + b.status.velocidade + b.status.aura + b.status.poder) / 5
  );
  // Soma os 5 atributos de status e divide por 5 para achar a média.
  // Math.round() arredonda para o número inteiro mais próximo (ex:
  // 73.6 vira 74), porque não faz sentido mostrar "73.6%" na barrinha.

  // document.createElement("article") cria um elemento HTML NOVO, do
  // zero, do tipo <article>, mas ele ainda não está "grudado" em
  // lugar nenhum da página — está só existindo na memória por
  // enquanto. Vamos configurá-lo e devolvê-lo no final da função.
  const card = document.createElement("article");
  card.className = "brainrot-card";
  // .className define TODAS as classes CSS do elemento de uma vez.

  card.style.setProperty("--card-rarity", cor);
  // Define a variável CSS --card-rarity DIRETAMENTE neste elemento
  // específico (e não no :root global). É assim que cada card
  // consegue ter uma cor de raridade DIFERENTE, mesmo usando as
  // mesmas regras de CSS (que usam var(--card-rarity)).

  // Os três atributos abaixo são de ACESSIBILIDADE: fazem o card se
  // comportar como um botão de verdade para quem usa teclado ou
  // leitor de tela, mesmo sendo tecnicamente uma <article>.
  card.setAttribute("role", "button");           // "isto se comporta como um botão"
  card.setAttribute("tabindex", "0");             // "pode receber foco ao apertar Tab"
  card.setAttribute("aria-label", `Ver ficha de ${b.nome}`); // texto lido por leitores de tela

  // .innerHTML define o CONTEÚDO INTERNO do elemento, a partir de um
  // texto com tags HTML dentro. Aqui usamos uma template string
  // (crases) para misturar HTML fixo com os dados do brainrot atual.
  card.innerHTML = `
    <div class="card-top">
      ${renderImagem(b.imagem, b.nome, "card-emoji")}
      <button class="card-fav ${fav ? "active" : ""}" aria-label="Favoritar ${b.nome}">
        ${fav ? "⭐" : "☆"}
      </button>
    </div>
    <h3 class="card-name">${b.nome}</h3>
    <p class="card-cat">${b.categoria}</p>
    <span class="rarity-tag">${b.raridade}</span>
    <div class="card-mini-stats" title="Poder médio: ${mediaStatus}">
      <div class="mini-bar"><span style="width:${mediaStatus}%"></span></div>
    </div>
  `;

  // Clique no card inteiro abre a ficha do brainrot — EXCETO se o
  // clique tiver sido no botão de favoritar (senão, favoritar
  // também abriria a ficha sem querer).
  card.addEventListener("click", (e) => {
    // "e" é o "objeto do evento" — ele carrega informações sobre O
    // QUE aconteceu e ONDE (nesse caso, o clique do mouse).
    if(e.target.closest(".card-fav")) return;
    // e.target é o elemento EXATO que foi clicado (pode ser um filho
    // bem interno do card, tipo o texto "⭐" dentro do botão).
    // .closest(".card-fav") sobe pela árvore de elementos procurando
    // um ancestral (ou ele mesmo) com a classe "card-fav". Se achar,
    // significa que o clique foi no botão de favorito — e a função
    // para aqui (return), sem abrir a ficha.
    abrirFicha(b.nome);
  });

  // Também permite abrir a ficha pelo TECLADO (tecla Enter ou Espaço),
  // já que definimos tabindex="0" acima para o card ser "alcançável"
  // via Tab — importante para acessibilidade.
  card.addEventListener("keydown", (e) => {
    if(e.key === "Enter" || e.key === " "){
      e.preventDefault();
      // preventDefault() evita o comportamento padrão do navegador
      // pra tecla Espaço, que normalmente rola a página pra baixo.
      abrirFicha(b.nome);
    }
  });

  // Pega o botão de favorito QUE ACABAMOS DE CRIAR (está dentro do
  // innerHTML acima) para adicionar um clique específico nele.
  const favBtn = card.querySelector(".card-fav");
  // .querySelector() busca o PRIMEIRO elemento, dentro de "card", que
  // combina com aquele seletor CSS — aqui, a classe ".card-fav".
  favBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    // stopPropagation() impede que este clique "suba" e também
    // dispare o addEventListener de clique do card inteiro (lá em
    // cima) — sem isso, clicar na estrela TAMBÉM abriria a ficha.
    alternarFavorito(b.nome);
    renderTudo();
    // Depois de favoritar/desfavoritar, chamamos renderTudo() para
    // RECRIAR todos os cards da página do zero — assim, a estrela
    // aparece atualizada em TODAS as seções onde esse brainrot
    // aparece (populares, todos, favoritos), não só na que foi clicada.
  });

  return card;
  // Devolve o elemento pronto (com HTML e eventos configurados) para
  // quem chamou a função — normalmente para ser inserido na página
  // com .appendChild() (veja renderGrid logo abaixo).
}

// Função genérica: pega uma LISTA de brainrots e "despeja" um card de
// cada um dentro do elemento com o id informado. Reaproveitada por
// renderPopulares, renderTodos e renderFavoritos, para não repetir a
// mesma lógica de "limpar e preencher" três vezes.
function renderGrid(containerId, lista){
  const el = document.getElementById(containerId);
  el.innerHTML = "";
  // Limpa qualquer conteúdo anterior antes de preencher de novo —
  // sem isso, cada vez que renderGrid rodasse de novo, os cards
  // antigos ficariam duplicados ao lado dos novos.

  lista.forEach(b => el.appendChild(criarCard(b)));
  // .forEach() executa uma função para CADA item do array.
  // Para cada brainrot "b" da lista, cria o card (criarCard(b)) e
  // "gruda" ele dentro do elemento "el" (.appendChild).
}

// Seleciona os 4 brainrots mais populares (maior campo "popularidade")
// e manda renderizar no grid da home.
function renderPopulares(){
  const populares = [...BRAINROTS]
    .sort((a,b) => b.popularidade - a.popularidade)
    .slice(0, 4);
  // [...BRAINROTS] cria uma CÓPIA do array original (usando o
  // "spread operator" ...). Fazemos isso porque .sort() modifica o
  // array ORIGINAL — copiando antes, evitamos bagunçar a ordem do
  // banco de dados de verdade.
  // .sort((a,b) => b.popularidade - a.popularidade) ordena do MAIOR
  // para o MENOR: se o resultado da subtração for positivo, "b" vem
  // antes de "a".
  // .slice(0, 4) pega só os 4 primeiros itens depois de ordenado.
  renderGrid("popularGrid", populares);
}

// Mostra TODOS os brainrots do banco de dados, sem nenhum filtro.
function renderTodos(){
  renderGrid("allGrid", BRAINROTS);
}

// Mostra só os brainrots que estão na lista de favoritos (guardada no
// localStorage), e também controla a mensagem de "nenhum favorito
// ainda" quando a lista estiver vazia.
function renderFavoritos(){
  const favs = getFavoritos(); // array de NOMES favoritados
  const lista = BRAINROTS.filter(b => favs.includes(b.nome));
  // .filter() cria um novo array só com os brainrots cujo nome ESTÁ
  // dentro da lista de favoritos.
  renderGrid("favGrid", lista);

  document.getElementById("favEmpty").classList.toggle("hidden", lista.length > 0);
  // .classList.toggle(classe, condição) é uma versão do toggle que
  // aceita um segundo parâmetro: se a condição for TRUE, a classe é
  // FORÇADA a existir; se for FALSE, é FORÇADA a não existir (em vez
  // de simplesmente "inverter", como no toggle simples que vimos em
  // alternarTema()). Aqui: se existir pelo menos 1 favorito
  // (lista.length > 0), a mensagem "vazio" fica escondida.
}

// Monta as 4 mini-tabelas de ranking (populares, brainrot, insanidade,
// velocidade), cada uma mostrando o TOP 5 daquele atributo.
function renderRanking(){
  // Array de objetos descrevendo CADA ranking que queremos montar.
  // "chave" é o nome do campo a comparar; "statusKey: true" avisa que
  // esse campo está DENTRO de b.status (e não direto no brainrot).
  const categorias = [
    { chave: "popularidade", label: "🔥 Mais populares", icon: "🔥" },
    { chave: "brainrot", label: "🧠 Mais brainrot", icon: "🧠", statusKey: true },
    { chave: "insanidade", label: "💀 Mais insanos", icon: "💀", statusKey: true },
    { chave: "velocidade", label: "⚡ Mais rápidos", icon: "⚡", statusKey: true },
  ];

  const container = document.getElementById("rankingGrid");
  container.innerHTML = ""; // limpa antes de preencher de novo

  categorias.forEach(cat => {
    // Para cada categoria de ranking, ordena uma CÓPIA da lista de
    // brainrots do maior para o menor valor daquele atributo.
    const ordenado = [...BRAINROTS].sort((a, b) => {
      const va = cat.statusKey ? a.status[cat.chave] : a[cat.chave];
      const vb = cat.statusKey ? b.status[cat.chave] : b[cat.chave];
      // Se statusKey for true, o valor está em a.status["insanidade"],
      // por exemplo. Se não, está direto em a["popularidade"].
      // Usar colchetes a[variavel] (em vez de a.variavel) permite
      // acessar uma propriedade cujo NOME está guardado em uma
      // variável — muito útil quando o nome do campo muda dependendo
      // do contexto, como é o caso aqui.
      return vb - va;
    }).slice(0, 5); // top 5

    const card = document.createElement("div");
    card.className = "rank-card";
    card.innerHTML = `<h3>${cat.label}</h3>`;

    ordenado.forEach((b, i) => {
      // O segundo parâmetro do forEach ("i") é o ÍNDICE do item
      // dentro do array (0, 1, 2, 3, 4...) — usamos ele para mostrar
      // a posição no ranking (#1, #2, #3...).
      const valor = cat.statusKey ? b.status[cat.chave] : b[cat.chave];

      const row = document.createElement("div");
      row.className = "rank-row";
      row.innerHTML = `
        <span class="rank-pos">#${i + 1}</span>
        <span class="rank-name">${b.imagem} ${b.nome}</span>
        <span class="rank-val">${valor}</span>
      `;
      // Aqui usamos b.imagem diretamente (sem passar por
      // renderImagem()) porque, no ranking, o espaço é bem pequeno —
      // mesmo que o brainrot tenha uma foto, mostrar só o nome já é
      // suficiente nessa lista compacta.

      row.addEventListener("click", () => abrirFicha(b.nome));
      card.appendChild(row);
    });

    container.appendChild(card);
  });
}

// Monta a página de detalhes (ficha) COMPLETA de um brainrot: imagem,
// nome, raridade, origem, descrição, habilidade, características,
// barras de status e brainrots relacionados.
function renderFicha(b){
  const cor = RARITY_COLORS[b.raridade] || "var(--lime)";
  const fav = isFavorito(b.nome);

  // Transforma a lista de NOMES relacionados (b.relacionados, que é
  // só texto) em uma lista de OBJETOS completos, buscando cada um no
  // banco de dados.
  const relacionados = b.relacionados
    .map(nome => encontrarPorNome(nome))
    // .map() transforma cada item de um array em outra coisa —
    // aqui, transforma cada NOME em um OBJETO de brainrot (ou null,
    // se o nome não existir no banco de dados).
    .filter(Boolean);
    // .filter(Boolean) é um truque comum: remove qualquer item que
    // seja "falso" (null, undefined, 0, ""...) da lista. Serve pra
    // garantir que, se algum nome em "relacionados" estiver escrito
    // errado (e não achar o objeto correspondente), o "null" não
    // quebre o resto do código.

  const el = document.getElementById("fichaContent");
  el.style.setProperty("--card-rarity", cor);

  el.innerHTML = `
    <div class="ficha" style="--card-rarity:${cor}">

      <aside class="ficha-side">
        <button class="ficha-fav ${fav ? "active" : ""}" id="fichaFavBtn" aria-label="Favoritar ${b.nome}">
          ${fav ? "⭐" : "☆"}
        </button>
        <div class="ficha-emoji-wrap">${renderImagem(b.imagem, b.nome, "ficha-emoji")}</div>
        <h2 class="ficha-name">${b.nome}</h2>
        <p class="ficha-cat">${b.categoria}</p>
        <span class="ficha-rarity">${b.raridade}</span>

        <div class="ficha-origem">
          <b>Origem</b>
          <p>${b.origem}</p>
        </div>
      </aside>

      <div class="ficha-main">

        <div>
          <h4 class="block-title">📖 Descrição</h4>
          <p class="block-text">${b.descricao}</p>
        </div>

        <div class="skill-box">
          <h4 class="block-title">⚡ O que ele faz?</h4>
          <p class="block-text">${b.habilidade}</p>
        </div>

        <div>
          <h4 class="block-title">🧬 Características</h4>
          <ul class="trait-list">
            ${b.caracteristicas.map(c => `<li>${c}</li>`).join("")}
          </ul>
          <!-- .map() transforma cada característica (texto) em uma
               tag <li>...</li>, e .join("") junta tudo em uma única
               string, sem nenhum separador entre os itens (já que o
               HTML de cada <li> já se basta sozinho). -->
        </div>

        <div>
          <h4 class="block-title">📊 Status</h4>
          <div class="stat-grid" id="statGrid"></div>
          <!-- Esta div começa vazia — as barras de status são
               inseridas logo abaixo, fora deste innerHTML, porque
               precisamos de um pouco de JavaScript extra para
               animar o preenchimento de cada barra (veja abaixo). -->
        </div>

        ${relacionados.length ? `
        <div>
          <h4 class="block-title">🔗 Brainrots Relacionados</h4>
          <div class="related-grid" id="relatedGrid"></div>
        </div>` : ""}
        <!-- Esta linha usa um operador ternário dentro da template
             string: SE existir pelo menos 1 relacionado
             (relacionados.length é "verdadeiro" quando > 0), mostra
             o bloco de relacionados; SENÃO, não mostra nada (""). -->

      </div>
    </div>
  `;

  // Configura o clique do botão de favoritar DESTA ficha específica.
  document.getElementById("fichaFavBtn").addEventListener("click", () => {
    alternarFavorito(b.nome);
    renderFicha(b);
    // Chama renderFicha(b) de novo (a própria função rodando "de
    // novo" com o mesmo brainrot) — isso reconstrói a ficha inteira,
    // já com a estrela atualizada. É um pouco "bruto" (recria tudo),
    // mas para o tamanho deste site funciona bem e mantém o código
    // simples de entender.
  });

  // ---------- Barras de status ----------
  // Objeto "dicionário" que liga o NOME TÉCNICO do atributo (como
  // está guardado no banco de dados, ex: "brainrot") ao RÓTULO
  // completo que aparece na tela (ex: "🧠 Brainrot").
  const statLabels = {
    brainrot:   "🧠 Brainrot",
    insanidade: "💀 Insanidade",
    velocidade: "⚡ Velocidade",
    aura:       "🔥 Aura",
    poder:      "🗿 Poder"
  };

  const statGrid = document.getElementById("statGrid");

  Object.entries(statLabels).forEach(([chave, label]) => {
    // Object.entries(objeto) transforma um objeto em uma lista de
    // pares [chave, valor]. Ex: Object.entries({a: 1, b: 2}) vira
    // [["a", 1], ["b", 2]]. Isso permite percorrer um OBJETO com
    // .forEach(), que normalmente só funciona em arrays.
    // O "([chave, label])" ali no parâmetro é "desestruturação": ele
    // já separa automaticamente o par em duas variáveis (chave e label).

    const valor = b.status[chave]; // ex: b.status["brainrot"] -> 88

    const row = document.createElement("div");
    row.className = "stat-row";
    row.innerHTML = `
      <span class="stat-label">${label}</span>
      <span class="stat-track"><span class="stat-fill" data-valor="${valor}"></span></span>
      <span class="stat-val">${valor}</span>
    `;
    // Repare que a barra (.stat-fill) NASCE sem "width" definido no
    // HTML — só guardamos o valor real dentro de data-valor="...".
    // O CSS já diz "width: 0%;" por padrão. Fazemos isso de propósito
    // para poder ANIMAR o preenchimento, no passo seguinte.

    statGrid.appendChild(row);
  });

  // Truque para animar as barras de 0% até o valor real:
  requestAnimationFrame(() => {
    document.querySelectorAll(".stat-fill").forEach(bar => {
      bar.style.width = bar.dataset.valor + "%";
    });
  });
  // requestAnimationFrame() pede ao navegador para rodar essa função
  // um pouquinho depois, já no próximo "quadro" de renderização.
  // Isso é necessário porque, se a gente mudasse o "width" na MESMA
  // instrução que criou o elemento, o navegador nunca chegaria a
  // "desenhar" o estado inicial (0%) na tela — ele já pintaria
  // direto no valor final, e a transição do CSS (que definimos em
  // .stat-fill{ transition: width 1s ... }) não teria nada para
  // animar. Esperando um "frame" a mais, garantimos que o navegador
  // desenhe o 0% primeiro, e SÓ DEPOIS mude para o valor real —
  // aí sim a barra "cresce" visualmente.
  // bar.dataset.valor lê o atributo data-valor="..." que definimos
  // no HTML acima (o "dataset" é como o JavaScript acessa qualquer
  // atributo que comece com "data-").

  // ---------- Cards de brainrots relacionados ----------
  if(relacionados.length){
    const relGrid = document.getElementById("relatedGrid");
    relacionados.forEach(rb => relGrid.appendChild(criarCard(rb)));
    // Reaproveita a MESMA função criarCard() usada em populares/todos/
    // favoritos — cada brainrot relacionado vira um card clicável
    // completo, sem precisarmos escrever nenhum HTML novo pra isso.
  }
}

// Função "guarda-chuva": chama todas as funções de renderização de
// uma vez. Usada na inicialização do site e sempre que um favorito
// muda (porque isso pode afetar várias seções ao mesmo tempo).
function renderTudo(){
  renderPopulares();
  renderTodos();
  renderFavoritos();
  renderRanking();
}


/* ============================================================================
   5) PESQUISA + AUTOCOMPLETE
   ============================================================================ */

// Pega os elementos da barra de pesquisa UMA VEZ (fora de qualquer
// função) e guarda em constantes, porque vamos usá-los várias vezes
// nesta seção — assim não precisamos "procurar" eles de novo a cada
// vez, o que seria repetitivo e um pouco mais lento.
const searchInput = document.getElementById("searchInput");
const suggestionsEl = document.getElementById("suggestions");

// Devolve até 6 brainrots cujo NOME contenha o termo digitado (em
// qualquer posição, não só no começo). Usado para montar a lista de
// sugestões enquanto o usuário digita.
function buscarSugestoes(termo){
  const alvo = normalizar(termo);
  if(!alvo) return [];
  // Se o campo estiver vazio (ou só com espaços), não mostra sugestão nenhuma.

  return BRAINROTS.filter(b => normalizar(b.nome).includes(alvo)).slice(0, 6);
  // .includes() aqui verifica se "alvo" aparece EM QUALQUER LUGAR do
  // nome normalizado — por isso digitar "cappuccin" já encontra tanto
  // "Ballerina Cappuccina" quanto "Cappuccino Assassino".
}

// Recebe uma lista de brainrots (já filtrada por buscarSugestoes) e
// desenha ela como uma lista <li> dentro da <ul id="suggestions">.
function renderSugestoes(lista){
  if(!lista.length){
    // Lista vazia -> esconde e limpa a caixinha de sugestões.
    suggestionsEl.classList.add("hidden");
    suggestionsEl.innerHTML = "";
    return;
  }

  suggestionsEl.innerHTML = lista.map(b => `
    <li data-nome="${b.nome}">
      ${renderImagem(b.imagem, b.nome, "sugg-emoji")}
      <span>${b.nome}</span>
      <span class="sugg-cat">${b.raridade}</span>
    </li>
  `).join("");
  // Note o "data-nome" em cada <li>: é assim que guardamos, dentro do
  // próprio HTML, qual brainrot cada linha da lista representa — para
  // recuperar essa informação de volta no clique, logo abaixo.

  suggestionsEl.classList.remove("hidden");

  // Adiciona um clique em CADA <li> recém-criado.
  suggestionsEl.querySelectorAll("li").forEach(li => {
    li.addEventListener("click", () => {
      searchInput.value = li.dataset.nome;
      // Preenche a barra de pesquisa com o nome clicado (só visual/feedback).
      suggestionsEl.classList.add("hidden");
      executarPesquisa(li.dataset.nome);
      // li.dataset.nome lê o atributo data-nome="..." que definimos
      // no innerHTML acima.
    });
  });
}

// SEMPRE que o usuário digita/apaga algo no campo de busca (evento
// "input"), recalcula e redesenha as sugestões.
searchInput.addEventListener("input", () => {
  renderSugestoes(buscarSugestoes(searchInput.value));
});

// Trata teclas especiais dentro do campo de busca.
searchInput.addEventListener("keydown", (e) => {
  if(e.key === "Enter"){
    suggestionsEl.classList.add("hidden");
    executarPesquisa(searchInput.value);
  }
  if(e.key === "Escape"){
    suggestionsEl.classList.add("hidden");
    // Tecla ESC fecha a lista de sugestões sem pesquisar nada.
  }
});

// Fecha a lista de sugestões quando o usuário clica em QUALQUER lugar
// da página que não seja a barra de pesquisa (comportamento comum em
// caixas de autocomplete).
document.addEventListener("click", (e) => {
  if(!e.target.closest(".search-wrap")){
    // Se o clique NÃO aconteceu dentro de um elemento com a classe
    // "search-wrap" (nem em nenhum filho dela), esconde as sugestões.
    suggestionsEl.classList.add("hidden");
  }
});

// Clique no botão "Escanear" também dispara a pesquisa.
document.getElementById("searchBtn").addEventListener("click", () => {
  executarPesquisa(searchInput.value);
});

// Função central da busca: recebe o texto digitado, procura um
// brainrot com esse nome EXATO (ignorando maiúsculas/acentos) e decide
// para qual "página" (view) mandar o usuário.
function executarPesquisa(termoBruto){
  const termo = termoBruto.trim();
  if(!termo) return; // ignora pesquisa vazia

  const encontrado = encontrarPorNome(termo);
  if(encontrado){
    abrirFicha(encontrado.nome);
  }else{
    mostrarNaoEncontrado(termo);
  }
}


/* ============================================================================
   6) ROTEAMENTO SIMPLES ENTRE VIEWS
   ----------------------------------------------------------------------------
   "Roteamento" é o nome técnico para "decidir qual página mostrar".
   Como este site é uma SPA (Single Page Application — uma única
   página HTML que muda de conteúdo via JavaScript, sem recarregar),
   "trocar de página" aqui significa simplesmente:
     1) esconder todas as views (adicionando a classe "hidden")
     2) mostrar só a view desejada (removendo "hidden" dela)
   ============================================================================ */

// Guarda uma referência a cada uma das 3 "views" definidas no HTML.
const viewHome = document.getElementById("viewHome");
const viewFicha = document.getElementById("viewFicha");
const viewNotFound = document.getElementById("viewNotFound");

// Esconde as 3 views de uma vez. Sempre chamada ANTES de mostrar a
// view desejada, garantindo que nunca fiquem duas visíveis ao mesmo tempo.
function esconderTodasAsViews(){
  viewHome.classList.add("hidden");
  viewFicha.classList.add("hidden");
  viewNotFound.classList.add("hidden");
}

// Abre a ficha de um brainrot específico, pelo nome.
function abrirFicha(nome){
  const b = encontrarPorNome(nome);
  if(!b) return mostrarNaoEncontrado(nome);
  // Se por algum motivo o nome não existir (ex: um link antigo
  // quebrado), mostra a tela de "não encontrado" em vez de dar erro.

  renderFicha(b);              // monta o HTML da ficha
  esconderTodasAsViews();      // esconde tudo
  viewFicha.classList.remove("hidden"); // revela só a ficha
  window.scrollTo({ top: 0, behavior: "smooth" });
  // Rola a página de volta para o topo suavemente, já que o usuário
  // pode ter clicado em um card lá embaixo na página.

  history.replaceState(null, "", `#${slugify(b.nome)}`);
  // Atualiza a URL do navegador para terminar em, por exemplo,
  // "#tralalero-tralala", SEM recarregar a página (history.replaceState
  // muda a URL "por fora", de forma invisível para o usuário). Isso
  // permite copiar o link da aba e compartilhar a ficha exata.
}

// Mostra a tela de "brainrot não encontrado", com o termo pesquisado.
function mostrarNaoEncontrado(termo){
  document.getElementById("notFoundTerm").textContent = termo;
  esconderTodasAsViews();
  viewNotFound.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Volta para a página inicial, limpando a busca e a URL.
function irParaHome(){
  esconderTodasAsViews();
  viewHome.classList.remove("hidden");
  history.replaceState(null, "", "#");
  searchInput.value = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Vai para a home E rola até uma seção específica dela (usado pelos
// botões "⭐ Favoritos" e "🏆 Ranking" do menu superior).
function irParaSecao(id){
  irParaHome();
  requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  // Precisamos esperar um "frame" (de novo, requestAnimationFrame)
  // porque irParaHome() acabou de REVELAR a view — se tentássemos
  // rolar até a seção ANTES dela estar visível na tela, o navegador
  // ainda não saberia calcular a posição certa.
  // O "?." (optional chaining) evita erro caso, por algum motivo,
  // o elemento com aquele id não seja encontrado — nesse caso, o
  // scrollIntoView simplesmente não é chamado, em vez de travar o script.
}


/* ============================================================================
   7) INICIALIZAÇÃO E LISTENERS GERAIS
   ----------------------------------------------------------------------------
   Aqui "ligamos os fios": conectamos cada botão do cabeçalho/rodapé
   à função que ele deve executar, e definimos o que roda assim que a
   página termina de carregar.
   ============================================================================ */
document.getElementById("btnHome").addEventListener("click", (e) => { e.preventDefault(); irParaHome(); });
// e.preventDefault() aqui evita o comportamento padrão de um link
// <a href="#">, que normalmente rolaria a página de um jeito abrupto.

document.getElementById("navHome").addEventListener("click", irParaHome);
document.getElementById("navFavoritos").addEventListener("click", () => irParaSecao("viewFavoritos"));
document.getElementById("navRanking").addEventListener("click", () => irParaSecao("viewRanking"));
document.getElementById("backBtn").addEventListener("click", irParaHome);
document.getElementById("notFoundBack").addEventListener("click", irParaHome);
document.getElementById("themeToggle").addEventListener("click", alternarTema);

// Botão de brainrot aleatório: sorteia um índice aleatório do array e
// abre a ficha daquele brainrot.
document.getElementById("randomBtn").addEventListener("click", () => {
  const aleatorio = BRAINROTS[Math.floor(Math.random() * BRAINROTS.length)];
  // Math.random() gera um número decimal aleatório entre 0 (incluso)
  // e 1 (nunca chega a 1). Multiplicando pelo tamanho do array e
  // arredondando para baixo (Math.floor), conseguimos um ÍNDICE
  // aleatório válido, entre 0 e (tamanho - 1).
  // Ex: se BRAINROTS tem 12 itens, Math.random() * 12 dá algo entre
  // 0 e 11.999..., e Math.floor() arredonda pra baixo, garantindo um
  // número inteiro entre 0 e 11 — exatamente os índices válidos do array.
  abrirFicha(aleatorio.nome);
});

// Função que roda UMA VEZ, assim que o script é carregado (chamada
// lá no final do arquivo, na última linha).
function init(){
  aplicarTemaSalvo();  // aplica tema claro/escuro salvo, se houver
  renderTudo();         // monta populares, todos, favoritos e ranking

  // Verifica se a URL já veio com um brainrot indicado depois do #
  // (ex: alguém abriu um link compartilhado tipo "...index.html#girafa-celeste").
  const hash = decodeURIComponent(location.hash.replace("#", ""));
  // location.hash é a parte da URL a partir do "#" (incluindo o #).
  // .replace("#", "") remove esse símbolo, sobrando só o slug.
  // decodeURIComponent() desfaz qualquer codificação especial de
  // caracteres que o navegador possa ter feito na URL.

  if(hash){
    const b = porSlug(hash);
    if(b){
      abrirFicha(b.nome);
      return; // já abriu a ficha certa, não precisa ir pra home também
    }
  }

  irParaHome(); // caso não tenha hash válido, mostra a home normalmente
}

init();
// Esta é a ÚNICA linha do arquivo que fica "solta", fora de qualquer
// função — e é ela quem realmente COLOCA TUDO EM MOVIMENTO. Sem essa
// chamada no final, todas as funções acima existiriam mas nenhuma
// delas rodaria sozinha, e a página ficaria vazia.