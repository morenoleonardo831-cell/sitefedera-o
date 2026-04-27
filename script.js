const STORAGE_KEY = "ligaClubsFc26Data";
const STORAGE_BACKUP_KEY = "ligaClubsFc26DataBackup";
const AUTH_STORAGE_KEY = "ligaClubsFc26Auth";
const AUTH_ROLE_KEY = "ligaClubsFc26AuthRole";
const ROLE_ADMIN = "admin";
const ROLE_CAPTAIN = "captain";
const AUTH_ADMIN_LOGIN = "adm";
const AUTH_ADMIN_PASSWORD = "0310";
const AUTH_CAPTAIN_LOGIN = "capitao";
const AUTH_CAPTAIN_PASSWORD = "1234";
let authFallback = false;
let authFallbackRole = ROLE_ADMIN;

const initialData = {
  leagueName: "Liga Clubs FC 26",
  leagueLogo: "",
  transferOpenDate: "",
  transferWindowStart: "",
  transferWindowEnd: "",
  teams: [],
  competitions: {
    brasileirao: {
      logo: "",
      turns: 1,
      matches: []
    },
    copa: {
      logo: "",
      stages: []
    },
    libertadores: {
      logo: "",
      config: {
        groupCount: 2,
        teamsPerGroup: 5,
        groupRounds: 1,
        qualifiersPerGroup: 2
      },
      groups: [],
      matches: [],
      stages: []
    }
  },
  titles: {
    brasileirao: [],
    copa: [],
    libertadores: []
  },
  season: {
    currentLabel: "Temporada 1",
    history: []
  }
};

let state = loadState();

const tabs = document.querySelectorAll(".aba");
const panels = document.querySelectorAll(".painel");

const formTime = document.getElementById("formTime");
const formLiga = document.getElementById("formLiga");
const btnResetCompeticoes = document.getElementById("btnResetCompeticoes");
const btnExportarBackup = document.getElementById("btnExportarBackup");
const btnImportarBackup = document.getElementById("btnImportarBackup");
const inputImportarBackup = document.getElementById("inputImportarBackup");
const listaTimes = document.getElementById("listaTimes");

const nomeLigaInput = document.getElementById("nomeLiga");
const logoLigaInput = document.getElementById("logoLiga");
const dataTransferenciasInicioInput = document.getElementById("dataTransferenciasInicio");
const dataTransferenciasFimInput = document.getElementById("dataTransferenciasFim");
const ligaLogoPreview = document.getElementById("ligaLogoPreview");

const statusTransferencias = document.getElementById("statusTransferencias");
const timerTransferenciasTopo = document.getElementById("timerTransferenciasTopo");
const dataAberturaResumo = document.getElementById("dataAberturaResumo");
const statusJanelaResumo = document.getElementById("statusJanelaResumo");
const timerJanelaResumo = document.getElementById("timerJanelaResumo");
const totalTimes = document.getElementById("totalTimes");
const totalJogadores = document.getElementById("totalJogadores");
const visaoListaTimes = document.getElementById("visaoListaTimes");
const visaoListaCompeticoes = document.getElementById("visaoListaCompeticoes");
const seasonLabelInput = document.getElementById("seasonLabelInput");
const btnEncerrarTemporada = document.getElementById("btnEncerrarTemporada");
const visaoArtilheiros = document.getElementById("visaoArtilheiros");
const visaoHistoricoTemporadas = document.getElementById("visaoHistoricoTemporadas");

const btnBrGerar = document.getElementById("btnBrGerar");
const formBrManual = document.getElementById("formBrManual");
const brHome = document.getElementById("brHome");
const brAway = document.getElementById("brAway");
const brRound = document.getElementById("brRound");
const brDate = document.getElementById("brDate");
const brTabela = document.getElementById("brTabela");
const brPartidas = document.getElementById("brPartidas");
const brLogoInput = document.getElementById("brLogoInput");
const brLogoPreview = document.getElementById("brLogoPreview");

const btnCopaGerarTop4 = document.getElementById("btnCopaGerarTop4");
const formCopaManual = document.getElementById("formCopaManual");
const copaS1A = document.getElementById("copaS1A");
const copaS1B = document.getElementById("copaS1B");
const copaS2A = document.getElementById("copaS2A");
const copaS2B = document.getElementById("copaS2B");
const copaKnockout = document.getElementById("copaKnockout");
const copaLogoInput = document.getElementById("copaLogoInput");
const copaLogoPreview = document.getElementById("copaLogoPreview");

const formLibConfig = document.getElementById("formLibConfig");
const libGroupCount = document.getElementById("libGroupCount");
const libTeamsPerGroup = document.getElementById("libTeamsPerGroup");
const libGroupRounds = document.getElementById("libGroupRounds");
const libQualifiers = document.getElementById("libQualifiers");
const btnLibGerarAuto = document.getElementById("btnLibGerarAuto");
const formLibAssign = document.getElementById("formLibAssign");
const libAssignTeam = document.getElementById("libAssignTeam");
const libAssignGroup = document.getElementById("libAssignGroup");
const libGroups = document.getElementById("libGroups");
const libMatches = document.getElementById("libMatches");
const btnLibGerarMataMata = document.getElementById("btnLibGerarMataMata");
const libKnockout = document.getElementById("libKnockout");
const libLogoInput = document.getElementById("libLogoInput");
const libLogoPreview = document.getElementById("libLogoPreview");

const formTituloBr = document.getElementById("formTituloBr");
const formTituloCopa = document.getElementById("formTituloCopa");
const formTituloLib = document.getElementById("formTituloLib");
const tituloBrTeam = document.getElementById("tituloBrTeam");
const tituloBrSeason = document.getElementById("tituloBrSeason");
const tituloCopaTeam = document.getElementById("tituloCopaTeam");
const tituloCopaSeason = document.getElementById("tituloCopaSeason");
const tituloLibTeam = document.getElementById("tituloLibTeam");
const tituloLibSeason = document.getElementById("tituloLibSeason");
const btnTituloBrAtual = document.getElementById("btnTituloBrAtual");
const btnTituloCopaAtual = document.getElementById("btnTituloCopaAtual");
const btnTituloLibAtual = document.getElementById("btnTituloLibAtual");
const listaTituloBr = document.getElementById("listaTituloBr");
const listaTituloCopa = document.getElementById("listaTituloCopa");
const listaTituloLib = document.getElementById("listaTituloLib");
const loginOverlay = document.getElementById("loginOverlay");
const loginForm = document.getElementById("loginForm");
const loginUsuario = document.getElementById("loginUsuario");
const loginSenha = document.getElementById("loginSenha");
const loginErro = document.getElementById("loginErro");
let transferTickerInterval = null;

setupAuth();
setupTabs();
setupForms();
syncPlayerStatsFromMatchEvents();
render();
startTransferWindowTicker();

function setupAuth() {
  if (!loginOverlay || !loginForm) return;

  const session = getAuthSession();
  if (session.isAuthenticated) {
    unlockApp(session.role);
  } else {
    lockApp();
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const usuario = String(loginUsuario?.value || "").trim().toLowerCase();
    const senha = String(loginSenha?.value || "").trim();

    if (usuario === AUTH_ADMIN_LOGIN && senha === AUTH_ADMIN_PASSWORD) {
      setAuthSession(true, ROLE_ADMIN);
      unlockApp(ROLE_ADMIN);
      loginForm.reset();
      return;
    }

    if (usuario === AUTH_CAPTAIN_LOGIN && senha === AUTH_CAPTAIN_PASSWORD) {
      setAuthSession(true, ROLE_CAPTAIN);
      unlockApp(ROLE_CAPTAIN);
      loginForm.reset();
      return;
    }

    if (loginErro) loginErro.textContent = "Login ou senha invalidos.";
  });
}

function lockApp() {
  document.body.classList.add("login-locked");
  document.body.dataset.userRole = "";
  loginOverlay.hidden = false;
  if (loginErro) loginErro.textContent = "";
}

function unlockApp(role = ROLE_ADMIN) {
  document.body.classList.remove("login-locked");
  document.body.dataset.userRole = role;
  loginOverlay.hidden = true;
  if (loginErro) loginErro.textContent = "";
  applyAccessControl();
}

function getAuthSession() {
  try {
    const isAuthenticated = sessionStorage.getItem(AUTH_STORAGE_KEY) === "ok";
    const role = sessionStorage.getItem(AUTH_ROLE_KEY) || ROLE_ADMIN;
    return {
      isAuthenticated,
      role: role === ROLE_CAPTAIN ? ROLE_CAPTAIN : ROLE_ADMIN
    };
  } catch {
    return {
      isAuthenticated: authFallback,
      role: authFallbackRole
    };
  }
}

function setAuthSession(isAuthenticated, role = ROLE_ADMIN) {
  authFallback = Boolean(isAuthenticated);
  authFallbackRole = role === ROLE_CAPTAIN ? ROLE_CAPTAIN : ROLE_ADMIN;
  try {
    if (isAuthenticated) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, "ok");
      sessionStorage.setItem(AUTH_ROLE_KEY, authFallbackRole);
    } else {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_ROLE_KEY);
    }
  } catch {
    // Ignore storage errors (ex.: bloqueio de storage em file://)
  }
}

function getCurrentRole() {
  const role = document.body.dataset.userRole || ROLE_ADMIN;
  return role === ROLE_CAPTAIN ? ROLE_CAPTAIN : ROLE_ADMIN;
}

function isReadOnlyRole() {
  return getCurrentRole() === ROLE_CAPTAIN;
}

function applyAccessControl() {
  const role = getCurrentRole();
  const allowedTabsByRole = {
    [ROLE_ADMIN]: new Set(["visao", "times", "brasileirao", "copa", "libertadores", "titulos", "config"]),
    [ROLE_CAPTAIN]: new Set(["visao", "brasileirao", "copa", "libertadores"])
  };
  const allowedTabs = allowedTabsByRole[role] || allowedTabsByRole[ROLE_ADMIN];

  tabs.forEach((tab) => {
    const isAllowed = allowedTabs.has(tab.dataset.aba);
    tab.hidden = !isAllowed;
    tab.disabled = !isAllowed;
  });

  const activePanel = document.querySelector(".painel.ativo");
  const activePanelId = activePanel?.id || "";
  if (!allowedTabs.has(activePanelId)) {
    const firstAllowed = [...tabs].find((tab) => allowedTabs.has(tab.dataset.aba));
    if (firstAllowed) {
      tabs.forEach((btn) => btn.classList.remove("ativa"));
      panels.forEach((panel) => panel.classList.remove("ativo"));
      firstAllowed.classList.add("ativa");
      const panel = document.getElementById(firstAllowed.dataset.aba);
      if (panel) panel.classList.add("ativo");
    }
  }

  const main = document.querySelector("main");
  if (!main) return;
  const isReadOnly = isReadOnlyRole();
  main.classList.toggle("readonly-mode", isReadOnly);
  const controls = main.querySelectorAll("input, select, textarea, button");
  controls.forEach((control) => {
    control.disabled = isReadOnly;
  });
}

