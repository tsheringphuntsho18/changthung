import { useState, useCallback } from 'react'
import {
  ArrowLeft,
  Users,
  Plus,
  Trash2,
  ChevronRight,
  RefreshCw,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Crown,
} from 'lucide-react'

// ─── Types ───────────────────────────────────────────────────────────────────

type GameMode = 'phob' | 'imposter' | 'truth'
type Screen = 'menu' | 'setup' | 'game' | 'imposter-reveal' | 'imposter-vote' | 'imposter-result'

// ─── Game Content ─────────────────────────────────────────────────────────────

const PHOB_CARDS = [
  { text: "The last person to correctly pronounce 'Nga Choe Lu Gaa' without laughing takes 2 sips.", sips: 2 },
  { text: "If you have ever been stuck at a check-post because you forgot your CID, take a sip.", sips: 1 },
  { text: "Everyone vote on who is most likely to get lost in Thimphu after 11 PM. The person with the most votes drinks.", sips: 2 },
  { text: "If you are wearing a Gho or Kira right now, hand out 3 sips. If you are in pajamas, drink.", sips: 3 },
  { text: "Whoever last ate Ema Datshi that was suspiciously weak gives 2 sips. If you complained about it being too spicy anyway, drink.", sips: 2 },
  { text: "If you have ever pretended your phone died to avoid a Dzongkha phone call, take 2 sips.", sips: 2 },
  { text: "Call out the person most likely to doze off during a tsechu. They take 2 sips — or defend themselves for 30 seconds.", sips: 2 },
  { text: "If you have ever smuggled snacks into Tashichho Dzong grounds, take a sip in shame.", sips: 1 },
  { text: "The player who has been to Paro airport the most times this year hands out 3 sips.", sips: 3 },
  { text: "Everyone who has texted their Dasho boss at midnight for non-urgent matters, take a sip.", sips: 1 },
  { text: "If you have used the excuse 'I was stuck in Thimphu traffic' when there was no traffic, take 2 sips.", sips: 2 },
  { text: "Whoever paid full price at the CFM vegetable stalls without bargaining owes everyone a sip.", sips: 1 },
  { text: "If you have ever pretended to know what 'Ya Doo' means in context but had zero idea, take a sip.", sips: 1 },
  { text: "The person who last shared a Bhutan Broadcasting Service clip unironically takes 2 sips.", sips: 2 },
  { text: "If your last selfie was taken at the Tiger's Nest viewpoint, you must take a sip AND explain why it was not at the actual monastery.", sips: 1 },
  { text: "Everyone who has fallen asleep in a government meeting takes a sip. The ones awake give out 2.", sips: 2 },
  { text: "Whoever can name all 20 dzongkhags without checking their phone hands out 4 sips. Otherwise they drink 2.", sips: 4 },
  { text: "If you have ever blamed load-shedding for being late, take a sip. If Bhutan doesn't even have load-shedding anymore but you still used it, take 3.", sips: 3 },
  { text: "Call out who in the group would most likely become a civil servant and never leave. That person hands out 2 sips.", sips: 2 },
  { text: "If you own at least one Lhasey or Kabney that you have never actually worn correctly, take a sip.", sips: 1 },
  { text: "Whoever says 'Druk Air' instead of 'Bhutan Airlines' first in this round takes 1 sip. Yes, we know.", sips: 1 },
  { text: "Everyone who has panic-bought Ara for a surprise guest takes a sip together.", sips: 1 },
  { text: "If you have used your relative's government connection to speed something up, take 2 sips and own it.", sips: 2 },
  { text: "Take a sip according to the letters in your name." },
]

const IMPOSTER_PAIRS = [
  { regular: 'Suja (Butter Tea)', imposter: 'Ngaja (Sweet Tea)', category: 'Drinks' },
  { regular: 'Ema Datshi', imposter: 'Kewa Datshi', category: 'Food' },
  { regular: 'Centenary Farmers Market (CFM)', imposter: 'Clock Tower Square', category: 'Places' },
  { regular: 'Druk 11000', imposter: 'Zumzin', category: 'Drinks' },
  { regular: 'Tashichho Dzong', imposter: 'Simtokha Dzong', category: 'Landmarks' },
  { regular: 'Tiger\'s Nest (Paro Taktsang)', imposter: 'Chele La Pass', category: 'Tourism' },
  { regular: 'Gho (Male Dress)', imposter: 'Kabney', category: 'Attire' },
  { regular: 'Kira (Female Dress)', imposter: 'Rachu', category: 'Attire' },
  { regular: 'Tsechu Festival', imposter: 'Losar (New Year)', category: 'Festivals' },
  { regular: 'Mojo Park', imposter: 'Space 34', category: 'Nightlife' },
  { regular: 'Phaksha Paa (Pork with chilli)', imposter: 'Jasha Maru (Spicy chicken)', category: 'Food' },
  { regular: 'Druk Polo', imposter: 'Archery (Datse)', category: 'Sports' },
  { regular: 'Sangaygang Tower', imposter: 'Kuensel Phodrang (Buddha Point)', category: 'Thimphu' },
  { regular: 'Bumthang Brewery', imposter: 'Swiss Farm', category: 'Bumthang' },
  { regular: 'Royal Bhutan Police', imposter: 'Desuung (Guardians of Peace)', category: 'Institutions' },
]

