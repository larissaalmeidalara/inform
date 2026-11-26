import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCcw,
  Search,
  Trash2,
  Type,
  X,
  XCircle,
} from 'lucide-react';

type NewsCategory = 'Todas' | 'Computação Quântica' | 'Hardware' | 'Bioengenharia' | 'Infraestrutura';
type CuriosityCategory =
  | 'Todas'
  | 'História da Computação'
  | 'Microeletrônica'
  | 'Física & Materiais'
  | 'Infraestrutura & Espaço';

interface CitationNote {
  id: number;
  label: string;
  reference: string;
  year: string;
}

interface NewsArticle {
  id: string;
  title: string;
  deck: string;
  category: Exclude<NewsCategory, 'Todas'>;
  author: string;
  affiliation: string;
  publishedAt: string;
  readTimeMinutes: number;
  image: string;
  imageAlt: string;
  imageCaption: string;
  pullQuote: string;
  paragraphs: string[];
  citations: CitationNote[];
}

interface TechCuriosity {
  id: string;
  index: string;
  title: string;
  deck: string;
  category: Exclude<CuriosityCategory, 'Todas'>;
  year: string;
  summary: string;
  mechanism: string;
  historicalOrigin: string;
  keyFigure: string;
  source: string;
  featuredHero?: boolean;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
}

interface QuizQuestion {
  id: string;
  statement: string;
  isFact: boolean;
  explanation: string;
  source: string;
}

interface ResearchBrief {
  id: string;
  code: string;
  department: string;
  title: string;
  abstract: string;
  leadInvestigator: string;
  date: string;
  citationsCount: number;
  readMinutes: number;
}

type ReaderTarget = { kind: 'article'; data: NewsArticle } | { kind: 'curiosity'; data: TechCuriosity };

const SAVED_STORAGE_KEY = 'observatorio_politecnico_saved_v1';
const C_VACUUM_KMS = 299792.458;
const C_FIBER_KMS = 299792.458 / 1.468;

const CURIOSITY_CATEGORIES: CuriosityCategory[] = [
  'Todas',
  'História da Computação',
  'Microeletrônica',
  'Física & Materiais',
  'Infraestrutura & Espaço',
];

const NEWS_CATEGORIES: NewsCategory[] = [
  'Todas',
  'Computação Quântica',
  'Hardware',
  'Bioengenharia',
  'Infraestrutura',
];

const SCALE_ITEMS = [
  {
    id: 'apollo',
    label: 'Apollo AGC',
    year: '1969',
    clockMHz: '2,048 MHz',
    ramText: '4 KB RAM · 72 KB ROM',
    weight: '31,8 kg',
    relativeFactor: '1× (referência histórica)',
    note: 'Memória permanente tecida manualmente com fios de cobre em anéis de ferrite.',
  },
  {
    id: 'ibmpc',
    label: 'IBM PC 5150',
    year: '1981',
    clockMHz: '4,77 MHz',
    ramText: '16 KB a 256 KB RAM',
    weight: '11,3 kg',
    relativeFactor: '2,3× frequência do AGC',
    note: 'Primeiro computador pessoal padronizado da IBM usando processador Intel 8088.',
  },
  {
    id: 'usbc',
    label: 'Carregador USB-C',
    year: '2026',
    clockMHz: '48,0 MHz',
    ramText: '32 KB RAM · 128 KB Flash',
    weight: '0,085 kg',
    relativeFactor: '23,4× frequência do AGC',
    note: 'Microcontrolador ARM dedicado apenas a negociar tensão elétrica e temperatura.',
  },
  {
    id: 'workstation',
    label: 'Estação Acadêmica',
    year: '2026',
    clockMHz: '4.900 MHz',
    ramText: '64 GB RAM',
    weight: '1,62 kg',
    relativeFactor: '2.392× frequência do AGC',
    note: 'Mais de 16 milhões de vezes a capacidade de memória de trabalho do computador lunar.',
  },
];

const LATENCY_PRESETS = [
  { id: 'sp-lis', label: 'SP ↔ Lisboa', distanceKm: 7950 },
  { id: 'equador', label: 'Volta à Terra', distanceKm: 40075 },
  { id: 'lua', label: 'Terra ↔ Lua', distanceKm: 384400 },
];

const DEPARTMENTS = [
  'Computação & Sistemas',
  'Física & Fotônica',
  'Engenharia Biomédica',
  'Infraestrutura & Telecomunicações',
  'Interdisciplinar / Público Geral',
];

