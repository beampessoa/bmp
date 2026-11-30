/* Regras do perfil do Ciclo: transforma o que a pessoa marcou em ajustes do app.
   Usado por perfil.html (resumo) e estudos.html (aplica). Não é orientação clínica. */
(function () {
  var CONDICOES = [
    { id: "tdah", n: "TDAH" },
    { id: "ansiedade", n: "Ansiedade" },
    { id: "sop", n: "SOP ou ciclo irregular" },
    { id: "depressao", n: "Depressão ou energia baixa" },
    { id: "tea", n: "Autismo (TEA)" },
    { id: "dislexia", n: "Dislexia" },
    { id: "dor", n: "Enxaqueca ou dor crônica" }
  ];
  var GRUPOS = { exercicio: "Exercício", casa: "Casa", pet: "Pet", cuidado: "Autocuidado" };
  var HABITOS_SUGERIDOS = [
    { nome: "Caminhada de 20 min", grupo: "exercicio", meta: 3 },
    { nome: "Academia", grupo: "exercicio", meta: 3 },
    { nome: "Alongamento de 10 min", grupo: "exercicio", meta: 5 },
    { nome: "Lavar a louça", grupo: "casa", meta: 7 },
    { nome: "Arrumar a cama", grupo: "casa", meta: 7 },
    { nome: "Limpeza de 15 min", grupo: "casa", meta: 3 },
    { nome: "Lavar roupa", grupo: "casa", meta: 2 },
    { nome: "Tirar o lixo", grupo: "casa", meta: 3 },
    { nome: "Passear com o pet", grupo: "pet", meta: 7 },
    { nome: "Ração e água do pet", grupo: "pet", meta: 7 },
    { nome: "Limpar a caixinha do pet", grupo: "pet", meta: 3 },
    { nome: "Beber 2 litros de água", grupo: "cuidado", meta: 7 },
    { nome: "Dormir antes das 23h", grupo: "cuidado", meta: 5 }
  ];
  var FRENTES_BEA = [
    { id: "mestrado", n: "Mestrado", meta: 3 },
    { id: "python", n: "Python", meta: 2 },
    { id: "n2", n: "N2 de solda", meta: 3 },
    { id: "ingles", n: "Inglês", meta: 3 }
  ];
  function slug(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30) || "frente";
  }
  function ajustes(p) {
    var c = (p && p.condicoes) || [];
    var tem = function (x) { return c.indexOf(x) >= 0; };
    var a = {
      blocos: { Forte: 25, "Médio": 25, Leve: 10 },
      metaMin: { Forte: 50, "Médio": 25, Leve: 10 },
      tempoVisivel: true, efeitos: true, som: true, fonteGrande: false,
      sintomas: ["Cansaço", "Sono ruim"], texto: []
    };
    if (tem("tdah")) {
      a.blocos = { Forte: 15, "Médio": 15, Leve: 5 }; a.metaMin = { Forte: 30, "Médio": 15, Leve: 5 };
      a.texto.push("Blocos de 15 minutos e de 5 no dia leve, com uma tarefa por vez e recompensa em cada registro.");
    }
    if (tem("depressao")) {
      a.blocos.Leve = 5; a.metaMin.Leve = 5;
      a.texto.push("No dia leve, 5 minutos já fecham o anel de estudo.");
    }
    if (tem("ansiedade")) {
      a.tempoVisivel = false; a.sintomas.push("Ansiedade");
      a.texto.push("O cronômetro vira só um anel, sem números contando para trás, e ansiedade entra no check-in.");
    }
    if (tem("sop")) {
      a.sintomas.push("Menstruação", "Cólica", "Inchaço");
      a.texto.push("Menstruação e sintomas do ciclo no check-in, e a energia por fase do ciclo, contada desde a última menstruação, sem previsão.");
    }
    if (tem("dor")) {
      a.sintomas.push("Dor de cabeça", "Dor");
      a.texto.push("Dor entra no check-in e o dia leve sugere revisão curta.");
    }
    if (tem("tea")) {
      a.efeitos = false; a.som = false;
      a.texto.push("Sem confete e sem som por padrão, telas sempre iguais.");
    }
    if (tem("dislexia")) {
      a.fonteGrande = true;
      a.texto.push("Letra maior e mais espaço entre as linhas.");
    }
    a.pausa = 5;
    if (p && p.pomodoro && p.pomodoro.foco) {
      var f = +p.pomodoro.foco, pz = +p.pomodoro.pausa;
      a.blocos.Forte = f; a.blocos["Médio"] = f; a.pausa = pz;
      a.metaMin.Forte = Math.max(a.metaMin.Forte, f * 2); a.metaMin["Médio"] = f;
      a.texto.push("Ciclo de foco de " + f + " minutos com " + pz + " de pausa; no dia leve, " + a.blocos.Leve + " minutos.");
    } else if (tem("tdah")) { a.pausa = 5; }
    if (p && p.usa_remedio) a.texto.push("O remédio aparece no topo da tela Hoje, com anel próprio.");
    a.sintomas = a.sintomas.filter(function (x, i, l) { return l.indexOf(x) === i; });
    return a;
  }
  window.CicloPerfil = { CONDICOES: CONDICOES, GRUPOS: GRUPOS, HABITOS_SUGERIDOS: HABITOS_SUGERIDOS, FRENTES_BEA: FRENTES_BEA, slug: slug, ajustes: ajustes };
})();