function setupTabs() {
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((btn) => btn.classList.remove("ativa"));
      panels.forEach((panel) => panel.classList.remove("ativo"));
      tab.classList.add("ativa");
      document.getElementById(tab.dataset.aba).classList.add("ativo");
    });
  });
}

function setupForms() {
  formTime.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nomeTime = document.getElementById("nomeTime").value.trim();
    const siglaTime = document.getElementById("siglaTime").value.trim();
    const tecnicoTime = document.getElementById("tecnicoTime").value.trim();
    const estadioTime = document.getElementById("estadioTime").value.trim();
    const logoFile = document.getElementById("logoTime").files[0];

    if (!nomeTime) return;

    const logoBase64 = logoFile ? await fileToBase64(logoFile) : "";

    state.teams.push({
      id: generateId(),
      name: nomeTime,
      shortName: siglaTime,
      coach: tecnicoTime,
      stadium: estadioTime,
      logo: logoBase64,
      players: []
    });

    formTime.reset();
    saveAndRender();
  });

  formLiga.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nomeLiga = nomeLigaInput.value.trim();
    const dataInicio = dataTransferenciasInicioInput.value;
    const dataFim = dataTransferenciasFimInput.value;
    const logoLigaFile = logoLigaInput.files[0];

    if (dataInicio && dataFim && dataFim < dataInicio) {
      window.alert("A data de fim da janela deve ser igual ou maior que a data de inicio.");
      return;
    }

    if (nomeLiga) state.leagueName = nomeLiga;
    state.transferWindowStart = dataInicio;
    state.transferWindowEnd = dataFim;
    state.transferOpenDate = dataInicio;
    if (logoLigaFile) state.leagueLogo = await fileToBase64(logoLigaFile);

    saveAndRender();
    formLiga.reset();
  });

  btnResetCompeticoes.addEventListener("click", () => {
    const ok = window.confirm(
      "Deseja resetar somente as competicoes? Isso vai apagar partidas, tabelas, grupos e mata-mata."
    );
    if (!ok) return;
    state.competitions = structuredClone(initialData.competitions);
    saveAndRender();
  });

  btnExportarBackup.addEventListener("click", () => {
    exportBackupFile();
  });

  btnImportarBackup.addEventListener("click", () => {
    inputImportarBackup.click();
  });

  inputImportarBackup.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const merged = sanitizeImportedState(parsed);
      state = merged;
      saveAndRender();
      window.alert("Backup importado com sucesso.");
    } catch {
      window.alert("Arquivo de backup invalido.");
    } finally {
      inputImportarBackup.value = "";
    }
  });

  brLogoInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    state.competitions.brasileirao.logo = await fileToBase64(file);
    saveAndRender();
    brLogoInput.value = "";
  });

  copaLogoInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    state.competitions.copa.logo = await fileToBase64(file);
    saveAndRender();
    copaLogoInput.value = "";
  });

  libLogoInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    state.competitions.libertadores.logo = await fileToBase64(file);
    saveAndRender();
    libLogoInput.value = "";
  });

  btnBrGerar.addEventListener("click", () => {
    if (state.teams.length !== 10) {
      window.alert("O Brasileirao desta federacao exige exatamente 10 times para gerar 9 rodadas.");
      return;
    }
    state.competitions.brasileirao.turns = 1;
    state.competitions.brasileirao.matches = generateRoundRobinMatches(
      state.teams.map((team) => team.id),
      1
    );
    saveAndRender();
  });

  formBrManual.addEventListener("submit", (event) => {
    event.preventDefault();
    const homeId = brHome.value;
    const awayId = brAway.value;
    if (!homeId || !awayId || homeId === awayId) {
      window.alert("Selecione times diferentes.");
      return;
    }
    const rodada = clamp(Number(brRound.value || 1), 1, 9);
    state.competitions.brasileirao.matches.push({
      id: generateId(),
      competition: "brasileirao",
      round: rodada,
      homeId,
      awayId,
      date: brDate.value || "",
      homeGoals: null,
      awayGoals: null,
      goals: []
    });
    saveAndRender();
    formBrManual.reset();
    brRound.value = "1";
  });

  btnCopaGerarTop4.addEventListener("click", () => {
    const top4 = getBrasileiraoTopN(4);
    if (top4.length < 4) {
      window.alert("Brasileirao precisa ter classificacao com pelo menos 4 times.");
      return;
    }
    state.competitions.copa.stages = buildCopaStages(top4[0], top4[1], top4[2], top4[3]);
    saveAndRender();
  });

  formCopaManual.addEventListener("submit", (event) => {
    event.preventDefault();
    const ids = [copaS1A.value, copaS1B.value, copaS2A.value, copaS2B.value];
    if (ids.some((id) => !id)) {
      window.alert("Selecione os 4 times.");
      return;
    }
    if (new Set(ids).size !== 4) {
      window.alert("Os times devem ser diferentes.");
      return;
    }
    state.competitions.copa.stages = buildCopaStages(ids[0], ids[1], ids[2], ids[3]);
    saveAndRender();
  });

  formLibConfig.addEventListener("submit", (event) => {
    event.preventDefault();
    state.competitions.libertadores.config.groupCount = clamp(
      Number(libGroupCount.value || 2),
      2,
      8
    );
    state.competitions.libertadores.config.teamsPerGroup = clamp(
      Number(libTeamsPerGroup.value || 5),
      2,
      12
    );
    state.competitions.libertadores.config.groupRounds = clamp(
      Number(libGroupRounds.value || 1),
      1,
      2
    );
    state.competitions.libertadores.config.qualifiersPerGroup = clamp(
      Number(libQualifiers.value || 2),
      1,
      8
    );
    resetLibStructure();
    saveAndRender();
  });

  btnLibGerarAuto.addEventListener("click", () => {
    const config = state.competitions.libertadores.config;
    const needed = config.groupCount * config.teamsPerGroup;
    if (state.teams.length < needed) {
      window.alert(`Voce precisa de ${needed} times cadastrados para montar os grupos automaticos.`);
      return;
    }

    const shuffled = shuffleArray(state.teams.map((team) => team.id));
    const selected = shuffled.slice(0, needed);
    const groups = [];
    for (let i = 0; i < config.groupCount; i += 1) {
      groups.push({
        id: `G${i + 1}`,
        name: `Grupo ${String.fromCharCode(65 + i)}`,
        teamIds: selected.slice(i * config.teamsPerGroup, (i + 1) * config.teamsPerGroup)
      });
    }
    state.competitions.libertadores.groups = groups;
    state.competitions.libertadores.matches = generateLibGroupMatches(groups, config.groupRounds);
    state.competitions.libertadores.stages = [];
    saveAndRender();
  });

  formLibAssign.addEventListener("submit", (event) => {
    event.preventDefault();
    const teamId = libAssignTeam.value;
    const groupId = libAssignGroup.value;
    if (!teamId || !groupId) return;
    assignTeamToLibGroup(teamId, groupId);
    saveAndRender();
  });

  btnLibGerarMataMata.addEventListener("click", () => {
    const stages = buildLibKnockoutFromGroups();
    if (!stages.length) return;
    state.competitions.libertadores.stages = stages;
    saveAndRender();
  });

  formTituloBr.addEventListener("submit", (event) => {
    event.preventDefault();
    registerTitle("brasileirao", tituloBrTeam.value, tituloBrSeason.value);
  });

  formTituloCopa.addEventListener("submit", (event) => {
    event.preventDefault();
    registerTitle("copa", tituloCopaTeam.value, tituloCopaSeason.value);
  });

  formTituloLib.addEventListener("submit", (event) => {
    event.preventDefault();
    registerTitle("libertadores", tituloLibTeam.value, tituloLibSeason.value);
  });

  btnTituloBrAtual.addEventListener("click", () => {
    const championId = getBrasileiraoChampion();
    if (!championId) {
      window.alert("Ainda nao ha campeao definido no Brasileirao.");
      return;
    }
    registerTitle("brasileirao", championId, getCurrentSeason(), true);
  });

  btnTituloCopaAtual.addEventListener("click", () => {
    const championId = getChampion(state.competitions.copa.stages || []);
    if (!championId) {
      window.alert("Ainda nao ha campeao definido na Copa do Brasil.");
      return;
    }
    registerTitle("copa", championId, getCurrentSeason(), true);
  });

  btnTituloLibAtual.addEventListener("click", () => {
    const championId = getChampion(state.competitions.libertadores.stages || []);
    if (!championId) {
      window.alert("Ainda nao ha campeao definido na Libertadores.");
      return;
    }
    registerTitle("libertadores", championId, getCurrentSeason(), true);
  });

  btnEncerrarTemporada.addEventListener("click", () => {
    const seasonLabel = String(seasonLabelInput.value || state.season.currentLabel || "").trim();
    if (!seasonLabel) {
      window.alert("Informe o nome da temporada atual.");
      return;
    }
    const ok = window.confirm(
      "Encerrar temporada atual? Isso vai salvar historico e limpar somente as competicoes para iniciar a proxima."
    );
    if (!ok) return;
    closeCurrentSeasonAndStartNext(seasonLabel);
  });
}

function render() {
  document.title = state.leagueName;
  document.querySelector("h1").textContent = state.leagueName;

  nomeLigaInput.value = state.leagueName;
  dataTransferenciasInicioInput.value = state.transferWindowStart || state.transferOpenDate || "";
  dataTransferenciasFimInput.value = state.transferWindowEnd || "";

  if (state.leagueLogo) {
    ligaLogoPreview.src = state.leagueLogo;
    ligaLogoPreview.style.display = "block";
  } else {
    ligaLogoPreview.style.display = "none";
  }

  renderTransferWindowWidgets();
  totalTimes.textContent = String(state.teams.length);
  totalJogadores.textContent = String(
    state.teams.reduce((acc, team) => acc + team.players.length, 0)
  );
  renderVisaoGeralListas();
  renderSeasonOverview();
  renderCompetitionLogos();

  renderTeamOptionsInSelects();
  renderTeams();
  renderBrasileirao();
  renderCopa();
  renderLibertadores();
  renderTitulos();
  applyAccessControl();
}