const TRUTH_CARDS = [
  { text: "Who is your secret crush in your office or college group? Answer honestly or drink. The group decides if you are vague enough to count.", drink: "Drink 2 big sips if you refuse." },
  { text: "Have you ever faked an illness to miss a family Losar gathering? If yes, confess the lie in full detail — or drink.", drink: "Drink 3 sips for staying silent." },
  { text: "What is the most embarrassing thing you have done at Mojo Park or any club in Thimphu? Confess or take 3 big sips.", drink: "3 sips minimum, 5 if it involves a karaoke mic." },
  { text: "Who in this room do you think has the worst tolerance for spicy Ema Datshi? Point at them. They drink, or you drink to protect them.", drink: "One of you is drinking. Negotiate." },
  { text: "Have you ever pretended to be a tourist in Bhutan to avoid talking to someone you knew? Confess or drink.", drink: "2 sips for denial, 1 sip for truth." },
  { text: "What is the most embarrassing text you sent to your boss by accident? Read it aloud or drink 3 sips.", drink: "3 sips if you spare us." },
  { text: "If your Dzongkhag posted your browsing history publicly, what would be the most embarrassing page? Say it or take 3 sips.", drink: "3 sips buys your privacy." },
  { text: "Have you ever lied about your age to get cheaper entry somewhere in Thimphu? Which venue? Confess or drink.", drink: "2 sips if you protect the hustle." },
  { text: "Who in this group would you trust least with your SBI Bhutan PIN? Name them. They can defend themselves or hand you 2 sips.", drink: "2 sips if you refuse to name anyone." },
  { text: "Confess your most petty revenge on a coworker or classmate. If it involved a printer, you already owe 1 sip. Drink 3 to skip.", drink: "3 sips for silence." },
  { text: "Have you ever photo-edited your face before sending a government ID photo? Confess or drink.", drink: "2 sips. The RGoB has your real face anyway." },
  { text: "What is the longest you have slept during a dzong ceremony without being noticed? Or drink 2 sips.", drink: "2 sips for the dignified exit." },
  { text: "Name the most questionable thing you have bought at the weekend market. The group rates its embarrassment from 1–10. Lowest score gets 2 sips, highest score is safe.", drink: "Group votes determine the fate." },
  { text: "If you could have any Bhutanese politician's salary but had to do their actual job for a year, who would you pick and why? Refuse to answer and take 3 sips.", drink: "3 sips for diplomacy." },
  { text: "Have you ever sung Bhutanese folk songs confidently but completely wrong in front of others? Demonstrate 10 seconds now or drink 2 sips.", drink: "The performance is non-negotiable or it's 2 sips." },
  { text: "What is the worst advice you have ever given a friend that they actually took? Confess or drink. Extra sip if it involved romance.", drink: "2 sips. The friend can add commentary." },
  { text: "Who in this group is most likely to join the civil service just for the benefits and never actually work? Name them or drink 2 sips.", drink: "2 sips protects the innocent." },
  { text: "Confess a shortcut you use to deal with Thimphu bureaucracy that technically bends the rules. Or drink 3 sips and say 'the system is fine.'", drink: "3 sips if the system is 'fine.'" },
]

// ─── Sub-components ────────────────────────────────────────────────────────────

function MandalaDecor() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      <div className="mandala-bg" style={{ width: 600, height: 600, top: -200, right: -200, opacity: 0.4 }} />
      <div className="mandala-bg" style={{ width: 400, height: 400, bottom: -150, left: -100, opacity: 0.3 }} />
      <div className="mandala-bg" style={{ width: 200, height: 200, top: '40%', left: '10%', opacity: 0.2 }} />
      {/* Inner rings */}
      <div className="mandala-bg" style={{ width: 540, height: 540, top: -170, right: -170, opacity: 0.25 }} />
      <div className="mandala-bg" style={{ width: 480, height: 480, top: -140, right: -140, opacity: 0.15 }} />
    </div>
  )
}

