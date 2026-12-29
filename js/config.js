// Parâmetros de ajuste do jogo. Mude os números, salve e recarregue a página.
// Depois de mexer em salto, alcance ou parede, rode: node testes/rota.js
const CFG = {
  // Escala
  largura: 400,          // largura lógica da tela
  pxPorMetro: 14,        // 10 m = 140 px, mais ou menos um salto
  // Salto
  gravidade: 900,
  velMin: 300,           // toque quase curto
  velMax: 685,           // potência máxima
  puxadaMorta: 14,       // px em volta do começo do toque em que soltar cancela o salto
  puxadaMax: 110,        // px de puxada para a potência máxima (menos se o dedo começar perto da base da tela)
  cargaInicio: 0.12,     // força do salto por dentro do jogo: daqui até cargaMax. No teclado, são segundos segurando
  cargaMax: 0.8,
  anguloMax: 40,         // graus para cada lado
  arrasteMax: 85,        // valor da mira que corresponde ao ângulo máximo
  // Mão
  alcanceY: 34,          // px acima e abaixo da borda em que a mão pega
  alcanceX: 14,          // px além de cada ponta da agarra
  novaTentativa: 0.15,   // s entre um toque no vazio e o próximo
  // Pedra amarela
  tempoAmarela: 2.6,     // s que ela aguenta depois de agarrada; sempre quebra
  tempoVolta: 3,         // s até ela nascer de novo
  // Pedras menores conforme sobe: 1 no início, este valor no fim da fase
  larguraFinal: 0.82,
  larguraMinima: 50,
  // Névoa que sobe
  nevoaInicio: 100,      // m em que ela acorda
  nevoaVelMin: 0.9,      // m/s no começo
  nevoaVelMax: 2.5,      // m/s perto do cume
  nevoaDistIni: 32,      // m: distância máxima atrás da mão, no começo
  nevoaDistFim: 24,      // e no fim
  descanso: 500,         // m em que a névoa para enquanto o macaco descansa
  // Obstáculos (onde ficam: js/obstaculos.js; como funcionam: js/perigos.js)
  roldanaDesce: 40,      // px que a plataforma desce com o macaco pendurado
  roldanaVel: 15,        // px/s
  tempoMolhada: 3.8,     // s até a mão escorregar da pedra molhada
  tempoSeca: 4.6,        // s até a mão cansar na pedra quente de sol
  vapor: [3.6, 0.9, 1.1, 0.4],   // s: parado, avisando, soprando, sumindo
  martelo: [3.7, 0.8, 0.5],      // s: erguido, tremendo, abaixado
  vento: [4.2, 1, 2.6],          // s: calmo, avisando, soprando
  ventoForca: 130,       // px/s² no meio da rajada
  maquinaInicio: 900,    // m em que a máquina do Encarregado toma o lugar da névoa, na fase 7
  maquinaDist: 17,       // m: distância máxima dela atrás da mão
  // Lenços
  lencoMusgo: 1.4,       // a amarela dura mais
  lencoFeira: 1.25,      // Prestígio ganho na subida
  lencoTrovao: 1.08,     // potência do salto
  lencoCarvao: 11,       // px a mais de alcance para cada lado
  lencoAlvorada: 500,    // impulso do segundo salto
  lencoEstacao: [100, 0.88],     // m a mais até a névoa acordar e velocidade dela
  // Queda e textos
  tempoQueda: 1.35,      // s até a fogueira (o roteiro pede até 1,5)
  tempoFrase: 5.5,
  quedaRapida: 20,       // tentativa mais curta que isso (s) encurta a primeira frase
  // Tempo de cada medalha, em segundos, por fase: Turno Redondo, Cabo Esticado, Sem Hora Extra
  medalhas: [[360, 270, 200], [380, 285, 208], [375, 280, 205], [360, 270, 200], [350, 260, 195], [350, 260, 195], [340, 250, 190]],
  // Câmera
  alturaMao: 0.58,       // posição das mãos na tela (0 = topo, 1 = base)
  // Som
  volumeMusica: 0.5,
  volumeSons: 0.9,
};
