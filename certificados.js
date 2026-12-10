// BOJA n.º 38 C1 de 2026, anexo VI, páginas 106–108.
const CERTIFICADOS_ANEXO_VI = {
  frances: [
    'C1 — Diplôme Supérieur d’Études Françaises Modernes (DS) — Alliance Française',
    'C1 — Diplôme Appronfondi de Langue Française (DALF) — Alliance Française',
    'C2 — Diplôme de Hautes Études Françaises (DHEF) — Alliance Française',
    'C2 — Diplôme Appronfondi de Langue Française (DALF) — Alliance Française'
  ],
  ingles: [
    'C1 — LanguageCert Expert: Listening, Reading y Writing más Speaking',
    'C1 — TOEFL iBT: 95–120 puntos',
    'C1 — TOEIC: Listening y Reading 945–990, Speaking 180–200 y Writing 180–200',
    'C1 — IELTS: 7–8 puntos',
    'C1 — Aptis ESOL Advanced: Listening 38–49, Reading 40–49, Writing y Speaking 44–49',
    'C1 — Cambridge Certificate in Advanced English (CAE)',
    'C1 — Trinity GESE: grado 10 u 11',
    'C1 — Trinity ISE III: Reading y Writing, Speaking y Listening',
    'C1 — AIM AWARDS ESOL International: nivel 2 (Anglia)',
    'C1 — Pearson Edexel Level 2 ESOL International (PTE General Level 4)',
    'C1 — Linguaskill: puntuación igual o mayor a 180',
    'C2 — Pearson Edexcel Certificate in ESOL International Level 3',
    'C2 — AIM Qualifications Level 3 ESOL International (Anglia Mastery)',
    'C2 — Cambridge Certificate of Proficiency in English (CPE)',
    'C2 — Trinity GESE: grado 12',
    'C2 — Trinity ISE IV: Reading y Writing, Speaking y Listening',
    'C2 — LanguageCert Mastery: Listening, Reading y Writing más Speaking',
    'C2 — IELTS: 8,5–9 puntos',
    'C2 — Aptis ESOL Advanced: mínimo 50 en cada destreza'
  ],
  aleman: [
    'C1 — Goethe Zentrale Mittelstufenprüfung (ZMP)',
    'C1 — Goethe-Zertifikat',
    'C1 — Goethe Prüfung Wirtschaftsdeutsch International (PWD)',
    'C1 — TestDaF nivel 5 (TDN 5)',
    'C1 — DSD II: C1 en todas las destrezas',
    'C2 — Goethe Großes Deutsches Sprachdiplom (GDS)',
    'C2 — Goethe Kleines Deutsches Sprachdiplom (KDS)',
    'C2 — Goethe Zentrale Oberstufenprüfung (ZOP)'
  ]
};

function evaluarCertificados(filas) {
  const idiomas = new Map();
  for (const fila of filas) {
    if (!fila || !Object.prototype.hasOwnProperty.call(CERTIFICADOS_ANEXO_VI, fila.idioma)) continue;
    const indice = Number(fila.certificado) - 1;
    const titulo = Number.isInteger(indice) && CERTIFICADOS_ANEXO_VI[fila.idioma][indice];
    if (!titulo || !['C1', 'C2'].includes(fila.nivel) || !titulo.startsWith(fila.nivel + ' — ')) continue;
    const actual = idiomas.get(fila.idioma);
    idiomas.set(fila.idioma, {
      idioma: fila.idioma,
      nivel: actual && actual.nivel === 'C2' ? 'C2' : fila.nivel,
      eoi: fila.eoi === 'si' || Boolean(actual && actual.eoi)
    });
  }
  return [...idiomas.values()];
}

const IDIOMAS_EOI = {
  aleman: 'Alemán', arabe: 'Árabe', catalan: 'Catalán / valenciano', chino: 'Chino',
  coreano: 'Coreano', danes: 'Danés', euskera: 'Euskera', fines: 'Finés',
  frances: 'Francés', gallego: 'Gallego', griego: 'Griego moderno', hungaro: 'Húngaro',
  ingles: 'Inglés', italiano: 'Italiano', japones: 'Japonés', neerlandes: 'Neerlandés',
  polaco: 'Polaco', portugues: 'Portugués', rumano: 'Rumano', ruso: 'Ruso', sueco: 'Sueco'
};

function evaluarEOI(filas) {
  const idiomas = new Map();
  const orden = { B2: 0, C1: 1, C2: 2 };
  for (const fila of filas) {
    if (!fila || !Object.prototype.hasOwnProperty.call(IDIOMAS_EOI, fila.idioma) ||
        !Object.prototype.hasOwnProperty.call(orden, fila.nivel) ||
        (fila.nivel === 'B2' && fila.anterior !== 'si')) continue;
    const anterior = idiomas.get(fila.idioma);
    if (!anterior || orden[fila.nivel] > orden[anterior.nivel]) {
      idiomas.set(fila.idioma, { idioma: fila.idioma, nivel: fila.nivel });
    }
  }
  return [...idiomas.values()];
}

function distribuirIdiomas(eoi, anexo) {
  const orden = { B2: 0, C1: 1, C2: 2 };
  const seleccionEOI = evaluarEOI(eoi);
  const seleccionAnexo = evaluarCertificados(anexo);
  return {
    eoi: seleccionEOI.filter(item => {
      const otro = seleccionAnexo.find(cert => cert.idioma === item.idioma);
      return !otro || orden[item.nivel] >= orden[otro.nivel];
    }),
    anexo: seleccionAnexo.filter(item => {
      const otro = seleccionEOI.find(cert => cert.idioma === item.idioma);
      return !otro || orden[item.nivel] > orden[otro.nivel];
    })
  };
}