function startTransferWindowTicker() {
  if (transferTickerInterval) clearInterval(transferTickerInterval);
  transferTickerInterval = window.setInterval(() => {
    renderTransferWindowWidgets();
  }, 1000);
}

function renderTransferWindowWidgets() {
  const transferWindowInfo = getTransferWindowInfo(
    state.transferWindowStart || state.transferOpenDate || "",
    state.transferWindowEnd || ""
  );
  statusTransferencias.textContent = `${transferWindowInfo.statusLabel} (${transferWindowInfo.dateLabel})`;
  dataAberturaResumo.textContent = transferWindowInfo.dateLabel;
  statusJanelaResumo.textContent = transferWindowInfo.statusLabel;
  timerTransferenciasTopo.textContent = `Timer: ${transferWindowInfo.timerLabel}`;
  timerJanelaResumo.textContent = transferWindowInfo.timerLabel;
}

function renderCompetitionLogos() {
  renderLogoPreview(brLogoPreview, state.competitions.brasileirao.logo);
  renderLogoPreview(copaLogoPreview, state.competitions.copa.logo);
  renderLogoPreview(libLogoPreview, state.competitions.libertadores.logo);
}

function renderLogoPreview(element, logoBase64) {
  if (logoBase64) {
    element.src = logoBase64;
    element.style.display = "block";
  } else {
    element.src = "";
    element.style.display = "none";
  }
}

function renderVisaoGeralListas() {
  if (!state.teams.length) {
    visaoListaTimes.innerHTML = "<p class='hint'>Nenhum time cadastrado.</p>";
  } else {
    visaoListaTimes.innerHTML = `
      <div class="visao-logos-times">
        ${state.teams
          .map((team) => {
            const safeName = escapeHtml(team.name);
            if (team.logo) {
              return `<img class="logo-visao-time" src="${team.logo}" alt="Logo do ${safeName}" title="${safeName}">`;
            }
            return `<div class="logo-visao-time logo-visao-vazia" title="${safeName}" aria-label="Sem logo para ${safeName}">?</div>`;
          })
          .join("")}
      </div>
    `;
  }

  const comps = [
    {
      nome: "Brasileirao",
      ativo: state.competitions.brasileirao.matches.length > 0
    },
    {
      nome: "Copa do Brasil",
      ativo: (state.competitions.copa.stages || []).length > 0
    },
    {
      nome: "Libertadores",
      ativo:
        state.competitions.libertadores.matches.length > 0 ||
        state.competitions.libertadores.groups.length > 0 ||
        state.competitions.libertadores.stages.length > 0
    }
  ];

  visaoListaCompeticoes.innerHTML = `
    <ul>
      ${comps
        .map(
          (c) =>
            `<li>${escapeHtml(c.nome)} - <strong>${c.ativo ? "Cadastrada" : "Nao cadastrada"}</strong></li>`
        )
        .join("")}
    </ul>
  `;
}

function renderSeasonOverview() {
  seasonLabelInput.value = state.season.currentLabel || "Temporada 1";
  const artilheiros = computeCurrentSeasonTopScorers();
  if (!artilheiros.length) {
    visaoArtilheiros.innerHTML = "<p class='hint'>Nenhum gol registrado por jogador nesta temporada.</p>";
  } else {
    visaoArtilheiros.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Jogador</th>
              <th>Time</th>
              <th>Gols</th>
            </tr>
          </thead>
          <tbody>
            ${artilheiros.slice(0, 20).map((item, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${escapeHtml(item.playerName)}</td>
                <td>${escapeHtml(item.teamName)}</td>
                <td>${item.goals}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  const history = Array.isArray(state.season.history) ? state.season.history : [];
  if (!history.length) {
    visaoHistoricoTemporadas.innerHTML = "<p class='hint'>Nenhuma temporada encerrada ainda.</p>";
    return;
  }

  visaoHistoricoTemporadas.innerHTML = history
    .slice()
    .reverse()
    .map((season) => {
      const champBr = season.champions?.brasileirao ? getTeamNameById(season.champions.brasileirao) : "-";
      const champCopa = season.champions?.copa ? getTeamNameById(season.champions.copa) : "-";
      const champLib = season.champions?.libertadores ? getTeamNameById(season.champions.libertadores) : "-";
      const top = Array.isArray(season.topScorers) ? season.topScorers.slice(0, 5) : [];
      return `
        <div class="season-history-card">
          <strong>${escapeHtml(season.label || "Temporada")}</strong>
          <div class="season-meta">Encerrada em: ${season.finishedAt ? escapeHtml(formatDate(season.finishedAt.slice(0, 10))) : "-"}</div>
          <div>Campeoes: BR ${escapeHtml(champBr)} | Copa ${escapeHtml(champCopa)} | Lib ${escapeHtml(champLib)}</div>
          <div class="season-top">
            ${top.length
              ? top.map((t) => `<span class="titulo-chip">${escapeHtml(t.playerName)} (${t.goals})</span>`).join("")
              : "<span class='hint'>Sem artilheiros registrados</span>"}
          </div>
        </div>
      `;
    })
    .join("");
}

function computeCurrentSeasonTopScorers() {
  const goalsMap = new Map();
  const allMatches = [
    ...state.competitions.brasileirao.matches,
    ...state.competitions.libertadores.matches,
    ...collectKnockoutMatches(state.competitions.copa.stages),
    ...collectKnockoutMatches(state.competitions.libertadores.stages)
  ];

  allMatches.forEach((match) => {
    const goals = Array.isArray(match.goals) ? match.goals : [];
    goals.forEach((goal) => {
      if (!goal.playerId) return;
      const key = goal.playerId;
      goalsMap.set(key, (goalsMap.get(key) || 0) + 1);
    });
  });

  const ranking = [...goalsMap.entries()]
    .map(([playerId, goals]) => {
      const info = findPlayerInfoById(playerId);
      return {
        playerId,
        playerName: info?.playerName || "Jogador removido",
        teamName: info?.teamName || "Time removido",
        goals
      };
    })
    .sort((a, b) => b.goals - a.goals || a.playerName.localeCompare(b.playerName, "pt-BR"));

  return ranking;
}

function closeCurrentSeasonAndStartNext(label) {
  const seasonLabel = label || state.season.currentLabel || "Temporada";
  const topScorers = computeCurrentSeasonTopScorers();
  const seasonEntry = {
    id: generateId(),
    label: seasonLabel,
    finishedAt: new Date().toISOString(),
    champions: {
      brasileirao: getBrasileiraoChampion(),
      copa: getChampion(state.competitions.copa.stages || []),
      libertadores: getChampion(state.competitions.libertadores.stages || [])
    },
    topScorers: topScorers.slice(0, 30),
    competitionsSnapshot: structuredClone(state.competitions)
  };

  state.season.history = Array.isArray(state.season.history) ? state.season.history : [];
  state.season.history.push(seasonEntry);
  state.competitions = structuredClone(initialData.competitions);

  const nextNumber = extractSeasonNumber(state.season.currentLabel) + 1;
  state.season.currentLabel = `Temporada ${nextNumber}`;
  saveAndRender();
}

function extractSeasonNumber(label) {
  const match = String(label || "").match(/(\d+)/);
  if (!match) return 1;
  return Number(match[1]) || 1;
}

function collectKnockoutMatches(stages) {
  if (!Array.isArray(stages)) return [];
  return stages.flatMap((stage) => (Array.isArray(stage.matches) ? stage.matches : []));
}

function getAllMatchesForPlayerStats() {
  return [
    ...state.competitions.brasileirao.matches,
    ...state.competitions.libertadores.matches,
    ...collectKnockoutMatches(state.competitions.copa.stages),
    ...collectKnockoutMatches(state.competitions.libertadores.stages)
  ];
}

function syncPlayerStatsFromMatchEvents() {
  const goalsByPlayer = new Map();
  const assistsByPlayer = new Map();

  state.teams.forEach((team) => {
    team.players.forEach((player) => {
      goalsByPlayer.set(player.id, 0);
      assistsByPlayer.set(player.id, 0);
    });
  });

  getAllMatchesForPlayerStats().forEach((match) => {
    const goals = Array.isArray(match.goals) ? match.goals : [];
    goals.forEach((goal) => {
      if (goal.playerId && goalsByPlayer.has(goal.playerId)) {
        goalsByPlayer.set(goal.playerId, (goalsByPlayer.get(goal.playerId) || 0) + 1);
      }
      if (goal.assistPlayerId && assistsByPlayer.has(goal.assistPlayerId)) {
        assistsByPlayer.set(goal.assistPlayerId, (assistsByPlayer.get(goal.assistPlayerId) || 0) + 1);
      }
    });
  });

  state.teams.forEach((team) => {
    team.players.forEach((player) => {
      player.goals = goalsByPlayer.get(player.id) || 0;
      player.assists = assistsByPlayer.get(player.id) || 0;
    });
  });
}

function findPlayerInfoById(playerId) {
  for (const team of state.teams) {
    const player = (team.players || []).find((p) => p.id === playerId);
    if (player) {
      return {
        playerName: player.name,
        teamName: team.name
      };
    }
  }
  return null;
}

function renderTeamOptionsInSelects() {
  const options = buildTeamOptionsHtml();
  brHome.innerHTML = `<option value="">Selecione</option>${options}`;
  brAway.innerHTML = `<option value="">Selecione</option>${options}`;
  copaS1A.innerHTML = `<option value="">Selecione</option>${options}`;
  copaS1B.innerHTML = `<option value="">Selecione</option>${options}`;
  copaS2A.innerHTML = `<option value="">Selecione</option>${options}`;
  copaS2B.innerHTML = `<option value="">Selecione</option>${options}`;
  libAssignTeam.innerHTML = `<option value="">Selecione</option>${options}`;
  tituloBrTeam.innerHTML = `<option value="">Selecione</option>${options}`;
  tituloCopaTeam.innerHTML = `<option value="">Selecione</option>${options}`;
  tituloLibTeam.innerHTML = `<option value="">Selecione</option>${options}`;

  const groupCount = state.competitions.libertadores.config.groupCount;
  const groupOptions = Array.from({ length: groupCount }, (_, idx) => {
    const id = `G${idx + 1}`;
    return `<option value="${id}">Grupo ${String.fromCharCode(65 + idx)}</option>`;
  }).join("");
  libAssignGroup.innerHTML = `<option value="">Selecione</option>${groupOptions}`;
}

function renderTeams() {
  if (!state.teams.length) {
    listaTimes.innerHTML = "<p class='hint'>Nenhum time cadastrado ainda.</p>";
    return;
  }

  listaTimes.innerHTML = state.teams.map(renderTeamCard).join("");

  listaTimes.querySelectorAll("form[data-action='add-player']").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const teamId = form.dataset.teamId;
      const formData = new FormData(form);
      const playerName = String(formData.get("playerName") || "").trim();
      const position = String(formData.get("position") || "").trim();
      const shirtNumber = Number(formData.get("shirtNumber") || 0);
      const available = formData.get("available") === "true";

      if (!playerName || !position || !shirtNumber) return;

      const team = state.teams.find((item) => item.id === teamId);
      if (!team) return;
      team.players.push({
        id: generateId(),
        name: playerName,
        position,
        shirtNumber,
        goals: 0,
        assists: 0,
        available
      });
      saveAndRender();
    });
  });

  listaTimes.querySelectorAll("button[data-action='delete-team']").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const teamId = event.target.dataset.teamId;
      state.teams = state.teams.filter((team) => team.id !== teamId);
      saveAndRender();
    });
  });

  listaTimes.querySelectorAll("button[data-action='edit-team']").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const teamId = event.target.dataset.teamId;
      const team = state.teams.find((item) => item.id === teamId);
      if (!team) return;
      editTeamData(team);
    });
  });

  listaTimes.querySelectorAll("button[data-action='toggle-player']").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const teamId = event.target.dataset.teamId;
      const playerId = event.target.dataset.playerId;
      const team = state.teams.find((item) => item.id === teamId);
      if (!team) return;
      const player = team.players.find((item) => item.id === playerId);
      if (!player) return;
      player.available = !player.available;
      saveAndRender();
    });
  });

  listaTimes.querySelectorAll("button[data-action='delete-player']").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const teamId = event.target.dataset.teamId;
      const playerId = event.target.dataset.playerId;
      const team = state.teams.find((item) => item.id === teamId);
      if (!team) return;
      team.players = team.players.filter((player) => player.id !== playerId);
      saveAndRender();
    });
  });

  listaTimes.querySelectorAll("button[data-action='edit-player']").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const teamId = event.target.dataset.teamId;
      const playerId = event.target.dataset.playerId;
      const team = state.teams.find((item) => item.id === teamId);
      if (!team) return;
      const player = team.players.find((item) => item.id === playerId);
      if (!player) return;
      editPlayerData(player);
    });
  });
}