const TECH_CURIOSITIES: TechCuriosity[] = [
  {
    id: 'apollo-core-rope',
    index: '01',
    title: 'O software do Programa Apollo era literalmente tecido à mão em fios de cobre',
    deck: 'Antes dos chips de memória flash, os programas de navegação lunar eram entrelaçados fisicamente por tecelãs em anéis magnéticos de ferrite.',
    category: 'História da Computação',
    year: '1969',
    featuredHero: true,
    summary:
      'A memória permanente (ROM) do computador de bordo da missão Apollo 11 não era gravada por laser ou litografia: operárias especializadas passavam fios de cobre por dentro ou por fora de minúsculos anéis de ferrite.',
    mechanism:
      'Cada anel magnético atuava como um transformador em miniatura. Quando um fio passava pelo centro do anel, representava o bit lógico 1; quando contornava pelo lado de fora, representava o bit 0. Selada em resina epóxi, a programação tornava-se imune a vibrações e radiação espacial.',
    historicalOrigin:
      'Desenvolvida pelo Laboratório de Instrumentação do MIT e montada na Raytheon, recebeu o apelido interno de "LOL memory" (Little Old Ladies memory) em referência às operárias têxteis recrutadas pela destreza manual.',
    keyFigure: '72 KB de ROM física · 64 fios possíveis por núcleo de ferrite',
    source: 'MIT Instrumentation Laboratory · Documentação Técnica R-577 (1968)',
    image: '/src/assets/images/curiosity_apollo_core_1795131803875.jpg',
    imageAlt: 'Módulo histórico de memória de corda magnética tecido com fios de cobre e anéis de ferrite',
    imageCaption: 'Fig. 1 — Matriz de memória de corda magnética (Core Rope Memory) com anéis de ferrite e fios de cobre.',
  },
  {
    id: 'harvard-mark-ii-mariposa',
    index: '02',
    title: 'O termo "bug" ganhou registro físico em 1947 com uma mariposa presa em um relé',
    deck: 'Operadores do computador eletromecânico Harvard Mark II retiraram o inseto do Painel F e o colaram no diário técnico do laboratório.',
    category: 'História da Computação',
    year: '1947',
    summary:
      'Engenheiros já usavam "bug" no século XIX para falhas misteriosas, mas Grace Hopper e sua equipe imortalizaram o caso literal ao encontrar uma mariposa presa entre contatos metálicos.',
    mechanism:
      'O Harvard Mark II utilizava milhares de relés eletromagnéticos móveis. Atraída pelo calor e luz, uma mariposa ficou prensada entre as lâminas do relé nº 70 do Painel F, impedindo o fechamento do circuito lógico.',
    historicalOrigin:
      'Os operadores fixaram o inseto com fita adesiva no caderno de registros em 9 de setembro de 1947 e anotaram: "First actual case of bug being found".',
    keyFigure: 'Relé nº 70 · Painel F · 15h45 de 9 de setembro de 1947',
    source: 'Smithsonian National Museum of American History · Acervo Mark II',
    image: '/src/assets/images/curiosity_mark_ii_bug_1795132043124.jpg',
    imageAlt: 'Painel eletromecânico vintage de relés com bobinas de cobre e caderno de laboratório aberto',
    imageCaption: 'Fig. 2 — Bancada com painel de relés eletromecânicos e diário de registros da década de 1940.',
  },
  {
    id: 'pureza-silicio-nove-noves',
    index: '03',
    title: 'O silício de grau eletrônico é um dos materiais mais puros produzidos pela humanidade',
    deck: 'Para que bilhões de transistores funcionem em uma única pastilha, tolera-se no máximo um átomo estranho a cada bilhão de átomos de silício.',
    category: 'Física & Materiais',
    year: 'Contemporâneo',
    summary:
      'Embora a areia de praia seja abundante em dióxido de silício, a microeletrônica moderna exige pureza de 99,9999999% — conhecida na indústria como "nove noves" (9N).',
    mechanism:
      'Um único átomo de impureza altera a banda proibida do semicondutor e cria armadilhas de carga que inutilizam transistores nanométricos. O material passa pelo processo Siemens e é puxado como monocristal pelo método Czochralski.',
    historicalOrigin:
      'Jan Czochralski descobriu acidentalmente o crescimento de monocristais em 1916 ao mergulhar sua caneta em estanho derretido em vez do tinteiro.',
    keyFigure: 'Pureza de 99,9999999% · Máximo de 1 impureza por 10⁹ átomos',
    source: 'Journal of Crystal Growth · Revisão Histórica Czochralski (1918–2024)',
    image: '/src/assets/images/curiosity_silicon_ingot_1795132043555.jpg',
    imageAlt: 'Lingote cilíndrico polido de silício monocristalino sobre suporte de ardósia em laboratório',
    imageCaption: 'Fig. 3 — Lingote monocristalino de silício de alta pureza antes do fatiamento em lâminas.',
  },
  {
    id: 'cabos-tubaroes-blindagem',
    index: '04',
    title: 'Cabos submarinos costeiros levam blindagem metálica contra mordidas de tubarão',
    deck: 'Campos elétricos de alta tensão usados para alimentar amplificadores ópticos oceânicos atraíam ataques em águas rasas nos anos 1980.',
    category: 'Infraestrutura & Espaço',
    year: '1985–2026',
    summary:
      'Nos anos 1980, os primeiros cabos submarinos de fibra óptica sofreram falhas próximas à costa porque campos eletromagnéticos induziam mordidas exploratórias de tubarões.',
    mechanism:
      'Repetidores ópticos recebem corrente contínua de alta tensão por um tubo de cobre ao redor das fibras. O campo radial lembra sinais bioelétricos de presas captados pelas ampolas de Lorenzini dos tubarões, exigindo fitas de aço em águas rasas.',
    historicalOrigin:
      'O fenômeno foi documentado em 1985 no cabo experimental OPTICAN-1 nas Ilhas Canárias, levando à revisão das normas de proteção costeira.',
    keyFigure: 'Alimentação de até 10.000 V DC em trechos transoceânicos',
    source: 'International Cable Protection Committee (ICPC) · Technical Paper',
    image: '/src/assets/images/news_deepsea_cable_1795131804331.jpg',
    imageAlt: 'Corte transversal de cabo submarino blindado mostrando aço galvanizado, cobre e fibras ópticas',
    imageCaption: 'Fig. 4 — Corte de cabo submarino destacando camadas de proteção metálica em torno do núcleo óptico.',
  },
  {
    id: 'usb-c-vs-apollo',
    index: '05',
    title: 'Um carregador de parede USB-C moderno tem mais poder de cálculo que o computador lunar',
    deck: 'Controladores minúsculos dedicados apenas a negociar tensão elétrica superam em mais de 20 vezes a frequência do Apollo Guidance Computer.',
    category: 'Microeletrônica',
    year: '2026',
    summary:
      'Controladores modernos de entrega de energia (USB Power Delivery) embutidos em carregadores executam microcontroladores ARM de 32 bits muito mais rápidos que o computador da Apollo 11.',
    mechanism:
      'Para negociar tensões entre 5 V e 48 V e monitorar temperatura e autenticação criptográfica, o chip opera tipicamente a 48 MHz com até 128 KB de memória flash — superando os 2,048 MHz e 72 KB de ROM do computador lunar.',
    historicalOrigin:
      'A miniaturização prevista por Gordon Moore em 1965 reduziu o custo de um processador completo de centenas de milhares de dólares para centavos em silício.',
    keyFigure: '48 MHz (carregador USB-C) contra 2,048 MHz (Apollo AGC)',
    source: 'Computer History Museum & Especificação USB-IF Power Delivery 3.1',
  },
  {
    id: 'luz-na-fibra-lenta',
    index: '06',
    title: 'A luz viaja cerca de 31% mais devagar dentro de fibras ópticas do que no vácuo',
    deck: 'O índice de refração do vidro de sílica reduz o pulso luminoso de ~300 mil km/s para cerca de 204 mil km/s.',
    category: 'Física & Materiais',
    year: 'Contemporâneo',
    summary:
      'Apesar de associarmos a fibra óptica à velocidade máxima de transmissão, a interação com os átomos do vidro desacelera consideravelmente o sinal luminoso.',
    mechanism:
      'No vácuo, a luz percorre 299.792 km/s. Na sílica dopada (índice n ≈ 1,468), a velocidade cai para cerca de 204.200 km/s. Por isso, fibras de núcleo oco preenchidas com ar são pesquisadas para reduzir latência.',
    historicalOrigin:
      'O guiamento por reflexão interna total foi demonstrado no século XIX em jatos de água iluminados, antes das fibras de Charles Kao em 1966.',
    keyFigure: '~204.218 km/s na fibra de sílica contra 299.792 km/s no vácuo',
    source: 'Nobel Lecture in Physics (Charles K. Kao, 2009) & ITU-T G.652',
  },
  {
    id: 'primeiro-mouse-madeira',
    index: '07',
    title: 'O primeiro protótipo de mouse de computador foi esculpido em um bloco de madeira em 1964',
    deck: 'Criado por Douglas Engelbart e Bill English, o dispositivo usava duas rodas metálicas perpendiculares e um único botão vermelho.',
    category: 'História da Computação',
    year: '1964',
    summary:
      'Antes de se tornar um periférico ergonômico, o "indicador de posição X-Y para sistemas de exibição" era uma caixa retangular de pinho.',
    mechanism:
      'Duas rodas metálicas finas dispostas a 90 graus tocavam a mesa e acionavam potenciômetros internos, traduzindo o deslocamento físico em coordenadas de tela.',
    historicalOrigin:
      'Batizado informalmente de "mouse" no Stanford Research Institute por lembrar um camundongo com cauda, estreou na apresentação de 1968 "The Mother of All Demos".',
    keyFigure: '2 rodas ortogonais · 1 botão · Patente US 3,541,541',
    source: 'SRI International Archive & Computer History Museum (1968)',
  },
  {
    id: 'sondas-voyager-23-watts',
    index: '08',
    title: 'As sondas Voyager enviam dados de fora do Sistema Solar com apenas 23 watts de potência',
    deck: 'O transmissor de rádio a mais de 24 bilhões de quilômetros consome menos energia que uma lâmpada doméstica comum.',
    category: 'Infraestrutura & Espaço',
    year: '1977–2026',
    summary:
      'Lançadas em 1977, Voyager 1 e 2 continuam transmitindo telemetria do espaço interestelar usando geradores termoelétricos de radioisótopos.',
    mechanism:
      'Quando o sinal atinge as antenas parabólicas de 70 metros da Deep Space Network na Terra, a potência captada é da ordem de 10⁻¹⁸ watts (attowatts), exigindo amplificadores criogênicos.',
    historicalOrigin:
      'O disco dourado a bordo (Voyager Golden Record) foi gravado em cobre banhado a ouro com áudio e imagens codificadas acompanhadas de instruções em binário.',
    keyFigure: '23 W transmitidos · ~22 horas de viagem do sinal até a Terra',
    source: 'NASA Jet Propulsion Laboratory · Deep Space Network Telemetry Specs',
  },
  {
    id: 'gps-relatividade-einstein',
    index: '09',
    title: 'Sem correções da Relatividade de Einstein, o GPS acumularia erro de ~11 km por dia',
    deck: 'Relógios atômicos em órbita sofrem dilatação temporal pela velocidade e adiantamento pela gravidade mais fraca.',
    category: 'Infraestrutura & Espaço',
    year: '1978–2026',
    summary:
      'A navegação por satélite depende de medições de tempo na casa dos nanossegundos, onde efeitos relativísticos tornam-se mensuráveis na engenharia cotidiana.',
    mechanism:
      'Pela velocidade orbital, os relógios atrasam 7 µs/dia (Relatividade Especial); pela gravidade menor a 20.200 km de altitude, adiantam 45 µs/dia (Relatividade Geral), exigindo ajuste líquido de +38 µs/dia.',
    historicalOrigin:
      'No satélite experimental NTS-2 em 1977, engenheiros incluíram uma chave seletora para testar com e sem ajuste relativístico, confirmando a teoria em 20 dias.',
    keyFigure: '+38 microssegundos/dia de desvio líquido · 10,22999999543 MHz',
    source: 'Living Reviews in Relativity · Neil Ashby (2003)',
  },
  {
    id: 'bug-ano-2038-unix',
    index: '10',
    title: 'Sistemas embarcados de 32 bits enfrentarão o limite temporal de 19 de janeiro de 2038',
    deck: 'Contadores Unix baseados em inteiros com sinal atingirão seu valor máximo exatamente às 03:14:07 UTC.',
    category: 'Microeletrônica',
    year: '2038',
    summary:
      'O Problema do Ano 2038 decorre da forma como sistemas POSIX antigos armazenam o tempo como segundos decorridos desde 1º de janeiro de 1970.',
    mechanism:
      'Um inteiro de 32 bits com sinal (int32) comporta até 2.147.483.647 segundos. Ao somar mais um segundo às 03:14:07 UTC de 19/01/2038, ocorre overflow para -2.147.483.648 (13 de dezembro de 1901).',
    historicalOrigin:
      'Sistemas modernos já migraram o tipo time_t para 64 bits (estendendo o calendário por ~292 bilhões de anos); o desafio persiste em equipamentos industriais legados.',
    keyFigure: '2.147.483.647 segundos após 1970-01-01T00:00:00Z',
    source: 'IEEE Std 1003.1 (POSIX) & Linux Kernel 64-bit time_t Specification',
  },
];

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    statement: 'O layout QWERTY foi criado para tornar a digitação mais rápida possível em máquinas de escrever elétricas.',
    isFact: false,
    explanation: 'Mito. Christopher Sholes projetou o QWERTY na década de 1870 para afastar pares de letras comuns e evitar que braços mecânicos manuais travassem.',
    source: 'Arquivo de Patentes dos EUA (US 207,559, 1878)',
  },
  {
    id: 'q2',
    statement: 'Satélites GPS corrigem seus relógios atômicos considerando tanto a Relatividade Especial quanto a Relatividade Geral.',
    isFact: true,
    explanation: 'Fato. Os relógios atrasam ~7 µs/dia pela velocidade e adiantam ~45 µs/dia pela gravidade menor, gerando saldo de +38 µs diários.',
    source: 'Living Reviews in Relativity · Ashby, N. (2003)',
  },
  {
    id: 'q3',
    statement: 'Um pacote enviado por internet via cabo submarino viaja exatamente à velocidade da luz no vácuo.',
    isFact: false,
    explanation: 'Mito. Na fibra de sílica (n ≈ 1,468), a velocidade da luz cai para cerca de 204.200 km/s (~68% de c), além dos atrasos em repetidores.',
    source: 'ITU-T Recommendation G.652',
  },
  {
    id: 'q4',
    statement: 'O código-fonte impresso do computador da Apollo 11 formava uma pilha mais alta que Margaret Hamilton.',
    isFact: true,
    explanation: 'Fato. A fotografia registrada no MIT em 1969 mostra a diretora de software ao lado da pilha completa de listagens do AGC, equivalente à sua altura.',
    source: 'MIT Museum Archive (1969)',
  },
  {
    id: 'q5',
    statement: 'As sondas Voyager transmitem dados do espaço interestelar com menos potência que uma lâmpada de geladeira.',
    isFact: true,
    explanation: 'Fato. O transmissor opera com cerca de 23 watts, captados na Terra pelas antenas parabólicas de 70 metros da Deep Space Network.',
    source: 'NASA Jet Propulsion Laboratory',
  },
  {
    id: 'q6',
    statement: 'O primeiro protótipo de mouse criado por Douglas Engelbart em 1964 utilizava sensor óptico infravermelho.',
    isFact: false,
    explanation: 'Mito. O protótipo original era esculpido em madeira de pinho e usava duas rodas metálicas perpendiculares ligadas a potenciômetros.',
    source: 'SRI International Archive · Patente US 3,541,541',
  },
  {
    id: 'q7',
    statement: 'Cabos submarinos de fibra óptica transportam sinais de dados por impulsos elétricos em fios de cobre.',
    isFact: false,
    explanation: 'Mito. Dados viajam como pulsos de luz em vidro de sílica; o tubo de cobre serve apenas para alimentar amplificadores ópticos submersos.',
    source: 'Submarine Telecoms Industry Report',
  },
  {
    id: 'q8',
    statement: 'A memória permanente da Apollo 11 resistia à radiação porque seus bits eram fios de cobre dentro ou fora de anéis de ferrite.',
    isFact: true,
    explanation: 'Fato. Na Core Rope Memory, cada bit era definido geometricamente na fiação física e selado em epóxi.',
    source: 'MIT Instrumentation Laboratory · R-577',
  },
];

