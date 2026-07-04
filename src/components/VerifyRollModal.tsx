import { useEffect, useState } from 'react';
import { verifyRoll, type RollVerification } from '../fairness/provablyFair';
import type { RollEvent } from '../types';

interface VerifyRollModalProps {
  roll: RollEvent;
  playerName: string;
  onClose: () => void;
}

export function VerifyRollModal({ roll, playerName, onClose }: VerifyRollModalProps) {
  const [result, setResult] = useState<RollVerification | null>(null);

  useEffect(() => {
    let cancelled = false;
    verifyRoll(roll).then((r) => {
      if (!cancelled) setResult(r);
    });
    return () => {
      cancelled = true;
    };
  }, [roll]);

  const allGood = result?.hashMatches && result?.valueMatches;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Verify this roll</h2>
        <p className="hint">{playerName}'s roll — here's everything needed to check it independently.</p>

        <ol className="verify-steps">
          <li>
            <strong>Before rolling</strong>, the app committed to this fingerprint of the result, without
            revealing it:
            <code className="mono">{roll.commitHash}</code>
          </li>
          <li>
            <strong>After rolling</strong>, it revealed the secret behind that fingerprint:
            <code className="mono">{roll.seed}</code> (roll #{roll.nonce})
          </li>
          <li>
            <strong>Recomputing</strong> the fingerprint from that secret, right now, gives:
            <code className="mono">{result ? result.recomputedHash : 'computing…'}</code>
            {result && (
              <span className={result.hashMatches ? 'match ok' : 'match bad'}>
                {result.hashMatches ? ' ✓ matches the original fingerprint' : ' ✗ does NOT match'}
              </span>
            )}
          </li>
          <li>
            <strong>The die showed {roll.value}.</strong> Recomputing the value from the fingerprint gives{' '}
            {result ? result.recomputedValue : '…'}.
            {result && (
              <span className={result.valueMatches ? 'match ok' : 'match bad'}>
                {result.valueMatches ? ' ✓ matches' : ' ✗ does NOT match'}
              </span>
            )}
          </li>
        </ol>

        {result && (
          <div className={allGood ? 'verdict ok' : 'verdict bad'}>
            {allGood
              ? "This roll checks out. The result was fully determined before it was shown — it couldn't have been changed after the fact."
              : "Something doesn't check out here — the recomputed values don't match what was shown. That's a real problem, not a rounding error."}
          </div>
        )}

        <button type="button" className="close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