function renderBrasileirao() {
  const matches = state.competitions.brasileirao.matches;

  if (!matches.length) {
    brTabela.innerHTML = "<p class='hint'>Sem partidas geradas.</p>";
    brPartidas.innerHTML = "<p class='hint'>Gere partidas aleatorias ou adicione manualmente.</p>";
    return;
  }

  const standings = computeStandings(matches);
  brTabela.innerHTML = renderStandingsTable(standings);
  brPartidas.innerHTML = renderMatchesByRound(matches, "br");
  bindMatchResultActions(brPartidas, "br");
}

function renderCopa() {
  const stages = state.competitions.copa.stages || [];
  if (!stages.length) {
    copaKnockout.innerHTML = "<p class='hint'>Semifinais ainda nao definidas.</p>";
    return;
  }

  updateKnockoutProgress(stages);
  const champion = getChampion(stages);
  const championHtml = champion
    ? `<p><strong>Campeao:</strong> ${escapeHtml(getTeamNameById(champion))}</p>`
    : "";
  copaKnockout.innerHTML = championHtml + renderKnockoutStages(stages, "copa");
  bindKnockoutActions(copaKnockout, "copa");
}

function renderLibertadores() {
  const config = state.competitions.libertadores.config;
  libGroupCount.value = String(config.groupCount);
  libTeamsPerGroup.value = String(config.teamsPerGroup);
  libGroupRounds.value = String(config.groupRounds);
  libQualifiers.value = String(config.qualifiersPerGroup);

  const groups = state.competitions.libertadores.groups;
  if (!groups.length) {
    libGroups.innerHTML = "<p class='hint'>Sem grupos definidos.</p>";
  } else {
    libGroups.innerHTML = groups
      .map((group) => renderLibGroupBlock(group))
      .join("");
  }

  const matches = state.competitions.libertadores.matches;
  if (!matches.length) {
    libMatches.innerHTML = "<p class='hint'>Sem partidas da fase de grupos.</p>";
  } else {
    libMatches.innerHTML = renderLibMatches(matches);
    bindMatchResultActions(libMatches, "lib");
  }

  const stages = state.competitions.libertadores.stages || [];
  if (!stages.length) {
    libKnockout.innerHTML = "<p class='hint'>Mata-mata ainda nao gerado.</p>";
  } else {
    updateKnockoutProgress(stages);
    const champion = getChampion(stages);
    const championHtml = champion
      ? `<p><strong>Campeao:</strong> ${escapeHtml(getTeamNameById(champion))}</p>`
      : "";
    libKnockout.innerHTML = championHtml + renderKnockoutStages(stages, "lib");
    bindKnockoutActions(libKnockout, "lib");
  }
}

function renderTitulos() {
  tituloBrSeason.value = tituloBrSeason.value || getCurrentSeason();
  tituloCopaSeason.value = tituloCopaSeason.value || getCurrentSeason();
  tituloLibSeason.value = tituloLibSeason.value || getCurrentSeason();

  listaTituloBr.innerHTML = renderTitlesList("brasileirao");
  listaTituloCopa.innerHTML = renderTitlesList("copa");
  listaTituloLib.innerHTML = renderTitlesList("libertadores");

  bindTitleDeleteActions(listaTituloBr, "brasileirao");
  bindTitleDeleteActions(listaTituloCopa, "copa");
  bindTitleDeleteActions(listaTituloLib, "libertadores");
}

