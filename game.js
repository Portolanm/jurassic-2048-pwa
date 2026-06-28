const size = 4;
let board = [];
let score = 0;

const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");

const dinos = {
  2:"🥚",4:"🦎",8:"🦕",16:"🦕🔥",
  32:"🦖",64:"🦖🔥",128:"🦖⚡",
  256:"🦖💀",512:"👑🦖",
  1024:"🌋🦖",2048:"🪐🦖"
};
function vibrate(ms = 15) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

function tileColor(value) {
  const colors = {
    2: "#2c3e50",
    4: "#34495e",
    8: "#16a085",
    16: "#27ae60",
    32: "#2980b9",
    64: "#8e44ad",
    128: "#f39c12",
    256: "#e67e22",
    512: "#e74c3c",
    1024: "#d35400",
    2048: "#c0392b"
  };
  return colors[value] || "#7f8c8d";
}

function emptyBoard() {
  return Array(size).fill().map(() => Array(size).fill(0));
}
function move(dir) {
  let prev = JSON.stringify(board);

  if (dir === "left") moveLeft();
  if (dir === "right") { rotate(); rotate(); moveLeft(); rotate(); rotate(); }
  if (dir === "up") { rotate(); rotate(); rotate(); moveLeft(); rotate(); }
  if (dir === "down") { rotate(); moveLeft(); rotate(); rotate(); rotate(); }

  if (JSON.stringify(board) !== prev) {
    addRandom();
    saveGame(board, score);
    draw();
    sounds.move.play();

    if (isGameOver()) showGameOver();
  }
}

function addRandom() {
  let empty = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 0) empty.push({r,c});
    }
  }

  if (!empty.length) return;

  const spot = empty[Math.floor(Math.random()*empty.length)];
  board[spot.r][spot.c] = Math.random() < 0.9 ? 2 : 4;

  draw();

  setTimeout(() => {
    const tiles = document.querySelectorAll(".tile");
    const index = spot.r * 4 + spot.c;
    if (tiles[index]) tiles[index].classList.add("spawn");
  }, 10);
}

function draw() {
  boardEl.innerHTML = "";

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {

      const val = board[r][c];

      const tile = document.createElement("div");
      tile.className = "tile";

      if (val) {
        tile.textContent = dinos[val] || val;
        tile.style.background = tileColor(val);
        tile.style.boxShadow = "0 0 10px rgba(0,0,0,0.4)";
      } else {
        tile.style.background = "rgba(255,255,255,0.05)";
      }

      boardEl.appendChild(tile);
    }
  }

  scoreEl.textContent = score;
}

function compress(row) {
  let arr = row.filter(v => v);
  while (arr.length < size) arr.push(0);
  return arr;
}

function merge(row) {
  for (let i = 0; i < size - 1; i++) {
    if (row[i] && row[i] === row[i + 1]) {

      row[i] *= 2;
      score += row[i];
      row[i + 1] = 0;

      vibrate(20);

      setTimeout(() => {
        const tiles = document.querySelectorAll(".tile");
        if (tiles[i]) tiles[i].classList.add("merge");
      }, 10);
    }
  }
  return row;
}

function isGameOver() {
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 0) return false;

      if (c < size - 1 && board[r][c] === board[r][c+1]) return false;
      if (r < size - 1 && board[r][c] === board[r+1][c]) return false;
    }
  }
  return true;
}
function showGameOver() {
  document.getElementById("gameover").classList.remove("hidden");
  sounds.gameover.play();
}



function moveLeft() {
  for (let r = 0; r < size; r++) {
    let row = board[r];
    row = compress(row);
    row = merge(row);
    row = compress(row);
    board[r] = row;
  }
}

function rotate() {
  let newBoard = emptyBoard();
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      newBoard[c][size - 1 - r] = board[r][c];
    }
  }
  board = newBoard;
}

function move(dir) {
  let prev = JSON.stringify(board);

  if (dir === "left") moveLeft();
  if (dir === "right") { rotate(); rotate(); moveLeft(); rotate(); rotate(); }
  if (dir === "up") { rotate(); rotate(); rotate(); moveLeft(); rotate(); }
  if (dir === "down") { rotate(); moveLeft(); rotate(); rotate(); rotate(); }

  if (JSON.stringify(board) !== prev) {
    addRandom();
    saveGame(board, score);
    draw();
  }
}

function newGame() {
  board = emptyBoard();
  score = 0;
  clearGame();
  addRandom();
  addRandom();
  draw();
}

// swipe support
let startX, startY;

document.addEventListener("touchstart", e => {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
});

document.addEventListener("touchend", e => {
  let dx = e.changedTouches[0].clientX - startX;
  let dy = e.changedTouches[0].clientY - startY;

  if (Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? "right" : "left");
  } else {
    move(dy > 0 ? "down" : "up");
  }
});

// keyboard (PC test)
document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") move("left");
  if (e.key === "ArrowRight") move("right");
  if (e.key === "ArrowUp") move("up");
  if (e.key === "ArrowDown") move("down");
});

function init() {
  let saved = loadGame();

  if (saved.board) {
    board = saved.board;
    score = saved.score;
  } else {
    newGame();
    return;
  }

  draw();
}

init();