'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function (app) {
  
  let solver = new SudokuSolver();

  const coordinateIsValid = (coordinate) => /^[A-I][1-9]$/i.test(coordinate);

  const valueIsValid = (value) => /^[1-9]$/.test(String(value));

  app.route('/api/check')
    .post((req, res) => {
      const { puzzle, coordinate, value } = req.body;

      if (!puzzle || !coordinate || value === undefined) {
        return res.json({ error: 'Required field(s) missing' });
      }

      const validation = solver.validate(puzzle);

      if (!validation.valid) {
        return res.json({ error: validation.error });
      }

      if (!coordinateIsValid(coordinate)) {
        return res.json({ error: 'Invalid coordinate' });
      }

      if (!valueIsValid(value)) {
        return res.json({ error: 'Invalid value' });
      }

      const conflicts = solver.getConflicts(
        puzzle,
        coordinate[0].toUpperCase(),
        Number(coordinate[1]),
        String(value)
      );

      if (conflicts.length > 0) {
        return res.json({ valid: false, conflict: conflicts });
      }

      return res.json({ valid: true });

    });
    
  app.route('/api/solve')
    .post((req, res) => {
      const { puzzle } = req.body;

      if (!puzzle) {
        return res.json({ error: 'Required field missing' });
      }

      const validation = solver.validate(puzzle);

      if (!validation.valid) {
        return res.json({ error: validation.error });
      }

      const solution = solver.solve(puzzle);

      if (!solution) {
        return res.json({ error: 'Puzzle cannot be solved' });
      }

      return res.json({ solution });

    });
};