function renderTitlesList(key) {
  const titles = state.titles[key] || [];
  if (!titles.length) {
    return "<p class='hint'>Nenhum titulo registrado.</p>";
  }

  const withCount = new Map();
  titles.forEach((entry) => {
    withCount.set(entry.teamId, (withCount.get(entry.teamId) || 0) + 1);
  });
  const ranking = [...withCount.entries()]
    .sort((a, b) => b[1] - a[1] || getTeamNameById(a[0]).localeCompare(getTeamNameById(b[0]), "pt-BR"))
    .map(([teamId, total]) => `<span class="titulo-chip">${escapeHtml(getTeamNameById(teamId))}: ${total}</span>`)
    .join("");

  return `
    <div class="titulo-ranking">${ranking}</div>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Temporada</th>
            <th>Campeao</th>
            <th>Registro</th>
            <th>Acao</th>
          </tr>
        </thead>
        <tbody>
          ${titles
            .slice()
            .sort((a, b) => String(b.season).localeCompare(String(a.season), "pt-BR"))
            .map((entry) => `
              <tr>
                <td>${escapeHtml(entry.season)}</td>
                <td>${escapeHtml(getTeamNameById(entry.teamId))}</td>
                <td>${entry.createdAt ? escapeHtml(formatDate(entry.createdAt.slice(0, 10))) : "-"}</td>
                <td>
                  <button class="btn-mini btn-del" type="button" data-action="del-title" data-id="${entry.id}">Excluir</button>
                </td>
              </tr>
            `)
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function bindTitleDeleteActions(container, key) {
  container.querySelectorAll("button[data-action='del-title']").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      state.titles[key] = (state.titles[key] || []).filter((entry) => entry.id !== id);
      saveAndRender();
    });
  });
}

function registerTitle(key, teamId, season, silent = false) {
  const cleanedTeamId = String(teamId || "").trim();
  const cleanedSeason = String(season || "").trim();
  if (!cleanedTeamId || !cleanedSeason) {
    if (!silent) window.alert("Informe time e temporada.");
    return;
  }
  if (!state.teams.some((team) => team.id === cleanedTeamId)) {
    if (!silent) window.alert("Time invalido.");
    return;
  }

  state.titles[key] = state.titles[key] || [];
  const alreadyExists = state.titles[key].some(
    (entry) => entry.teamId === cleanedTeamId && entry.season === cleanedSeason
  );
  if (alreadyExists) {
    if (!silent) window.alert("Este titulo ja foi registrado para essa temporada.");
    return;
  }

  state.titles[key].push({
    id: generateId(),
    teamId: cleanedTeamId,
    season: cleanedSeason,
    createdAt: new Date().toISOString()
  });

  if (key === "brasileirao") formTituloBr.reset();
  if (key === "copa") formTituloCopa.reset();
  if (key === "libertadores") formTituloLib.reset();
  saveAndRender();
}

function getCurrentSeason() {
  return String(new Date().getFullYear());
}

function getBrasileiraoChampion() {
  const standings = computeStandings(state.competitions.brasileirao.matches);
  if (!standings.length) return null;
  return standings[0].teamId;
}

function renderTeamCard(team) {
  const meta = buildTeamMeta(team);
  const playersTable = team.players.length
    ? `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Jogador</th>
              <th>Posicao</th>
              <th>Camisa</th>
              <th>Gols</th>
              <th>Assist.</th>
              <th>Status</th>
              <th>Acoes</th>
            </tr>
          </thead>
          <tbody>
            ${team.players.map((player) => renderPlayerRow(team.id, player)).join("")}
          </tbody>
        </table>
      </div>
    `
    : "<p class='hint'>Sem jogadores cadastrados.</p>";

  return `
    <article class="time-card">
      <div class="time-topo">
        <div class="time-dados">
          <img class="logo-time" src="${team.logo || ""}" alt="Logo do ${escapeHtml(team.name)}">
          <div>
            <strong>${escapeHtml(team.name)}</strong><br>
            <small>${team.players.length} jogador(es)</small>
            ${meta}
          </div>
        </div>
        <div class="acoes-time">
          <button class="btn-mini" data-action="edit-team" data-team-id="${team.id}" type="button">Editar Time</button>
          <button class="btn-del" data-action="delete-team" data-team-id="${team.id}" type="button">Excluir Time</button>
        </div>
      </div>
      <form class="jogador-form" data-action="add-player" data-team-id="${team.id}">
        <h4>Cadastro de Jogador</h4>
        <div class="linha-campos">
          <div class="campo">
            <label>Nome</label>
            <input type="text" name="playerName" required>
          </div>
          <div class="campo">
            <label>Posicao</label>
            <select name="position" required>
              <option value="">Selecione</option>
              <option>Goleiro</option>
              <option>Zagueiro</option>
              <option>Lateral</option>
              <option>Volante</option>
              <option>Meia</option>
              <option>Ponta</option>
              <option>Atacante</option>
            </select>
          </div>
          <div class="campo">
            <label>N da camisa</label>
            <input type="number" name="shirtNumber" min="1" max="99" required>
          </div>
        </div>
        <div class="linha-campos">
          <div class="campo">
            <label>Liberado para jogo</label>
            <select name="available" required>
              <option value="true">Sim</option>
              <option value="false">Nao</option>
            </select>
          </div>
        </div>
        <button type="submit">Adicionar Jogador</button>
      </form>
      ${playersTable}
    </article>
  `;
}

function renderPlayerRow(teamId, player) {
  const statusClass = player.available ? "status-on" : "status-off";
  const statusText = player.available ? "Liberado" : "Nao liberado";
  const toggleText = player.available ? "Bloquear" : "Liberar";
  return `
    <tr>
      <td>${escapeHtml(player.name)}</td>
      <td>${escapeHtml(player.position)}</td>
      <td>${player.shirtNumber}</td>
      <td>${player.goals}</td>
      <td>${player.assists}</td>
      <td><span class="status-pill ${statusClass}">${statusText}</span></td>
      <td>
        <button class="btn-mini" type="button" data-action="edit-player" data-team-id="${teamId}" data-player-id="${player.id}">Editar</button>
        <button class="btn-mini" type="button" data-action="toggle-player" data-team-id="${teamId}" data-player-id="${player.id}">${toggleText}</button>
        <button class="btn-mini btn-del" type="button" data-action="delete-player" data-team-id="${teamId}" data-player-id="${player.id}">Excluir</button>
      </td>
    </tr>
  `;
}

function editTeamData(team) {
  const name = window.prompt("Nome do time:", team.name || "");
  if (name === null) return;
  const cleanedName = String(name).trim();
  if (!cleanedName) {
    window.alert("Nome do time nao pode ficar vazio.");
    return;
  }

  const shortName = window.prompt("Sigla do time:", team.shortName || "");
  if (shortName === null) return;
  const coach = window.prompt("Tecnico:", team.coach || "");
  if (coach === null) return;
  const stadium = window.prompt("Estadio:", team.stadium || "");
  if (stadium === null) return;

  team.name = cleanedName;
  team.shortName = String(shortName).trim().slice(0, 5);
  team.coach = String(coach).trim();
  team.stadium = String(stadium).trim();
  saveAndRender();
}

function editPlayerData(player) {
  const name = window.prompt("Nome do jogador:", player.name || "");
  if (name === null) return;
  const cleanedName = String(name).trim();
  if (!cleanedName) {
    window.alert("Nome do jogador nao pode ficar vazio.");
    return;
  }

  const position = window.prompt(
    "Posicao (Goleiro, Zagueiro, Lateral, Volante, Meia, Ponta ou Atacante):",
    player.position || ""
  );
  if (position === null) return;
  const cleanedPosition = String(position).trim();
  if (!cleanedPosition) {
    window.alert("Posicao nao pode ficar vazia.");
    return;
  }

  const shirtNumberRaw = window.prompt("Numero da camisa (1-99):", String(player.shirtNumber ?? ""));
  if (shirtNumberRaw === null) return;
  const parsedShirtNumber = Number(shirtNumberRaw);
  if (!Number.isFinite(parsedShirtNumber) || parsedShirtNumber < 1 || parsedShirtNumber > 99) {
    window.alert("Numero da camisa invalido.");
    return;
  }

  const availableRaw = window.prompt(
    "Liberado para jogo? (sim/nao):",
    player.available ? "sim" : "nao"
  );
  if (availableRaw === null) return;
  const availableLabel = String(availableRaw).trim().toLowerCase();
  if (!["sim", "s", "nao", "n"].includes(availableLabel)) {
    window.alert("Resposta invalida. Use sim ou nao.");
    return;
  }

  player.name = cleanedName;
  player.position = cleanedPosition;
  player.shirtNumber = Math.round(parsedShirtNumber);
  player.available = availableLabel === "sim" || availableLabel === "s";
  saveAndRender();
}

function renderStandingsTable(standings) {
  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Time</th>
            <th>PTS</th>
            <th>J</th>
            <th>V</th>
            <th>E</th>
            <th>D</th>
            <th>GP</th>
            <th>GC</th>
            <th>SG</th>
          </tr>
        </thead>
        <tbody>
          ${standings.map((row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${escapeHtml(getTeamNameById(row.teamId))}</td>
              <td>${row.points}</td>
              <td>${row.played}</td>
              <td>${row.wins}</td>
              <td>${row.draws}</td>
              <td>${row.losses}</td>
              <td>${row.goalsFor}</td>
              <td>${row.goalsAgainst}</td>
              <td>${row.goalDiff}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderMatchesByRound(matches, prefix) {
  const grouped = new Map();
  matches.forEach((match) => {
    const key = Number(match.round || 1);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(match);
  });

  return [...grouped.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([round, roundMatches]) => `
      <div class="rodada-bloco">
        <h4>Rodada ${round}</h4>
        ${roundMatches.map((match) => renderMatchLine(match, prefix)).join("")}
      </div>
    `)
    .join("");
}

function renderMatchLine(match, prefix) {
  const home = getTeamNameById(match.homeId);
  const away = getTeamNameById(match.awayId);
  return `
    <div class="partida-completa">
      <div class="partida-linha">
        <div><strong>${escapeHtml(home)}</strong> x ${escapeHtml(away)}</div>
        <div class="partida-score">
          <input type="number" min="0" data-role="${prefix}-home" data-match-id="${match.id}" value="${match.homeGoals ?? ""}">
          <span>-</span>
          <input type="number" min="0" data-role="${prefix}-away" data-match-id="${match.id}" value="${match.awayGoals ?? ""}">
        </div>
        <div>${match.date ? `Data: ${formatDate(match.date)}` : ""}</div>
        <div class="acoes-linha">
          <button class="btn-mini" type="button" data-action="${prefix}-save" data-match-id="${match.id}">Salvar</button>
          <button class="btn-mini btn-del" type="button" data-action="${prefix}-clear" data-match-id="${match.id}">Limpar</button>
        </div>
      </div>
      ${renderGoalManager(match, "league", prefix)}
    </div>
  `;
}

function renderKnockoutStages(stages, prefix) {
  return stages
    .map((stage, stageIndex) => `
      <div class="knockout-stage">
        <h4>${escapeHtml(stage.name)}</h4>
        ${stage.matches.length
          ? stage.matches.map((match) => renderKnockoutMatchLine(match, prefix, stageIndex)).join("")
          : "<p class='hint'>Aguardando definicao dos classificados.</p>"}
      </div>
    `)
    .join("");
}

function renderKnockoutMatchLine(match, prefix, stageIndex) {
  const home = getTeamNameById(match.homeId);
  const away = getTeamNameById(match.awayId);
  const winner = match.winnerId ? `Vencedor: ${escapeHtml(getTeamNameById(match.winnerId))}` : "";
  return `
    <div class="partida-completa">
      <div class="partida-linha">
        <div><strong>${escapeHtml(home)}</strong> x ${escapeHtml(away)}</div>
        <div class="partida-score">
          <input type="number" min="0" data-role="${prefix}-ko-home" data-match-id="${match.id}" value="${match.homeGoals ?? ""}">
          <span>-</span>
          <input type="number" min="0" data-role="${prefix}-ko-away" data-match-id="${match.id}" value="${match.awayGoals ?? ""}">
        </div>
        <div>${winner}</div>
        <div class="acoes-linha">
          <button class="btn-mini" type="button" data-action="${prefix}-ko-save" data-stage-index="${stageIndex}" data-match-id="${match.id}">Salvar</button>
          <button class="btn-mini btn-del" type="button" data-action="${prefix}-ko-clear" data-stage-index="${stageIndex}" data-match-id="${match.id}">Limpar</button>
        </div>
      </div>
      ${renderGoalManager(match, "knockout", prefix, stageIndex)}
    </div>
  `;
}

function renderGoalManager(match, scope, prefix, stageIndex = "") {
  const goals = Array.isArray(match.goals) ? match.goals : [];
  const teamOptions = `
    <option value="${match.homeId}">${escapeHtml(getTeamNameById(match.homeId))}</option>
    <option value="${match.awayId}">${escapeHtml(getTeamNameById(match.awayId))}</option>
  `;

  const scorerOptions = buildPlayerOptionsForTeams([match.homeId, match.awayId], true);
  const listHtml = goals.length
    ? `
      <ul class="goal-list">
        ${goals.map((goal) => `
          <li>
            ${escapeHtml(getTeamNameById(goal.teamId))} - Gol: <strong>${escapeHtml(getPlayerNameById(goal.playerId))}</strong>
            ${goal.assistPlayerId ? ` | Assist: ${escapeHtml(getPlayerNameById(goal.assistPlayerId))}` : ""}
            <button class="btn-mini btn-del" type="button" data-action="del-goal-${scope}" data-prefix="${prefix}" data-stage-index="${stageIndex}" data-match-id="${match.id}" data-goal-id="${goal.id}">Excluir</button>
          </li>
        `).join("")}
      </ul>
    `
    : "<p class='hint'>Sem gols registrados por jogador.</p>";

  return `
    <details class="goal-manager">
      <summary>Registrar gols e assistencias</summary>
      <form class="goal-form" data-action="add-goal-${scope}" data-prefix="${prefix}" data-stage-index="${stageIndex}" data-match-id="${match.id}">
        <div class="linha-campos">
          <div class="campo">
            <label>Time do gol</label>
            <select name="teamId">${teamOptions}</select>
          </div>
          <div class="campo">
            <label>Jogador do gol</label>
            <select name="scorerRef">${scorerOptions}</select>
          </div>
          <div class="campo">
            <label>Assistencia</label>
            <select name="assistRef">
              <option value="">Sem assistencia</option>
              ${scorerOptions}
            </select>
          </div>
        </div>
        <button class="btn-mini" type="submit">Adicionar Gol</button>
      </form>
      ${listHtml}
    </details>
  `;
}

function renderLibGroupBlock(group) {
  const config = state.competitions.libertadores.config;
  const groupMatches = state.competitions.libertadores.matches.filter((match) => match.groupId === group.id);
  const standings = computeStandings(groupMatches, group.teamIds);
  const spots = config.qualifiersPerGroup;

  return `
    <div class="rodada-bloco">
      <h4>${escapeHtml(group.name)}</h4>
      <p>${group.teamIds.map((id) => escapeHtml(getTeamNameById(id))).join(", ") || "Sem times"}</p>
      ${standings.length ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Time</th>
                <th>PTS</th>
                <th>J</th>
                <th>V</th>
                <th>E</th>
                <th>D</th>
                <th>SG</th>
              </tr>
            </thead>
            <tbody>
              ${standings.map((row, idx) => `
                <tr>
                  <td>${idx + 1}${idx < spots ? " (Q)" : ""}</td>
                  <td>${escapeHtml(getTeamNameById(row.teamId))}</td>
                  <td>${row.points}</td>
                  <td>${row.played}</td>
                  <td>${row.wins}</td>
                  <td>${row.draws}</td>
                  <td>${row.losses}</td>
                  <td>${row.goalDiff}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : "<p class='hint'>Sem tabela para este grupo.</p>"}
    </div>
  `;
}

function renderLibMatches(matches) {
  const groupByGroup = new Map();
  matches.forEach((match) => {
    const key = match.groupId;
    if (!groupByGroup.has(key)) groupByGroup.set(key, []);
    groupByGroup.get(key).push(match);
  });

  return [...groupByGroup.entries()]
    .map(([groupId, groupMatches]) => `
      <div class="rodada-bloco">
        <h4>${escapeHtml(getGroupName(groupId))}</h4>
        ${renderMatchesByRound(groupMatches, "lib")}
      </div>
    `)
    .join("");
}

function bindMatchResultActions(container, prefix) {
  container.querySelectorAll(`button[data-action='${prefix}-save']`).forEach((btn) => {
    btn.addEventListener("click", () => {
      const matchId = btn.dataset.matchId;
      const homeInput = container.querySelector(`input[data-role='${prefix}-home'][data-match-id='${matchId}']`);
      const awayInput = container.querySelector(`input[data-role='${prefix}-away'][data-match-id='${matchId}']`);
      const homeGoals = parseScore(homeInput.value);
      const awayGoals = parseScore(awayInput.value);
      if (homeGoals === null || awayGoals === null) return;
      const match = findLeagueMatchByPrefix(prefix, matchId);
      if (!match) return;
      if (Array.isArray(match.goals) && match.goals.length > 0) {
        const ok = window.confirm(
          "Este jogo tem gols por jogador registrados. Salvar placar manual vai limpar esses eventos. Continuar?"
        );
        if (!ok) return;
        match.goals = [];
      }
      match.homeGoals = homeGoals;
      match.awayGoals = awayGoals;
      saveAndRender();
    });
  });

  container.querySelectorAll(`button[data-action='${prefix}-clear']`).forEach((btn) => {
    btn.addEventListener("click", () => {
      const match = findLeagueMatchByPrefix(prefix, btn.dataset.matchId);
      if (!match) return;
      match.homeGoals = null;
      match.awayGoals = null;
      match.goals = [];
      saveAndRender();
    });
  });

  container.querySelectorAll("form[data-action='add-goal-league']").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const matchId = form.dataset.matchId;
      const match = findLeagueMatchByPrefix(prefix, matchId);
      if (!match) return;
      addGoalEventFromForm(match, form);
      saveAndRender();
    });
  });

  container.querySelectorAll("button[data-action='del-goal-league']").forEach((btn) => {
    btn.addEventListener("click", () => {
      const match = findLeagueMatchByPrefix(prefix, btn.dataset.matchId);
      if (!match || !Array.isArray(match.goals)) return;
      match.goals = match.goals.filter((goal) => goal.id !== btn.dataset.goalId);
      recalcMatchScoreFromGoals(match);
      saveAndRender();
    });
  });
}

