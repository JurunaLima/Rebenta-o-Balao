// ============================================================
//  PERGUNTAS DO JOGO  –  Características físicas e tipos de transmissão de dados
//  Cada pergunta tem:
//    q       -> texto da pergunta
//    correct -> resposta certa
//    wrong   -> exatamente 3 respostas erradas
//  O jogo baralha as perguntas e as caixas de cor em cada partida.
//  IMPORTANTE: confirma sempre os conteúdos com os materiais da aula.
// ============================================================
const QUESTIONS = [
  // ---------- Meios de transmissão ----------
  {
    q: "Que meio de transmissão usa impulsos de luz para enviar dados?",
    correct: "Fibra ótica",
    wrong: ["Par entrançado (UTP)", "Cabo coaxial", "Cabo de alimentação"]
  },
  {
    q: "Qual é o cabo mais usado em redes Ethernet locais, com conectores RJ-45?",
    correct: "Par entrançado (UTP)",
    wrong: ["Fibra ótica", "Cabo coaxial", "Cabo HDMI"]
  },
  {
    q: "Que meio de transmissão é imune a interferências eletromagnéticas?",
    correct: "Fibra ótica",
    wrong: ["Par entrançado (UTP)", "Cabo coaxial", "Wi-Fi"]
  },
  {
    q: "Que cabo tem um condutor central rodeado por isolante e por uma malha metálica?",
    correct: "Cabo coaxial",
    wrong: ["Par entrançado (UTP)", "Fibra ótica", "Cabo USB"]
  },
  {
    q: "Qual é o comprimento máximo recomendado de um segmento de cabo UTP em Ethernet?",
    correct: "100 metros",
    wrong: ["10 metros", "500 metros", "10 quilómetros"]
  },
  {
    q: "Para que serve entrançar os pares de fios de um cabo UTP?",
    correct: "Reduzir interferências",
    wrong: ["Aumentar o peso do cabo", "Gerar eletricidade", "Emitir luz"]
  },
  {
    q: "Qual é o conector típico de um cabo de rede UTP?",
    correct: "RJ-45",
    wrong: ["HDMI", "VGA", "Jack 3,5 mm"]
  },
  {
    q: "Que tipo de fibra ótica permite alcançar maiores distâncias?",
    correct: "Monomodo",
    wrong: ["Multimodo", "Cabo UTP", "Cabo coaxial"]
  },
  {
    q: "Que meio de transmissão não usa cabos e propaga os dados por ondas eletromagnéticas?",
    correct: "Sem fios (Wi-Fi)",
    wrong: ["Fibra ótica", "Par entrançado (UTP)", "Cabo coaxial"]
  },
  {
    q: "Quais são as bandas de frequência mais comuns do Wi-Fi?",
    correct: "2,4 GHz e 5 GHz",
    wrong: ["50 Hz e 60 Hz", "1 MHz e 10 MHz", "200 GHz e 500 GHz"]
  },

  // ---------- Características físicas / desempenho ----------
  {
    q: "Como se chama a perda de intensidade do sinal ao longo da distância?",
    correct: "Atenuação",
    wrong: ["Diafonia", "Latência", "Largura de banda"]
  },
  {
    q: "Como se chama a interferência entre pares de fios adjacentes de um cabo?",
    correct: "Diafonia",
    wrong: ["Atenuação", "Latência", "Multiplexagem"]
  },
  {
    q: "Como se chama o tempo que um dado demora a ir do emissor ao recetor?",
    correct: "Latência",
    wrong: ["Largura de banda", "Atenuação", "Diafonia"]
  },
  {
    q: "Qual é a unidade usada para medir a taxa de transmissão de dados?",
    correct: "Bits por segundo (bps)",
    wrong: ["Metros por segundo", "Volts", "Pixels"]
  },
  {
    q: "O que significa a letra S na sigla STP (cabo de par entrançado)?",
    correct: "Shielded (blindado)",
    wrong: ["Simples", "Série", "Sem fios"]
  },

  // ---------- Tipos de transmissão ----------
  {
    q: "Que modo de transmissão envia dados apenas num sentido, como a rádio FM?",
    correct: "Simplex",
    wrong: ["Half-duplex", "Full-duplex", "Paralela"]
  },
  {
    q: "Que modo permite comunicar nos dois sentidos, mas não em simultâneo (ex.: walkie-talkie)?",
    correct: "Half-duplex",
    wrong: ["Simplex", "Full-duplex", "Síncrona"]
  },
  {
    q: "Que modo permite comunicar nos dois sentidos ao mesmo tempo (ex.: chamada telefónica)?",
    correct: "Full-duplex",
    wrong: ["Simplex", "Half-duplex", "Assíncrona"]
  },
  {
    q: "Que transmissão envia vários bits em simultâneo, cada um no seu próprio fio?",
    correct: "Paralela",
    wrong: ["Série", "Simplex", "Assíncrona"]
  },
  {
    q: "Que transmissão envia os bits um a seguir ao outro através de um único canal?",
    correct: "Série",
    wrong: ["Paralela", "Broadcast", "Multicast"]
  },
  {
    q: "Que transmissão usa bits de início (start) e de fim (stop) para delimitar cada carácter?",
    correct: "Assíncrona",
    wrong: ["Síncrona", "Simplex", "Paralela"]
  },
  {
    q: "Que transmissão exige sincronismo (relógio) entre o emissor e o recetor?",
    correct: "Síncrona",
    wrong: ["Assíncrona", "Simplex", "Unicast"]
  },
  {
    q: "Como se chama a transmissão de um emissor para todos os dispositivos da rede?",
    correct: "Broadcast",
    wrong: ["Unicast", "Multicast", "Simplex"]
  },
  {
    q: "Como se chama a transmissão de um emissor para um único destinatário?",
    correct: "Unicast",
    wrong: ["Broadcast", "Multicast", "Half-duplex"]
  }
];