const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'criogenia-fotonica-2026',
    title: 'Interconexões fotônicas reduzem perda térmica em criostatos quânticos universitários',
    deck: 'Pesquisadores substituem cabos coaxiais de cobre por feixes ópticos modulados a 15 milikelvin.',
    category: 'Computação Quântica',
    author: 'Profa. Dra. Helena Vasconcelos',
    affiliation: 'Instituto de Física Aplicada · Lab. de Óptica Criogênica',
    publishedAt: '19 Nov 2026',
    readTimeMinutes: 6,
    image: '/src/assets/images/hero_quantum_optics_1795131803776.jpg',
    imageAlt: 'Criostato dourado cercado por espelhos ópticos e lasers em laboratório universitário',
    imageCaption: 'Fig. 1 — Câmara de diluição criogênica acoplada a bancada interferométrica de precisão.',
    pullQuote: 'Quando cada fio metálico transporta sinal e calor residual, o limite passa a ser termodinâmico.',
    paragraphs: [
      'A escalabilidade de processadores quânticos supercondutores enfrenta o gargalo térmico da cablagem coaxial dentro de refrigeradores de diluição.',
      'Equipes de fotônica demonstraram um transdutor eletro-óptico que converte micro-ondas em modulação de fase sobre fibra monomodo [1], reduzindo em 68% a carga térmica passiva a 15 mK.',
      'O arranjo usa nitreto de silício de baixo limiar [2], mantendo fidelidade acima de 99,2% e viabilizando interconexões ópticas modulares entre criostatos [3].',
    ],
    citations: [
      { id: 1, label: 'Transdução eletro-óptica criogênica', reference: 'Vasconcelos, H. et al. Optical Readout at Millikelvin Regimes. Rev. Politécnica, 48(3).', year: '2026' },
      { id: 2, label: 'Nitreto de silício em cavidades', reference: 'Mendes, R. & Sato, K. Low-loss Photonic Waveguides. J. Quantum Eng., 12.', year: '2025' },
      { id: 3, label: 'Arquiteturas modulares de qubits', reference: 'Consórcio de Fotônica Integrada. Especificação Técnica v2.1.', year: '2026' },
    ],
  },
  {
    id: 'silicio-neuromorfico-pulsos',
    title: 'Lâminas neuromórficas processam sinais sensoriais por eventos sem relógio central',
    deck: 'Arquitetura assíncrona inspirada em sinapses ativa transistores apenas quando há variação no estímulo.',
    category: 'Hardware',
    author: 'Prof. Dr. Marcos Tadeu Nogueira',
    affiliation: 'Departamento de Engenharia de Computação e Sistemas Digitais',
    publishedAt: '17 Nov 2026',
    readTimeMinutes: 5,
    image: '/src/assets/images/news_neural_silicon_1795131803974.jpg',
    imageAlt: 'Lâmina de silício neuromórfico com microcircuitos iridescentes sobre bancada óptica',
    imageCaption: 'Fig. 1 — Protótipo CMOS de 28 nm com matrizes de neurônios de disparo.',
    pullQuote: 'Eliminar o sinal de clock global remove o maior consumidor passivo de energia nos processadores de sensores.',
    paragraphs: [
      'Nos processadores tradicionais, bilhões de transistores recebem oscilações constantes mesmo quando os dados de entrada não mudam.',
      'O chip adota computação orientada a eventos com pesos sinápticos em memória resistiva local [1], atingindo 420 µs de latência com 3,8 mW [2].',
    ],
    citations: [
      { id: 1, label: 'Computação assíncrona orientada a eventos', reference: 'Nogueira, M. T. Event-Driven CMOS Arrays. IEEE Trans. Circuits.', year: '2026' },
      { id: 2, label: 'Benchmark acústico de baixa potência', reference: 'Laboratório de Microeletrônica Integrada. Relatório 2026-09.', year: '2026' },
    ],
  },
  {
    id: 'bioeletronica-hidrogel-transiente',
    title: 'Sensores de hidrogel biodegradável monitoram tecidos e se dissolvem após o ciclo clínico',
    deck: 'Filmes condutores baseados em celulose bacteriana eliminam cirurgias secundárias de retirada.',
    category: 'Bioengenharia',
    author: 'Dra. Camila Duarte Alencar',
    affiliation: 'Centro de Bioengenharia e Materiais Funcionais',
    publishedAt: '14 Nov 2026',
    readTimeMinutes: 4,
    image: '/src/assets/images/news_bio_interface_1795131803792.jpg',
    imageAlt: 'Pesquisadora segurando filme sensor bioeletrônico transparente com pinça acima de placa de Petri',
    imageCaption: 'Fig. 1 — Membrana flexível de hidrogel condutor manipulada para teste de impedância.',
    pullQuote: 'Projetar eletrônica para desaparecer exige o mesmo rigor que projetar materiais para durar décadas.',
    paragraphs: [
      'Eletrodos pós-operatórios frequentemente exigem segunda intervenção para retirada.',
      'O hidrogel com nanocristais de celulose sustenta trilhas de magnésio por 21 dias [1], com encapsulamento lipídico calibrado em ±36 horas [2].',
    ],
    citations: [
      { id: 1, label: 'Substratos de celulose bacteriana', reference: 'Alencar, C. D. et al. Biodegradable Hydrogel Interconnects. Biomaterials Sci., 19.', year: '2026' },
      { id: 2, label: 'Controle de taxa de hidrólise', reference: 'Lima, P. H. Encapsulamento Lipídico em Dispositivos Transientes. 2025.', year: '2025' },
    ],
  },
  {
    id: 'cabos-submarinos-deteccao-sismica',
    title: 'Fibras ópticas submarinas passam a atuar como sismógrafos distribuídos no fundo oceânico',
    deck: 'Análise interferométrica da polarização da luz detecta microtremores sem instalar novos sensores.',
    category: 'Infraestrutura',
    author: 'Prof. Ricardo Bittencourt',
    affiliation: 'Núcleo de Redes Ópticas e Geofísica Computacional',
    publishedAt: '11 Nov 2026',
    readTimeMinutes: 5,
    image: '/src/assets/images/news_deepsea_cable_1795131804331.jpg',
    imageAlt: 'Corte transversal de cabo submarino blindado mostrando aço, cobre e fibras ópticas',
    imageCaption: 'Fig. 1 — Espécime em corte de cabo submarino exibindo proteção metálica e núcleo óptico.',
    pullQuote: 'Mais de 1,4 milhão de quilômetros de vidro nos oceanos podem atuar como observatórios geofísicos.',
    paragraphs: [
      'Vibrações sísmicas alteram microscopicamente a polarização da luz que percorre fibras submarinas [1].',
      'Em campanha no Atlântico Sul, pesquisadores isolaram tremores de magnitude 3,4 a 1.800 km da costa sem afetar o tráfego de dados [2].',
    ],
    citations: [
      { id: 1, label: 'Sensoriamento por polarização', reference: 'Bittencourt, R. Submarine SOP Interferometry. Geophys. Lett.', year: '2026' },
      { id: 2, label: 'Campanha Atlântico Sul', reference: 'Rede Nacional de Infraestrutura Óptica. Boletim nº 14.', year: '2026' },
    ],
  },
];

