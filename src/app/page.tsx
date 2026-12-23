'use client';

import Image from 'next/image';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';

type Challenge = {
  id: string;
  person: string;
  title: string;
  current: number;
  target: number;
  emoji: string;
  color: string;
  created_at: string;
};

const CHALLENGE_STYLES = [
  { emoji: '🏃', color: 'mint' },
  { emoji: '📚', color: 'blue' },
  { emoji: '🎨', color: 'lilac' },
  { emoji: '🧘', color: 'peach' },
  { emoji: '🎮', color: 'yellow' },
  { emoji: '✨', color: 'pink' },
  { emoji: '🏔️', color: 'blue' },
  { emoji: '🎬', color: 'lilac' },
  { emoji: '😴', color: 'peach' },
  { emoji: '🍳', color: 'yellow' },
  { emoji: '🎵', color: 'pink' },
  { emoji: '✈️', color: 'blue' },
  { emoji: '💰', color: 'mint' },
  { emoji: '🌱', color: 'mint' },
];

const GOAL_TIPS = [
  {
    title: 'Trening og aktivitet',
    items: ['Løpe eller gå 500 km', 'Gå på 25 fjelltopper', '5 000 push-ups', '30 skiturer', 'Svømme 50 km', 'Trene styrke 100 ganger', 'Sykle 1 000 km', 'Fullføre en halvmaraton'],
  },
  {
    title: 'Kultur og læring',
    items: ['Lese 20 bøker', '365 leksjoner i et nytt språk', 'Besøke 12 museer eller utstillinger', 'Høre 52 album du aldri har hørt før', 'Lære 100 nye ord på et språk', 'Se 12 dokumentarer', 'Delta på 6 foredrag eller kurs', 'Lære å snakke i 10 nye emner'],
  },
  {
    title: 'Mat og hjemme',
    items: ['Lage 50 nye retter', 'Bake 12 ting fra bunnen av', 'Gi bort eller selge 100 ting du ikke bruker', 'Koke middag hjemme 200 ganger', 'Prøve 12 nye grønnsaker', 'Være uten energidrikker i 30 dager', 'Planlegge ukemeny i 52 uker', 'Stelle 10 planter gjennom året'],
  },
  {
    title: 'Sosialt og opplevelser',
    items: ['24 spillkvelder eller middager med venner', 'Prøve 12 nye aktiviteter', '10 netter i telt eller hengekøye', 'Besøke 15 nye steder i Norge', 'Ta kontakt med en gammel venn hver måned', 'Arrangere 6 sosiale treff', 'Gi 52 ukesbeskjeder til noen du liker', 'Gå på 12 arrangementer eller konserter'],
  },
  {
    title: 'Kreativt',
    items: ['Ta 52 bilder, ett hver uke', 'Lage 6 små hobbyprosjekter', 'Lære 10 sanger på et instrument', 'Skrive 30 korte historier', 'Tegne eller male 24 ganger', 'Fullføre 12 oppskrifter eller DIY-prosjekter', 'Spille inn 10 egne musikalske ideer', 'Lag en fotobok fra året'],
  },
  {
    title: 'Jobb og personlig utvikling',
    items: ['Fullføre 4 små kurs', 'Les 12 faglige artikler per måned', 'Få et nytt sertifikat', 'Bygg eller forbedre 6 ting i porteføljen', 'Hold 10 korte presentasjoner', 'Nettverk med 12 nye personer', 'Finn en mentor eller bli mentor', 'Skriv 52 ukentlige refleksjoner'],
  },
  {
    title: 'Helse og hverdag',
    items: ['Bruke 30 dager uten sosiale medier', 'Gå en rolig tur 100 dager', 'Meditere eller pustepausere 365 ganger', 'Sove 8 timer i 100 netter', 'Dokumentere humøret 52 ganger', 'Ta en digital friminutt-helg hver måned', 'Besøke tannlege og fysioterapeut/rådgiver', 'Lage 52 måltider uten ferdigmat'],
  },
  {
    title: 'Naturen og friluft',
    items: ['Overnatte i naturen 10 ganger', 'Gå 12 nye turer', 'Samle og identifisere 20 ulike plantearter', 'Delta på 6 dugnader eller miljøryddinger', 'Se soloppgang 12 ganger', 'Vann en egen plantehage 52 ganger', 'Besøk 4 nasjonalparker', 'Reis uten fly i 3 ferieøkter'],
  },
];