function bindKnockoutActions(container, prefix) {
  container.querySelectorAll(`button[data-action='${prefix}-ko-save']`).forEach((btn) => {
    btn.addEventListener("click", () => {
      const stageIndex = Number(btn.dataset.stageIndex);
      const matchId = btn.dataset.matchId;
      const homeInput = container.querySelector(`input[data-role='${prefix}-ko-home'][data-match-id='${matchId}']`);
      const awayInput = container.querySelector(`input[data-role='${prefix}-ko-away'][data-match-id='${matchId}']`);
      const homeGoals = parseScore(homeInput.value);
      const awayGoals = parseScore(awayInput.value);
      if (homeGoals === null || awayGoals === null) return;
      if (homeGoals === awayGoals) {
        window.alert("No mata-mata nao pode empate. Defina um vencedor.");
        return;
      }

      const stages = prefix === "copa"
        ? state.competitions.copa.stages
        : state.competitions.libertadores.stages;
      const match = stages[stageIndex]?.matches.find((item) => item.id === matchId);
      if (!match) return;
      if (Array.isArray(match.goals) && match.goals.length > 0) {
        const ok = window.confirm(
          "Este jogo tem gols por jogador registrados. Salvar placar manual vai limpar esses eventos. Continuar?"
        );
        if (!ok) return;
        match.goals = [];
      }
      match.homeGoals = homeGoals;
      match.awayGoals = awayGoals;
      match.winnerId = homeGoals > awayGoals ? match.homeId : match.awayId;

      updateKnockoutProgress(stages);
      saveAndRender();
    });
  });

  container.querySelectorAll(`button[data-action='${prefix}-ko-clear']`).forEach((btn) => {
    btn.addEventListener("click", () => {
      const stageIndex = Number(btn.dataset.stageIndex);
      const matchId = btn.dataset.matchId;
      const stages = prefix === "copa"
        ? state.competitions.copa.stages
        : state.competitions.libertadores.stages;
      const match = stages[stageIndex]?.matches.find((item) => item.id === matchId);
      if (!match) return;
      match.homeGoals = null;
      match.awayGoals = null;
      match.winnerId = null;
      match.goals = [];

      for (let i = stageIndex + 1; i < stages.length; i += 1) {
        stages[i].matches = [];
      }

      updateKnockoutProgress(stages);
      saveAndRender();
    });
  });

  container.querySelectorAll("form[data-action='add-goal-knockout']").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const stageIndex = Number(form.dataset.stageIndex);
      const matchId = form.dataset.matchId;
      const stages = prefix === "copa"
        ? state.competitions.copa.stages
        : state.competitions.libertadores.stages;
      const match = stages[stageIndex]?.matches.find((item) => item.id === matchId);
      if (!match) return;
      addGoalEventFromForm(match, form);
      if (match.homeGoals !== null && match.awayGoals !== null && match.homeGoals !== match.awayGoals) {
        match.winnerId = match.homeGoals > match.awayGoals ? match.homeId : match.awayId;
        updateKnockoutProgress(stages);
      } else {
        match.winnerId = null;
      }
      saveAndRender();
    });
  });

  container.querySelectorAll("button[data-action='del-goal-knockout']").forEach((btn) => {
    btn.addEventListener("click", () => {
      const stageIndex = Number(btn.dataset.stageIndex);
      const stages = prefix === "copa"
        ? state.competitions.copa.stages
        : state.competitions.libertadores.stages;
      const match = stages[stageIndex]?.matches.find((item) => item.id === btn.dataset.matchId);
      if (!match || !Array.isArray(match.goals)) return;
      match.goals = match.goals.filter((goal) => goal.id !== btn.dataset.goalId);
      recalcMatchScoreFromGoals(match);
      if (match.homeGoals !== null && match.awayGoals !== null && match.homeGoals !== match.awayGoals) {
        match.winnerId = match.homeGoals > match.awayGoals ? match.homeId : match.awayId;
      } else {
        match.winnerId = null;
      }
      for (let i = stageIndex + 1; i < stages.length; i += 1) {
        stages[i].matches = [];
      }
      updateKnockoutProgress(stages);
      saveAndRender();
    });
  });
}

function findLeagueMatchByPrefix(prefix, matchId) {
  if (prefix === "br") {
    return state.competitions.brasileirao.matches.find((match) => match.id === matchId);
  }
  if (prefix === "lib") {
    return state.competitions.libertadores.matches.find((match) => match.id === matchId);
  }
  return null;
}

function addGoalEventFromForm(match, form) {
  const formData = new FormData(form);
  const teamId = String(formData.get("teamId") || "");
  const scorerRef = String(formData.get("scorerRef") || "");
  const assistRef = String(formData.get("assistRef") || "");
  const scorer = parsePlayerRef(scorerRef);
  const assist = parsePlayerRef(assistRef);

  if (!teamId || !scorer) {
    window.alert("Selecione time e jogador do gol.");
    return;
  }
  if (scorer.teamId !== teamId) {
    window.alert("O jogador do gol precisa pertencer ao time selecionado.");
    return;
  }
  if (assist && assist.teamId !== teamId) {
    window.alert("A assistencia precisa ser de jogador do mesmo time.");
    return;
  }

  match.goals = Array.isArray(match.goals) ? match.goals : [];
  match.goals.push({
    id: generateId(),
    teamId,
    playerId: scorer.playerId,
    assistPlayerId: assist ? assist.playerId : null
  });
  recalcMatchScoreFromGoals(match);
}

function recalcMatchScoreFromGoals(match) {
  const goals = Array.isArray(match.goals) ? match.goals : [];
  const homeCount = goals.filter((g) => g.teamId === match.homeId).length;
  const awayCount = goals.filter((g) => g.teamId === match.awayId).length;
  match.homeGoals = homeCount;
  match.awayGoals = awayCount;
}

function parsePlayerRef(value) {
  if (!value) return null;
  const [teamId, playerId] = String(value).split("|");
  if (!teamId || !playerId) return null;
  return { teamId, playerId };
}

function computeStandings(matches, explicitTeamIds = []) {
  const table = new Map();
  explicitTeamIds.forEach((teamId) => {
    table.set(teamId, createEmptyStanding(teamId));
  });

  matches.forEach((match) => {
    if (!table.has(match.homeId)) table.set(match.homeId, createEmptyStanding(match.homeId));
    if (!table.has(match.awayId)) table.set(match.awayId, createEmptyStanding(match.awayId));
    if (match.homeGoals === null || match.awayGoals === null) return;

    const home = table.get(match.homeId);
    const away = table.get(match.awayId);
    home.played += 1;
    away.played += 1;
    home.goalsFor += match.homeGoals;
    home.goalsAgainst += match.awayGoals;
    away.goalsFor += match.awayGoals;
    away.goalsAgainst += match.homeGoals;

    if (match.homeGoals > match.awayGoals) {
      home.wins += 1;
      away.losses += 1;
      home.points += 3;
    } else if (match.homeGoals < match.awayGoals) {
      away.wins += 1;
      home.losses += 1;
      away.points += 3;
    } else {
      home.draws += 1;
      away.draws += 1;
      home.points += 1;
      away.points += 1;
    }
  });

  const rows = [...table.values()].map((row) => ({
    ...row,
    goalDiff: row.goalsFor - row.goalsAgainst
  }));

  rows.sort((a, b) =>
    b.points - a.points ||
    b.goalDiff - a.goalDiff ||
    b.goalsFor - a.goalsFor ||
    getTeamNameById(a.teamId).localeCompare(getTeamNameById(b.teamId), "pt-BR")
  );

  return rows;
}