const RESEARCH_BRIEFS: ResearchBrief[] = [
  {
    id: 'rb-01',
    code: 'PT-2026-041',
    department: 'Sistemas Distribuídos',
    title: 'Consenso tolerante a falhas bizantinas em redes de sensores agrícolas LoRaWAN',
    abstract: 'Protocolo assíncrono validado em 120 nós com redução de 41% em retransmissões sob perda de pacote de 25%.',
    leadInvestigator: 'Prof. Fábio Guimarães',
    date: '18 Nov 2026',
    citationsCount: 19,
    readMinutes: 8,
  },
  {
    id: 'rb-02',
    code: 'PT-2026-038',
    department: 'Fotônica Integrada',
    title: 'Guias de onda de baixa perda em niobato de lítio para moduladores de 100 GHz',
    abstract: 'Acopladores em anel fabricados por litografia eletrônica com atenuação inferior a 0,4 dB/cm.',
    leadInvestigator: 'Dra. Beatriz Kawamura',
    date: '15 Nov 2026',
    citationsCount: 34,
    readMinutes: 11,
  },
  {
    id: 'rb-03',
    code: 'PT-2026-034',
    department: 'Segurança Criptográfica',
    title: 'Verificação formal de implementações pós-quânticas em microcontroladores RISC-V',
    abstract: 'Auditoria de resistência a ataques de canal lateral em variantes compactas de ML-KEM.',
    leadInvestigator: 'Prof. André Rezende',
    date: '10 Nov 2026',
    citationsCount: 27,
    readMinutes: 9,
  },
  {
    id: 'rb-04',
    code: 'PT-2026-029',
    department: 'Armazenamento de Energia',
    title: 'Eletrólitos sólidos cerâmicos dopados com lantânio para faixas térmicas estendidas',
    abstract: 'Estabilidade iônica ao longo de 1.200 ciclos mantendo 91,4% da capacidade nominal a -20 °C.',
    leadInvestigator: 'Profa. Lívia Moraes',
    date: '04 Nov 2026',
    citationsCount: 42,
    readMinutes: 7,
  },
];

function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Acervo Fotográfico',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EFEAE0] text-[#57534E] border border-[#E4DEC9] p-6 text-center ${className}`}
      >
        <BookOpen className="w-7 h-7 mb-2 text-[#78716C]" strokeWidth={1.5} />
        <span className="font-serif text-sm italic text-[#44403C]">{fallbackLabel}</span>
        <span className="mt-1 text-xs text-[#78716C] max-w-xs line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

const VALID_ITEM_IDS = new Set([
  ...TECH_CURIOSITIES.map((c) => c.id),
  ...NEWS_ARTICLES.map((a) => a.id),
]);