const CHALLENGE_YEAR = new Date().getFullYear() + 1;

export default function Home() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [person, setPerson] = useState('');
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('12');
  const [emoji, setEmoji] = useState(CHALLENGE_STYLES[0].emoji);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedTarget, setEditedTarget] = useState('');
  const [tipsOpen, setTipsOpen] = useState(false);
  const [celebration, setCelebration] = useState<Challenge | null>(null);
  const challengesRef = useRef<Challenge[]>([]);
  const celebratedChallengeIdsRef = useRef(new Set<string>());
  const celebrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const playLevelUpSound = () => {
    try {
      const AudioContextConstructor = window.AudioContext;
      if (!AudioContextConstructor) return;
      const audioContext =
        audioContextRef.current ?? new AudioContextConstructor();
      audioContextRef.current = audioContext;

      void audioContext.resume().then(() => {
        const startAt = audioContext.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
          const start = startAt + index * 0.13;
          const oscillator = audioContext.createOscillator();
          const volume = audioContext.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.value = frequency;
          volume.gain.setValueAtTime(0.0001, start);
          volume.gain.exponentialRampToValueAtTime(0.12, start + 0.025);
          volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
          oscillator.connect(volume);
          volume.connect(audioContext.destination);
          oscillator.start(start);
          oscillator.stop(start + 0.44);
        });
      }).catch((playError: unknown) => {
        console.warn('Could not play the goal-complete sound.', playError);
      });
    } catch (playError) {
      console.warn('Could not play the goal-complete sound.', playError);
    }
  };

  const celebrateCompletion = (previous: Challenge | undefined, updated: Challenge) => {
    if (!previous) return;
    const wasComplete = previous.current >= previous.target;
    const isComplete = updated.current >= updated.target;

    if (!wasComplete && isComplete && !celebratedChallengeIdsRef.current.has(updated.id)) {
      celebratedChallengeIdsRef.current.add(updated.id);
      setCelebration(updated);
      playLevelUpSound();
      if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = setTimeout(() => setCelebration(null), 6500);
    } else if (!isComplete) {
      celebratedChallengeIdsRef.current.delete(updated.id);
    }
  };

  const updateChallengeList = (update: (current: Challenge[]) => Challenge[]) => {
    const next = update(challengesRef.current);
    challengesRef.current = next;
    setChallenges(next);
  };

  useEffect(
    () => () => {
      if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
      if (audioContextRef.current) void audioContextRef.current.close();
    },
    [],
  );

  useEffect(() => {
    let active = true;

    const fetchChallenges = async () => {
      const { data, error: fetchError } = await supabase
        .from('challenges')
        .select('*')
        .order('person')
        .order('created_at');

      if (!active) return;
      if (fetchError) {
        setError(`Kunne ikke hente målene: ${fetchError.message}`);
      } else {
        challengesRef.current = data ?? [];
        setChallenges(challengesRef.current);
      }
      setIsLoading(false);
    };

    const channel = supabase
      .channel('challenges-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'challenges' },
        (payload: RealtimePostgresChangesPayload<Challenge>) => {
          if (payload.eventType === 'DELETE') {
            updateChallengeList((current) =>
              current.filter((challenge) => challenge.id !== payload.old.id),
            );
            return;
          }

          const updated = payload.new as Challenge;
          const previous = challengesRef.current.find(
            (challenge) => challenge.id === updated.id,
          );
          celebrateCompletion(previous, updated);
          updateChallengeList((current) => {
            const exists = current.some((challenge) => challenge.id === updated.id);
            return exists
              ? current.map((challenge) =>
                  challenge.id === updated.id ? updated : challenge,
                )
              : [...current, updated].sort(
                  (a, b) =>
                    a.person.localeCompare(b.person) ||
                    a.created_at.localeCompare(b.created_at),
                );
          });
        },
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' && active) {
          setError('Live-oppdatering er utilgjengelig. Last siden på nytt senere.');
        }
      });

    void fetchChallenges();
    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  const groupedChallenges = useMemo(() => {
    const groups = new Map<string, Challenge[]>();
    for (const challenge of challenges) {
      const group = groups.get(challenge.person) ?? [];
      group.push(challenge);
      groups.set(challenge.person, group);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [challenges]);

  const peopleProgress = useMemo(
    () =>
      groupedChallenges
        .map(([name, personChallenges]) => {
          const current = personChallenges.reduce(
            (sum, challenge) => sum + challenge.current,
            0,
          );
          const target = personChallenges.reduce(
            (sum, challenge) => sum + challenge.target,
            0,
          );

          return {
            name,
            challenges: personChallenges,
            percent: target === 0 ? 0 : Math.min(100, Math.round((current / target) * 100)),
          };
        })
        .sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name)),
    [groupedChallenges],
  );

  const summary = useMemo(() => {
    const total = challenges.reduce((sum, challenge) => sum + challenge.current, 0);
    const targetTotal = challenges.reduce((sum, challenge) => sum + challenge.target, 0);
    const completed = challenges.filter(
      (challenge) => challenge.current >= challenge.target,
    ).length;
    return {
      total,
      targetTotal,
      completed,
      percent: targetTotal === 0 ? 0 : Math.min(100, Math.round((total / targetTotal) * 100)),
    };
  }, [challenges]);

  const syncChallenge = (challenge: Challenge) => {
    const previous = challengesRef.current.find((item) => item.id === challenge.id);
    celebrateCompletion(previous, challenge);
    updateChallengeList((current) => {
      const exists = current.some((item) => item.id === challenge.id);
      return exists
        ? current.map((item) => (item.id === challenge.id ? challenge : item))
        : [...current, challenge].sort(
            (a, b) =>
              a.person.localeCompare(b.person) ||
              a.created_at.localeCompare(b.created_at),
          );
    });
  };

  const changeProgress = async (challenge: Challenge, change: number) => {
    const next = Math.max(0, challenge.current + change);
    if (next === challenge.current || savingId) return;

    setSavingId(challenge.id);
    setError('');
    const { data, error: updateError } = await supabase
      .from('challenges')
      .update({ current: next })
      .eq('id', challenge.id)
      .select()
      .single();

    if (updateError) {
      setError(`Kunne ikke lagre fremgangen: ${updateError.message}`);
    } else {
      syncChallenge(data);
    }
    setSavingId(null);
  };

  const addChallenge = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedPerson = person.trim();
    const normalizedTitle = title.trim();
    const goal = Number(target);
    if (!normalizedPerson || !normalizedTitle || !Number.isSafeInteger(goal) || goal < 1) {
      setError('Legg inn navn, mål og et gyldig måltall større enn 0.');
      return;
    }

    const style =
      CHALLENGE_STYLES.find((item) => item.emoji === emoji) ?? CHALLENGE_STYLES[0];
    setSavingId('new');
    setError('');
    const { data, error: insertError } = await supabase
      .from('challenges')
      .insert({
        person: normalizedPerson,
        title: normalizedTitle,
        current: 0,
        target: goal,
        emoji,
        color: style.color,
      })
      .select()
      .single();

    if (insertError) {
      setError(`Kunne ikke legge til målet: ${insertError.message}`);
    } else {
      syncChallenge(data);
      setTitle('');
      setTarget('12');
      setIsFormOpen(false);
    }
    setSavingId(null);
  };

  const saveTarget = async (challenge: Challenge) => {
    const nextTarget = Number(editedTarget);
    if (!Number.isSafeInteger(nextTarget) || nextTarget < 1) {
      setError('Målet må være et heltall større enn 0.');
      return;
    }

    setSavingId(challenge.id);
    setError('');
    const { data, error: updateError } = await supabase
      .from('challenges')
      .update({ target: nextTarget })
      .eq('id', challenge.id)
      .select()
      .single();

    if (updateError) {
      setError(`Kunne ikke oppdatere målet: ${updateError.message}`);
    } else {
      syncChallenge(data);
      setEditingId(null);
    }
    setSavingId(null);
  };

  const deleteChallenge = async (challenge: Challenge) => {
    if (!window.confirm(`Fjerne «${challenge.title}» for ${challenge.person}?`)) return;
    setSavingId(challenge.id);
    setError('');
    const { error: deleteError } = await supabase
      .from('challenges')
      .delete()
      .eq('id', challenge.id);

    if (deleteError) {
      setError(`Kunne ikke fjerne målet: ${deleteError.message}`);
    } else {
      updateChallengeList((current) =>
        current.filter((item) => item.id !== challenge.id),
      );
    }
    setSavingId(null);
  };

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label={`${CHALLENGE_YEAR} Challenge, hjem`}>
          <span className="brand-mark" aria-hidden="true">27</span>
          <span>{CHALLENGE_YEAR} Challenge</span>
        </a>
        <div className="topbar-right">
          <span className="year-pill">SESONG {CHALLENGE_YEAR}</span>
          <div
            className={`tips-wrap${tipsOpen ? ' is-open' : ''}`}
            onMouseEnter={() => setTipsOpen(true)}
            onMouseLeave={() => setTipsOpen(false)}
          >
            <button
              className="tips-button"
              type="button"
              aria-haspopup="dialog"
              aria-expanded={tipsOpen}
              onClick={() => setTipsOpen((open) => !open)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setTipsOpen(false);
              }}
            >
              Tips
              <span aria-hidden="true">↗</span>
            </button>
            {tipsOpen && (
              <div className="tips-popover" role="dialog" aria-label="Eksempler på måltips">
                <div className="tips-popover-heading">
                  <div>
                    <p>EKSEMPEL PÅ MÅL</p>
                    <h2>Finn noe å strekke deg mot</h2>
                  </div>
                  <button
                    className="tips-close"
                    type="button"
                    aria-label="Lukk måltips"
                    onClick={() => setTipsOpen(false)}
                  >
                    ×
                  </button>
                </div>
                <div className="tips-grid">
                  {GOAL_TIPS.map((category) => (
                    <section className="tips-category" key={category.title}>
                      <h3>{category.title}</h3>
                      <ul>
                        {category.items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </section>
                  ))}
                </div>
              </div>
            )}
          </div>
          <span className="live-indicator"><i /> Live oversikt</span>
        </div>
      </header>

      <section className="hero">
        <div className="hero-artwork">
          <Image
            className="hero-image"
            src="/supergjengen.png"
            alt="Supergjengen står sammen klare for årets utfordringer"
            width={1200}
            height={1200}
            priority
          />
          <button
            className="primary-button"
            onClick={() => setIsFormOpen((open) => !open)}
            aria-expanded={isFormOpen}
          >
            <span className="plus-symbol">+</span>
            Sett et mål
          </button>
        </div>
        <aside className="year-overview" aria-label="Oversikt over hvem som er nærmest årsmålet">
          <div className="leaderboard-heading">
            <div>
              <p className="eyebrow">SAMMEN MOT EGNE MÅL</p>
              <h2>Nærmest årsmålet</h2>
            </div>
            <span className="leaderboard-year">{CHALLENGE_YEAR}</span>
          </div>
          <p className="leaderboard-note">En oversikt over fremgangen til alle — i sitt eget tempo.</p>
          {peopleProgress.length > 0 ? (
            <ol className="leaderboard-list">
              {peopleProgress.map(({ name, percent }) => {
                const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
                return (
                  <li className="leaderboard-row" key={name}>
                    <span className="leaderboard-avatar" aria-hidden="true">{initials}</span>
                    <div className="leaderboard-person">
                      <div className="leaderboard-name">{name}</div>
                      <div className="leaderboard-track" aria-hidden="true">
                        <span style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                    <span className="leaderboard-percent">{percent}<small>%</small></span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="leaderboard-empty">
              <span>Ingen mål enda.</span>
              <span>Legg til det første, så starter oversikten her.</span>
            </div>
          )}
        </aside>
      </section>

      {isFormOpen && (
        <section className="form-panel" aria-label="Legg til nytt mål">
          <div className="form-heading">
            <div>
              <p className="eyebrow">DITT MÅL, DINE PREMISSER</p>
              <h2>Hva vil du få til?</h2>
            </div>
            <button
              className="icon-button close-button"
              onClick={() => setIsFormOpen(false)}
              aria-label="Lukk skjema"
            >
              ×
            </button>
          </div>
          <form onSubmit={addChallenge} className="challenge-form">
            <label>
              Navn
              <input
                autoComplete="name"
                placeholder="For eksempel Ada"
                value={person}
                onChange={(event) => setPerson(event.target.value)}
                maxLength={60}
                required
              />
            </label>
            <label>
              Mål
              <input
                placeholder="For eksempel Lese bøker"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={80}
                required
              />
            </label>
            <label className="target-field">
              Antall i år
              <input
                type="number"
                min="1"
                max="1000000"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                required
              />
            </label>
            <label className="emoji-field">
              Symbol
              <select value={emoji} onChange={(event) => setEmoji(event.target.value)}>
                {CHALLENGE_STYLES.map((style) => (
                  <option key={style.emoji} value={style.emoji}>{style.emoji}</option>
                ))}
              </select>
            </label>
            <button className="primary-button form-submit" type="submit" disabled={savingId === 'new'}>
              {savingId === 'new' ? 'Lagrer…' : 'Lagre mål'}
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </section>
      )}

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Lukk feilmelding">×</button>
        </div>
      )}

      <section className="overview" aria-label="Felles oversikt">
        <div className="section-title">
          <div>
            <p className="eyebrow">SAMMEN KOMMER VI LENGER</p>
            <h2>Året vårt, så langt</h2>
          </div>
          <span className="overview-caption">{groupedChallenges.length} personer · {challenges.length} mål</span>
        </div>

        <div className="summary-card">
          <div className="summary-main">
            <div>
              <p className="summary-label">Felles fremgang</p>
              <p className="summary-number">
                {summary.total.toLocaleString('no-NO')}
                <span> / {summary.targetTotal.toLocaleString('no-NO')}</span>
              </p>
            </div>
            <div className="summary-percent">{summary.percent}<span>%</span></div>
          </div>
          <div className="summary-track" role="progressbar" aria-label="Felles fremgang" aria-valuenow={summary.percent} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${summary.percent}%` }} />
          </div>
          <div className="summary-footer">
            <span>{summary.completed} av {challenges.length} mål fullført</span>
            <span>{isLoading ? 'Henter fremgang…' : 'Hver innsats teller'}</span>
          </div>
        </div>
      </section>

      <section className="people-section" aria-label="Personlige mål">
        {isLoading ? (
          <div className="empty-state">Henter oversikten…</div>
        ) : groupedChallenges.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">✳</span>
            <h3>Alt begynner med ett mål.</h3>
            <p>Legg til et personlig mål og bestem selv hva du vil strekke deg etter.</p>
            <button className="text-button" onClick={() => setIsFormOpen(true)}>Opprett første mål <span>→</span></button>
          </div>
        ) : (
          <div className="people-grid">
            {peopleProgress.map(({ name, challenges: personChallenges, percent: personPercent }, index) => {
              const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

              return (
                <article className="person-card" key={name}>
                  <div className="person-heading">
                    <div className={`avatar avatar-${index % 5}`}>{initials}</div>
                    <div className="person-identity">
                      <h3>{name}</h3>
                      <span>{personChallenges.length} {personChallenges.length === 1 ? 'personlig mål' : 'personlige mål'}</span>
                    </div>
                    <div className="person-percent">{personPercent}<span>%</span></div>
                  </div>
                  <div className="person-progress-track">
                    <span style={{ width: `${personPercent}%` }} />
                  </div>
                  <div className="challenge-list">
                    {personChallenges.map((challenge) => {
                      const progress = Math.min(100, Math.round((challenge.current / challenge.target) * 100));
                      const isSaving = savingId === challenge.id;
                      return (
                        <div className="challenge-item" key={challenge.id}>
                          <div className={`challenge-icon icon-${challenge.color}`}>{challenge.emoji}</div>
                          <div className="challenge-details">
                            <div className="challenge-title-row">
                              <h4>{challenge.title}</h4>
                              <span className="challenge-count">{challenge.current}<span> / {challenge.target}</span></span>
                            </div>
                            <div className="challenge-progress-track">
                              <span className={`progress-${challenge.color}`} style={{ width: `${progress}%` }} />
                            </div>
                            {editingId === challenge.id ? (
                              <form
                                className="edit-target-form"
                                onSubmit={(event) => {
                                  event.preventDefault();
                                  void saveTarget(challenge);
                                }}
                              >
                                <label>
                                  Nytt mål
                                  <input
                                    type="number"
                                    min="1"
                                    max="1000000"
                                    value={editedTarget}
                                    onChange={(event) => setEditedTarget(event.target.value)}
                                    autoFocus
                                  />
                                </label>
                                <button type="submit" disabled={isSaving}>Lagre</button>
                                <button type="button" className="cancel-edit" onClick={() => setEditingId(null)}>Avbryt</button>
                              </form>
                            ) : (
                              <div className="challenge-actions">
                                <button
                                  className="small-action"
                                  onClick={() => void changeProgress(challenge, -1)}
                                  disabled={isSaving || savingId !== null || challenge.current === 0}
                                  aria-label={`Trekk fra én på ${challenge.title}`}
                                >−</button>
                                <button
                                  className="small-action increment-action"
                                  onClick={() => void changeProgress(challenge, 1)}
                                  disabled={isSaving || savingId !== null}
                                  aria-label={`Legg til én på ${challenge.title}`}
                                >+</button>
                                <button
                                  className="edit-button"
                                  onClick={() => {
                                    setEditingId(challenge.id);
                                    setEditedTarget(String(challenge.target));
                                  }}
                                  aria-label={`Endre målet for ${challenge.title}`}
                                  title="Endre måltall"
                                >Endre mål</button>
                                <button
                                  className="delete-button"
                                  onClick={() => void deleteChallenge(challenge)}
                                  disabled={savingId !== null}
                                  aria-label={`Fjern ${challenge.title}`}
                                  title="Fjern mål"
                                >×</button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    className="add-for-person"
                    onClick={() => {
                      setPerson(name);
                      setIsFormOpen(true);
                    }}
                  >
                    <span>+</span> Legg til et mål for {name.split(' ')[0]}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="page-footer">
        <span>Små steg. Store ting.</span>
        <span>Laget for å holde hverandre gående <span className="footer-heart">♥</span></span>
      </footer>

      {celebration && (
        <div className="celebration-overlay">
          <div className="fireworks" aria-hidden="true">
            <span className="firework firework-one" />
            <span className="firework firework-two" />
            <span className="firework firework-three" />
            <span className="firework firework-four" />
          </div>
          <section className="celebration-card" role="status" aria-live="polite">
            <span className="celebration-spark" aria-hidden="true">✦</span>
            <p>MÅL FULLFØRT</p>
            <h2>{celebration.title}</h2>
            <span className="celebration-person">{celebration.person} · {celebration.current} av {celebration.target}</span>
            <button type="button" onClick={() => setCelebration(null)}>Rått! <span aria-hidden="true">✦</span></button>
          </section>
        </div>
      )}
    </main>
  );
}
