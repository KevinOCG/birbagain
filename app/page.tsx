
"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Gem, Lock, RotateCcw, Shield, Sparkles, Triangle } from "lucide-react";

type CharacterId = "birb" | "pip" | "toobins" | "zen";
type Step = 1 | 2 | 3 | 4;

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

const CHARACTERS = [
  { id: "birb" as const, name: "Birb", image: "/bird.png", tint: "from-[#4f2020]/82 via-[#7a2b2b]/56 to-[#1c0d10]/92", glow: "shadow-[0_0_40px_rgba(214,92,92,0.22)]" },
  { id: "pip" as const, name: "Pip", image: "/pip.png", tint: "from-[#5e2426]/82 via-[#8d3944]/56 to-[#1f0d12]/92", glow: "shadow-[0_0_40px_rgba(227,110,138,0.20)]" },
  { id: "toobins" as const, name: "Toobins", image: "/toobins.png", tint: "from-[#4d2428]/82 via-[#70444f]/54 to-[#1c1115]/92", glow: "shadow-[0_0_40px_rgba(212,172,180,0.18)]" },
  { id: "zen" as const, name: "Zen", image: "/zen.png", tint: "from-[#6a1f20]/84 via-[#a13333]/58 to-[#200b0d]/94", glow: "shadow-[0_0_40px_rgba(232,124,88,0.22)]" },
];

const TIER_CONFIG: Record<number, { hitChance: number; goldRate: number; label: string; rwaEligible: boolean }> = {
  1: { hitChance: 25, goldRate: 4.4, label: "High Risk", rwaEligible: true },
  2: { hitChance: 50, goldRate: 2.05, label: "Balanced", rwaEligible: false },
  3: { hitChance: 75, goldRate: 1.2, label: "Safer", rwaEligible: false },
};

const format = (num: number, digits = 2) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: digits }).format(num);
const clamp = (num: number, min: number, max: number) => Math.min(Math.max(num, min), max);
const getTimeMultiplier = (day = 7, totalDays = 30) => {
  const progress = Math.min(Math.max((day - 1) / (totalDays - 1), 0), 1);
  return 1.15 - 0.25 * progress;
};

function CharacterArt({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        const target = e.currentTarget;
        target.onerror = null;
        target.src = `https://placehold.co/320x320/111111/eeeeee?text=${encodeURIComponent(alt)}`;
      }}
    />
  );
}

function StepChip({ n, label, active }: { n: number; label: string; active: boolean }) {
  return (
    <div className={cn("rounded-2xl border px-3 py-3 text-center transition-all", active ? "border-red-300/25 bg-red-500/10 text-white" : "border-white/8 bg-white/5 text-white/45")}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em]">Step {n}</div>
      <div className="mt-1 text-sm font-bold tracking-tight">{label}</div>
    </div>
  );
}

