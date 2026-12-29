import { Chess } from "chess.js";
import "./style.css";

const app = document.querySelector("#app");
const avatars = [
  { name: "Dr. Doom", short: "DD", className: "doom", detail: "Armored strategist" },
  { name: "Saitama", short: "SA", className: "saitama", detail: "One-punch legend" },
  { name: "Lelouch", short: "LL", className: "lelouch", detail: "The master tactician" },
  { name: "Ashraful", short: "A!", className: "ashraful", detail: "The comic challenger" }
];

let game = new Chess();
let selected = null;
let legalTargets = [];
let mode = "local";
let playerNames = { w: "Player One", b: "Player Two" };
let playerAvatars = { w: 0, b: 1 };
let screen = "home";
let statusMessage = "White to move";

const pieceSymbols = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" }
};

function avatarMarkup(index, size = "") {
  const a = avatars[index];
  return `<span class="avatar ${a.className} ${size}" aria-label="${a.name}">${a.short}</span>`;
}

function renderHome() {
  screen = "home";
  app.innerHTML = `
    <main class="shell">
      <header class="topbar">
        <a class="brand" href="#" aria-label="Chess Royale home">
          <span class="brand-mark">♞</span><span>CHESS <b>ROYALE</b></span>
        </a>
        <span class="edition">THE OFFLINE EDITION</span>
      </header>
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow"><span></span> THE ART OF STRATEGY</div>
          <h1>Every move<br><em>has a purpose.</em></h1>
          <p>A refined chess experience, built for thoughtful play. Challenge the machine or share the board with a friend.</p>
          <div class="home-actions">
            <button class="primary" id="play-local">Play with a Friend <span>↗</span></button>
            <button class="secondary" id="play-ai">Play vs Computer <span>♟</span></button>
          </div>
        </div>
        <div class="hero-board-wrap">
          <div class="board-caption"><span>ROYAL COLLECTION</span><span>EST. 2026</span></div>
          <div class="mini-board" aria-hidden="true">
            ${["♜♞♝♛♚♝♞♜","♟♟♟♟♟♟♟♟","········","········","········","········","♙♙♙♙♙♙♙♙","♖♘♗♕♔♗♘♖"].map((row, r) => [...row].map((p,c) => `<span class="${(r+c)%2 ? "dark" : "light"}">${p === "·" ? "" : p}</span>`).join("")).join("")}
          </div>
          <div class="board-note"><span class="note-line"></span> THINK. PLAN. PREVAIL.</div>
        </div>
      </section>
      <section class="feature-row">
        <article><span class="feature-icon">01</span><div><h3>Play your way</h3><p>Computer or local two-player matches.</p></div></article>
        <article><span class="feature-icon">02</span><div><h3>Made for focus</h3><p>A calm, classic interface without clutter.</p></div></article>
        <article><span class="feature-icon">03</span><div><h3>Offline ready</h3><p>Your chess experience, wherever you are.</p></div></article>
      </section>
      <footer><span>CHESS ROYALE</span><span>MADE FOR THE LOVE OF CHESS</span></footer>
    </main>`;

  document.querySelector("#play-local").addEventListener("click", () => renderSetup("local"));
  document.querySelector("#play-ai").addEventListener("click", () => renderSetup("ai"));
}

function renderSetup(selectedMode) {
  mode = selectedMode;
  screen = "setup";
  app.innerHTML = `
    <main class="setup-shell">
      <button class="back-link" id="back-home">← Back to home</button>
      <div class="setup-heading"><div class="eyebrow"><span></span> MATCH CONFIGURATION</div><h1>Set the stage.</h1><p>Choose your player details before the first move.</p></div>
      <div class="player-setup">
        ${playerCard("w", "White Player", 0)}
        ${playerCard("b", selectedMode === "ai" ? "Computer" : "Black Player", 1)}
      </div>
      <div class="setup-foot"><span class="mode-pill">${selectedMode === "ai" ? "PLAYER VS COMPUTER" : "LOCAL TWO PLAYER"}</span><button class="primary" id="start-match">Start Match <span>↗</span></button></div>
      <p class="setup-note">${selectedMode === "ai" ? "Computer play will be enabled in a later development phase." : "Both players share this device. Pass the device after each turn."}</p>
    </main>`;

  document.querySelector("#back-home").addEventListener("click", renderHome);
  document.querySelectorAll("[data-name]").forEach(input => input.addEventListener("input", e => {
    playerNames[e.target.dataset.name] = e.target.value || (e.target.dataset.name === "w" ? "Player One" : "Player Two");
  }));
  document.querySelectorAll("[data-avatar]").forEach(button => button.addEventListener("click", () => {
    const side = button.dataset.avatar;
    playerAvatars[side] = Number(button.dataset.index);
    renderSetup(mode);
  }));
  document.querySelector("#start-match").addEventListener("click", () => {
    game = new Chess(); selected = null; legalTargets = [];
    renderGame();
  });
}

