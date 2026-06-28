function saveGame(board, score) {
  localStorage.setItem("jurassic2048_board", JSON.stringify(board));
  localStorage.setItem("jurassic2048_score", score);
}

function loadGame() {
  return {
    board: JSON.parse(localStorage.getItem("jurassic2048_board")),
    score: parseInt(localStorage.getItem("jurassic2048_score")) || 0
  };
}

function clearGame() {
  localStorage.removeItem("jurassic2048_board");
  localStorage.removeItem("jurassic2048_score");
}