function DragonIcon({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 4C24 4 18 10 16 16C14 22 16 26 20 28C22 29 24 30 24 30C24 30 26 29 28 28C32 26 34 22 32 16C30 10 24 4 24 4Z" fill="url(#dg1)" />
      <path d="M14 20C10 22 8 26 10 30C12 34 18 35 22 32L24 30C24 30 20 29 18 27C16 25 14 20 14 20Z" fill="url(#dg1)" opacity="0.7"/>
      <path d="M34 20C38 22 40 26 38 30C36 34 30 35 26 32L24 30C24 30 28 29 30 27C32 25 34 20 34 20Z" fill="url(#dg1)" opacity="0.7"/>
      <path d="M20 30C18 33 19 37 22 39C24 40 26 40 28 39C31 37 32 33 30 30L24 30Z" fill="url(#dg1)" opacity="0.9"/>
      <path d="M8 14C8 14 10 12 13 13C16 14 16 18 14 20" stroke="url(#dg1)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <path d="M40 14C40 14 38 12 35 13C32 14 32 18 34 20" stroke="url(#dg1)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <circle cx="20" cy="14" r="1.5" fill="#F0C860"/>
      <circle cx="28" cy="14" r="1.5" fill="#F0C860"/>
      <defs>
        <linearGradient id="dg1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0C860"/>
          <stop offset="100%" stopColor="#8B6E2A"/>
        </linearGradient>
      </defs>
    </svg>
  )
}

// ─── Main Menu ────────────────────────────────────────────────────────────────

const MODE_CONFIG = {
  phob: {
    icon: '🃏',
    title: 'The Phob',
    subtitle: 'Card Draw',
    desc: 'Rapid-fire group challenges, wild rules, and glorious call-outs.',
    tags: ['Group', 'Fast', 'Chaos'],
    color: '#C0392B',
    gradient: 'linear-gradient(135deg, rgba(192,57,43,0.15), rgba(192,57,43,0.03))',
  },
  imposter: {
    icon: '🕵️',
    title: 'Chhu-Sip',
    subtitle: 'Imposter',
    desc: 'One player has a different word. Debate, deduce, and expose.',
    tags: ['Social', 'Deduction', 'Drama'],
    color: '#2980B9',
    gradient: 'linear-gradient(135deg, rgba(41,128,185,0.15), rgba(41,128,185,0.03))',
  },
  truth: {
    icon: '🌶️',
    title: 'Truth or Drink',
    subtitle: 'Bhutanese Edition',
    desc: 'Spicy local questions. Answer honestly or face the consequences.',
    tags: ['Spicy', 'Personal', 'Confess'],
    color: '#D4A843',
    gradient: 'linear-gradient(135deg, rgba(212,168,67,0.15), rgba(212,168,67,0.03))',
  },
}

function MainMenu({ onSelect }: { onSelect: (mode: GameMode) => void }) {
  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--charcoal)' }}>
      <MandalaDecor />
      <div className="relative flex flex-col items-center justify-center min-h-screen px-5 py-12" style={{ zIndex: 1 }}>
        {/* Header */}
        <div className="text-center mb-12 animate-fade-up">
          <div className="flex justify-center mb-5">
            <div className="animate-float">
              <DragonIcon size={56} />
            </div>
          </div>
          <p className="font-cinzel text-xs tracking-widest mb-3" style={{ color: 'var(--gold-dim)', letterSpacing: '0.25em' }}>
            DRUK DRINKING GAMES
          </p>
          <h1 className="font-cinzel-deco text-4xl font-black mb-3 text-gold-shimmer leading-tight">
            Phob & Ara
          </h1>
          <p className="font-crimson text-lg" style={{ color: 'var(--text-secondary)' }}>
            Bhutan's finest drinking game collection
          </p>
          <div className="ornament mt-5 mx-auto" style={{ maxWidth: 240 }}>
            <span className="font-cinzel text-xs tracking-widest" style={{ color: 'var(--gold-dim)' }}>
              ❖
            </span>
          </div>
        </div>

        {/* Mode Cards */}
        <div className="w-full max-w-md flex flex-col gap-4">
          {(Object.entries(MODE_CONFIG) as [GameMode, typeof MODE_CONFIG.phob][]).map(([mode, cfg], i) => (
            <button
              key={mode}
              onClick={() => onSelect(mode)}
              className={`w-full text-left rounded-2xl p-5 card-hover animate-fade-up delay-${(i + 2) * 100}`}
              style={{
                background: cfg.gradient,
                border: `1px solid rgba(${mode === 'phob' ? '192,57,43' : mode === 'imposter' ? '41,128,185' : '212,168,67'},0.25)`,
                boxShadow: `0 4px 24px rgba(0,0,0,0.3)`,
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="text-3xl flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--slate-mid)', border: '1px solid var(--slate-border)' }}
                >
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-cinzel font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                      {cfg.title}
                    </span>
                    <span className="font-crimson text-sm" style={{ color: cfg.color }}>
                      {cfg.subtitle}
                    </span>
                  </div>
                  <p className="font-crimson text-sm leading-snug mb-3" style={{ color: 'var(--text-secondary)' }}>
                    {cfg.desc}
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {cfg.tags.map(tag => (
                      <span
                        key={tag}
                        className="font-cinzel text-xs px-2 py-0.5 rounded-full"
                        style={{
                          background: 'var(--slate-mid)',
                          color: 'var(--text-dim)',
                          border: '1px solid var(--slate-border)',
                          fontSize: '0.65rem',
                          letterSpacing: '0.1em',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <ChevronRight size={18} style={{ color: cfg.color, flexShrink: 0, marginTop: 2 }} />
              </div>
            </button>
          ))}
        </div>

        <p className="font-crimson text-sm mt-10 animate-fade-up delay-600" style={{ color: 'var(--text-dim)', textAlign: 'center' }}>
          Please drink responsibly. Know your limits.<br />
          <span style={{ color: 'var(--gold-dim)' }}>Tashi Delek</span>
        </p>
      </div>
    </div>
  )
}

// ─── Player Setup ─────────────────────────────────────────────────────────────

function PlayerSetup({
  mode,
  onStart,
  onBack,
}: {
  mode: GameMode
  onStart: (players: string[]) => void
  onBack: () => void
}) {
  const cfg = MODE_CONFIG[mode]
  const minPlayers = mode === 'imposter' ? 4 : 2
  const [players, setPlayers] = useState<string[]>(['', ''])

  const addPlayer = () => {
    if (players.length < 10) setPlayers(p => [...p, ''])
  }

  const removePlayer = (i: number) => {
    if (players.length > minPlayers) setPlayers(p => p.filter((_, idx) => idx !== i))
  }

  const updatePlayer = (i: number, val: string) => {
    setPlayers(p => p.map((n, idx) => (idx === i ? val : n)))
  }

  const validPlayers = players.filter(n => n.trim().length > 0)
  const canStart = validPlayers.length >= minPlayers

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--charcoal)' }}>
      <MandalaDecor />
      <div className="relative flex flex-col min-h-screen px-5 pt-10 pb-10 max-w-md mx-auto w-full" style={{ zIndex: 1 }}>
        {/* Back */}
        <button onClick={onBack} className="flex items-center gap-2 mb-8 btn-ghost" style={{ alignSelf: 'flex-start', padding: '8px 16px' }}>
          <ArrowLeft size={14} />
          <span>Back</span>
        </button>

        {/* Header */}
        <div className="mb-8 animate-fade-up">
          <p className="font-cinzel text-xs tracking-widest mb-2" style={{ color: cfg.color, letterSpacing: '0.2em' }}>
            {cfg.title.toUpperCase()} — {cfg.subtitle.toUpperCase()}
          </p>
          <h2 className="font-cinzel-deco text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Who's Playing?
          </h2>
          <p className="font-crimson text-base" style={{ color: 'var(--text-secondary)' }}>
            Add at least {minPlayers} players to begin. Names keep it personal.
          </p>
        </div>

        {/* Player inputs */}
        <div className="flex flex-col gap-3 mb-6 animate-fade-up delay-100">
          {players.map((name, i) => (
            <div key={i} className="flex gap-2 items-center">
              <div className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 font-cinzel font-bold text-xs" style={{ background: 'var(--slate-mid)', border: '1px solid var(--slate-border)', color: 'var(--gold)' }}>
                {i + 1}
              </div>
              <input
                className="game-input flex-1"
                placeholder={`Player ${i + 1} name…`}
                value={name}
                onChange={e => updatePlayer(i, e.target.value)}
                maxLength={20}
              />
              {players.length > minPlayers && (
                <button onClick={() => removePlayer(i)} className="flex-shrink-0 p-2 rounded-lg transition-colors" style={{ color: 'var(--text-dim)' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--red-accent)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-dim)')}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add player */}
        {players.length < 10 && (
          <button
            onClick={addPlayer}
            className="flex items-center gap-2 px-4 py-3 rounded-xl mb-8 animate-fade-up delay-200 transition-all"
            style={{
              background: 'var(--slate-mid)',
              border: '1px dashed var(--slate-border)',
              color: 'var(--text-dim)',
              fontFamily: 'Cinzel, serif',
              fontSize: '0.8rem',
              letterSpacing: '0.08em',
              cursor: 'pointer',
            }}
          >
            <Plus size={14} />
            Add another player
          </button>
        )}

        {/* Start button */}
        <div className="mt-auto animate-fade-up delay-300">
          <div className="flex items-center gap-2 mb-4">
            <Users size={14} style={{ color: 'var(--text-dim)' }} />
            <span className="font-crimson text-sm" style={{ color: 'var(--text-dim)' }}>
              {validPlayers.length} player{validPlayers.length !== 1 ? 's' : ''} ready
              {!canStart && ` — need ${minPlayers - validPlayers.length} more`}
            </span>
          </div>
          <button
            className="btn-gold w-full"
            disabled={!canStart}
            onClick={() => onStart(validPlayers)}
            style={{ opacity: canStart ? 1 : 0.4, cursor: canStart ? 'pointer' : 'not-allowed', fontSize: '0.9rem', padding: '16px' }}
          >
            Start Game
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Phob Game ────────────────────────────────────────────────────────────────

function PhobGame({ players, onBack }: { players: string[]; onBack: () => void }) {
  const [deck] = useState(() => {
    const shuffled = [...PHOB_CARDS].sort(() => Math.random() - 0.5)
    return shuffled
  })
  const [idx, setIdx] = useState(0)
  const [isFlipping, setIsFlipping] = useState(false)
  const [key, setKey] = useState(0)

  const currentPlayer = players[idx % players.length]
  const card = deck[idx % deck.length]
  const totalDrawn = idx + 1

  const nextCard = () => {
    if (isFlipping) return
    setIsFlipping(true)
    setTimeout(() => {
      setIdx(i => i + 1)
      setKey(k => k + 1)
      setIsFlipping(false)
    }, 300)
  }

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--charcoal)' }}>
      <MandalaDecor />
      <div className="relative flex flex-col min-h-screen px-5 pt-10 pb-10 max-w-md mx-auto w-full" style={{ zIndex: 1 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="btn-ghost" style={{ padding: '8px 14px', fontSize: '0.75rem' }}>
            <span className="flex items-center gap-1"><ArrowLeft size={12} /> Menu</span>
          </button>
          <div className="text-center">
            <p className="font-cinzel text-xs tracking-widest" style={{ color: 'var(--gold-dim)', letterSpacing: '0.2em' }}>
              THE PHOB
            </p>
          </div>
          <div className="font-crimson text-sm" style={{ color: 'var(--text-dim)' }}>
            #{totalDrawn}
          </div>
        </div>

        {/* Current player */}
        <div className="text-center mb-6 animate-fade-up">
          <p className="font-crimson text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Now drawing</p>
          <div
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full"
            style={{ background: 'var(--slate-mid)', border: '1px solid var(--slate-border)' }}
          >
            <Crown size={12} style={{ color: 'var(--gold)' }} />
            <span className="font-cinzel font-bold text-base" style={{ color: 'var(--gold)' }}>
              {currentPlayer}
            </span>
          </div>
        </div>

        {/* Card */}
        <div
          key={key}
          className="flex-1 flex flex-col items-center justify-center animate-card-flip"
        >
          <div
            className="w-full rounded-3xl p-8 flex flex-col items-center text-center relative overflow-hidden"
            style={{
              background: 'var(--slate-card)',
              border: '1px solid var(--slate-border)',
              minHeight: 300,
              boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(212,168,67,0.08)',
            }}
          >
            {/* Top ornament */}
            <div className="font-cinzel text-xs tracking-widest mb-6" style={{ color: 'var(--gold-dim)', letterSpacing: '0.3em' }}>
              ❖  DRAW  ❖
            </div>

            {/* Card text */}
            <p className="font-crimson text-xl leading-relaxed mb-8" style={{ color: 'var(--text-primary)', fontSize: '1.25rem' }}>
              {card.text}
            </p>

            {/* Sips badge */}
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-full"
              style={{ background: 'rgba(212,168,67,0.12)', border: '1px solid rgba(212,168,67,0.3)' }}
            >
              <span style={{ color: 'var(--gold)', fontFamily: 'Cinzel, serif', fontSize: '0.75rem', letterSpacing: '0.15em' }}>
                {card.sips} {card.sips === 1 ? 'SIP' : 'SIPS'}
              </span>
            </div>

            {/* Background watermark */}
            <div className="absolute -bottom-8 -right-8 text-8xl opacity-5 pointer-events-none select-none">
              🃏
            </div>
          </div>
        </div>

        {/* Player row */}
        <div className="flex gap-2 justify-center flex-wrap mt-6 mb-6">
          {players.map((p, i) => (
            <span
              key={p}
              className="font-crimson text-xs px-3 py-1 rounded-full"
              style={{
                background: i === idx % players.length ? 'rgba(212,168,67,0.15)' : 'var(--slate-mid)',
                border: `1px solid ${i === idx % players.length ? 'rgba(212,168,67,0.4)' : 'var(--slate-border)'}`,
                color: i === idx % players.length ? 'var(--gold)' : 'var(--text-dim)',
              }}
            >
              {p}
            </span>
          ))}
        </div>

        {/* Next button */}
        <button className="btn-gold w-full flex items-center justify-center gap-2" onClick={nextCard} style={{ fontSize: '0.9rem', padding: '16px' }}>
          <RefreshCw size={14} />
          Draw Next Card
        </button>
      </div>
    </div>
  )
}

// ─── Truth Game ───────────────────────────────────────────────────────────────

function TruthGame({ players, onBack }: { players: string[]; onBack: () => void }) {
  const [deck] = useState(() => [...TRUTH_CARDS].sort(() => Math.random() - 0.5))
  const [idx, setIdx] = useState(0)
  const [key, setKey] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const currentPlayer = players[idx % players.length]
  const card = deck[idx % deck.length]

  const next = () => {
    setRevealed(false)
    setTimeout(() => {
      setIdx(i => i + 1)
      setKey(k => k + 1)
    }, 50)
  }

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--charcoal)' }}>
      <MandalaDecor />
      <div className="relative flex flex-col min-h-screen px-5 pt-10 pb-10 max-w-md mx-auto w-full" style={{ zIndex: 1 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="btn-ghost" style={{ padding: '8px 14px', fontSize: '0.75rem' }}>
            <span className="flex items-center gap-1"><ArrowLeft size={12} /> Menu</span>
          </button>
          <p className="font-cinzel text-xs tracking-widest" style={{ color: 'var(--gold-dim)', letterSpacing: '0.2em' }}>
            TRUTH OR DRINK
          </p>
          <div className="font-crimson text-sm" style={{ color: 'var(--text-dim)' }}>#{idx + 1}</div>
        </div>

        {/* Player */}
        <div className="text-center mb-6 animate-fade-up">
          <p className="font-crimson text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>In the hot seat</p>
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full" style={{ background: 'rgba(192,57,43,0.12)', border: '1px solid rgba(192,57,43,0.3)' }}>
            <span className="font-cinzel font-bold text-base" style={{ color: '#E74C3C' }}>
              {currentPlayer}
            </span>
          </div>
        </div>

        {/* Card */}
        <div key={key} className="flex-1 flex flex-col items-center justify-center animate-card-flip">
          <div
            className="w-full rounded-3xl p-8 flex flex-col text-center relative overflow-hidden"
            style={{
              background: 'var(--slate-card)',
              border: '1px solid var(--slate-border)',
              minHeight: 320,
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            }}
          >
            <div className="font-cinzel text-xs tracking-widest mb-6" style={{ color: '#C0392B', letterSpacing: '0.3em' }}>
              🌶  TRUTH OR DRINK  🌶
            </div>

            <p className="font-crimson text-xl leading-relaxed flex-1 flex items-center justify-center" style={{ color: 'var(--text-primary)', fontSize: '1.2rem' }}>
              {card.text}
            </p>

            {/* Penalty */}
            <div
              className="mt-6 px-4 py-3 rounded-xl cursor-pointer transition-all"
              style={{
                background: revealed ? 'rgba(192,57,43,0.12)' : 'var(--slate-mid)',
                border: `1px solid ${revealed ? 'rgba(192,57,43,0.4)' : 'var(--slate-border)'}`,
              }}
              onClick={() => setRevealed(r => !r)}
            >
              <div className="flex items-center justify-center gap-2">
                {revealed ? <Eye size={13} style={{ color: '#E74C3C' }} /> : <EyeOff size={13} style={{ color: 'var(--text-dim)' }} />}
                <span className="font-cinzel text-xs tracking-widest" style={{ color: revealed ? '#E74C3C' : 'var(--text-dim)', letterSpacing: '0.12em', fontSize: '0.7rem' }}>
                  {revealed ? 'PENALTY' : 'TAP TO REVEAL PENALTY'}
                </span>
              </div>
              {revealed && (
                <p className="font-crimson text-sm mt-2" style={{ color: '#E74C3C' }}>
                  {card.drink}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Players */}
        <div className="flex gap-2 justify-center flex-wrap mt-6 mb-6">
          {players.map((p, i) => (
            <span key={p} className="font-crimson text-xs px-3 py-1 rounded-full"
              style={{
                background: i === idx % players.length ? 'rgba(192,57,43,0.12)' : 'var(--slate-mid)',
                border: `1px solid ${i === idx % players.length ? 'rgba(192,57,43,0.4)' : 'var(--slate-border)'}`,
                color: i === idx % players.length ? '#E74C3C' : 'var(--text-dim)',
              }}>
              {p}
            </span>
          ))}
        </div>

        <button className="btn-gold w-full flex items-center justify-center gap-2" onClick={next} style={{ fontSize: '0.9rem', padding: '16px' }}>
          <RefreshCw size={14} />
          Next Question
        </button>
      </div>
    </div>
  )
}

// ─── Imposter Game ────────────────────────────────────────────────────────────

interface ImposterRound {
  pair: typeof IMPOSTER_PAIRS[0]
  imposterIdx: number
  players: string[]
}

function ImposterGame({ players, onBack }: { players: string[]; onBack: () => void }) {
  const [rounds] = useState<ImposterRound[]>(() =>
    [...IMPOSTER_PAIRS]
      .sort(() => Math.random() - 0.5)
      .map(pair => ({
        pair,
        imposterIdx: Math.floor(Math.random() * players.length),
        players,
      }))
  )

  const [roundIdx, setRoundIdx] = useState(0)
  const [screen, setScreen] = useState<'reveal' | 'discuss' | 'vote' | 'result'>('reveal')
  const [revealedFor, setRevealedFor] = useState<number | null>(null)
  const [seenPlayers, setSeenPlayers] = useState<boolean[]>(() => new Array(players.length).fill(false))
  const [votedFor, setVotedFor] = useState<number | null>(null)

  const round = rounds[roundIdx % rounds.length]

  const revealFor = (pIdx: number) => {
    setRevealedFor(pIdx)
    setSeenPlayers(prev => {
      const next = [...prev]
      next[pIdx] = true
      return next
    })
  }

  const hideReveal = () => setRevealedFor(null)

  const allSeen = seenPlayers.every(Boolean)

  const startDiscuss = () => {
    setScreen('discuss')
  }

  const startVote = () => {
    setScreen('vote')
    setVotedFor(null)
  }

  const submitVote = () => {
    setScreen('result')
  }

  const nextRound = () => {
    setRoundIdx(r => r + 1)
    setScreen('reveal')
    setRevealedFor(null)
    setSeenPlayers(new Array(players.length).fill(false))
    setVotedFor(null)
  }

  const imposterCaught = votedFor === round.imposterIdx

  if (screen === 'reveal') {
    return (
      <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--charcoal)' }}>
        <MandalaDecor />
        <div className="relative flex flex-col min-h-screen px-5 pt-10 pb-10 max-w-md mx-auto w-full" style={{ zIndex: 1 }}>
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="btn-ghost" style={{ padding: '8px 14px', fontSize: '0.75rem' }}>
              <span className="flex items-center gap-1"><ArrowLeft size={12} /> Menu</span>
            </button>
            <p className="font-cinzel text-xs tracking-widest" style={{ color: '#2980B9', letterSpacing: '0.2em' }}>
              CHHU-SIP IMPOSTER
            </p>
            <div className="font-crimson text-sm" style={{ color: 'var(--text-dim)' }}>R{roundIdx + 1}</div>
          </div>

          <div className="text-center mb-8 animate-fade-up">
            <h2 className="font-cinzel-deco text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Secret Word Reveal
            </h2>
            <p className="font-crimson text-base" style={{ color: 'var(--text-secondary)' }}>
              Pass the phone. Each player taps their name to see their word — alone.
            </p>
            <div className="mt-2">
              <span className="font-cinzel text-xs px-3 py-1 rounded-full" style={{ background: 'rgba(41,128,185,0.12)', border: '1px solid rgba(41,128,185,0.3)', color: '#5DADE2', letterSpacing: '0.1em', fontSize: '0.7rem' }}>
                CATEGORY: {round.pair.category}
              </span>
            </div>
          </div>

          {/* Player tap list */}
          <div className="flex flex-col gap-3 animate-fade-up delay-100">
            {players.map((p, i) => (
              <div key={p}>
                {revealedFor === i ? (
                  <div
                    className="rounded-2xl p-5 text-center relative"
                    style={{ background: 'var(--slate-card)', border: '1px solid rgba(41,128,185,0.3)' }}
                  >
                    <p className="font-crimson text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                      {p}, your word is:
                    </p>
                    <p className="font-cinzel text-2xl font-bold mb-3" style={{ color: i === round.imposterIdx ? '#E74C3C' : '#5DADE2' }}>
                      {i === round.imposterIdx ? round.pair.imposter : round.pair.regular}
                    </p>
                    {i === round.imposterIdx && (
                      <p className="font-crimson text-xs" style={{ color: '#E74C3C' }}>You are the IMPOSTER. Blend in.</p>
                    )}
                    <button onClick={hideReveal} className="mt-3 btn-ghost" style={{ padding: '8px 20px', fontSize: '0.75rem' }}>
                      Done — Hide Word
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => revealFor(i)}
                    className="w-full flex items-center justify-between px-5 py-4 rounded-2xl card-hover"
                    style={{
                      background: seenPlayers[i] ? 'rgba(39,174,96,0.08)' : 'var(--slate-card)',
                      border: `1px solid ${seenPlayers[i] ? 'rgba(39,174,96,0.3)' : 'var(--slate-border)'}`,
                    }}
                  >
                    <span className="font-cinzel text-sm" style={{ color: seenPlayers[i] ? 'var(--green-accent)' : 'var(--text-primary)' }}>
                      {p}
                    </span>
                    <div className="flex items-center gap-2">
                      {seenPlayers[i] ? (
                        <CheckCircle size={16} style={{ color: 'var(--green-accent)' }} />
                      ) : (
                        <span className="font-crimson text-xs" style={{ color: 'var(--text-dim)' }}>Tap to reveal</span>
                      )}
                    </div>
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="mt-auto pt-6">
            <button
              className="btn-gold w-full"
              disabled={!allSeen}
              onClick={startDiscuss}
              style={{ opacity: allSeen ? 1 : 0.4, cursor: allSeen ? 'pointer' : 'not-allowed', padding: '16px' }}
            >
              All Ready — Start Discussion
            </button>
            {!allSeen && (
              <p className="text-center font-crimson text-sm mt-2" style={{ color: 'var(--text-dim)' }}>
                {seenPlayers.filter(Boolean).length}/{players.length} players have seen their word
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (screen === 'discuss') {
    return (
      <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--charcoal)' }}>
        <MandalaDecor />
        <div className="relative flex flex-col min-h-screen px-5 pt-10 pb-10 max-w-md mx-auto w-full" style={{ zIndex: 1 }}>
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="btn-ghost" style={{ padding: '8px 14px', fontSize: '0.75rem' }}>
              <span className="flex items-center gap-1"><ArrowLeft size={12} /> Menu</span>
            </button>
            <p className="font-cinzel text-xs tracking-widest" style={{ color: '#2980B9', letterSpacing: '0.2em' }}>
              DISCUSSION
            </p>
            <div className="font-crimson text-sm" style={{ color: 'var(--text-dim)' }}>R{roundIdx + 1}</div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-up">
            <div className="text-6xl mb-6 animate-float">🕵️</div>
            <h2 className="font-cinzel-deco text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Time to Discuss
            </h2>
            <p className="font-crimson text-lg leading-relaxed mb-8" style={{ color: 'var(--text-secondary)', maxWidth: 320 }}>
              Each player describes their word in <strong style={{ color: 'var(--gold)' }}>one sentence</strong>. No direct naming. The imposter must bluff.
            </p>

            <div
              className="w-full rounded-2xl p-5 mb-8"
              style={{ background: 'var(--slate-card)', border: '1px solid var(--slate-border)' }}
            >
              <p className="font-cinzel text-xs tracking-widest mb-3" style={{ color: 'var(--gold-dim)', letterSpacing: '0.15em' }}>RULES</p>
              <div className="flex flex-col gap-2 text-left">
                {[
                  'Describe your word in exactly one sentence',
                  'No direct naming of your word',
                  'Listen carefully — the imposter is among you',
                  'After everyone speaks, vote for the imposter',
                ].map((rule, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <span className="font-cinzel text-xs flex-shrink-0 mt-0.5" style={{ color: 'var(--gold)' }}>{i + 1}.</span>
                    <span className="font-crimson text-sm" style={{ color: 'var(--text-secondary)' }}>{rule}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 flex-wrap justify-center mb-8">
              {players.map(p => (
                <span key={p} className="vote-chip">{p}</span>
              ))}
            </div>
          </div>

          <button className="btn-gold w-full flex items-center justify-center gap-2" onClick={startVote} style={{ padding: '16px' }}>
            Discussion Done — Vote Now
          </button>
        </div>
      </div>
    )
  }

  if (screen === 'vote') {
    return (
      <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--charcoal)' }}>
        <MandalaDecor />
        <div className="relative flex flex-col min-h-screen px-5 pt-10 pb-10 max-w-md mx-auto w-full" style={{ zIndex: 1 }}>
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="btn-ghost" style={{ padding: '8px 14px', fontSize: '0.75rem' }}>
              <span className="flex items-center gap-1"><ArrowLeft size={12} /> Menu</span>
            </button>
            <p className="font-cinzel text-xs tracking-widest" style={{ color: '#2980B9', letterSpacing: '0.2em' }}>
              THE VOTE
            </p>
            <div className="font-crimson text-sm" style={{ color: 'var(--text-dim)' }}>R{roundIdx + 1}</div>
          </div>

          <div className="text-center mb-8 animate-fade-up">
            <h2 className="font-cinzel-deco text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Who's the Imposter?
            </h2>
            <p className="font-crimson text-base" style={{ color: 'var(--text-secondary)' }}>
              Group consensus — tap to select.
            </p>
          </div>

          <div className="flex flex-col gap-3 animate-fade-up delay-100 flex-1">
            {players.map((p, i) => (
              <button
                key={p}
                onClick={() => setVotedFor(i)}
                className="flex items-center justify-between px-5 py-4 rounded-2xl transition-all"
                style={{
                  background: votedFor === i ? 'rgba(192,57,43,0.12)' : 'var(--slate-card)',
                  border: `1px solid ${votedFor === i ? 'rgba(192,57,43,0.5)' : 'var(--slate-border)'}`,
                  cursor: 'pointer',
                }}
              >
                <span className="font-cinzel text-sm font-medium" style={{ color: votedFor === i ? '#E74C3C' : 'var(--text-primary)' }}>
                  {p}
                </span>
                {votedFor === i && (
                  <div className="flex items-center gap-1">
                    <span className="font-crimson text-xs" style={{ color: '#E74C3C' }}>ACCUSED</span>
                    <XCircle size={14} style={{ color: '#E74C3C' }} />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="mt-6">
            <button
              className="btn-gold w-full"
              disabled={votedFor === null}
              onClick={submitVote}
              style={{ opacity: votedFor !== null ? 1 : 0.4, cursor: votedFor !== null ? 'pointer' : 'not-allowed', padding: '16px' }}
            >
              Confirm Vote
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Result screen
  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--charcoal)' }}>
      <MandalaDecor />
      <div className="relative flex flex-col min-h-screen px-5 pt-10 pb-10 max-w-md mx-auto w-full" style={{ zIndex: 1 }}>
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="btn-ghost" style={{ padding: '8px 14px', fontSize: '0.75rem' }}>
            <span className="flex items-center gap-1"><ArrowLeft size={12} /> Menu</span>
          </button>
          <p className="font-cinzel text-xs tracking-widest" style={{ color: '#2980B9', letterSpacing: '0.2em' }}>
            VERDICT
          </p>
          <div className="font-crimson text-sm" style={{ color: 'var(--text-dim)' }}>R{roundIdx + 1}</div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-up">
          <div className="text-7xl mb-6 animate-float">
            {imposterCaught ? '🎉' : '🤦'}
          </div>
          <h2 className="font-cinzel-deco text-3xl font-black mb-3" style={{ color: imposterCaught ? 'var(--green-accent)' : '#E74C3C' }}>
            {imposterCaught ? 'Caught!' : 'Fooled!'}
          </h2>

          <div
            className="rounded-2xl p-6 mb-6 w-full"
            style={{ background: 'var(--slate-card)', border: '1px solid var(--slate-border)' }}
          >
            <p className="font-crimson text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>The imposter was</p>
            <p className="font-cinzel text-2xl font-bold mb-3" style={{ color: '#E74C3C' }}>
              {players[round.imposterIdx]}
            </p>
            <div className="ornament mb-3"><span style={{ color: 'var(--gold-dim)', fontSize: '0.75rem' }}>❖</span></div>
            <div className="flex gap-4 justify-center">
              <div>
                <p className="font-crimson text-xs mb-1" style={{ color: 'var(--text-dim)' }}>Regular word</p>
                <p className="font-cinzel text-base font-bold" style={{ color: '#5DADE2' }}>{round.pair.regular}</p>
              </div>
              <div style={{ borderLeft: '1px solid var(--slate-border)', margin: '0 4px' }} />
              <div>
                <p className="font-crimson text-xs mb-1" style={{ color: 'var(--text-dim)' }}>Imposter word</p>
                <p className="font-cinzel text-base font-bold" style={{ color: '#E74C3C' }}>{round.pair.imposter}</p>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl p-5 w-full"
            style={{
              background: imposterCaught ? 'rgba(39,174,96,0.08)' : 'rgba(192,57,43,0.08)',
              border: `1px solid ${imposterCaught ? 'rgba(39,174,96,0.3)' : 'rgba(192,57,43,0.3)'}`,
            }}
          >
            <p className="font-cinzel text-xs tracking-widest mb-2" style={{ color: imposterCaught ? 'var(--green-accent)' : '#E74C3C', letterSpacing: '0.15em', fontSize: '0.7rem' }}>
              {imposterCaught ? 'PUNISHMENT' : 'PUNISHMENT'}
            </p>
            <p className="font-crimson text-base" style={{ color: 'var(--text-primary)' }}>
              {imposterCaught
                ? `${players[round.imposterIdx]} is caught! They must down their entire drink.`
                : `${players[round.imposterIdx]} fooled everyone! The entire group drinks.`}
            </p>
          </div>
        </div>

        <button className="btn-gold w-full flex items-center justify-center gap-2 mt-6" onClick={nextRound} style={{ padding: '16px' }}>
          <RefreshCw size={14} />
          Next Round
        </button>
      </div>
    </div>
  )
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [mode, setMode] = useState<GameMode | null>(null)
  const [players, setPlayers] = useState<string[]>([])

  const selectMode = useCallback((m: GameMode) => {
    setMode(m)
    setScreen('setup')
  }, [])

  const startGame = useCallback((p: string[]) => {
    setPlayers(p)
    setScreen('game')
  }, [])

  const goToMenu = useCallback(() => {
    setScreen('menu')
    setMode(null)
    setPlayers([])
  }, [])

  const goToSetup = useCallback(() => {
    setScreen('setup')
    setPlayers([])
  }, [])

  if (screen === 'menu') {
    return <MainMenu onSelect={selectMode} />
  }

  if (screen === 'setup' && mode) {
    return <PlayerSetup mode={mode} onStart={startGame} onBack={goToMenu} />
  }

  if (screen === 'game' && mode) {
    if (mode === 'phob') return <PhobGame players={players} onBack={goToMenu} />
    if (mode === 'truth') return <TruthGame players={players} onBack={goToMenu} />
    if (mode === 'imposter') return <ImposterGame players={players} onBack={goToMenu} />
  }

  return <MainMenu onSelect={selectMode} />
}