function playerCard(side, heading, defaultAvatar) {
  const current = playerAvatars[side] ?? defaultAvatar;
  const defaultName = side === "w" ? "Player One" : "Player Two";
  const disabled = side === "b" && mode === "ai" ? "disabled" : "";
  return `<section class="player-card">
    <div class="card-top"><span>${heading}</span><span class="side-label">${side === "w" ? "WHITE" : "BLACK"}</span></div>
    <div class="player-preview">${avatarMarkup(current, "large")}<div><strong>${avatars[current].name}</strong><small>${avatars[current].detail}</small></div></div>
    <label class="field-label">PLAYER NAME</label>
    <input data-name="${side}" value="${side === "w" ? playerNames.w : (mode === "ai" ? "Chess Engine" : playerNames.b)}" ${disabled} maxlength="22" />
    <label class="field-label">SELECT AVATAR</label>
    <div class="avatar-picker">${avatars.map((a, i) => `<button class="avatar-option ${i === current ? "chosen" : ""}" data-avatar="${side}" data-index="${i}" ${disabled}>${avatarMarkup(i)}<span>${a.name}</span></button>`).join("")}</div>
  </section>`;
}

function renderGame() {
  screen = "game";
  const turn = game.turn();
  const activeName = turn === "w" ? playerNames.w : (mode === "ai" ? "Chess Engine" : playerNames.b);
  app.innerHTML = `
    <main class="game-shell">
      <header class="game-top"><button class="back-link" id="exit-game">← Menu</button><a class="brand"><span class="brand-mark">♞</span><span>CHESS <b>ROYALE</b></span></a><span class="mode-pill">${mode === "ai" ? "VS COMPUTER" : "LOCAL MATCH"}</span></header>
      <div class="game-layout">
        <section class="board-column">
          <div class="opponent-strip">${playerInfo("b")}</div>
          <div class="board-frame"><div class="chessboard" id="chessboard">${renderSquares()}</div></div>
          <div class="opponent-strip bottom">${playerInfo("w")}</div>
        </section>
        <aside class="game-sidebar">
          <div class="sidebar-kicker">THE MATCH</div><h2>Make your<br><em>next move.</em></h2>
          <div class="turn-card"><span class="turn-dot ${turn === "w" ? "white-dot" : "black-dot"}"></span><div><small>TO MOVE</small><strong>${activeName}</strong></div></div>
          <p class="game-status" id="game-status">${game.isCheck() ? "Check!" : statusMessage}</p>
          <div class="move-panel"><div class="panel-heading">MOVE HISTORY <span>${game.history().length} PLY</span></div><div class="move-list" id="move-list">${renderMoveList()}</div></div>
          <div class="game-controls"><button id="undo" class="secondary">Undo Move</button><button id="new-game" class="secondary">New Game</button></div>
          <p class="phase-note">More match tools, engine play and analysis arrive in upcoming phases.</p>
        </aside>
      </div>
    </main>`;
  document.querySelector("#exit-game").addEventListener("click", renderHome);
  document.querySelector("#undo").addEventListener("click", () => { if (game.history().length) game.undo(); selected = null; legalTargets = []; renderGame(); });
  document.querySelector("#new-game").addEventListener("click", () => { game = new Chess(); selected = null; legalTargets = []; renderGame(); });
  document.querySelectorAll(".square").forEach(square => square.addEventListener("click", () => onSquareClick(square.dataset.square)));
}

function playerInfo(side) {
  const index = playerAvatars[side] ?? (side === "w" ? 0 : 1);
  const name = side === "w" ? playerNames.w : (mode === "ai" ? "Chess Engine" : playerNames.b);
  return `<div class="player-info">${avatarMarkup(index)}<div><strong>${name}</strong><small>${side === "w" ? "WHITE PIECES" : "BLACK PIECES"}</small></div><span class="player-side">${side === "w" ? "01" : "02"}</span></div>`;
}

function renderSquares() {
  const board = game.board();
  let html = "";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const file = "abcdefgh"[c], rank = 8-r, sq = file+rank;
      const piece = board[r][c];
      const isLight = (r+c)%2 === 0;
      const isSelected = selected === sq;
      const isTarget = legalTargets.includes(sq);
      html += `<button class="square ${isLight ? "light-square" : "dark-square"} ${isSelected ? "selected" : ""} ${isTarget ? "legal-target" : ""}" data-square="${sq}" aria-label="${sq}">
        ${c === 0 ? `<span class="rank">${rank}</span>` : ""}${r === 7 ? `<span class="file">${file}</span>` : ""}
        ${piece ? `<span class="piece ${piece.color === "w" ? "white-piece" : "black-piece"}">${pieceSymbols[piece.color][piece.type]}</span>` : ""}
      </button>`;
    }
  }
  return html;
}

function renderMoveList() {
  const history = game.history();
  if (!history.length) return `<div class="empty-moves">The board is set. Your story begins with the first move.</div>`;
  let rows = "";
  for (let i = 0; i < history.length; i += 2) {
    rows += `<div class="move-row"><span>${i/2+1}.</span><b>${history[i]}</b><b>${history[i+1] || "…"}</b></div>`;
  }
  return rows;
}

function onSquareClick(square) {
  if (game.isGameOver()) return;
  const piece = game.get(square);
  if (selected && legalTargets.includes(square)) {
    try { game.move({ from: selected, to: square, promotion: "q" }); } catch {}
    selected = null; legalTargets = [];
    if (game.isCheckmate()) statusMessage = "Checkmate";
    else if (game.isDraw()) statusMessage = "Draw";
    else statusMessage = game.isCheck() ? "Check!" : (game.turn() === "w" ? "White to move" : "Black to move");
    renderGame();
    return;
  }
  if (piece && piece.color === game.turn()) {
    selected = square;
    legalTargets = game.moves({ square, verbose: true }).map(move => move.to);
  } else {
    selected = null; legalTargets = [];
  }
  renderGame();
}

renderHome();
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}