function createEmptyStanding(teamId) {
  return {
    teamId,
    points: 0,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDiff: 0
  };
}

function getBrasileiraoTopN(n) {
  const standings = computeStandings(state.competitions.brasileirao.matches);
  return standings.slice(0, n).map((row) => row.teamId);
}

function buildCopaStages(a1, a2, b1, b2) {
  return [
    {
      name: "Semifinal",
      matches: [
        createKnockoutMatch(a1, b2),
        createKnockoutMatch(a2, b1)
      ]
    },
    {
      name: "Final",
      matches: []
    }
  ];
}

function buildLibKnockoutFromGroups() {
  const qualifiers = getLibQualifiedTeams();
  if (!qualifiers.length) return [];

  if (qualifiers.length === 2) {
    return [
      {
        name: "Final",
        matches: [createKnockoutMatch(qualifiers[0].teamId, qualifiers[1].teamId)]
      }
    ];
  }

  if (
    state.competitions.libertadores.config.groupCount === 2 &&
    state.competitions.libertadores.config.qualifiersPerGroup >= 2
  ) {
    const groupA = qualifiers.filter((q) => q.groupIndex === 0);
    const groupB = qualifiers.filter((q) => q.groupIndex === 1);
    if (groupA.length >= 2 && groupB.length >= 2) {
      return [
        {
          name: "Semifinal",
          matches: [
            createKnockoutMatch(groupA[0].teamId, groupB[1].teamId),
            createKnockoutMatch(groupB[0].teamId, groupA[1].teamId)
          ]
        },
        { name: "Final", matches: [] }
      ];
    }
  }

  const ids = qualifiers.map((q) => q.teamId);
  const firstStageMatches = pairForKnockout(ids);
  const stages = [
    {
      name: stageNameByMatchCount(firstStageMatches.length),
      matches: firstStageMatches.map(([homeId, awayId]) => createKnockoutMatch(homeId, awayId))
    }
  ];

  let nextCount = firstStageMatches.length / 2;
  while (nextCount >= 1) {
    stages.push({
      name: stageNameByMatchCount(nextCount),
      matches: []
    });
    nextCount /= 2;
  }

  updateKnockoutProgress(stages);
  return stages;
}

function getLibQualifiedTeams() {
  const groups = state.competitions.libertadores.groups;
  const qualifiersPerGroup = state.competitions.libertadores.config.qualifiersPerGroup;
  const result = [];

  groups.forEach((group, groupIndex) => {
    const matches = state.competitions.libertadores.matches.filter((match) => match.groupId === group.id);
    const standings = computeStandings(matches, group.teamIds);
    standings.slice(0, qualifiersPerGroup).forEach((row, rankIndex) => {
      result.push({
        teamId: row.teamId,
        groupId: group.id,
        groupIndex,
        rank: rankIndex + 1,
        points: row.points,
        goalDiff: row.goalDiff,
        goalsFor: row.goalsFor
      });
    });
  });

  return result;
}

function updateKnockoutProgress(stages) {
  for (let i = 0; i < stages.length - 1; i += 1) {
    const winners = stages[i].matches
      .map((match) => match.winnerId)
      .filter(Boolean);
    const canCreateNext = winners.length === stages[i].matches.length && winners.length >= 2;
    if (!canCreateNext) {
      stages[i + 1].matches = [];
      continue;
    }
    const pairs = pairForKnockout(winners);
    stages[i + 1].matches = pairs.map(([homeId, awayId], idx) => {
      const old = stages[i + 1].matches[idx];
      if (old && old.homeId === homeId && old.awayId === awayId) return old;
      return createKnockoutMatch(homeId, awayId);
    });
  }
}

function getChampion(stages) {
  if (!stages.length) return null;
  const finalStage = stages[stages.length - 1];
  if (finalStage.matches.length !== 1) return null;
  return finalStage.matches[0].winnerId || null;
}

function createKnockoutMatch(homeId, awayId) {
  return {
    id: generateId(),
    homeId,
    awayId,
    homeGoals: null,
    awayGoals: null,
    winnerId: null,
    goals: []
  };
}

function pairForKnockout(teamIds) {
  const pairs = [];
  let left = 0;
  let right = teamIds.length - 1;
  while (left < right) {
    pairs.push([teamIds[left], teamIds[right]]);
    left += 1;
    right -= 1;
  }
  return pairs;
}

function stageNameByMatchCount(matchCount) {
  if (matchCount >= 8) return "Oitavas";
  if (matchCount === 4) return "Quartas";
  if (matchCount === 2) return "Semifinal";
  return "Final";
}

function generateRoundRobinMatches(teamIdsInput, turns = 2) {
  const base = shuffleArray([...teamIdsInput]);
  if (base.length < 2) return [];
  const teams = [...base];
  if (teams.length % 2 === 1) teams.push(null);
  const rounds = teams.length - 1;
  const half = teams.length / 2;
  const rotation = [...teams];
  const firstTurn = [];

  for (let round = 0; round < rounds; round += 1) {
    for (let i = 0; i < half; i += 1) {
      const t1 = rotation[i];
      const t2 = rotation[rotation.length - 1 - i];
      if (!t1 || !t2) continue;

      const flip = round % 2 === 1;
      firstTurn.push({
        id: generateId(),
        round: round + 1,
        homeId: flip ? t2 : t1,
        awayId: flip ? t1 : t2,
        date: "",
        homeGoals: null,
        awayGoals: null,
        goals: []
      });
    }
    const fixed = rotation[0];
    const moved = rotation.splice(rotation.length - 1, 1)[0];
    rotation.splice(1, 0, moved);
    rotation[0] = fixed;
  }

  if (turns === 1) return firstTurn;

  const secondTurn = firstTurn.map((match) => ({
    ...match,
    id: generateId(),
    round: match.round + rounds,
    homeId: match.awayId,
    awayId: match.homeId,
    homeGoals: null,
    awayGoals: null,
    goals: []
  }));

  return [...firstTurn, ...secondTurn];
}

function generateLibGroupMatches(groups, rounds) {
  const list = [];
  groups.forEach((group) => {
    const matches = generateRoundRobinMatches(group.teamIds, rounds);
    matches.forEach((match) => {
      list.push({
        ...match,
        id: generateId(),
        groupId: group.id
      });
    });
  });
  return list;
}

function assignTeamToLibGroup(teamId, groupId) {
  const config = state.competitions.libertadores.config;
  if (!state.competitions.libertadores.groups.length) {
    state.competitions.libertadores.groups = Array.from({ length: config.groupCount }, (_, idx) => ({
      id: `G${idx + 1}`,
      name: `Grupo ${String.fromCharCode(65 + idx)}`,
      teamIds: []
    }));
  }

  state.competitions.libertadores.groups.forEach((group) => {
    group.teamIds = group.teamIds.filter((id) => id !== teamId);
  });

  const target = state.competitions.libertadores.groups.find((group) => group.id === groupId);
  if (!target) return;
  if (target.teamIds.length >= config.teamsPerGroup) {
    window.alert("Este grupo ja atingiu o limite de times.");
    return;
  }
  target.teamIds.push(teamId);

  state.competitions.libertadores.matches = generateLibGroupMatches(
    state.competitions.libertadores.groups,
    config.groupRounds
  );
  state.competitions.libertadores.stages = [];
}

function buildTeamMeta(team) {
  const rows = [];
  if (team.shortName) rows.push(`Sigla: ${escapeHtml(team.shortName)}`);
  if (team.coach) rows.push(`Tecnico: ${escapeHtml(team.coach)}`);
  if (team.stadium) rows.push(`Estadio: ${escapeHtml(team.stadium)}`);
  return rows.length ? `<div class="meta-time">${rows.join(" | ")}</div>` : "";
}

function getTeamNameById(teamId) {
  const team = state.teams.find((item) => item.id === teamId);
  return team ? team.name : "Time removido";
}

function getPlayerNameById(playerId) {
  for (const team of state.teams) {
    const player = (team.players || []).find((p) => p.id === playerId);
    if (player) return player.name;
  }
  return "Jogador removido";
}

function buildPlayerOptionsForTeams(teamIds, includeLabel = false) {
  return teamIds
    .flatMap((teamId) => {
      const team = state.teams.find((t) => t.id === teamId);
      if (!team || !Array.isArray(team.players)) return [];
      return team.players.map((player) => {
        const name = includeLabel ? `${player.name} (${team.name})` : player.name;
        return `<option value="${team.id}|${player.id}">${escapeHtml(name)}</option>`;
      });
    })
    .join("");
}

function getGroupName(groupId) {
  const group = state.competitions.libertadores.groups.find((item) => item.id === groupId);
  return group ? group.name : groupId;
}

function buildTeamOptionsHtml() {
  return state.teams
    .map((team) => `<option value="${team.id}">${escapeHtml(team.name)}</option>`)
    .join("");
}

function resetLibStructure() {
  state.competitions.libertadores.groups = [];
  state.competitions.libertadores.matches = [];
  state.competitions.libertadores.stages = [];
}

function parseScore(value) {
  const trimmed = String(value).trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    window.alert("Placar invalido.");
    return null;
  }
  return parsed;
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function shuffleArray(array) {
  const clone = [...array];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function generateId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Falha ao ler imagem."));
    reader.readAsDataURL(file);
  });
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const backupRaw = localStorage.getItem(STORAGE_BACKUP_KEY);
  if (!raw && !backupRaw) return structuredClone(initialData);
  try {
    const parsed = JSON.parse(raw || backupRaw);
    const data = {
      ...structuredClone(initialData),
      ...parsed
    };
    data.teams = Array.isArray(parsed.teams) ? parsed.teams.map(normalizeTeam).filter(Boolean) : [];

    const comps = parsed.competitions || {};
    data.competitions.brasileirao = normalizeBrasileirao(comps.brasileirao);
    data.competitions.copa = normalizeCopa(comps.copa);
    data.competitions.libertadores = normalizeLib(comps.libertadores);
    data.titles = normalizeTitles(parsed.titles);
    data.season = normalizeSeason(parsed.season);
    data.transferWindowStart = normalizeDateInput(parsed.transferWindowStart || parsed.transferOpenDate || "");
    data.transferWindowEnd = normalizeDateInput(parsed.transferWindowEnd || "");
    data.transferOpenDate = data.transferWindowStart;
    return data;
  } catch {
    try {
      if (backupRaw) {
        return sanitizeImportedState(JSON.parse(backupRaw));
      }
    } catch {
      return structuredClone(initialData);
    }
    return structuredClone(initialData);
  }
}

