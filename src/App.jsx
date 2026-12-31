import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown, ArrowRight, Heart, ImagePlus, Lightbulb, RotateCcw, Sparkles,
  Volume2, VolumeX,
} from 'lucide-react';

const STORAGE_KEY = 'nancy-little-world-v1';
const captions = [
  'I don’t think you realise how effortlessly you make everything around you beautiful.',
  'If happiness had a face, I think I’d recognise yours anywhere.',
  'Some pictures are worth a thousand words. Yours leave me speechless.',
  'It’s funny how one person can make an ordinary day feel special.',
  'Your smile has a way of making my favourite moments even better.',
  'I could look at this picture a hundred times and still find something new to adore.',
  'The world gets a little softer around the edges when you’re in it.',
  'A tiny moment with you somehow becomes one I want to keep forever.',
  'You make being exactly yourself look like the loveliest thing in the world.',
  'Somehow even a quiet little moment with you becomes a favourite memory.',
  'If I could save one feeling in a photograph, it would be how happy you make me.',
];
const defaultPhotos = [
  '/images/nancy-portrait.jpeg',
  '/images/nancy-moment-02.jpeg',
  '/images/nancy-moment-03.jpeg',
  '/images/nancy-moment-04.jpeg',
  '/images/nancy-moment-05.jpeg',
  '/images/nancy-moment-06.jpeg',
  '/images/nancy-moment-07.jpeg',
  '/images/nancy-moment-08.jpeg',
  '/images/nancy-moment-09.jpeg',
  '/images/nancy-moment-10.jpeg',
  '/images/nancy-moment-11.jpeg',
];
const puzzleWords = [
  { scrambled: 'EVOL', answer: 'LOVE' },
  { scrambled: 'YSMAOL', answer: 'ALWAYS' },
  { scrambled: 'NOCM', answer: 'MOON' },
];
const escapeLines = [
  'Are you sure? 🥺',
  'Wait, think again!',
  'Nancy, really? 😭',
  'That button seems a little shy.',
  'I think you know the answer...',
  'Okay, now there’s only one button left. ❤️',
];

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      photos: defaultPhotos.map((photo, i) => saved.photos?.[i] || photo),
      captions: captions.map((caption, i) => saved.captions?.[i] ?? caption),
      letter: saved.letter ?? `Dear Nancy,

I don’t really know where to begin, because sometimes words aren’t enough to explain what someone means to you.

But I want you to know that there’s something about you that makes you different from everyone else.

Your smile, your little habits, the way you talk, and even the smallest things you probably don’t notice about yourself...

I adore them.

I don’t need everything to be perfect. I just want the little moments, the random conversations, the laughter, the silly arguments, and all the memories we haven’t made yet.

And if there’s one thing I know, it’s that I want to make more of those memories with you.

Now, there’s just one thing left...`,
      proposalPhoto: saved.proposalPhoto || '/images/nancy-portrait.jpeg',
    };
  } catch (error) {
    console.error('Could not load your saved Nancy experience.', error);
    return { photos: Array(9).fill(''), captions: [...captions], letter: '', proposalPhoto: '' };
  }
}

function saveExperience(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Could not save this image. Try a smaller photo.', error);
  }
}