function Prism({ spinning, spinRotation, landed, selected }: { spinning: boolean; spinRotation: number; landed: CharacterId | null; selected: CharacterId[] }) {
  const landedFace = landed ? CHARACTERS.find((c) => c.id === landed) : null;
  return (
    <div className="relative flex h-[34rem] w-full items-center justify-center overflow-hidden">
      <motion.div className="absolute h-[36rem] w-[36rem] rounded-full bg-[#8b1e24]/20 blur-3xl" animate={spinning ? { scale: [1, 1.08, 1.02], opacity: [0.45, 0.82, 0.6] } : { scale: 1, opacity: 0.52 }} transition={{ duration: 2.1, ease: [0.12, 0.86, 0.18, 1] }} />
      <motion.div className="absolute h-[24rem] w-[24rem] rounded-full bg-[#dc2626]/12 blur-3xl" animate={spinning ? { scale: [1, 1.14, 1.02], opacity: [0.2, 0.45, 0.26] } : { scale: 1, opacity: 0.2 }} transition={{ duration: 2.1, ease: [0.12, 0.86, 0.18, 1] }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,236,236,0.12),transparent_16%),radial-gradient(circle_at_50%_86%,rgba(120,25,25,0.15),transparent_22%)]" />
      <div className="relative flex w-full items-center justify-center" style={{ perspective: "1650px" }}>
        <motion.div className="relative mx-auto h-[23rem] w-[23rem] md:h-[25rem] md:w-[25rem]" animate={{ rotateY: spinRotation, rotateX: spinning ? -2 : 0, scale: spinning ? 1.015 : 1 }} transition={spinning ? { duration: 2.1, ease: [0.12, 0.86, 0.18, 1] } : { duration: 18, ease: "linear", repeat: Infinity }} style={{ transformStyle: "preserve-3d" }}>
          {CHARACTERS.map((face, index) => {
            const angle = index * 90;
            const isSelected = selected.includes(face.id);
            const isLanded = landed === face.id && !spinning;
            return (
              <div key={face.id} className="absolute left-1/2 top-1/2 h-[18.5rem] w-[13.4rem] -translate-x-1/2 -translate-y-1/2 md:h-[19rem] md:w-[14rem]" style={{ transform: `rotateY(${angle}deg) translateZ(112px)`, transformStyle: "preserve-3d", backfaceVisibility: "hidden" }}>
                <motion.div animate={isLanded ? { y: [-2, -12, -5], scale: [1, 1.04, 1.01] } : isSelected ? { y: [0, -3, 0] } : { y: 0 }} transition={isLanded ? { duration: 0.8, times: [0, 0.45, 1] } : isSelected ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }} className={cn("relative h-full w-full overflow-hidden rounded-[2rem] border bg-[linear-gradient(180deg,rgba(255,248,248,0.12),rgba(255,242,242,0.03)_18%,rgba(18,8,10,0.3)_100%)] backdrop-blur-2xl", isSelected ? `border-red-300/22 ring-1 ring-red-300/20 ${face.glow}` : "border-red-200/10", isLanded && "shadow-[0_0_85px_rgba(239,68,68,0.18)]")}>
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-95", face.tint)} />
                  <div className="absolute inset-[1px] rounded-[1.95rem] bg-[linear-gradient(180deg,rgba(255,244,244,0.16),rgba(255,246,246,0.03)_28%,rgba(16,8,10,0.24)_100%)]" />
                  <div className="absolute inset-[10px] rounded-[1.7rem] border border-[#f0dcc6]/8 bg-[linear-gradient(180deg,rgba(58,25,25,0.18),rgba(18,10,10,0.32))]" />
                  <div className="relative flex h-full flex-col items-center justify-center px-5 py-6">
                    <div className="mb-5 flex h-[10.75rem] w-[10.75rem] items-center justify-center rounded-[1.8rem] border border-[#f0dcc6]/12 bg-[radial-gradient(circle_at_top,rgba(130,40,40,0.26),rgba(30,18,18,0.24))] p-3 shadow-[inset_0_1px_0_rgba(255,245,234,0.08)] backdrop-blur-xl">
                      <CharacterArt src={face.image} alt={face.name} className="h-full w-full rounded-[1.1rem] object-cover mix-blend-lighten drop-shadow-[0_18px_35px_rgba(0,0,0,0.42)]" />
                    </div>
                    <div className="rounded-full border border-[#f1dfc9]/12 bg-[linear-gradient(180deg,rgba(38,18,18,0.56),rgba(18,10,10,0.66))] px-5 py-2 text-xl font-black tracking-tight text-[#fff8ef] shadow-[inset_0_1px_0_rgba(255,245,234,0.08)]">{face.name}</div>
                  </div>
                  {isSelected && <div className="absolute right-3 top-3 rounded-full border border-[#f1ddc6]/14 bg-red-100/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#fff6ed] backdrop-blur-md">Selected</div>}
                  {isLanded && <div className="absolute inset-0 rounded-[2rem] ring-2 ring-red-200/50" />}
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>
      <AnimatePresence>
        {landedFace && !spinning && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="absolute bottom-2 rounded-2xl border border-red-200/12 bg-[linear-gradient(180deg,rgba(28,14,18,0.82),rgba(16,8,10,0.9))] px-4 py-2 text-sm text-[#fff7ef] backdrop-blur-xl">
            Landed on <span className="font-bold">{landedFace.name}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function BirbPremiumReset() {
  const [step, setStep] = useState<Step>(1);
  const [deposit, setDeposit] = useState("1000");
  const [selected, setSelected] = useState<CharacterId[]>(["birb"]);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<CharacterId | null>(null);
  const [won, setWon] = useState<boolean | null>(null);
  const [goldEarned, setGoldEarned] = useState(0);
  const [dayOfMonth, setDayOfMonth] = useState(7);
  const [monthDeposited, setMonthDeposited] = useState(18450);
  const [monthGold, setMonthGold] = useState(22411);
  const [rwaEntries, setRwaEntries] = useState(3);
  const [impactFlash, setImpactFlash] = useState(false);
  const [showSoundPulse, setShowSoundPulse] = useState(false);
  const [spinRotation, setSpinRotation] = useState(0);

  const depositNum = clamp(Number(deposit) || 0, 0, 1_000_000);
  const tier = TIER_CONFIG[selected.length as 1 | 2 | 3];
  const timeMultiplier = getTimeMultiplier(dayOfMonth, 30);
  const goldIfCorrect = depositNum * tier.goldRate * timeMultiplier;
  const progressPercent = ((step - 1) / 3) * 100;
  const resultTone = won === null ? null : won ? "win" : "lose";

  useEffect(() => {
    if (!spinning || !landed) return;
    const impactTimer = setTimeout(() => {
      setImpactFlash(true);
      setShowSoundPulse(true);
    }, 1725);
    const clearImpactTimer = setTimeout(() => setImpactFlash(false), 1980);
    const clearPulseTimer = setTimeout(() => setShowSoundPulse(false), 2080);
    const finishTimer = setTimeout(() => {
      setSpinning(false);
      setStep(4);
      setMonthDeposited((prev) => prev + depositNum);
      setMonthGold((prev) => prev + goldEarned);
      if (won && selected.length === 1) setRwaEntries((prev) => prev + 1);
    }, 2150);
    return () => {
      clearTimeout(impactTimer);
      clearTimeout(clearImpactTimer);
      clearTimeout(clearPulseTimer);
      clearTimeout(finishTimer);
    };
  }, [spinning, landed, depositNum, goldEarned, won, selected.length]);

  const toggleCharacter = (id: CharacterId) => {
    setLanded(null);
    setWon(null);
    setGoldEarned(0);
    setSelected((prev) => {
      if (prev.includes(id)) return prev.length === 1 ? prev : prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return prev.concat(id);
    });
  };

  const startPlay = () => {
    const landedId = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)].id;
    const landedIndex = CHARACTERS.findIndex((c) => c.id === landedId);
    const currentFaceIndex = ((Math.round((-spinRotation % 360) / 90) % 4) + 4) % 4;
    const deltaFaces = ((landedIndex - currentFaceIndex) % 4 + 4) % 4;
    const nextRotation = spinRotation - (360 + deltaFaces * 90);
    const hit = selected.includes(landedId);
    const earned = hit ? goldIfCorrect : 0;
    setImpactFlash(false);
    setShowSoundPulse(false);
    setLanded(landedId);
    setWon(hit);
    setGoldEarned(earned);
    setSpinRotation(nextRotation);
    setSpinning(true);
  };

  const resetRound = () => {
    setStep(1);
    setSpinning(false);
    setLanded(null);
    setWon(null);
    setGoldEarned(0);
  };

  return (
    <div className="min-h-screen w-full overflow-hidden bg-[#090605] text-white">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_72%_22%,rgba(154,29,29,0.26),transparent_24%),radial-gradient(circle_at_78%_48%,rgba(220,38,38,0.16),transparent_16%),radial-gradient(circle_at_56%_108%,rgba(255,235,220,0.05),transparent_20%)]" />
      <div className="fixed inset-0 bg-[linear-gradient(180deg,rgba(9,4,5,0.18),rgba(15,6,7,0.62)_42%,rgba(5,3,2,0.96)_100%)]" />
      <div className="fixed inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:56px_56px]" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6 md:px-10">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <CharacterArt src="/logo.png" alt="birb" className="h-7 w-auto object-contain md:h-9" />
            </div>
            <div className="inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/80">Cube Concept</div>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">SOL: F8ow...Pepn</div>
            <button className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500">Disconnect</button>
          </div>
        </header>

        <section className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.02fr_0.98fr] lg:py-12">
          <div className="order-2 lg:order-1">
            <div className="mb-6 max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-red-100/80">Premium playtest concept</div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/70"><Sparkles className="h-3.5 w-3.5" /> Lossless Gold Prediction</div>
              <h1 className="text-4xl font-black leading-[0.95] tracking-tight md:text-6xl">Predict the landing.<span className="block bg-gradient-to-r from-white via-red-100 to-red-400 bg-clip-text text-transparent">Keep your BIRB.</span></h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-white/70 md:text-lg">Deposit, pick 1–3 faces, and spin the holo prism. If the landing face matches one of your picks, you earn Gold. Your deposited BIRB is returned at month end.</p>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/45">Images should show anywhere the files exist in <span className="font-semibold text-white/70">/public</span> with the correct names. That includes local dev, CodeSandbox, StackBlitz, and hosted deploys.</p>
            </div>

            <div className="relative flex min-h-[32rem] items-center justify-center rounded-[2.25rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] px-6 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_30px_90px_rgba(0,0,0,0.32)] backdrop-blur-xl">
              <AnimatePresence>
                {impactFlash && <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 0.55, 0] }} exit={{ opacity: 0 }} transition={{ duration: 0.32, times: [0, 0.22, 1] }} className="pointer-events-none absolute inset-0 rounded-[2.25rem] bg-[radial-gradient(circle_at_center,rgba(255,244,230,0.28),transparent_26%)]" />}
              </AnimatePresence>
              <AnimatePresence>
                {showSoundPulse && <motion.div initial={{ opacity: 0.55, scale: 0.82 }} animate={{ opacity: 0, scale: 1.18 }} exit={{ opacity: 0 }} transition={{ duration: 0.42, ease: "easeOut" }} className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f2debf]/30" />}
              </AnimatePresence>
              <Prism spinning={spinning} spinRotation={spinRotation} landed={landed} selected={selected} />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-4">
              {[
                { label: "Month Deposited", value: `${format(monthDeposited)} BIRB`, icon: Lock },
                { label: "Month Gold", value: `${format(monthGold)} Gold`, icon: Gem },
                { label: "Time Multiplier", value: `${timeMultiplier.toFixed(2)}x`, icon: Triangle },
                { label: "RWA Entries", value: `${rwaEntries}`, icon: Shield },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-[1.55rem] border border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(255,248,240,0.05),rgba(255,244,235,0.02))] p-4 text-white shadow-[0_12px_30px_rgba(0,0,0,0.18)]">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5"><Icon className="h-4 w-4 text-white/75" /></div>
                    <div className="text-xs uppercase tracking-[0.18em] text-white/45">{item.label}</div>
                    <div className="mt-2 text-xl font-bold tracking-tight">{item.value}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="overflow-hidden rounded-[2.2rem] border border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(110,22,26,0.22),rgba(255,244,235,0.025))] p-6 text-white shadow-[0_24px_90px_rgba(0,0,0,0.38)] backdrop-blur-2xl md:p-7">
              <div className="mb-6 flex items-start justify-between gap-6">
                <div className="max-w-md">
                  <div className="text-xs uppercase tracking-[0.2em] text-white/45">Proof of Concept Setup</div>
                  <div className="mt-1 text-2xl font-black tracking-tight">Simple. Guided. Fast.</div>
                  <div className="mt-2 text-sm leading-6 text-white/58">Build the entry, choose the faces, review the conversion, then fire the spin.</div>
                </div>
                <div className="shrink-0 pt-1 text-right text-sm text-white/50">Step {step} / 4</div>
              </div>

              <div className="mb-6 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,rgba(255,225,225,0.96),rgba(239,68,68,0.88))] transition-all duration-500" style={{ width: `${progressPercent}%` }} />
              </div>

              <div className="mb-6 grid grid-cols-4 gap-2">
                <StepChip n={1} label="Deposit" active={step >= 1} />
                <StepChip n={2} label="Pick" active={step >= 2} />
                <StepChip n={3} label="Review" active={step >= 3} />
                <StepChip n={4} label="Spin" active={step >= 4} />
              </div>

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div key="step1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                    <div>
                      <div className="text-sm font-semibold text-white/90">1. Deposit BIRB</div>
                      <p className="mt-1 text-sm leading-6 text-white/60">Your BIRB is not at risk in this concept. Deposit determines how much Gold you can earn if your pick hits.</p>
                    </div>
                    <div className="rounded-[1.6rem] border border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(116,24,28,0.18),rgba(14,8,6,0.42))] p-4 shadow-[inset_0_1px_0_rgba(255,245,234,0.04)]">
                      <label className="mb-2 block text-xs uppercase tracking-[0.18em] text-white/45">Deposit Amount</label>
                      <div className="relative">
                        <input value={deposit} onChange={(e) => setDeposit(e.target.value.replace(/[^\d]/g, ""))} className="h-14 w-full rounded-2xl border border-white/10 bg-white/5 px-4 pr-20 text-xl font-bold text-white outline-none" placeholder="1000" />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-white/60">BIRB</div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[250, 500, 1000, 2500].map((amt) => (
                          <button key={amt} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-white hover:bg-white/10" onClick={() => setDeposit(String(amt))}>{format(amt)}</button>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-[1.5rem] border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">Principal returned at month end. You are risking conversion efficiency, not your deposited BIRB.</div>
                    <button onClick={() => setStep(2)} disabled={depositNum <= 0} className="h-14 w-full rounded-2xl bg-red-600 text-base font-bold hover:bg-red-500 disabled:opacity-50">Continue to Picks <ChevronRight className="ml-2 inline h-4 w-4" /></button>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div key="step2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                    <div>
                      <div className="text-sm font-semibold text-white/90">2. Choose 1–3 Characters</div>
                      <p className="mt-1 text-sm leading-6 text-white/60">Fewer picks means lower odds but stronger Gold conversion. Only single-pick wins can qualify for the rare RWA bonus.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {CHARACTERS.map((character) => {
                        const active = selected.includes(character.id);
                        return (
                          <button key={character.id} onClick={() => toggleCharacter(character.id)} className={cn("group relative overflow-hidden rounded-[1.6rem] border p-3 text-left transition-all duration-200 shadow-[0_14px_40px_rgba(0,0,0,0.22)]", active ? `border-[#edd7bc]/28 bg-[#f0dcc6]/10 ${character.glow}` : "border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(255,248,240,0.03),rgba(18,10,8,0.34))] hover:bg-[#f0dcc6]/[0.06]")}>
                            <div className={cn("absolute inset-0 bg-gradient-to-br opacity-70", character.tint)} />
                            <div className="relative flex items-center gap-3">
                              <div className="flex h-16 w-16 items-center justify-center rounded-[1.25rem] border border-[#f0dcc6]/12 bg-[radial-gradient(circle_at_top,rgba(142,95,61,0.24),rgba(28,17,12,0.34))] p-2 shadow-[inset_0_1px_0_rgba(255,245,234,0.06)] backdrop-blur-md">
                                <CharacterArt src={character.image} alt={character.name} className="h-full w-full rounded-xl object-cover mix-blend-lighten" />
                              </div>
                              <div>
                                <div className="text-base font-bold">{character.name}</div>
                                <div className="text-xs uppercase tracking-[0.18em] text-white/55">{active ? "Selected" : "Tap to select"}</div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="rounded-[1.3rem] border border-red-300/15 bg-red-500/10 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">Hit Chance</div><div className="mt-2 text-2xl font-black">{tier.hitChance}%</div></div>
                      <div className="rounded-[1.3rem] border border-red-300/15 bg-red-500/10 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">Gold Rate</div><div className="mt-2 text-2xl font-black">{tier.goldRate.toFixed(2)}x</div></div>
                      <div className="rounded-[1.3rem] border border-red-300/15 bg-red-500/10 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">RWA Bonus</div><div className="mt-2 text-2xl font-black">{tier.rwaEligible ? "Yes" : "No"}</div></div>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => setStep(1)} className="h-14 flex-1 rounded-2xl border border-white/10 bg-white/5 text-white hover:bg-white/10">Back</button>
                      <button onClick={() => setStep(3)} disabled={selected.length < 1 || selected.length > 3} className="h-14 flex-1 rounded-2xl bg-red-600 text-base font-bold hover:bg-red-500 disabled:opacity-50">Review Entry</button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div key="step3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                    <div>
                      <div className="text-sm font-semibold text-white/90">3. Review</div>
                      <p className="mt-1 text-sm leading-6 text-white/60">Earlier entries get a stronger multiplier, but late-month plays still remain viable.</p>
                    </div>
                    <div className="rounded-[1.6rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-5">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div><div className="text-xs uppercase tracking-[0.18em] text-white/45">Deposit</div><div className="mt-2 text-3xl font-black">{format(depositNum)} BIRB</div></div>
                        <div><div className="text-xs uppercase tracking-[0.18em] text-white/45">Selected Faces</div><div className="mt-2 text-2xl font-black leading-tight md:text-3xl">{selected.map((s) => CHARACTERS.find((c) => c.id === s)?.name).join(" + ")}</div></div>
                        <div><div className="text-xs uppercase tracking-[0.18em] text-white/45">Risk Profile</div><div className="mt-2 text-2xl font-bold">{tier.label}</div></div>
                        <div><div className="text-xs uppercase tracking-[0.18em] text-white/45">Gold if Correct</div><div className="mt-2 text-2xl font-bold text-emerald-300">{format(goldIfCorrect)} Gold</div></div>
                      </div>
                      <div className="mt-5 grid gap-3 md:grid-cols-3">
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">Hit Chance</div><div className="mt-2 text-xl font-bold">{tier.hitChance}%</div></div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">Time Multiplier</div><div className="mt-2 text-xl font-bold">{timeMultiplier.toFixed(2)}x</div></div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">Month Day</div><div className="mt-2 text-xl font-bold">Day {dayOfMonth}</div></div>
                      </div>
                    </div>
                    <div className="rounded-[1.3rem] border border-white/10 bg-white/5 p-4">
                      <div className="mb-2 flex items-center justify-between text-sm text-white/70"><span>Time-weighted bonus preview</span><span>Day {dayOfMonth}</span></div>
                      <input type="range" min={1} max={30} value={dayOfMonth} onChange={(e) => setDayOfMonth(Number(e.target.value))} className="w-full" />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => setStep(2)} className="h-14 flex-1 rounded-2xl border border-white/10 bg-white/5 text-white hover:bg-white/10">Back</button>
                      <button onClick={startPlay} className="h-14 flex-1 rounded-2xl bg-red-600 text-base font-bold hover:bg-red-500">Spin the Prism</button>
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div key="step4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                    <div>
                      <div className="text-sm font-semibold text-white/90">4. Result</div>
                      <p className="mt-1 text-sm leading-6 text-white/60">This is a front-end concept state only. There is no backend, wallet, or claim logic wired yet.</p>
                    </div>
                    <div className={cn("rounded-[1.7rem] border p-5", resultTone === "win" ? "border-emerald-400/25 bg-emerald-500/10" : "border-white/10 bg-white/5")}>
                      <div className="text-xs uppercase tracking-[0.18em] text-white/45">Outcome</div>
                      <div className="mt-2 text-3xl font-black">{won ? "Hit. Gold earned." : "Miss. No Gold this round."}</div>
                      <div className="mt-3 text-sm leading-6 text-white/65">
                        {won ? `The prism landed on ${CHARACTERS.find((c) => c.id === landed)?.name}. Your pick matched, so this entry earns Gold.` : `The prism landed on ${CHARACTERS.find((c) => c.id === landed)?.name}. Your deposited BIRB is still returned at month end.`}
                      </div>
                      <div className="mt-5 grid gap-3 md:grid-cols-3">
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">Gold Earned</div><div className="mt-2 text-2xl font-black text-emerald-300">{format(goldEarned)}</div></div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">Selected</div><div className="mt-2 text-xl font-bold">{selected.length} Face{selected.length > 1 ? "s" : ""}</div></div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-4"><div className="text-xs uppercase tracking-[0.18em] text-white/45">RWA Eligible</div><div className="mt-2 text-xl font-bold">{selected.length === 1 && won ? "Yes" : "No"}</div></div>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={resetRound} className="h-14 flex-1 rounded-2xl border border-white/10 bg-white/5 text-white hover:bg-white/10"><RotateCcw className="mr-2 inline h-4 w-4" /> New Entry</button>
                      <button onClick={() => setStep(1)} className="h-14 flex-1 rounded-2xl bg-red-600 text-base font-bold hover:bg-red-500">Play Again</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