function normalizeTeam(team) {
  if (!team || typeof team !== "object") return null;
  const rawPlayers = Array.isArray(team.players) ? team.players : [];
  return {
    id: String(team.id || generateId()),
    name: String(team.name || "Time sem nome"),
    shortName: String(team.shortName || ""),
    coach: String(team.coach || ""),
    stadium: String(team.stadium || ""),
    logo: String(team.logo || ""),
    players: rawPlayers.map(normalizePlayer).filter(Boolean)
  };
}

function normalizePlayer(player) {
  if (!player) return null;
  if (typeof player === "string") {
    return {
      id: generateId(),
      name: player,
      position: "Nao definida",
      shirtNumber: 0,
      goals: 0,
      assists: 0,
      available: false
    };
  }
  return {
    id: String(player.id || generateId()),
    name: String(player.name || "Sem nome"),
    position: String(player.position || "Nao definida"),
    shirtNumber: Number(player.shirtNumber || 0),
    goals: Number(player.goals || 0),
    assists: Number(player.assists || 0),
    available: Boolean(player.available)
  };
}

function normalizeLeagueMatch(match) {
  if (!match || typeof match !== "object") return null;
  return {
    id: String(match.id || generateId()),
    round: Number(match.round || 1),
    homeId: String(match.homeId || ""),
    awayId: String(match.awayId || ""),
    date: String(match.date || ""),
    homeGoals: match.homeGoals === null || match.homeGoals === undefined ? null : Number(match.homeGoals),
    awayGoals: match.awayGoals === null || match.awayGoals === undefined ? null : Number(match.awayGoals),
    groupId: match.groupId ? String(match.groupId) : undefined,
    goals: Array.isArray(match.goals)
      ? match.goals
          .map((goal) => ({
            id: String(goal?.id || generateId()),
            teamId: String(goal?.teamId || ""),
            playerId: String(goal?.playerId || ""),
            assistPlayerId: goal?.assistPlayerId ? String(goal.assistPlayerId) : null
          }))
          .filter((goal) => goal.teamId && goal.playerId)
      : []
  };
}

function normalizeKnockoutMatch(match) {
  if (!match || typeof match !== "object") return null;
  return {
    id: String(match.id || generateId()),
    homeId: String(match.homeId || ""),
    awayId: String(match.awayId || ""),
    homeGoals: match.homeGoals === null || match.homeGoals === undefined ? null : Number(match.homeGoals),
    awayGoals: match.awayGoals === null || match.awayGoals === undefined ? null : Number(match.awayGoals),
    winnerId: match.winnerId ? String(match.winnerId) : null,
    goals: Array.isArray(match.goals)
      ? match.goals
          .map((goal) => ({
            id: String(goal?.id || generateId()),
            teamId: String(goal?.teamId || ""),
            playerId: String(goal?.playerId || ""),
            assistPlayerId: goal?.assistPlayerId ? String(goal.assistPlayerId) : null
          }))
          .filter((goal) => goal.teamId && goal.playerId)
      : []
  };
}

function normalizeBrasileirao(br) {
  const source = br && typeof br === "object" ? br : {};
  return {
    logo: String(source.logo || ""),
    turns: 1,
    matches: Array.isArray(source.matches) ? source.matches.map(normalizeLeagueMatch).filter(Boolean) : []
  };
}

function normalizeCopa(copa) {
  const source = copa && typeof copa === "object" ? copa : {};
  return {
    logo: String(source.logo || ""),
    stages: Array.isArray(source.stages)
      ? source.stages.map((stage) => ({
          name: String(stage.name || "Fase"),
          matches: Array.isArray(stage.matches) ? stage.matches.map(normalizeKnockoutMatch).filter(Boolean) : []
        }))
      : []
  };
}

function normalizeLib(lib) {
  const source = lib && typeof lib === "object" ? lib : {};
  const configSource = source.config && typeof source.config === "object" ? source.config : {};
  return {
    logo: String(source.logo || ""),
    config: {
      groupCount: clamp(Number(configSource.groupCount || 2), 2, 8),
      teamsPerGroup: clamp(Number(configSource.teamsPerGroup || 5), 2, 12),
      groupRounds: clamp(Number(configSource.groupRounds || 1), 1, 2),
      qualifiersPerGroup: clamp(Number(configSource.qualifiersPerGroup || 2), 1, 8)
    },
    groups: Array.isArray(source.groups)
      ? source.groups.map((group, idx) => ({
          id: String(group.id || `G${idx + 1}`),
          name: String(group.name || `Grupo ${String.fromCharCode(65 + idx)}`),
          teamIds: Array.isArray(group.teamIds) ? group.teamIds.map(String) : []
        }))
      : [],
    matches: Array.isArray(source.matches) ? source.matches.map(normalizeLeagueMatch).filter(Boolean) : [],
    stages: Array.isArray(source.stages)
      ? source.stages.map((stage) => ({
          name: String(stage.name || "Fase"),
          matches: Array.isArray(stage.matches) ? stage.matches.map(normalizeKnockoutMatch).filter(Boolean) : []
        }))
      : []
  };
}

function normalizeTitles(titles) {
  const source = titles && typeof titles === "object" ? titles : {};
  return {
    brasileirao: normalizeTitleList(source.brasileirao),
    copa: normalizeTitleList(source.copa),
    libertadores: normalizeTitleList(source.libertadores)
  };
}

function normalizeTitleList(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      return {
        id: String(entry.id || generateId()),
        teamId: String(entry.teamId || ""),
        season: String(entry.season || ""),
        createdAt: String(entry.createdAt || "")
      };
    })
    .filter((entry) => entry && entry.teamId && entry.season);
}

function normalizeSeason(season) {
  const source = season && typeof season === "object" ? season : {};
  const history = Array.isArray(source.history)
    ? source.history
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          return {
            id: String(item.id || generateId()),
            label: String(item.label || "Temporada"),
            finishedAt: String(item.finishedAt || ""),
            champions: {
              brasileirao: item.champions?.brasileirao ? String(item.champions.brasileirao) : null,
              copa: item.champions?.copa ? String(item.champions.copa) : null,
              libertadores: item.champions?.libertadores ? String(item.champions.libertadores) : null
            },
            topScorers: Array.isArray(item.topScorers)
              ? item.topScorers.map((s) => ({
                  playerId: String(s.playerId || ""),
                  playerName: String(s.playerName || "Jogador"),
                  teamName: String(s.teamName || "Time"),
                  goals: Number(s.goals || 0)
                }))
              : [],
            competitionsSnapshot: item.competitionsSnapshot && typeof item.competitionsSnapshot === "object"
              ? item.competitionsSnapshot
              : null
          };
        })
        .filter(Boolean)
    : [];

  return {
    currentLabel: String(source.currentLabel || "Temporada 1"),
    history
  };
}

function exportBackupFile() {
  const payload = {
    app: "Liga Clubs FC 26",
    exportedAt: new Date().toISOString(),
    data: state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `backup-liga-clubs-fc26-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function sanitizeImportedState(raw) {
  const candidate =
    raw && typeof raw === "object" && raw.data && typeof raw.data === "object"
      ? raw.data
      : raw;

  const merged = {
    ...structuredClone(initialData),
    ...(candidate && typeof candidate === "object" ? candidate : {})
  };

  const parsed = JSON.parse(JSON.stringify(merged));
  const normalized = {
    ...structuredClone(initialData),
    ...parsed
  };
  normalized.teams = Array.isArray(parsed.teams) ? parsed.teams.map(normalizeTeam).filter(Boolean) : [];
  const comps = parsed.competitions || {};
  normalized.competitions.brasileirao = normalizeBrasileirao(comps.brasileirao);
  normalized.competitions.copa = normalizeCopa(comps.copa);
  normalized.competitions.libertadores = normalizeLib(comps.libertadores);
  normalized.titles = normalizeTitles(parsed.titles);
  normalized.season = normalizeSeason(parsed.season);
  normalized.transferWindowStart = normalizeDateInput(parsed.transferWindowStart || parsed.transferOpenDate || "");
  normalized.transferWindowEnd = normalizeDateInput(parsed.transferWindowEnd || "");
  normalized.transferOpenDate = normalized.transferWindowStart;
  return normalized;
}

function saveAndRender() {
  syncPlayerStatsFromMatchEvents();
  const serialized = JSON.stringify(state);
  localStorage.setItem(STORAGE_KEY, serialized);
  localStorage.setItem(STORAGE_BACKUP_KEY, serialized);
  localStorage.setItem(`${STORAGE_BACKUP_KEY}:updatedAt`, new Date().toISOString());
  render();
}

function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
}

function getTransferWindowInfo(startIso, endIso) {
  const start = normalizeDateInput(startIso);
  const end = normalizeDateInput(endIso);

  if (!start && !end) {
    return {
      statusLabel: "Nao definida",
      dateLabel: "Nao definida",
      timerLabel: "--"
    };
  }

  if (!start && end) {
    return {
      statusLabel: "Periodo invalido",
      dateLabel: `Fim: ${formatDate(end)}`,
      timerLabel: "--"
    };
  }

  const now = new Date();
  const startDate = parseLocalDateStart(start);
  const endDate = end ? parseLocalDateEnd(end) : null;

  if (endDate && endDate < startDate) {
    return {
      statusLabel: "Periodo invalido",
      dateLabel: `${formatDate(start)} ate ${formatDate(end)}`,
      timerLabel: "--"
    };
  }

  const dateLabel = end ? `${formatDate(start)} ate ${formatDate(end)}` : `A partir de ${formatDate(start)}`;

  if (now < startDate) {
    return {
      statusLabel: "Fechada",
      dateLabel,
      timerLabel: `Abre em ${formatDuration(Math.ceil((startDate.getTime() - now.getTime()) / 1000))}`
    };
  }

  if (!endDate) {
    return {
      statusLabel: "Aberta",
      dateLabel,
      timerLabel: "Sem data de fechamento"
    };
  }

  if (now > endDate) {
    return {
      statusLabel: "Fechada",
      dateLabel,
      timerLabel: "Janela encerrada"
    };
  }

  return {
    statusLabel: "Aberta",
    dateLabel,
    timerLabel: `Fecha em ${formatDuration(Math.ceil((endDate.getTime() - now.getTime()) / 1000))}`
  };
}

function normalizeDateInput(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "";
  return text;
}

function parseLocalDateStart(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

function parseLocalDateEnd(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999);
}

function formatDuration(totalSeconds) {
  const safe = Math.max(0, Number(totalSeconds) || 0);
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (days > 0) return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
