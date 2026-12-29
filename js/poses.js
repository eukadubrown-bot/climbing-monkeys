// Poses novas (por enquanto só o Garagista), geradas por ferramentas/lote1/macaco.py. Folha: assets/m/<id>-n.webp.
// 0-5 topo: puxa, apoia, levanta, orgulhoso, bate o pé, grita. 6-11 fogueira: medita, olha o fogo, cutuca, risca a placa, sacode a poeira, olha a montanha.
// 12-17 escalada: cansado, por um triz, atingido, vento (guardada para a fase 5), escorregando, cambalhota.
// q: [x, y, largura, altura na folha, x e y dentro do quadro original de 512, escala]; a: ponto de apoio de cada pose (mão, pé ou peito), no quadro original.
const POSES = { garagista: {
  q: [[616,406,207,321,99,35,0.75],[999,739,266,281,71,61,0.75],[2,1058,247,276,65,87,0.75],[397,406,215,324,97,35,0.75],[2,739,255,315,43,40,0.75],[827,406,307,316,31,43,0.75],[566,2,293,360,123,62,0.9],[863,2,294,360,94,62,0.9],[2,406,391,329,38,79,0.9],[1161,2,309,355,111,65,0.9],[276,2,286,393,98,37,0.9],[2,2,270,400,70,35,0.9],[1138,406,160,316,138,37,0.72],[261,739,258,312,71,38,0.72],[253,1058,268,256,52,70,0.72],[523,739,232,312,73,37,0.72],[759,739,236,299,89,45,0.72],[525,1058,203,209,96,86,0.72]],
  a: [[307, 183], [241, 430], [286, 448], [290, 462], [225, 456], [271, 462], [320, 447], [290, 447], [266, 440], [313, 453], [268, 470], [235, 475], [336, 59], [289, 61], [286, 225], [314, 61], [250, 69], [246, 233]] } };
const [PUXA, APOIA, LEVANTA, ORGULHO, BATE, GRITA, MEDITA, OLHA, CUTUCA, RISCA, SACODE, ENCARA, CANSADO, TRIZ, ATINGIDO, VENTO, ESCORREGA, MORTAL] = Array.from({ length: 18 }, (_, i) => i);