export default function App() {
  // Curiosidades & Simuladores
  const [curiosityCat, setCuriosityCat] = useState<CuriosityCategory>('Todas');
  const [curiosityQuery, setCuriosityQuery] = useState('');
  const [expandedCuriosityId, setExpandedCuriosityId] = useState<string>(TECH_CURIOSITIES[1].id);
  const [selectedScaleId, setSelectedScaleId] = useState<string>('apollo');
  const [distanceKm, setDistanceKm] = useState<number>(7950);

  // Quiz Fato ou Mito
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, boolean>>({});

  // Notícias, Notas & Modais
  const [selectedNewsCategory, setSelectedNewsCategory] = useState<NewsCategory>('Todas');
  const [expandedBriefId, setExpandedBriefId] = useState<string | null>(RESEARCH_BRIEFS[0].id);
  const [readerTarget, setReaderTarget] = useState<ReaderTarget | null>(null);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);

  // Reader internal state
  const readerScrollRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [largeText, setLargeText] = useState(false);
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [highlightedCitationId, setHighlightedCitationId] = useState<number | null>(null);

  // Newsletter state
  const [isNewsletterOpen, setIsNewsletterOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDept, setNewsletterDept] = useState(DEPARTMENTS[0]);
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  // Saved Reading List (persisted & sanitized against valid item IDs)
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id): id is string => typeof id === 'string' && VALID_ITEM_IDS.has(id));
        }
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    setScrollProgress(0);
    setHighlightedCitationId(null);
    setCopiedCitation(false);
    if (readerScrollRef.current) readerScrollRef.current.scrollTop = 0;
  }, [readerTarget?.data.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const closeNewsletterModal = () => {
    setNewsletterSubmitted(false);
    setNewsletterEmail('');
    setNewsletterError('');
    setIsNewsletterOpen(false);
  };

  useEffect(() => {
    const hasModal = Boolean(readerTarget || isNewsletterOpen || isSavedDrawerOpen);
    if (!hasModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (readerTarget) setReaderTarget(null);
      else if (isSavedDrawerOpen) setIsSavedDrawerOpen(false);
      else if (isNewsletterOpen) closeNewsletterModal();
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [readerTarget, isNewsletterOpen, isSavedDrawerOpen]);

  const toggleSaveItem = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const heroCuriosity = TECH_CURIOSITIES.find((c) => c.featuredHero) || TECH_CURIOSITIES[0];
  const visualCuriosities = TECH_CURIOSITIES.filter((c) => !c.featuredHero && c.image);

  const filteredCuriosities = useMemo(() => {
    const q = curiosityQuery.trim().toLowerCase();
    return TECH_CURIOSITIES.filter((item) => {
      if (curiosityCat !== 'Todas' && item.category !== curiosityCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.deck.toLowerCase().includes(q) ||
        item.mechanism.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.year.toLowerCase().includes(q)
      );
    });
  }, [curiosityCat, curiosityQuery]);

  const filteredNews = useMemo(() => {
    if (selectedNewsCategory === 'Todas') return NEWS_ARTICLES;
    return NEWS_ARTICLES.filter((a) => a.category === selectedNewsCategory);
  }, [selectedNewsCategory]);

  const activeScale = SCALE_ITEMS.find((item) => item.id === selectedScaleId) || SCALE_ITEMS[0];
  const vacuumMs = (distanceKm / C_VACUUM_KMS) * 1000;
  const fiberMs = (distanceKm / C_FIBER_KMS) * 1000;
  const fiberPenaltyMs = fiberMs - vacuumMs;
  const formatDuration = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms.toFixed(1)} ms`);

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];
  const currentUserAnswer = quizAnswers[currentQuestion.id];
  const hasAnsweredCurrent = currentUserAnswer !== undefined;
  const totalAnswered = Object.keys(quizAnswers).length;
  const totalCorrect = QUIZ_QUESTIONS.filter(
    (q) => quizAnswers[q.id] !== undefined && quizAnswers[q.id] === q.isFact
  ).length;

  const handleReaderScroll = () => {
    const el = readerScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    setScrollProgress(maxScroll <= 0 ? 100 : Math.min(100, Math.round((el.scrollTop / maxScroll) * 100)));
  };

  const handleCopyCitation = async () => {
    if (!readerTarget) return;
    const text =
      readerTarget.kind === 'article'
        ? `${readerTarget.data.author.toUpperCase()}. ${readerTarget.data.title}. Observatório Politécnico, ${readerTarget.data.publishedAt}. (${readerTarget.data.affiliation}).`
        : `OBSERVATÓRIO POLITÉCNICO. ${readerTarget.data.title}. Fonte: ${readerTarget.data.source} (${readerTarget.data.year}).`;

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedCitation(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedCitation(false), 2200);
    }
  };

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
    if (!emailValid) {
      setNewsletterError('Informe um endereço de e-mail institucional ou pessoal válido.');
      return;
    }
    setNewsletterError('');
    setNewsletterSubmitted(true);
  };

  const handleSelectCitation = (citId: number) => {
    setHighlightedCitationId(citId);
    const noteEl = document.getElementById(`reader-citation-${citId}`);
    noteEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const renderParagraph = (text: string, pIndex: number) => {
    const parts = text.split(/(\[\d+\])/g);
    return (
      <p
        key={pIndex}
        className={`text-[#292524] leading-[1.8] ${
          largeText ? 'text-[17px] md:text-[18px]' : 'text-[15.5px] md:text-[16.5px]'
        } ${
          pIndex === 0
            ? 'first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#1C1917]'
            : ''
        }`}
      >
        {parts.map((part, idx) => {
          const match = part.match(/^\[(\d+)\]$/);
          if (!match) return <span key={idx}>{part}</span>;
          const citId = Number(match[1]);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectCitation(citId)}
              className="inline-flex items-center justify-center align-super text-[11px] font-mono font-medium text-[#1E3A8A] hover:underline px-0.5 cursor-pointer"
              title={`Ver nota de referência ${citId}`}
            >
              [{citId}]
            </button>
          );
        })}
      </p>
    );
  };

  const savedCuriosities = TECH_CURIOSITIES.filter((c) => savedIds.includes(c.id));
  const savedArticles = NEWS_ARTICLES.filter((a) => savedIds.includes(a.id));

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-xs border-b border-[#E4DEC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#topo"
            className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            Observatório Politécnico
          </a>

          <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]">
            <a href="#curiosidades" className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Curiosidades
            </a>
            <a href="#laboratorio" className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Simuladores
            </a>
            <a href="#noticias" className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Notícias
            </a>
            <a href="#pesquisa" className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Pesquisa & Labs
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsNewsletterOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172D6E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Assinar Boletim
            </button>
          </div>
        </div>
      </header>

      <main id="topo" className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Hero Spotlight: Curiosidade de Capa */}
        <section aria-labelledby="lead-curiosity-title" className="py-10 md:py-14 border-b border-[#E4DEC9]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-4">
                  <span className="font-medium text-[#1E3A8A]">Edição 48 · Especial Curiosidades</span>
                  <span aria-hidden="true">·</span>
                  <span>{heroCuriosity.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{heroCuriosity.year}</span>
                </div>

                <h1
                  id="lead-curiosity-title"
                  className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-[1.12] tracking-tight text-[#1C1917] [text-wrap:balance]"
                >
                  {heroCuriosity.title}
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#44403C] leading-relaxed max-w-2xl">
                  {heroCuriosity.deck}
                </p>
                <p className="mt-3 text-sm text-[#57534E] leading-relaxed max-w-2xl">
                  {heroCuriosity.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E4DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-[#57534E]">
                  <p className="font-mono font-medium text-[#1C1917] tabular-nums">{heroCuriosity.keyFigure}</p>
                  <p className="mt-0.5">{heroCuriosity.source}</p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setReaderTarget({ kind: 'curiosity', data: heroCuriosity })}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1C1917] hover:bg-[#292524] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explorar dossiê</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSaveItem(heroCuriosity.id)}
                    aria-label={savedIds.includes(heroCuriosity.id) ? 'Remover dos salvos' : 'Salvar curiosidade'}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium border rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      savedIds.includes(heroCuriosity.id)
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-[#FBF9F5] text-[#44403C] border-[#D6CEBE] hover:bg-[#F3EFE6]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={savedIds.includes(heroCuriosity.id) ? 'currentColor' : 'none'} />
                    <span>{savedIds.includes(heroCuriosity.id) ? 'Salvo' : 'Salvar'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <button
                type="button"
                onClick={() => setReaderTarget({ kind: 'curiosity', data: heroCuriosity })}
                className="group relative flex-1 w-full overflow-hidden rounded-md border border-[#E4DEC9] bg-[#F3EFE6] text-left cursor-pointer"
                aria-label={`Abrir dossiê completo: ${heroCuriosity.title}`}
              >
                <div className="aspect-[4/3] lg:aspect-auto lg:h-full w-full">
                  <ResilientImage
                    src={heroCuriosity.image || ''}
                    alt={heroCuriosity.imageAlt || heroCuriosity.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                  />
                </div>
              </button>
              {heroCuriosity.imageCaption && (
                <p className="mt-2.5 font-serif italic text-xs text-[#57534E]">{heroCuriosity.imageCaption}</p>
              )}
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[#E4DEC9] flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-4 text-[#57534E]">
              <span>
                Nesta edição: <strong className="font-mono text-[#1C1917] tabular-nums">10</strong> curiosidades verificadas
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-mono text-[#1C1917] tabular-nums">2</strong> simuladores físicos
              </span>
              <span aria-hidden="true">·</span>
              <a href="#quiz-curiosidades" className="font-medium text-[#1E3A8A] hover:underline">
                Testar desafio Fato ou Mito (8 questões) →
              </a>
            </div>

            <button
              type="button"
              onClick={() => setIsSavedDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F3EFE6] hover:bg-[#EAE4D7] border border-[#D6CEBE] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Lista de Leitura</span>
              <span className="font-mono text-[#1E3A8A] tabular-nums">({savedIds.length})</span>
            </button>
          </div>
        </section>

        {/* Seção Central: Curiosidades Tecnológicas, Simuladores e Quiz */}
        <section id="curiosidades" aria-labelledby="curiosidades-heading" className="py-12 md:py-16 border-b border-[#E4DEC9]">
          <div className="pb-8 border-b border-[#E4DEC9]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#1E3A8A]">
                  Curiosidades Tecnológicas Verificadas
                </p>
                <h2
                  id="curiosidades-heading"
                  className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1917] [text-wrap:balance]"
                >
                  Histórias ocultas, física aplicada e engenhosidade do hardware
                </h2>
              </div>
              <span className="font-mono text-xs text-[#57534E] tabular-nums shrink-0">
                {filteredCuriosities.length} de {TECH_CURIOSITIES.length} registros
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filtrar curiosidades por categoria"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EFE6] border border-[#E4DEC9] rounded-lg"
              >
                {CURIOSITY_CATEGORIES.map((category) => {
                  const active = curiosityCat === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCuriosityCat(category)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={curiosityQuery}
                  onChange={(e) => setCuriosityQuery(e.target.value)}
                  placeholder="Buscar curiosidade, ano ou termo..."
                  aria-label="Buscar curiosidades tecnológicas"
                  className="w-full pl-8 pr-8 py-2 text-xs bg-white border border-[#D6CEBE] rounded-md text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none"
                />
                {curiosityQuery && (
                  <button
                    type="button"
                    onClick={() => setCuriosityQuery('')}
                    aria-label="Limpar busca de curiosidades"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Galeria Fotográfica */}
          <div className="py-10 border-b border-[#E4DEC9]">
            <div className="flex items-baseline justify-between mb-6">
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917]">
                Acervo Fotográfico de Curiosidades
              </h3>
              <span className="text-xs text-[#57534E]">Clique para abrir o dossiê completo</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {visualCuriosities.map((item) => {
                const isSaved = savedIds.includes(item.id);
                return (
                  <article key={item.id} className="flex flex-col justify-between pb-5 border-b border-[#E4DEC9]">
                    <div>
                      <button
                        type="button"
                        onClick={() => setReaderTarget({ kind: 'curiosity', data: item })}
                        className="group block w-full text-left cursor-pointer"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-md border border-[#E4DEC9] bg-[#F3EFE6] mb-4">
                          <ResilientImage
                            src={item.image || ''}
                            alt={item.imageAlt || item.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[#57534E] mb-2">
                          <span className="font-mono text-[#1E3A8A] tabular-nums">#{item.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{item.year}</span>
                        </div>
                        <h4 className="font-serif text-xl font-semibold text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors leading-snug [text-wrap:balance]">
                          {item.title}
                        </h4>
                      </button>
                      <p className="mt-2.5 text-sm text-[#44403C] leading-relaxed">{item.deck}</p>
                    </div>

                    <div className="mt-5 pt-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setReaderTarget({ kind: 'curiosity', data: item })}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                      >
                        <span>Ler dossiê</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSaveItem(item.id)}
                        aria-label={isSaved ? 'Remover dos salvos' : 'Salvar curiosidade'}
                        className={`p-2 rounded-md border transition-colors cursor-pointer ${
                          isSaved ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]' : 'border-[#D6CEBE] text-[#44403C] hover:bg-[#F3EFE6]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Laboratório Interativo */}
          <div id="laboratorio" className="py-10 border-b border-[#E4DEC9]">
            <div className="mb-6">
              <p className="text-xs font-medium uppercase tracking-wider text-[#1E3A8A]">Laboratório Interativo</p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1C1917]">
                Experimente os números por trás das curiosidades
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              <div className="bg-[#F3EFE6] border border-[#E4DEC9] rounded-md p-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E4DEC9]">
                    <div>
                      <h4 className="font-serif text-lg font-semibold text-[#1C1917]">Comparador de Escala Histórica</h4>
                      <p className="text-xs text-[#57534E]">Da navegação lunar em 1969 ao carregador USB-C atual</p>
                    </div>
                    <span className="font-mono text-xs text-[#1E3A8A] tabular-nums">{activeScale.year}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-md mt-4">
                    {SCALE_ITEMS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedScaleId(item.id)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          item.id === selectedScaleId ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E] hover:text-[#1C1917]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-5">
                    <div className="py-2 border-b border-[#E4DEC9]">
                      <span className="block text-[11px] uppercase tracking-wider text-[#78716C]">Frequência de Clock</span>
                      <span className="mt-1 block font-mono text-base font-medium text-[#1C1917] tabular-nums">{activeScale.clockMHz}</span>
                    </div>
                    <div className="py-2 border-b border-[#E4DEC9]">
                      <span className="block text-[11px] uppercase tracking-wider text-[#78716C]">Memória Endereçável</span>
                      <span className="mt-1 block font-mono text-base font-medium text-[#1C1917] tabular-nums">{activeScale.ramText}</span>
                    </div>
                    <div className="py-2 border-b border-[#E4DEC9]">
                      <span className="block text-[11px] uppercase tracking-wider text-[#78716C]">Massa do Sistema</span>
                      <span className="mt-1 block font-mono text-base font-medium text-[#1C1917] tabular-nums">{activeScale.weight}</span>
                    </div>
                    <div className="py-2 border-b border-[#E4DEC9]">
                      <span className="block text-[11px] uppercase tracking-wider text-[#78716C]">Escala Relativa</span>
                      <span className="mt-1 block font-mono text-base font-medium text-[#1E3A8A] tabular-nums">{activeScale.relativeFactor}</span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-xs text-[#44403C] leading-relaxed">{activeScale.note}</p>
              </div>

              <div className="bg-[#F3EFE6] border border-[#E4DEC9] rounded-md p-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E4DEC9]">
                    <div>
                      <h4 className="font-serif text-lg font-semibold text-[#1C1917]">Simulador de Latência da Luz</h4>
                      <p className="text-xs text-[#57534E]">Vácuo (299.792 km/s) contra vidro de fibra óptica (~204.218 km/s)</p>
                    </div>
                    <span className="font-mono text-xs text-[#1E3A8A] tabular-nums">n = 1,468</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-4">
                    {LATENCY_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setDistanceKm(preset.distanceKm)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          distanceKm === preset.distanceKm
                            ? 'bg-white text-[#1C1917] border-[#1E3A8A]'
                            : 'bg-[#FBF9F5] text-[#57534E] border-[#D6CEBE] hover:text-[#1C1917]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <label htmlFor="distance-slider" className="text-[#44403C] font-medium">
                        Distância do enlace óptico (ida simples)
                      </label>
                      <span className="font-mono font-medium text-[#1C1917] tabular-nums">
                        {distanceKm.toLocaleString('pt-BR')} km
                      </span>
                    </div>
                    <input
                      id="distance-slider"
                      type="range"
                      min={500}
                      max={45000}
                      step={250}
                      value={Math.min(distanceKm, 45000)}
                      onChange={(e) => setDistanceKm(Number(e.target.value))}
                      className="w-full accent-[#1E3A8A] cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-5 pt-4 border-t border-[#E4DEC9]">
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-[#78716C]">No Vácuo</span>
                      <span className="mt-1 block font-mono text-base font-medium text-[#1C1917] tabular-nums">{formatDuration(vacuumMs)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-[#78716C]">Na Fibra Óptica</span>
                      <span className="mt-1 block font-mono text-base font-medium text-[#1C1917] tabular-nums">{formatDuration(fiberMs)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-[#78716C]">Atraso do Vidro</span>
                      <span className="mt-1 block font-mono text-base font-medium text-[#9A3412] tabular-nums">+{formatDuration(fiberPenaltyMs)}</span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-xs text-[#44403C] leading-relaxed">
                  Em um cabo transoceânico de 8.000 km, a refração na sílica adiciona cerca de 12,5 ms por trajeto em comparação ao vácuo — motivando pesquisas em fibras de núcleo oco.
                </p>
              </div>
            </div>
          </div>

          {/* Enciclopédia Rápida + Quiz Fato ou Mito */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10">
            <div className="lg:col-span-7">
              <div className="flex items-baseline justify-between pb-4 border-b border-[#E4DEC9]">
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">Enciclopédia Rápida de Curiosidades</h3>
                <span className="text-xs text-[#57534E]">Clique para expandir detalhes</span>
              </div>

              {filteredCuriosities.length === 0 ? (
                <div className="py-10 px-6 mt-4 text-center bg-[#F3EFE6] border border-[#E4DEC9] rounded-md">
                  <p className="font-serif text-lg text-[#1C1917]">Nenhuma curiosidade corresponde ao filtro aplicado</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCuriosityCat('Todas');
                      setCuriosityQuery('');
                    }}
                    className="mt-3 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172D6E] rounded-md transition-colors cursor-pointer"
                  >
                    Mostrar todas as 10 curiosidades
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#E4DEC9]">
                  {filteredCuriosities.map((cur) => {
                    const isOpen = expandedCuriosityId === cur.id;
                    const isSaved = savedIds.includes(cur.id);
                    return (
                      <article key={cur.id} className="py-5">
                        <div className="flex items-start justify-between gap-4">
                          <button
                            type="button"
                            onClick={() => setExpandedCuriosityId(isOpen ? '' : cur.id)}
                            aria-expanded={isOpen}
                            className="flex-1 text-left group cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-1.5">
                              <span className="font-mono text-[#1E3A8A] tabular-nums">{cur.index}.</span>
                              <span>{cur.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{cur.year}</span>
                            </div>
                            <h4 className="font-serif text-lg sm:text-xl font-medium text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors leading-snug">
                              {cur.title}
                            </h4>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0 pt-1">
                            <button
                              type="button"
                              onClick={() => toggleSaveItem(cur.id)}
                              aria-label={isSaved ? 'Remover dos salvos' : 'Salvar curiosidade'}
                              className={`p-2 rounded-md border transition-colors cursor-pointer ${
                                isSaved ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]' : 'border-transparent text-[#57534E] hover:bg-[#F3EFE6]'
                              }`}
                            >
                              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedCuriosityId(isOpen ? '' : cur.id)}
                              aria-label={isOpen ? 'Recolher detalhes' : 'Expandir detalhes'}
                              className="p-2 text-[#44403C] hover:bg-[#F3EFE6] rounded-md transition-colors cursor-pointer"
                            >
                              {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="mt-4 pl-0 sm:pl-6 space-y-3 text-sm text-[#292524] leading-relaxed">
                            <p>{cur.summary}</p>
                            <p className="text-[#44403C]">
                              <strong className="font-semibold text-[#1C1917]">Explicação técnica: </strong>
                              {cur.mechanism}
                            </p>
                            <p className="text-[#44403C]">
                              <strong className="font-semibold text-[#1C1917]">Origem histórica: </strong>
                              {cur.historicalOrigin}
                            </p>
                            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#57534E] border-t border-[#EBE6DF]">
                              <span className="font-mono text-[#1C1917] tabular-nums">{cur.keyFigure}</span>
                              <button
                                type="button"
                                onClick={() => setReaderTarget({ kind: 'curiosity', data: cur })}
                                className="font-semibold text-[#1E3A8A] hover:underline text-left sm:text-right cursor-pointer"
                              >
                                Abrir ficha completa →
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <aside id="quiz-curiosidades" className="lg:col-span-5">
              <div className="bg-[#F3EFE6] border border-[#E4DEC9] rounded-md p-6 sticky top-24">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E4DEC9]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">Desafio Interativo</p>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">Fato ou Mito Tecnológico?</h3>
                  </div>
                  <span className="font-mono text-xs text-[#44403C] tabular-nums whitespace-nowrap">
                    {totalCorrect}/{QUIZ_QUESTIONS.length} acertos
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 mt-4 mb-5">
                  {QUIZ_QUESTIONS.map((q, idx) => {
                    const answered = quizAnswers[q.id] !== undefined;
                    const correct = answered && quizAnswers[q.id] === q.isFact;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setQuizIndex(idx)}
                        className={`h-8 text-xs font-mono font-medium rounded border transition-colors tabular-nums cursor-pointer ${
                          idx === quizIndex
                            ? 'border-[#1E3A8A] bg-white text-[#1E3A8A]'
                            : answered
                              ? correct
                                ? 'border-[#14532D]/30 bg-[#DCFCE7]/50 text-[#14532D]'
                                : 'border-[#9A3412]/30 bg-[#FEE2E2]/50 text-[#9A3412]'
                              : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#57534E] hover:text-[#1C1917]'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    );
                  })}
                </div>

                <p className="font-serif text-lg text-[#1C1917] leading-relaxed min-h-[5.5rem]">
                  “{currentQuestion.statement}”
                </p>

                <div className="grid grid-cols-2 gap-3 mt-5">
                  <button
                    type="button"
                    onClick={() => !hasAnsweredCurrent && setQuizAnswers((p) => ({ ...p, [currentQuestion.id]: true }))}
                    disabled={hasAnsweredCurrent}
                    className={`py-2.5 px-4 text-sm font-medium rounded-md border transition-colors cursor-pointer disabled:cursor-default ${
                      hasAnsweredCurrent
                        ? currentQuestion.isFact
                          ? 'bg-[#14532D] text-white border-[#14532D]'
                          : currentUserAnswer === true
                            ? 'bg-[#9A3412] text-white border-[#9A3412]'
                            : 'bg-[#FBF9F5] text-[#78716C] border-[#E4DEC9]'
                        : 'bg-white text-[#1C1917] border-[#D6CEBE] hover:border-[#1E3A8A]'
                    }`}
                  >
                    É Fato
                  </button>

                  <button
                    type="button"
                    onClick={() => !hasAnsweredCurrent && setQuizAnswers((p) => ({ ...p, [currentQuestion.id]: false }))}
                    disabled={hasAnsweredCurrent}
                    className={`py-2.5 px-4 text-sm font-medium rounded-md border transition-colors cursor-pointer disabled:cursor-default ${
                      hasAnsweredCurrent
                        ? !currentQuestion.isFact
                          ? 'bg-[#14532D] text-white border-[#14532D]'
                          : currentUserAnswer === false
                            ? 'bg-[#9A3412] text-white border-[#9A3412]'
                            : 'bg-[#FBF9F5] text-[#78716C] border-[#E4DEC9]'
                        : 'bg-white text-[#1C1917] border-[#D6CEBE] hover:border-[#1E3A8A]'
                    }`}
                  >
                    É Mito
                  </button>
                </div>

                {hasAnsweredCurrent && (
                  <div className="mt-5 pt-4 border-t border-[#E4DEC9] space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      {currentUserAnswer === currentQuestion.isFact ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0" />
                          <span className="text-[#14532D]">
                            Correto · {currentQuestion.isFact ? 'Fato verificado' : 'Mito desfeito'}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-[#9A3412] shrink-0" />
                          <span className="text-[#9A3412]">
                            Na verdade trata-se de um {currentQuestion.isFact ? 'fato' : 'mito'}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-xs text-[#292524] leading-relaxed">{currentQuestion.explanation}</p>
                    <p className="text-[11px] text-[#57534E]">Fonte: {currentQuestion.source}</p>

                    <div className="flex items-center justify-between pt-2">
                      {quizIndex < QUIZ_QUESTIONS.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => setQuizIndex((p) => p + 1)}
                          className="text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          Próxima afirmação →
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-[#44403C]">
                          {totalAnswered === QUIZ_QUESTIONS.length
                            ? `Concluído: ${totalCorrect} de ${QUIZ_QUESTIONS.length} corretas.`
                            : 'Revise as afirmações numeradas acima.'}
                        </span>
                      )}

                      {totalAnswered > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizAnswers({});
                            setQuizIndex(0);
                          }}
                          className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reiniciar</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* Principais Notícias da Semana */}
        <section id="noticias" aria-labelledby="principais-noticias-heading" className="py-12 md:py-16 border-b border-[#E4DEC9]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-[#E4DEC9]">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#1E3A8A]">Jornalismo Científico</p>
              <h2 id="principais-noticias-heading" className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                Principais Notícias da Semana
              </h2>
            </div>

            <div role="tablist" aria-label="Filtrar notícias por área" className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EFE6] border border-[#E4DEC9] rounded-lg">
              {NEWS_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedNewsCategory === category}
                  onClick={() => setSelectedNewsCategory(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedNewsCategory === category ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pt-8">
            {filteredNews.map((article) => {
              const isSaved = savedIds.includes(article.id);
              return (
                <article key={article.id} className="flex flex-col justify-between pb-6 border-b border-[#E4DEC9]">
                  <div>
                    <button
                      type="button"
                      onClick={() => setReaderTarget({ kind: 'article', data: article })}
                      className="group block w-full text-left cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-md border border-[#E4DEC9] bg-[#F3EFE6] mb-4">
                        <ResilientImage
                          src={article.image}
                          alt={article.imageAlt}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#57534E] mb-2">
                        <span className="font-medium text-[#1E3A8A]">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{article.readTimeMinutes} min</span>
                      </div>
                      <h3 className="font-serif text-lg font-semibold text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors leading-snug [text-wrap:balance]">
                        {article.title}
                      </h3>
                    </button>
                    <p className="mt-2 text-xs sm:text-sm text-[#44403C] leading-relaxed">{article.deck}</p>
                  </div>

                  <div className="mt-5 pt-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#57534E] truncate">{article.author}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSaveItem(article.id)}
                        aria-label={isSaved ? 'Remover dos salvos' : 'Salvar notícia'}
                        className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                          isSaved ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]' : 'border-[#D6CEBE] text-[#44403C] hover:bg-[#F3EFE6]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReaderTarget({ kind: 'article', data: article })}
                        className="px-2.5 py-1.5 text-xs font-medium text-[#1C1917] border border-[#D6CEBE] hover:bg-[#F3EFE6] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Ler
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Despachos Recentes dos Departamentos */}
        <section id="pesquisa" aria-labelledby="pesquisa-heading" className="py-12 md:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4DEC9]">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#1E3A8A]">Notas de Laboratório & Pré-Publicações</p>
              <h2 id="pesquisa-heading" className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                Despachos Recentes dos Departamentos
              </h2>
            </div>
            <p className="text-xs text-[#57534E]">Selecione qualquer protocolo para consultar o resumo técnico.</p>
          </div>

          <div className="divide-y divide-[#E4DEC9]">
            {RESEARCH_BRIEFS.map((brief) => {
              const isOpen = expandedBriefId === brief.id;
              return (
                <div key={brief.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => setExpandedBriefId(isOpen ? null : brief.id)}
                    aria-expanded={isOpen}
                    className="w-full grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center text-left group cursor-pointer"
                  >
                    <div className="md:col-span-2 text-xs font-mono text-[#1E3A8A] tabular-nums">{brief.code}</div>
                    <div className="md:col-span-2 text-xs font-medium text-[#57534E]">{brief.department}</div>
                    <div className="md:col-span-5 font-serif text-base font-medium text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors">
                      {brief.title}
                    </div>
                    <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4 text-xs text-[#57534E]">
                      <span className="font-mono tabular-nums">
                        {brief.citationsCount} citações · {brief.readMinutes} min
                      </span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-[#44403C] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#44403C] shrink-0" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="mt-3 pt-3 border-t border-[#EBE6DF] md:pl-[16.666%] text-sm text-[#44403C] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="max-w-3xl">{brief.abstract}</p>
                      <div className="text-xs text-[#57534E] shrink-0 sm:text-right">
                        <p className="font-medium text-[#1C1917]">{brief.leadInvestigator}</p>
                        <p className="font-mono tabular-nums mt-0.5">{brief.date}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Rodapé Editorial */}
      <footer id="expediente" className="border-t border-[#E4DEC9] bg-[#F3EFE6] mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#D6CEBE]">
            <div className="md:col-span-6 space-y-3">
              <p className="font-serif text-xl font-bold text-[#1C1917]">Observatório Politécnico</p>
              <p className="text-sm text-[#44403C] max-w-md leading-relaxed">
                Publicação editorial acadêmica dedicada a curiosidades tecnológicas verificadas, história da computação e divulgação científica universitária.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2 text-xs text-[#57534E]">
              <p className="font-semibold uppercase tracking-wider text-[#1C1917]">Seções</p>
              <ul className="space-y-1.5">
                <li><a href="#curiosidades" className="hover:text-[#1C1917] hover:underline">Curiosidades Tecnológicas</a></li>
                <li><a href="#laboratorio" className="hover:text-[#1C1917] hover:underline">Simuladores Interativos</a></li>
                <li><a href="#noticias" className="hover:text-[#1C1917] hover:underline">Principais Notícias</a></li>
                <li><a href="#pesquisa" className="hover:text-[#1C1917] hover:underline">Notas de Laboratório</a></li>
              </ul>
            </div>
            <div className="md:col-span-3 space-y-2 text-xs text-[#57534E]">
              <p className="font-semibold uppercase tracking-wider text-[#1C1917]">Edição & Acesso</p>
              <p>Edição nº 48 · Novembro de 2026</p>
              <p>Acesso aberto para fins didáticos e acadêmicos.</p>
              <button
                type="button"
                onClick={() => setIsNewsletterOpen(true)}
                className="mt-2 inline-block font-medium text-[#1E3A8A] hover:underline cursor-pointer"
              >
                Assinar boletim semanal →
              </button>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#78716C]">
            <span>© 2026 Observatório Politécnico. Redação Científica Universitária.</span>
            <span>Conselho Editorial de Divulgação Tecnológica</span>
          </div>
        </div>
      </footer>

      {/* Modal de Leitura (Notícia ou Dossiê de Curiosidade) */}
      {readerTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-[2px] p-0 sm:p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-article-title"
          onClick={() => setReaderTarget(null)}
        >
          <div
            className="relative flex flex-col w-full max-w-6xl h-full sm:h-[90vh] bg-[#FBF9F5] border border-[#E4DEC9] shadow-2xl overflow-hidden sm:rounded-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[2px] w-full bg-[#EBE6DF] shrink-0">
              <div className="h-full bg-[#1E3A8A] transition-[width] duration-150 ease-out" style={{ width: `${scrollProgress}%` }} />
            </div>

            <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-3.5 border-b border-[#E4DEC9] bg-[#FBF9F5] shrink-0">
              <div className="flex items-center gap-2 text-xs text-[#57534E] min-w-0">
                <span className="font-medium text-[#1E3A8A] whitespace-nowrap">
                  {readerTarget.kind === 'article' ? readerTarget.data.category : `Curiosidade ${readerTarget.data.index}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">
                  {readerTarget.kind === 'article' ? readerTarget.data.affiliation : readerTarget.data.category}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setLargeText((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#44403C] border border-[#D6CEBE] rounded-md hover:bg-[#F3EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  aria-pressed={largeText}
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>{largeText ? 'Fonte padrão' : 'Ampliar texto'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaveItem(readerTarget.data.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    savedIds.includes(readerTarget.data.id)
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                      : 'text-[#44403C] border-[#D6CEBE] hover:bg-[#F3EFE6]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={savedIds.includes(readerTarget.data.id) ? 'currentColor' : 'none'} />
                  <span>{savedIds.includes(readerTarget.data.id) ? 'Salvo' : 'Salvar'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReaderTarget(null)}
                  className="inline-flex items-center justify-center w-9 h-9 text-[#44403C] hover:text-[#1C1917] hover:bg-[#F3EFE6] rounded-md transition-colors cursor-pointer"
                  aria-label="Fechar leitura"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div ref={readerScrollRef} onScroll={handleReaderScroll} className="flex-1 overflow-y-auto px-5 sm:px-8 lg:px-12 py-8 md:py-10">
              <div className="max-w-5xl mx-auto">
                <header className="max-w-3xl pb-8 border-b border-[#E4DEC9]">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-4">
                    {readerTarget.kind === 'article' ? (
                      <>
                        <span className="font-mono tabular-nums">{readerTarget.data.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{readerTarget.data.author}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{readerTarget.data.readTimeMinutes} min de leitura</span>
                      </>
                    ) : (
                      <>
                        <span>Dossiê de Curiosidade Tecnológica</span>
                        <span aria-hidden="true">·</span>
                        <span>{readerTarget.data.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Marco: {readerTarget.data.year}</span>
                      </>
                    )}
                  </div>
                  <h2
                    id="reader-article-title"
                    className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.15] tracking-tight text-[#1C1917] [text-wrap:balance]"
                  >
                    {readerTarget.data.title}
                  </h2>
                  <p className="mt-4 text-base sm:text-lg text-[#44403C] leading-relaxed">{readerTarget.data.deck}</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-8">
                  <div className="lg:col-span-8 space-y-6">
                    {readerTarget.data.image && (
                      <figure className="mb-8">
                        <div className="aspect-[16/9] w-full overflow-hidden rounded-md border border-[#E4DEC9] bg-[#F3EFE6]">
                          <ResilientImage
                            src={readerTarget.data.image}
                            alt={readerTarget.data.imageAlt || readerTarget.data.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {readerTarget.data.imageCaption && (
                          <figcaption className="mt-2.5 font-serif italic text-xs text-[#57534E] leading-relaxed">
                            {readerTarget.data.imageCaption}
                          </figcaption>
                        )}
                      </figure>
                    )}

                    {readerTarget.kind === 'article' ? (
                      <>
                        {readerTarget.data.paragraphs.slice(0, 2).map((p, idx) => renderParagraph(p, idx))}
                        <blockquote className="my-8 py-6 border-y border-[#D6CEBE]">
                          <p className="font-serif italic text-xl sm:text-2xl leading-snug text-[#1C1917]">
                            “{readerTarget.data.pullQuote}”
                          </p>
                        </blockquote>
                        {readerTarget.data.paragraphs.slice(2).map((p, idx) => renderParagraph(p, idx + 2))}
                      </>
                    ) : (
                      <>
                        {renderParagraph(readerTarget.data.summary, 0)}
                        <div className="pt-2 space-y-2">
                          <h3 className="font-serif text-xl font-semibold text-[#1C1917]">Mecanismo Físico e Técnico</h3>
                          {renderParagraph(readerTarget.data.mechanism, 1)}
                        </div>
                        <blockquote className="my-8 py-6 border-y border-[#D6CEBE]">
                          <p className="font-mono text-base sm:text-lg text-[#1C1917] tabular-nums">{readerTarget.data.keyFigure}</p>
                        </blockquote>
                        <div className="space-y-2">
                          <h3 className="font-serif text-xl font-semibold text-[#1C1917]">Contexto e Origem Histórica</h3>
                          {renderParagraph(readerTarget.data.historicalOrigin, 2)}
                        </div>
                      </>
                    )}
                  </div>

                  <aside className="lg:col-span-4 lg:border-l lg:border-[#E4DEC9] lg:pl-8 space-y-8">
                    {readerTarget.kind === 'article' ? (
                      <div>
                        <h3 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#57534E] pb-3 border-b border-[#E4DEC9]">
                          Notas e Referências
                        </h3>
                        <ol className="mt-4 space-y-4">
                          {readerTarget.data.citations.map((cit) => (
                            <li
                              key={cit.id}
                              id={`reader-citation-${cit.id}`}
                              className={`text-xs leading-relaxed p-2.5 rounded transition-colors ${
                                highlightedCitationId === cit.id ? 'bg-[#EEF2FF] text-[#1C1917]' : 'text-[#44403C]'
                              }`}
                            >
                              <div className="flex items-baseline gap-2">
                                <span className="font-mono font-medium text-[#1E3A8A] tabular-nums shrink-0">[{cit.id}]</span>
                                <div>
                                  <p className="font-medium text-[#1C1917]">{cit.label}</p>
                                  <p className="mt-1 text-[#57534E]">{cit.reference}</p>
                                  <p className="mt-0.5 font-mono text-[11px] text-[#78716C] tabular-nums">Ano {cit.year}</p>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    ) : (
                      <div>
                        <h3 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#57534E] pb-3 border-b border-[#E4DEC9]">
                          Ficha Técnica do Arquivo
                        </h3>
                        <dl className="mt-4 space-y-4 text-xs">
                          <div className="pb-3 border-b border-[#EBE6DF]">
                            <dt className="text-[#78716C] uppercase tracking-wider text-[11px]">Registro</dt>
                            <dd className="mt-1 font-mono text-[#1C1917] tabular-nums">CURIOSIDADE #{readerTarget.data.index}</dd>
                          </div>
                          <div className="pb-3 border-b border-[#EBE6DF]">
                            <dt className="text-[#78716C] uppercase tracking-wider text-[11px]">Marco Cronológico</dt>
                            <dd className="mt-1 font-mono text-[#1C1917] tabular-nums">{readerTarget.data.year}</dd>
                          </div>
                          <div className="pb-3 border-b border-[#EBE6DF]">
                            <dt className="text-[#78716C] uppercase tracking-wider text-[11px]">Dado de Referência</dt>
                            <dd className="mt-1 font-mono text-[#1C1917] tabular-nums">{readerTarget.data.keyFigure}</dd>
                          </div>
                          <div>
                            <dt className="text-[#78716C] uppercase tracking-wider text-[11px]">Fonte Primária</dt>
                            <dd className="mt-1 text-[#292524] leading-relaxed">{readerTarget.data.source}</dd>
                          </div>
                        </dl>
                      </div>
                    )}

                    <div className="pt-6 border-t border-[#E4DEC9]">
                      <h3 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#57534E] mb-2">Citação Acadêmica</h3>
                      <p className="text-xs text-[#57534E] leading-relaxed mb-3">
                        Copie a referência bibliográfica padronizada para seminários e fichamentos.
                      </p>
                      <button
                        type="button"
                        onClick={handleCopyCitation}
                        className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F3EFE6] hover:bg-[#E8E2D4] border border-[#D6CEBE] rounded-md transition-colors cursor-pointer"
                      >
                        {copiedCitation ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#14532D]" />
                            <span>Referência copiada</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar citação</span>
                          </>
                        )}
                      </button>
                    </div>
                  </aside>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Boletim Semanal */}
      {isNewsletterOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="newsletter-modal-title"
          onClick={closeNewsletterModal}
        >
          <div className="w-full max-w-md bg-[#FBF9F5] border border-[#E4DEC9] rounded-lg shadow-xl p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4DEC9]">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#1E3A8A]">Boletim Semanal</p>
                <h2 id="newsletter-modal-title" className="mt-1 font-serif text-2xl font-semibold text-[#1C1917]">
                  Assinar Síntese Politécnica
                </h2>
              </div>
              <button
                type="button"
                onClick={closeNewsletterModal}
                aria-label="Fechar janela de assinatura"
                className="p-2 text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EFE6] rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {newsletterSubmitted ? (
              <div className="py-6 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917]">Inscrição confirmada para a próxima edição</p>
                    <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                      O resumo editorial da área <strong>{newsletterDept}</strong> será enviado às sextas-feiras para{' '}
                      <span className="font-mono text-[#1C1917]">{newsletterEmail}</span>.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeNewsletterModal}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172D6E] rounded-md transition-colors cursor-pointer"
                >
                  Voltar ao portal
                </button>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="mt-5 space-y-4" noValidate>
                <p className="text-sm text-[#44403C] leading-relaxed">
                  Receba a curadoria semanal de curiosidades tecnológicas verificadas, notas de laboratório e notícias científicas.
                </p>
                <div>
                  <label htmlFor="newsletter-email" className="block text-xs font-medium text-[#44403C] mb-1.5">
                    E-mail acadêmico ou pessoal
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterError) setNewsletterError('');
                    }}
                    placeholder="pesquisador@universidade.edu.br"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D6CEBE] rounded-md text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none"
                  />
                  {newsletterError && <p className="mt-1.5 text-xs text-[#9A3412]">{newsletterError}</p>}
                </div>
                <div>
                  <label htmlFor="newsletter-dept" className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Caderno de interesse principal
                  </label>
                  <select
                    id="newsletter-dept"
                    value={newsletterDept}
                    onChange={(e) => setNewsletterDept(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D6CEBE] rounded-md text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172D6E] rounded-md transition-colors cursor-pointer"
                >
                  Confirmar assinatura gratuita
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Drawer Lista de Leitura */}
      {isSavedDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saved-drawer-title"
          onClick={() => setIsSavedDrawerOpen(false)}
        >
          <div className="w-full max-w-md h-full bg-[#FBF9F5] border-l border-[#E4DEC9] shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4DEC9]">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#1E3A8A]" />
                <h2 id="saved-drawer-title" className="font-serif text-xl font-semibold text-[#1C1917]">
                  Lista de Leitura
                </h2>
                <span className="font-mono text-xs text-[#57534E] tabular-nums">({savedIds.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setIsSavedDrawerOpen(false)}
                aria-label="Fechar lista de leitura"
                className="p-2 text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EFE6] rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
              {savedIds.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-serif text-lg text-[#1C1917]">Nenhum item salvo ainda</p>
                  <p className="mt-2 text-xs text-[#57534E] leading-relaxed max-w-xs mx-auto">
                    Clique no ícone de marcador em qualquer curiosidade ou reportagem para guardá-la em seu caderno pessoal.
                  </p>
                </div>
              ) : (
                <>
                  {savedCuriosities.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] pb-2 border-b border-[#E4DEC9]">
                        Curiosidades Salvas
                      </h3>
                      <ul className="divide-y divide-[#E4DEC9]">
                        {savedCuriosities.map((cur) => (
                          <li key={cur.id} className="py-4 flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setReaderTarget({ kind: 'curiosity', data: cur });
                                setIsSavedDrawerOpen(false);
                              }}
                              className="text-left group cursor-pointer"
                            >
                              <span className="block text-[11px] text-[#1E3A8A] font-medium">
                                {cur.category} · <span className="font-mono tabular-nums">{cur.year}</span>
                              </span>
                              <span className="mt-1 block font-serif text-base font-medium text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors">
                                {cur.title}
                              </span>
                              <span className="mt-1 block text-xs text-[#57534E] font-mono tabular-nums">{cur.keyFigure}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleSaveItem(cur.id)}
                              aria-label={`Remover ${cur.title}`}
                              className="p-1.5 text-[#78716C] hover:text-[#9A3412] rounded transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {savedArticles.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] pb-2 border-b border-[#E4DEC9]">
                        Reportagens Salvas
                      </h3>
                      <ul className="divide-y divide-[#E4DEC9]">
                        {savedArticles.map((article) => (
                          <li key={article.id} className="py-4 flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setReaderTarget({ kind: 'article', data: article });
                                setIsSavedDrawerOpen(false);
                              }}
                              className="text-left group cursor-pointer"
                            >
                              <span className="block text-[11px] text-[#1E3A8A] font-medium">{article.category}</span>
                              <span className="mt-1 block font-serif text-base font-medium text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors">
                                {article.title}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleSaveItem(article.id)}
                              aria-label={`Remover ${article.title}`}
                              className="p-1.5 text-[#78716C] hover:text-[#9A3412] rounded transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