function App() {
  const [initial] = useState(readSaved);
  const [chapter, setChapter] = useState(0);
  const [photos, setPhotos] = useState(initial.photos);
  const [photoCaptions, setPhotoCaptions] = useState(initial.captions);
  const [letter, setLetter] = useState(initial.letter);
  const [proposalPhoto, setProposalPhoto] = useState(initial.proposalPhoto);
  const [puzzleStep, setPuzzleStep] = useState(0);
  const [wordAnswers, setWordAnswers] = useState(['', '', '']);
  const [sentenceAnswer, setSentenceAnswer] = useState('');
  const [secretAnswer, setSecretAnswer] = useState('');
  const [hint, setHint] = useState(false);
  const [puzzleMessage, setPuzzleMessage] = useState('');
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [yes, setYes] = useState(false);
  const [loveNote, setLoveNote] = useState(false);
  const [noAttempts, setNoAttempts] = useState(0);
  const [noPosition, setNoPosition] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [musicUnavailable, setMusicUnavailable] = useState(false);
  const yesRef = useRef(null);
  const fileRefs = useRef([]);
  const proposalInputRef = useRef(null);

  useEffect(() => {
    saveExperience({ photos, captions: photoCaptions, letter, proposalPhoto });
  }, [photos, photoCaptions, letter, proposalPhoto]);

  useEffect(() => {
    if (!playing) return undefined;
    let context;
    try {
      context = new window.AudioContext();
      const master = context.createGain();
      master.gain.value = 0.028;
      master.connect(context.destination);
      [261.63, 329.63, 392, 523.25].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.value = index === 0 ? 0.28 : 0.13;
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start();
      });
    } catch (error) {
      console.error('Your browser could not start the ambient music.', error);
      setMusicUnavailable(true);
      setPlaying(false);
    }
    return () => {
      if (context && context.state !== 'closed') context.close();
    };
  }, [playing]);

  useEffect(() => {
    if (chapter === 4) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapter]);

  const goTo = (index) => {
    setChapter(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const uploadImage = (event, callback) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      window.alert('Please choose an image file.');
      event.target.value = '';
      return;
    }
    const imageUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext('2d');
      if (!context) {
        window.alert('Your browser could not prepare that image. Please try another one.');
        return;
      }
      context.fillStyle = '#fffaf4';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          window.alert('That image could not be prepared. Please try another one.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => callback(reader.result);
        reader.onerror = () => window.alert('That image could not be saved. Please try another one.');
        reader.readAsDataURL(blob);
      }, 'image/jpeg', 0.74);
    };
    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      window.alert('That image could not be opened. Please try another one.');
    };
    image.src = imageUrl;
    event.target.value = '';
  };

  const updateCaption = (index, value) => {
    setPhotoCaptions((current) => current.map((caption, i) => i === index ? value : caption));
  };

  const checkPuzzle = () => {
    if (puzzleStep === 0) {
      if (wordAnswers.every((answer, i) => answer.trim().toUpperCase() === puzzleWords[i].answer)) {
        setPuzzleMessage('Three little words, and you got every one. ✨');
        setPuzzleStep(1);
        setHint(false);
      } else setPuzzleMessage('Not quite yet — take your time. You’ve got this!');
    } else if (puzzleStep === 1) {
      if (sentenceAnswer.trim().toLowerCase() === 'ours') {
        setPuzzleMessage('Exactly. The best story is ours. 💗');
        setPuzzleStep(2);
        setHint(false);
      } else setPuzzleMessage('Almost! Think of the two of us together.');
    } else if (secretAnswer.replace(/[^a-z]/gi, '').toUpperCase() === 'ILOVEYOU') {
      setPuzzleMessage('');
      setPuzzleStep(3);
    } else setPuzzleMessage('Not quite — try sounding out each letter.');
  };

  const escapeNo = () => {
    if (noAttempts >= 5) {
      setNoAttempts(6);
      const yesRect = yesRef.current?.getBoundingClientRect();
      setNoPosition(yesRect ? {
        left: Math.max(8, Math.min(window.innerWidth - 166, yesRect.left + (yesRect.width - 158) / 2)),
        top: Math.max(8, Math.min(window.innerHeight - 62, yesRect.top + (yesRect.height - 54) / 2)),
      } : { left: window.innerWidth / 2, top: window.innerHeight / 2 });
      return;
    }
    const width = 158;
    const height = 54;
    const margin = 14;
    const yesRect = yesRef.current?.getBoundingClientRect();
    let position;
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const left = margin + Math.random() * Math.max(0, window.innerWidth - width - margin * 2);
      const top = margin + Math.random() * Math.max(0, window.innerHeight - height - margin * 2);
      const overlapsYes = yesRect && left < yesRect.right + 20 && left + width > yesRect.left - 20 &&
        top < yesRect.bottom + 20 && top + height > yesRect.top - 20;
      const movedFarEnough = !noPosition || Math.hypot(left - noPosition.left, top - noPosition.top) > 100;
      if (!overlapsYes && movedFarEnough) {
        position = { left, top };
        break;
      }
    }
    if (!position) position = { left: margin, top: margin };
    setNoPosition(position);
    setNoAttempts((value) => value + 1);
  };

  const restart = () => {
    setChapter(0);
    setPuzzleStep(0);
    setWordAnswers(['', '', '']);
    setSentenceAnswer('');
    setSecretAnswer('');
    setHint(false);
    setPuzzleMessage('');
    setEnvelopeOpen(false);
    setYes(false);
    setLoveNote(false);
    setNoAttempts(0);
    setNoPosition(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progress = chapter === 4 ? (yes ? 100 : 85) : Math.round((chapter / 4) * 100);
  const variants = {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -14 },
  };

  return (
    <main className={yes ? 'app celebrating' : 'app'}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grain" />
      <header className="topbar">
        <button className="wordmark" onClick={() => goTo(0)} aria-label="Return to the beginning">
          <span className="wordmark-heart">♡</span> a little world
        </button>
        <div className="topbar-actions">
          <span className="topbar-note">made with love, for Nancy</span>
          <button
            className="icon-button"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? 'Turn ambient music off' : 'Turn ambient music on'}
            title={musicUnavailable ? 'Ambient music is unavailable in this browser' : 'Toggle ambient music'}
            disabled={musicUnavailable}
          >
            {playing ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
        </div>
      </header>

      <div className="progress-wrap" aria-label={`Journey progress: ${progress}%`}>
        <div className="progress-line"><motion.div className="progress-fill" animate={{ width: `${progress}%` }} /></div>
        <div className="progress-label"><span>YOUR LITTLE JOURNEY</span><span>{progress}%</span></div>
      </div>

      <AnimatePresence mode="wait">
        {chapter === 0 && (
          <motion.section key="welcome" className="chapter welcome" variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.55 }}>
            <div className="welcome-copy">
              <span className="eyebrow"><Sparkles size={13} /> A LITTLE SOMETHING FOR YOU</span>
              <h1>Hey, Nancy<span className="coral">... ♥</span></h1>
              <p className="welcome-message">I made something for you. It’s not an ordinary website, and there’s a little journey waiting for you inside.</p>
              <button className="button button-dark" onClick={() => goTo(1)}>Start our little journey <ArrowRight size={17} /></button>
              <span className="handwritten welcome-signoff">just for you, always</span>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <motion.div className="envelope" animate={{ y: [0, -8, 0], rotate: [-1, 1, -1] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}>
                <div className="envelope-paper"><span className="handwritten">for nancy</span><Heart size={16} fill="currentColor" /></div>
                <div className="envelope-flap" /><div className="envelope-seal">♥</div>
              </motion.div>
              <span className="hero-sparkle sparkle-a">✳</span><span className="hero-sparkle sparkle-b">✧</span>
              <span className="hero-note">a story in little moments</span>
            </div>
          </motion.section>
        )}

        {chapter === 1 && (
          <motion.section key="gallery" className="chapter gallery-chapter" variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.5 }}>
            <ChapterHeading number="01" kicker="CHAPTER ONE · THE WAY I SEE YOU" title={<>A little gallery<br /><em>of you.</em></>} subtitle="Eleven little windows into the person who makes my world feel warmer." />
            <div className="gallery-grid">
              {photos.map((photo, index) => (
                <motion.article className={`photo-card photo-card-${index + 1}`} key={index} whileHover={{ y: -7, rotate: index % 2 ? 1 : -1 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}>
                  <div className="photo-frame">
                    {photo ? <img src={photo} alt={`Nancy, photo ${index + 1}`} /> : (
                      <button className="photo-placeholder" onClick={() => fileRefs.current[index]?.click()} aria-label={`Add photo ${index + 1}`}>
                        <ImagePlus size={25} strokeWidth={1.3} /><span>your moment here</span><small>add a photo</small>
                      </button>
                    )}
                    {photo && <button className="replace-photo" onClick={() => fileRefs.current[index]?.click()} aria-label={`Replace photo ${index + 1}`}><ImagePlus size={15} /> replace</button>}
                    <input ref={(element) => { fileRefs.current[index] = element; }} type="file" accept="image/*" hidden onChange={(event) => uploadImage(event, (result) => setPhotos((current) => current.map((value, i) => i === index ? result : value)))} />
                  </div>
                  <div className="card-caption">
                    <span className="caption-index">MOMENT NO. {String(index + 1).padStart(2, '0')}</span>
                    <textarea aria-label={`Edit caption ${index + 1}`} value={photoCaptions[index]} onChange={(event) => updateCaption(index, event.target.value)} rows="3" />
                  </div>
                  <span className="photo-heart">♡</span>
                </motion.article>
              ))}
            </div>
            <div className="chapter-footer">
              <p>Every picture, a little reminder of <em>you.</em></p>
              <button className="button button-dark" onClick={() => goTo(2)}>There’s a little game next <ArrowRight size={17} /></button>
            </div>
          </motion.section>
        )}

        {chapter === 2 && (
          <motion.section key="puzzle" className="chapter puzzle-chapter" variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.5 }}>
            <ChapterHeading number="02" kicker="CHAPTER TWO · A LITTLE MYSTERY" title={<>A tiny puzzle<br /><em>for my favourite.</em></>} subtitle="Okay, Nancy... let’s see how well you know this little world I’ve made for you." />
            {puzzleStep < 3 ? (
              <div className="puzzle-panel">
                <div className="puzzle-topline"><span>PUZZLE {puzzleStep + 1} OF 3</span><div className="puzzle-dots">{[0, 1, 2].map((i) => <i className={i <= puzzleStep ? 'active' : ''} key={i} />)}</div></div>
                {puzzleStep === 0 && <>
                  <h2>Put the little words back together.</h2><p className="puzzle-instruction">A few letters got mixed up on their way to you.</p>
                  <div className="word-list">{puzzleWords.map((word, index) => <label className="word-row" key={word.scrambled}><span className="scrambled-word">{word.scrambled}</span><ArrowRight size={17} /><input aria-label={`Unscramble ${word.scrambled}`} placeholder="your answer" value={wordAnswers[index]} onChange={(event) => setWordAnswers((current) => current.map((value, i) => i === index ? event.target.value : value))} onKeyDown={(event) => event.key === 'Enter' && checkPuzzle()} /></label>)}</div>
                </>}
                {puzzleStep === 1 && <>
                  <h2>Fill in the little blank.</h2><p className="puzzle-instruction">There’s one word that makes this sentence feel just right.</p>
                  <div className="sentence-card">Every love story is beautiful, but <span>ours</span> is my <input aria-label="Complete the sentence" placeholder="..." value={sentenceAnswer} onChange={(event) => setSentenceAnswer(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && checkPuzzle()} />.</div>
                  <div className="answer-chips">{['home', 'ours', 'forever'].map((answer) => <button className={sentenceAnswer.toLowerCase() === answer ? 'chip selected' : 'chip'} key={answer} onClick={() => setSentenceAnswer(answer)}>{answer}</button>)}</div>
                </>}
                {puzzleStep === 2 && <>
                  <h2>One last little secret.</h2><p className="puzzle-instruction">A message, shifted one letter forward. What does it say?</p>
                  <div className="cipher-message">J&nbsp; MPWF&nbsp; ZPV</div>
                  <input className="secret-input" aria-label="Decode the secret message" placeholder="type the secret message..." value={secretAnswer} onChange={(event) => setSecretAnswer(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && checkPuzzle()} />
                </>}
                <div className="puzzle-controls">
                  <button className="hint-button" onClick={() => setHint((value) => !value)}><Lightbulb size={15} /> {hint ? 'Hide hint' : 'Need a hint?'}</button>
                  <button className="button button-dark" onClick={checkPuzzle}>Check my answer <ArrowRight size={16} /></button>
                </div>
                <AnimatePresence>{hint && <motion.p className="hint-copy" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}> {puzzleStep === 0 ? 'The words are LOVE, ALWAYS, and something that glows at night.' : puzzleStep === 1 ? 'It’s the word that means this story belongs to both of us.' : 'Shift each letter one step back in the alphabet. J becomes I.'}</motion.p>}</AnimatePresence>
                <AnimatePresence>{puzzleMessage && <motion.p className="puzzle-message" initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={puzzleMessage}>{puzzleMessage}</motion.p>}</AnimatePresence>
              </div>
            ) : (
              <motion.div className="puzzle-unlocked" initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', duration: 0.8 }}>
                <Confetti burst />
                <div className="unlock-heart"><Heart fill="currentColor" size={30} /></div>
                <span className="eyebrow">ALL THREE, JUST LIKE THAT</span>
                <h2>You solved the puzzles,<br /><em>but there’s one last thing I want to ask you...</em></h2>
                <button className="button button-dark" onClick={() => { setEnvelopeOpen(false); goTo(3); }}>I’m ready <ArrowRight size={17} /></button>
              </motion.div>
            )}
          </motion.section>
        )}

        {chapter === 3 && (
          <motion.section key="letter" className="chapter letter-chapter" variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.5 }}>
            <ChapterHeading number="03" kicker="CHAPTER THREE · SOME WORDS FROM ME" title={<>A letter,<br /><em>just for you.</em></>} subtitle="Some things feel better when they’re written down and kept close." />
            {!envelopeOpen ? (
              <button className="letter-envelope" onClick={() => setEnvelopeOpen(true)} aria-label="Open your letter">
                <div className="letter-inside"><span className="handwritten">a little note<br />for nancy</span><Heart fill="currentColor" size={18} /></div>
                <div className="letter-front"><span>OPEN WHEN YOU’RE READY</span></div>
                <div className="letter-lid" /><div className="letter-seal">♥</div>
                <span className="letter-tap">tap to open your letter <ArrowDown size={13} /></span>
              </button>
            ) : (
              <motion.div className="letter-paper" initial={{ opacity: 0, y: 22, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6 }}>
                <span className="letter-stamp">A NOTE FROM ME <Heart size={13} fill="currentColor" /></span>
                <textarea className="letter-edit" aria-label="Edit your letter" value={letter} onChange={(event) => setLetter(event.target.value)} />
                <span className="handwritten letter-signoff">with all my heart, always</span>
                <div className="letter-bottom"><span>EDIT THIS LETTER ANYTIME</span><button className="button button-dark" onClick={() => goTo(4)}>Turn the page <ArrowRight size={16} /></button></div>
              </motion.div>
            )}
          </motion.section>
        )}

        {chapter === 4 && (
          <motion.section key="proposal" className="chapter proposal-chapter" variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.65 }}>
            <div className="proposal-stars" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 53 + 4) % 97}%`, top: `${(i * 31 + 5) % 90}%`, animationDuration: `${2 + (i % 4) * 0.6}s` }} />)}</div>
            {yes ? (
              <motion.div className="yes-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Confetti />
                <span className="eyebrow"><Sparkles size={13} /> THE START OF SOMETHING WONDERFUL</span>
                <h1>YAYYYYY! <span className="coral">♥</span></h1>
                <p className="yes-intro">I’ve got my favourite YES from my favourite person.</p>
                <p className="yes-body">Here’s to us, Nancy. To every little moment, every laugh, every adventure, and everything waiting for us.</p>
                <div className="celebration-heart"><Heart fill="currentColor" /></div>
                {!loveNote ? <button className="button button-light" onClick={() => setLoveNote(true)}>One more thing... <Heart size={16} /></button> : <motion.p className="final-love-note handwritten" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>I love you, Nancy. More than these little words could ever explain.</motion.p>}
              </motion.div>
            ) : (
              <div className="proposal-content">
                <div className="proposal-copy">
                  <span className="eyebrow"><Sparkles size={13} /> THE LAST LITTLE CHAPTER</span>
                  <h1>Nancy<span className="coral">...</span></h1>
                  <p>Out of all the people in this world, you’re the person I’d choose to make countless little memories with.</p>
                  <p>You’re my favourite notification, my favourite smile, and someone I never want to stop making happy.</p>
                </div>
                <div className="portrait-area">
                  <div className="portrait-halo" />
                  <div className="portrait-frame">
                    {proposalPhoto ? <img src={proposalPhoto} alt="Nancy, my favourite person" /> : <button className="portrait-placeholder" onClick={() => proposalInputRef.current?.click()}><ImagePlus size={26} /><span>your favourite picture of Nancy</span><small>add a photo</small></button>}
                    {proposalPhoto && <button className="portrait-replace" onClick={() => proposalInputRef.current?.click()}><ImagePlus size={14} /> replace photo</button>}
                    <input ref={proposalInputRef} type="file" accept="image/*" hidden onChange={(event) => uploadImage(event, setProposalPhoto)} />
                  </div>
                  <span className="portrait-doodle">my favourite person <Heart size={13} fill="currentColor" /></span>
                </div>
                <div className="proposal-question">
                  <span className="handwritten question-intro">so, here goes...</span>
                  <h2>Will you be <em>mine?</em> <span>♥</span></h2>
                  <div className="proposal-buttons">
                    <motion.button ref={yesRef} className="button button-yes" animate={{ scale: noAttempts >= 6 ? 1.08 : 1 }} onClick={() => { setYes(true); setNoPosition(null); }} whileHover={{ scale: noAttempts >= 6 ? 1.12 : 1.035 }} whileTap={{ scale: 0.97 }}>YES, A THOUSAND TIMES YES! <Heart size={16} fill="currentColor" /></motion.button>
                    <motion.button className="button button-no" style={noPosition ? { position: 'fixed', left: noPosition.left, top: noPosition.top, zIndex: noAttempts >= 6 ? 0 : 20, pointerEvents: noAttempts >= 6 ? 'none' : 'auto' } : {}} animate={{ scale: noAttempts >= 6 ? 0.06 : noAttempts >= 5 ? 0.76 : 1, opacity: noAttempts >= 6 ? 0 : noAttempts >= 5 ? 0.72 : 1 }} transition={{ duration: noAttempts >= 6 ? 0.5 : 0.3 }} onClick={escapeNo} whileTap={{ scale: 0.92 }}>No 🙈</motion.button>
                  </div>
                  <AnimatePresence mode="wait"><motion.p className="escape-message" key={noAttempts} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>{noAttempts > 0 ? escapeLines[Math.min(noAttempts - 1, escapeLines.length - 1)] : 'P.S. one of these buttons is a little shy.'}</motion.p></AnimatePresence>
                </div>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <footer className="site-footer">
        <button className="restart-button" onClick={restart}><RotateCcw size={13} /> start the little journey again</button>
        <span>made with <Heart size={12} fill="currentColor" /> for nancy</span>
      </footer>
    </main>
  );
}

function ChapterHeading({ number, kicker, title, subtitle }) {
  return (
    <div className="chapter-heading">
      <span className="chapter-number">{number}</span>
      <span className="eyebrow">{kicker}</span>
      <h1>{title}</h1>
      <p>{subtitle}</p>
      <span className="heading-flourish">✳</span>
    </div>
  );
}

function Confetti({ burst = false }) {
  return <div className={burst ? 'confetti burst' : 'confetti'} aria-hidden="true">{Array.from({ length: burst ? 30 : 64 }, (_, i) => <i key={i} style={{ left: `${(i * 47 + 9) % 100}%`, top: '-30px', fontSize: `${10 + (i % 3) * 5}px`, animationDuration: burst ? `${1.5 + (i % 4) * 0.4}s` : `${3.7 + (i % 6) * 0.55}s`, '--delay': `${(i % 11) * -0.17}s`, '--drift': `${(i % 2) * 35 - 15}px` }}>{i % 3 === 0 ? '♥' : i % 3 === 1 ? '✦' : '✧'}</i>)}</div>;
}

export default App;
