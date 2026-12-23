import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Dices,
  Flame,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { GameIntroRules } from '../../components/GameIntroRules';
import { ThemeToggleButton } from '../../components/ThemeToggleButton';
import type { GameViewProps } from '../types';
import { POSE_META, rollPigs } from './logic';
import type { PigPose, RollEvaluation, TargetScore } from './logic';
import { PigIllustration, PigRulesShowcase } from './PigIllustration';

interface ScoreEntry {
  readonly id: string;
  readonly name: string;
  readonly accent: string;
  readonly score: number;
}

function buildScoreboard(players: GameViewProps['players']): ScoreEntry[] {
  if (players.state.players.length > 0) {
    return players.state.players.map((p) => ({
      id: p.id,
      name: p.name,
      accent: p.accent,
      score: 0,
    }));
  }

  return [
    { id: 'free-1', name: 'Jugador 1', accent: '#059669', score: 0 },
    { id: 'free-2', name: 'Jugador 2', accent: '#2563EB', score: 0 },
  ];
}

function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported haptics
  }
}

export function PassThePigsGame({
  onBack,
  onOpenShare,
  onOpenPlayers,
  players,
  theme,
  onToggleTheme,
}: GameViewProps) {
  const [showIntro, setShowIntro] = useState(true);
  const [targetScore, setTargetScore] = useState<TargetScore>(50);

  const [scoreboard, setScoreboard] = useState<ScoreEntry[]>(() => buildScoreboard(players));
  const [turnIndex, setTurnIndex] = useState(0);
  const [turnPoints, setTurnPoints] = useState(0);
  const [turnRolls, setTurnRolls] = useState(0);
  const [pig1, setPig1] = useState<PigPose>('trotter');
  const [pig2, setPig2] = useState<PigPose>('razorback');
  const [lastRoll, setLastRoll] = useState<RollEvaluation | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [rollAnimKey, setRollAnimKey] = useState(0);
  const [awaitingPass, setAwaitingPass] = useState(false);
  const [winner, setWinner] = useState<ScoreEntry | null>(null);

  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const rollTimerRef = useRef<number | null>(null);

  const clearRollTimer = useCallback(() => {
    if (rollTimerRef.current !== null) {
      window.clearTimeout(rollTimerRef.current);
      rollTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearRollTimer, [clearRollTimer]);

  const startFreshMatch = useCallback(() => {
    clearRollTimer();
    setScoreboard(buildScoreboard(players));
    setTurnIndex(0);
    setTurnPoints(0);
    setTurnRolls(0);
    setPig1('trotter');
    setPig2('razorback');
    setLastRoll(null);
    setIsRolling(false);
    setAwaitingPass(false);
    setWinner(null);
    setShowIntro(false);
    vibrate(25);
  }, [clearRollTimer, players]);

  const activePlayer = scoreboard[turnIndex] ?? scoreboard[0];
  const nextPlayerIndex = scoreboard.length > 0 ? (turnIndex + 1) % scoreboard.length : 0;
  const nextPlayer = scoreboard[nextPlayerIndex] ?? activePlayer;

  const rosterChanged =
    players.state.players.length > 0 &&
    (scoreboard.length !== players.state.players.length ||
      players.state.players.some((p, i) => scoreboard[i]?.id !== p.id));

  const handleRoll = () => {
    if (isRolling || awaitingPass || winner || !activePlayer) return;

    clearRollTimer();
    setIsRolling(true);
    setRollAnimKey((prev) => prev + 1);
    vibrate(20);

    const nextRollNumber = turnRolls + 1;
    const outcome = rollPigs(nextRollNumber);

    rollTimerRef.current = window.setTimeout(() => {
      setPig1(outcome.pig1);
      setPig2(outcome.pig2);
      setLastRoll(outcome);
      setTurnRolls(nextRollNumber);
      setIsRolling(false);

      if (outcome.type === 'oinker') {
        setScoreboard((prev) =>
          prev.map((entry, idx) => (idx === turnIndex ? { ...entry, score: 0 } : entry))
        );
        setTurnPoints(0);
        setAwaitingPass(true);
        vibrate([100, 60, 120, 60, 180]);
      } else if (outcome.type === 'pig-out') {
        setTurnPoints(0);
        setAwaitingPass(true);
        vibrate([70, 45, 90]);
      } else {
        setTurnPoints((prev) => prev + outcome.points);
        if (outcome.type === 'making-bacon' || outcome.points >= 15) {
          vibrate([50, 35, 80]);
        } else {
          vibrate(25);
        }
      }
    }, 340);
  };

  const handleBankPoints = () => {
    if (isRolling || awaitingPass || winner || turnPoints <= 0 || !activePlayer) return;

    const updatedScore = activePlayer.score + turnPoints;
    const updatedBoard = scoreboard.map((entry, idx) =>
      idx === turnIndex ? { ...entry, score: updatedScore } : entry
    );

    setScoreboard(updatedBoard);
    setTurnPoints(0);
    setTurnRolls(0);
    setLastRoll(null);

    if (updatedScore >= targetScore) {
      const champ = updatedBoard[turnIndex] ?? { ...activePlayer, score: updatedScore };
      setWinner(champ);
      vibrate([80, 40, 80, 40, 180]);
      return;
    }

    setTurnIndex(nextPlayerIndex);
    vibrate(20);
  };

  const handlePassAfterBust = () => {
    setAwaitingPass(false);
    setTurnPoints(0);
    setTurnRolls(0);
    setLastRoll(null);
    setTurnIndex(nextPlayerIndex);
  };

  if (showIntro) {
    return (
      <GameIntroRules
        title="Pass the Pigs"
        subtitle="Tienta tu suerte con 2 chanchitos: suma puntos, reparte tragos o piérdelo todo."
        icon={<Dices className="h-6 w-6" />}
        playersLabel="2–10 jugadores"
        durationLabel={targetScore === 50 ? '5–10 min' : '15–20 min'}
        equipmentLabel="2 chanchitos"
        playerCount={players.state.players.length}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBack={onBack}
        onOpenPlayers={onOpenPlayers}
        onOpenShare={onOpenShare}
        onStart={startFreshMatch}
        startLabel={`¡Empezar a ${targetScore} pts!`}
        steps={[
          {
            badge: 'Paso 1',
            title: 'Tira los 2 chanchitos',
            description:
              'En tu turno lanzas los chanchitos y vas acumulando puntos "en juego" según la pose en que caigan.',
          },
          {
            badge: 'Paso 2',
            title: '¿Sigues o te plantas?',
            description:
              'Puedes plantarte en cualquier momento para guardar tus puntos, o arriesgar otra tirada para repartir más tragos.',
          },
          {
            badge: 'Paso 3',
            title: 'Si fallas, tomas',
            description:
              'Un Pig Out anula el turno (1–2 tragos). Un Oinker te devuelve a 0 pts (3 tragos). ¡El ganador reparte 5 tragos!',
          },
        ]}
        extraContent={
          <div className="space-y-4">
            {/* Target Score Selector */}
            <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                  Meta de puntos
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Elige partida rápida de previa (50) o clásica completa (100).
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--bg-inset)] p-1 border border-[var(--border-subtle)] shrink-0">
                {([50, 100] as const).map((goal) => {
                  const selected = targetScore === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => setTargetScore(goal)}
                      className={`min-h-[40px] rounded-xl px-4 text-xs font-black transition cursor-pointer ${
                        selected
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {goal} pts{goal === 50 ? ' · Rápida' : ' · Clásica'}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Full Illustrated Pose & Drinking Guide */}
            <PigRulesShowcase />
          </div>
        }
      />
    );
  }

  const isOinker = lastRoll?.type === 'oinker';
  const isBacon = lastRoll?.type === 'making-bacon';
  const isBust = lastRoll?.type === 'pig-out' || isOinker;
  const projectedTotal = (activePlayer?.score ?? 0) + turnPoints;
  const sortedStandings = [...scoreboard].sort((a, b) => b.score - a.score);

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="safe-top sticky top-0 z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 bg-[var(--bg-header)] px-4 md:px-6 pb-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver al Hub"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-black tracking-tight text-[var(--text-primary)]">
              Pass the Pigs
            </h1>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
              Meta: {targetScore} pts · {scoreboard.length} jugadores
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onOpenPlayers}
            aria-label="Gestionar jugadores"
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-2.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <Users className="h-4 w-4 text-[var(--accent)]" />
            <span>{players.state.players.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setRulesModalOpen(true)}
            aria-label="Ver guía de poses y reglas"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenShare}
            aria-label="Compartir por código QR"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <QrCode className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Responsive Layout */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 md:px-6 pb-3 md:py-4">
        {rosterChanged && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-3.5 py-2 text-xs">
            <span className="font-bold text-[var(--accent-soft-text)]">
              Actualizaste la lista de jugadores. Reinicia para jugar con los nombres nuevos.
            </span>
            <button
              type="button"
              onClick={startFreshMatch}
              className="shrink-0 rounded-xl bg-[var(--accent)] px-3 py-1 text-xs font-black text-[var(--accent-contrast)] cursor-pointer"
            >
              Aplicar
            </button>
          </div>
        )}

        {winner ? (
          /* VICTORY SCREEN */
          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-between gap-5 py-4">
            <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--accent-soft-border)] p-6 text-center shadow-[var(--surface-shadow)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-soft-bg)] text-[var(--accent)]">
                <Trophy className="h-8 w-8" />
              </div>
              <span className="mt-3 inline-flex rounded-full bg-[var(--gold-bg)] border border-[var(--gold-border)] px-3 py-1 text-xs font-black text-[var(--gold-text)]">
                ¡Llegó a {winner.score} puntos!
              </span>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--text-primary)]">
                ¡{winner.name} ganó la partida!
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                <strong>{winner.name}</strong> reparte <strong>5 tragos</strong> como quiera, y el
                último lugar paga prenda.
              </p>

              <ul className="mt-5 space-y-2 text-left">
                {sortedStandings.map((entry, idx) => (
                  <li
                    key={entry.id}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 ${
                      idx === 0
                        ? 'bg-[var(--accent-soft-bg)] border-[var(--accent-soft-border)]'
                        : 'bg-[var(--bg-inset)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-black text-[var(--text-muted)] w-5">
                        #{idx + 1}
                      </span>
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: entry.accent }}
                      />
                      <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {entry.name}
                      </span>
                    </div>
                    <span className="text-sm font-black tabular-nums text-[var(--text-primary)]">
                      {entry.score} pts
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="safe-bottom flex flex-col gap-2.5">
              <button
                type="button"
                onClick={startFreshMatch}
                style={{ boxShadow: 'var(--accent-shadow)' }}
                className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
              >
                <RotateCcw className="h-5 w-5" />
                <span>Jugar otra partida ({targetScore} pts)</span>
              </button>
              <button
                type="button"
                onClick={onBack}
                className="flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-bold text-[var(--text-primary)] cursor-pointer"
              >
                Volver al Hub
              </button>
            </div>
          </div>
        ) : (
          /* ACTIVE GAME TABLE */
          <div className="flex flex-1 flex-col md:grid md:grid-cols-12 md:gap-6 md:items-start">
            {/* Left / Top: Scoreboard + Casino Felt Throwing Mat */}
            <div className="md:col-span-7 flex flex-col gap-3">
              {/* Compact Scoreboard Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {scoreboard.map((entry, idx) => {
                  const isCurrent = idx === turnIndex;
                  const pct = Math.min(100, (entry.score / targetScore) * 100);
                  return (
                    <div
                      key={entry.id}
                      className={`rounded-2xl border px-3 py-2 transition ${
                        isCurrent
                          ? 'bg-[var(--accent-soft-bg)] border-[var(--accent-soft-border)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] shadow-[var(--btn-shadow)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 text-xs font-black">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: entry.accent }}
                          />
                          <span className="truncate text-[var(--text-primary)]">{entry.name}</span>
                        </div>
                        <span className="shrink-0 tabular-nums text-[var(--text-primary)]">
                          {entry.score}/{targetScore}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Verde Casino Felt Throwing Mat */}
              <button
                type="button"
                onClick={handleRoll}
                disabled={isRolling || awaitingPass}
                aria-label="Tapete de lanzamiento. Toca para tirar los chanchitos"
                style={{
                  background:
                    'radial-gradient(circle at 50% 40%, #154233 0%, #0E2920 72%, #091C16 100%)',
                }}
                className="relative w-full rounded-3xl border border-[#34D399]/35 px-4 py-5 sm:py-7 text-left shadow-[var(--card-shadow)] overflow-hidden active:scale-[0.99] disabled:active:scale-100 transition cursor-pointer disabled:cursor-default"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-emerald-100/90">
                  <span>
                    Turno: <strong className="text-white">{activePlayer?.name}</strong> · Tirada #
                    {turnRolls + (awaitingPass ? 0 : 1)}
                  </span>
                  <span className="rounded-full bg-[#34D399]/20 border border-[#34D399]/35 px-2.5 py-0.5 font-black text-[#6EE7B7] tabular-nums">
                    En juego: +{turnPoints} pts
                  </span>
                </div>

                {/* Two Illustrated Animated Pigs */}
                <div className="mt-4 flex min-h-[144px] sm:min-h-[176px] items-center justify-center">
                  {isBacon ? (
                    <div
                      key={rollAnimKey}
                      className="pig-rolling flex flex-col items-center justify-center"
                    >
                      <div className="flex flex-col items-center -space-y-8">
                        <PigIllustration pose="trotter" variant="gold" size="lg" />
                        <PigIllustration pose="trotter" size="lg" />
                      </div>
                      <span className="mt-2 rounded-full bg-[#F5B731]/25 px-3 py-0.5 text-xs font-black text-[#FDE68A]">
                        ¡MONTADITOS! (+25 pts)
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`flex items-center justify-center ${
                        isOinker ? 'gap-0 sm:gap-1' : 'gap-7 sm:gap-12'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <div key={`p1-${rollAnimKey}`} className={rollAnimKey > 0 ? 'pig-rolling' : ''}>
                          <PigIllustration
                            pose={isOinker ? 'trotter' : pig1}
                            variant={isOinker ? 'oinker' : 'normal'}
                            size="lg"
                            className={isOinker ? 'rotate-12' : ''}
                          />
                        </div>
                        <span className="rounded-lg bg-black/25 px-2.5 py-0.5 text-xs font-bold text-emerald-100">
                          {isOinker ? '¡Choque!' : POSE_META[pig1].name}
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        <div key={`p2-${rollAnimKey}`} className={rollAnimKey > 0 ? 'pig-rolling' : ''}>
                          <PigIllustration
                            pose={isOinker ? 'trotter' : pig2}
                            variant={isOinker ? 'oinker' : 'normal'}
                            size="lg"
                            mirrored={isOinker}
                            className={isOinker ? '-rotate-12' : ''}
                          />
                        </div>
                        <span className="rounded-lg bg-black/25 px-2.5 py-0.5 text-xs font-bold text-emerald-100">
                          {isOinker ? '¡Oinker!' : POSE_META[pig2].name}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <p className="mt-3 text-center text-[11px] font-semibold text-emerald-200/70">
                  {awaitingPass
                    ? 'Toca el botón de abajo para pasar el turno'
                    : 'Toca el tapete o el botón verde para lanzar'}
                </p>
              </button>
            </div>

            {/* Right / Bottom: Outcome Banner & Thumb Controls */}
            <div className="mt-auto md:mt-0 md:col-span-5 flex flex-col gap-3 safe-bottom pt-3 md:pt-0">
              {/* Outcome & Drinking Rule Callout */}
              {lastRoll ? (
                <div
                  key={rollAnimKey}
                  className={`animate-fade-in-up rounded-3xl border p-4 shadow-[var(--surface-shadow)] ${
                    isBust
                      ? 'bg-[var(--danger-soft-bg)] border-[var(--danger-soft-border)]'
                      : isBacon || lastRoll.points >= 15
                        ? 'bg-[var(--gold-bg)] border-[var(--gold-border)]'
                        : 'bg-[var(--bg-surface)] border-[var(--accent-soft-border)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-black text-[var(--text-primary)]">
                      {lastRoll.headline}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-black ${
                        isBust
                          ? 'bg-[var(--danger)] text-white'
                          : isBacon || lastRoll.points >= 15
                            ? 'bg-[#D97706] text-white'
                            : 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      }`}
                    >
                      {lastRoll.drinkBadge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-body)]">
                    {lastRoll.detail}
                  </p>
                  {!isBust && projectedTotal >= targetScore && (
                    <p className="mt-2 rounded-xl bg-[var(--accent-soft-bg)] px-3 py-1.5 text-xs font-black text-[var(--accent-soft-text)]">
                      ¡Si te plantas ahora llegas a {projectedTotal} pts y GANAS!
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
                  <p className="text-sm font-black text-[var(--text-primary)]">
                    Turno de {activePlayer?.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Lanza los chanchitos para sumar puntos y repartir tragos. Llevas{' '}
                    <strong>
                      {activePlayer?.score ?? 0}/{targetScore} pts
                    </strong>{' '}
                    asegurados.
                  </p>
                </div>
              )}

              {/* Bottom Ergonomic Action Buttons */}
              {awaitingPass ? (
                <button
                  type="button"
                  onClick={handlePassAfterBust}
                  style={{ boxShadow: 'var(--accent-shadow)' }}
                  className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                >
                  <span>Pasar turno a {nextPlayer?.name}</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleRoll}
                    disabled={isRolling}
                    style={{ boxShadow: 'var(--accent-shadow)' }}
                    className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] disabled:opacity-70 transition cursor-pointer"
                  >
                    <Flame className="h-5 w-5" />
                    <span>
                      {isRolling
                        ? 'Lanzando chanchitos...'
                        : turnRolls === 0
                          ? 'Tirar los chanchitos'
                          : 'Seguir arriesgando'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBankPoints}
                    disabled={isRolling || turnPoints === 0}
                    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] px-5 text-sm font-black text-[var(--text-primary)] hover:border-[var(--accent)] active:scale-[0.98] disabled:opacity-45 transition cursor-pointer shadow-[var(--btn-shadow)]"
                  >
                    <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                    <span>
                      {turnPoints > 0
                        ? `Plantarse y guardar (+${turnPoints} pts)`
                        : 'Plantarse (+0 pts)'}
                    </span>
                  </button>
                </div>
              )}

              {/* Quick Bottom Utility Row */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRulesModalOpen(true)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-3 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
                >
                  <BookOpen className="h-4 w-4 text-[var(--text-secondary)]" />
                  <span>Guía de poses</span>
                </button>

                <button
                  type="button"
                  onClick={startFreshMatch}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-3 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
                >
                  <RotateCcw className="h-4 w-4 text-[var(--text-secondary)]" />
                  <span>Reiniciar</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mid-Game Visual Poses & Rules Sheet */}
      {rulesModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ptp-rules-sheet-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setRulesModalOpen(false)}
        >
          <div
            className="animate-sheet-up flex max-h-[88dvh] w-full sm:max-w-2xl flex-col rounded-t-3xl sm:rounded-3xl bg-[var(--bg-main)] border-t sm:border border-[var(--border-strong)] shadow-2xl px-4 sm:px-5 pt-5 safe-bottom"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />

            <div className="flex items-center justify-between gap-3 pb-3">
              <div>
                <h2
                  id="ptp-rules-sheet-title"
                  className="text-lg font-black text-[var(--text-primary)]"
                >
                  Guía de poses · Pass the Pigs
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Meta actual: {targetScore} pts · Ganador reparte 5 tragos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                aria-label="Cerrar guía de poses"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 pb-2">
              <PigRulesShowcase />
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-black text-[var(--accent-contrast)] cursor-pointer"
              >
                Volver a la partida
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
