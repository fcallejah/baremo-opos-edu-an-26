(function (root) {
  const clamp = (v, max) => Math.min(Math.max(v || 0, 0), max);
  const n = (v) => Math.max(Number(v) || 0, 0);

  // Anexo II, apartado 1: máx. 5 años (60 meses); se aplican primero los tramos mejor valorados.
  function experiencia(m) {
    const tramos = [[n(m.publicaEsp), 1], [n(m.publicaOtras), 0.5], [n(m.privadaMismo), 0.5], [n(m.privadaDistinto), 0.25]];
    let libres = 60, pts = 0;
    for (const [meses, anual] of tramos) {
      const usados = Math.min(meses, libres);
      pts += (usados * anual) / 12;
      libres -= usados;
    }
    return clamp(pts, 5);
  }

  function expediente(nota, escala4) {
    const x = nota;
    if (escala4) return x >= 3 ? 1.5 : x >= 2.25 ? 1 : x >= 1.5 ? 0.5 : 0;
    return x >= 9 ? 1.5 : x >= 7.5 ? 1 : x >= 6 ? 0.5 : 0;
  }

  function formacion(f) {
    let p = expediente(n(f.nota), f.escala4);
    p += f.doctorado ? 1 : 0;
    p += n(f.masteres) * 1;
    p += f.premioDoctorado ? 0.5 : 0;
    p += n(f.titulos1ciclo) + n(f.titulos2ciclo);
    p += n(f.musicaDanza) * 0.5;
    p += n(f.idiomasEOI) * 0.5;
    p += n(f.tsArtes) * 0.2 + n(f.tsFP) * 0.2 + n(f.tsDeportivo) * 0.2;
    p += n(f.idiomasAnexoVI) * 0.5;
    return clamp(p, 5);
  }

  const COMPETENCIA = { none: 0, A1: 0.15, A2: 0.3, B1: 0.45, B2: 0.6 };

  function otros(o) {
    let p = Math.min(n(o.oposiciones), 2) * 0.5;
    p += Math.floor(n(o.horasRecibidas) / 30) * 0.2;
    p += Math.floor(n(o.horasImpartidas) / 30) * 0.2;
    p += n(o.gruposTrabajo) * 0.2 + n(o.coordinaciones) * 0.5;
    p += n(o.artisticos) + n(o.deportivos);
    p += COMPETENCIA[o.competencia] || 0;
    return clamp(p, 2);
  }

  function meritos(d) {
    const e = experiencia(d.exp || {}), f = formacion(d.form || {}), o = otros(d.otros || {});
    return { experiencia: e, formacion: f, otros: o, total: clamp(e + f + o, 10) };
  }

  const ORT = [0, 0.5, 1.5, 2.5, 4];
  function penalizacionOrtografia(faltas) {
    faltas = Math.floor(n(faltas));
    return faltas >= 5 ? 10 : ORT[faltas];
  }

  // Bases 8.1 y 9.1: oposición = media de ambas pruebas (≥5 cada una); global = 2/3 oposición + 1/3 concurso.
  function prueba1(a, b, penal) {
    a = clamp(a, 10); b = clamp(b, 10);
    if (a < 2.5 || b < 2.5) return { nota: (a + b) / 2, minimos: false };
    return { nota: Math.max((a + b) / 2 - n(penal), 0), minimos: true };
  }
  function prueba2(prog, ud, penal) {
    prog = clamp(prog, 10); ud = clamp(ud, 10);
    const nota = Math.max(prog * 0.3 + ud * 0.7 - n(penal), 0);
    return { nota, minimos: prog >= 2.5 && ud >= 2.5 };
  }
  function global(p1, p2, concurso) {
    const supera = p1.minimos && p2.minimos && p1.nota >= 5 && p2.nota >= 5;
    const oposicion = (p1.nota + p2.nota) / 2;
    return { supera, oposicion, global: supera ? (oposicion * 2) / 3 + (clamp(concurso, 10)) / 3 : null };
  }

  const api = { experiencia, expediente, formacion, otros, meritos, penalizacionOrtografia, prueba1, prueba2, global };
  if (typeof module !== 'undefined') module.exports = api; else root.Baremo = api;
})(this);
