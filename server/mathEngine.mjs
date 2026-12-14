export function numberToRods(val, rodCount = 7) {
  const safe = Math.max(0, Math.floor(val));
  const rods = [];
  let rem = safe;
  for (let i = 0; i < rodCount; i++) {
    rods.push(rem % 10);
    rem = Math.floor(rem / 10);
  }
  return rods;
}

function explainDelta(prev, delta) {
  const prevOnes = prev % 10;
  const d = delta;
  if (d === 0) return 'No bead movement needed';
  if (d > 0 && d < 10) {
    if (prevOnes + d < 10) {
      if (prevOnes < 5 && prevOnes + d >= 5 && d < 5) {
        return `Small friend +${d} = +5 - ${5 - d}`;
      }
      return `Direct add +${d} on the ones rod`;
    }
    const comp = 10 - d;
    if (prevOnes >= 5 && prevOnes - comp < 5 && comp < 5) {
      return `Mixed friend +${d} = +10 - 5 + ${5 - comp}`;
    }
    return `Big friend +${d} = +10 - ${comp}`;
  }
  if (d < 0 && d > -10) {
    const absD = Math.abs(d);
    if (prevOnes >= absD) {
      if (prevOnes >= 5 && prevOnes - absD < 5 && absD < 5) {
        return `Small friend -${absD} = -5 + ${5 - absD}`;
      }
      return `Direct take away -${absD} on the ones rod`;
    }
    const comp = 10 - absD;
    return `Big friend -${absD} = -10 + ${comp}`;
  }
  if (d > 0) {
    return `Add +${d}: tens rod +${Math.floor(d / 10)}, ones rod +${d % 10}`;
  }
  return `Subtract ${d}: adjust tens and ones rods`;
}

export function generateAbacusSteps(rows, rodCount = 7) {
  let running = 0;
  return rows.map((delta, idx) => {
    const prev = running;
    running = Math.max(0, running + delta);
    return {
      stepIndex: idx,
      delta,
      runningTotal: running,
      ruleExplanation: idx === 0 ? `Set ${delta} on the abacus` : explainDelta(prev, delta),
      rodsState: numberToRods(running, rodCount),
    };
  });
}

function pickRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateValidatedQuestions(profile = {}, count = 10, excludedExpressions = new Set()) {
  const digits = Number(profile.digits ?? 1);
  const rowsCount = Math.max(3, Math.min(6, Number(profile.rows ?? 4)));
  const noNegative = profile.noNegativeTotal ?? true;
  const minVal = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const maxVal = digits === 1 ? 9 : Math.pow(10, digits) - 1;
  const targetRule = profile.targetRule || 'Big friends +7, +8, +9';

  const questions = [];
  let safety = 0;

  while (questions.length < count && safety < 350) {
    safety++;
    const rows = [];
    let running = pickRandomInt(minVal, maxVal);
    rows.push(running);

    for (let r = 1; r < rowsCount; r++) {
      const canSub = profile.operation !== 'add-only' && running > minVal;
      const isSub = canSub && Math.random() < 0.4;
      if (isSub) {
        const subVal = pickRandomInt(1, Math.min(maxVal, noNegative ? running : maxVal));
        running -= subVal;
        rows.push(-subVal);
      } else {
        const addVal = pickRandomInt(minVal, maxVal);
        running += addVal;
        rows.push(addVal);
      }
    }

    if (noNegative && running < 0) continue;

    const expressionText = rows
      .map((n, i) => (i === 0 ? `${n}` : n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`))
      .join(' ');
    if (excludedExpressions.has(expressionText)) continue;
    excludedExpressions.add(expressionText);

    const answer = running;
    const optionSet = new Set([answer]);
    const offsets = [-10, -2, -1, 1, 2, 10, -3, 3];
    let idx = 0;
    while (optionSet.size < 4 && idx < offsets.length * 2) {
      const candidate = answer + offsets[idx % offsets.length];
      if (candidate >= 0 && candidate !== answer) {
        optionSet.add(candidate);
      }
      idx++;
    }
    while (optionSet.size < 4) {
      optionSet.add(answer + optionSet.size + 1);
    }

    const options = Array.from(optionSet).sort((a, b) => a - b);
    const steps = generateAbacusSteps(rows);
    const interestingStep =
      steps.find((s, i) => i > 0 && s.ruleExplanation.includes('friend')) || steps[1];

    questions.push({
      id: `q-${Date.now()}-${questions.length}-${Math.random().toString(36).slice(2, 6)}`,
      rows,
      expressionText,
      answer,
      options,
      ruleName: targetRule,
      hint: interestingStep ? interestingStep.ruleExplanation : 'Move heaven and earth beads carefully.',
      steps,
    });
  }

  return questions;
}
