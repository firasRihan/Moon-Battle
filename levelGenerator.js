function solveStarBattle(regions) {
  const size = regions.length;
  const board = Array.from({ length: size }, () => Array(size).fill(0));
  const colUsed = Array(size).fill(false);
  const regionIds = new Set();

  for (const row of regions) {
    for (const region of row) {
      regionIds.add(region);
    }
  }

  const regionUsed = new Map();

  for (const region of regionIds) {
    regionUsed.set(region, false);
  }

  const rowSolved = Array(size).fill(false);

  let solutionCount = 0;
  let firstSolution = null;

  function boardToSolution(board) {
    const positions = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] === 1) {
          positions.push([r, c]);
        }
      }
    }
    return positions;
  }

  function hasAdjacentStar(r, c) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;

        const nr = r + dr;
        const nc = c + dc;

        if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc]) {
          return true;
        }
      }
    }

    return false;
  }

  function getCandidates(row) {
    const candidates = [];

    for (let col = 0; col < size; col++) {
      const region = regions[row][col];

      if (colUsed[col]) continue;
      if (regionUsed.get(region)) continue;
      if (hasAdjacentStar(row, col)) continue;

      candidates.push(col);
    }

    return candidates;
  }

  function chooseNextRow() {
    let bestRow = -1;
    let bestCandidates = null;

    for (let row = 0; row < size; row++) {
      if (rowSolved[row]) continue;

      const candidates = getCandidates(row);

      if (candidates.length === 0) {
        return {
          row,
          candidates,
        };
      }

      if (
        bestCandidates === null ||
        candidates.length < bestCandidates.length
      ) {
        bestRow = row;
        bestCandidates = candidates;
      }
    }

    return {
      row: bestRow,
      candidates: bestCandidates,
    };
  }

  function backtrack(starsPlaced) {
    if (solutionCount > 1) return;

    if (starsPlaced === size) {
      solutionCount++;

      if (!firstSolution) {
        firstSolution = boardToSolution(board);
      }

      return;
    }

    const choice = chooseNextRow();

    if (!choice.candidates || choice.candidates.length === 0) {
      return;
    }

    const row = choice.row;

    rowSolved[row] = true;

    for (const col of choice.candidates) {
      const region = regions[row][col];

      board[row][col] = 1;
      colUsed[col] = true;
      regionUsed.set(region, true);

      backtrack(starsPlaced + 1);

      board[row][col] = 0;
      colUsed[col] = false;
      regionUsed.set(region, false);
    }

    rowSolved[row] = false;
  }

  backtrack(0);

  return {
    solutionCount,
    solution: firstSolution,
  };
}

function rand(max) {
  return Math.floor(Math.random() * max);
}

function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function generateRegions(size) {
  const board = Array.from({ length: size }, () => Array(size).fill(-1));

  const frontier = [];

  // create one seed per region
  for (let region = 0; region < size; region++) {
    let r, c;

    do {
      r = rand(size);
      c = rand(size);
    } while (board[r][c] !== -1);

    board[r][c] = region;

    frontier.push([r, c, region]);
  }

  while (frontier.length) {
    const idx = rand(frontier.length);
    const [r, c, region] = frontier[idx];

    const neighbors = shuffle([
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ]);

    let expanded = false;

    for (const [nr, nc] of neighbors) {
      if (
        nr >= 0 &&
        nr < size &&
        nc >= 0 &&
        nc < size &&
        board[nr][nc] === -1
      ) {
        board[nr][nc] = region;
        frontier.push([nr, nc, region]);
        expanded = true;
        break;
      }
    }

    if (!expanded) {
      frontier.splice(idx, 1);
    }
  }

  return board;
}

var createnewMap = function (size) {
  var regions = generateRegions(size);
  var result = solveStarBattle(regions);
  while (result.solutionCount !== 1) {
    regions = generateRegions(size);
    result = solveStarBattle(regions);
  }
  console.log({ regions });
  console.log({ result: result.solution });
  console.log("Unique solution found.");
};

createnewMap(10);
