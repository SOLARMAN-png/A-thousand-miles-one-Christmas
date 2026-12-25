import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Gift, Heart, Sparkles, Mail, Music2, Star, ArrowDown, X, ChevronLeft, ChevronRight } from 'lucide-react';

const photos = [
  { src: '/memories/memory-1.jpeg', caption: 'That beautiful smile' },
  { src: '/memories/memory-2.jpeg', caption: 'A moment worth keeping' },
  { src: '/memories/memory-3.jpeg', caption: 'Simply unforgettable' },
];

const letters = [
  { title: 'When you think of me', icon: '♡', body: 'Even with an ocean between us, I hope you remember that distance cannot make a good thought disappear. Somewhere in Nigeria, someone is wishing you the warmest Christmas and sending you a little extra love today.' },
  { title: 'When you need a smile', icon: '☼', body: 'Here is your reminder to pause, breathe, and find one small thing that makes today beautiful. I hope this little corner of the internet gives you a reason to smile.' },
  { title: 'When you need encouragement', icon: '✧', body: 'I hope you keep believing in yourself and all the good things ahead. You deserve kindness, peaceful days, and reasons to be proud of how far you have come.' },
];

const tourSteps = [
  { target: 'music', title: 'Turn on the music', text: 'Tap the Music button for soft background audio.', scrollTo: 'home', arrow: 'down' },
  { target: 'surprise', title: 'Open the surprise', text: 'Tap this gold button to begin the experience.', scrollTo: 'home', arrow: 'down' },
  { target: 'note', title: 'Read a little note', text: 'A warm message for someone special, no matter the distance.', scrollTo: 'note', arrow: 'down' },
  { target: 'memories', title: 'Explore the memories', text: 'Tap any photo to open it and use the arrows to browse.', scrollTo: 'memories', arrow: 'down' },
  { target: 'letters', title: 'Open a letter', text: 'Choose a note for the moment you are in right now.', scrollTo: 'letters', arrow: 'down' },
  { target: 'gift', title: 'Unwrap the final gift', text: 'Tap the gift box to reveal one last Christmas wish.', scrollTo: 'gift', arrow: 'down' },
  { target: 'footer', title: 'Finish with a warm wish', text: 'This is the final message. We hope you enjoyed every part.', scrollTo: 'footer', arrow: 'up' },
];

function RevealSection({ children, className, id, tourTarget }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      id={id}
      className={className}
      data-tour={tourTarget}
      initial={reduceMotion ? false : { opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}

function Snow() {
  return <div className="snow" aria-hidden="true">{Array.from({length: 34}, (_, i) => <i key={i} style={{left:`${(i*37)%100}%`, animationDelay:`-${(i%11)*1.7}s`, animationDuration:`${9+(i%8)}s`, opacity:.25+(i%5)*.12, width:`${3+(i%3)}px`, height:`${3+(i%3)}px`}} />)}</div>;
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [openLetter, setOpenLetter] = useState(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [tourStep, setTourStep] = useState(null);
  const [tourRect, setTourRect] = useState(null);
  const [tourTooltip, setTourTooltip] = useState({ top: 0, left: 0, arrow: 'down' });

  const scrollTo = id => document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
  const nextPhoto = direction => setPhotoIndex((photoIndex + direction + photos.length) % photos.length);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
      return;
    }

    try {
      audio.volume = 0;
      await audio.play();
      setMusicPlaying(true);

      const fade = window.setInterval(() => {
        if (audio.volume >= 0.24) {
          audio.volume = 0.25;
          window.clearInterval(fade);
        } else {
          audio.volume = Math.min(0.25, audio.volume + 0.025);
        }
      }, 100);
    } catch (error) {
      console.warn('Music could not start:', error);
    }
  };

  const openSurprise = async () => {
    setStarted(true);
    if (!musicPlaying) await toggleMusic();
  };

  const updateTourPosition = () => {
    if (tourStep === null) return;

    const step = tourSteps[tourStep];
    const target = document.querySelector(`[data-tour="${step.target}"]`);
    if (!target) return;

    const rect = target.getBoundingClientRect();
    if (!rect) return;

    const padding = 10;
    const spotlight = {
      top: rect.top - padding,
      left: rect.left - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
    };
    setTourRect(spotlight);

    const tooltipWidth = Math.min(320, window.innerWidth - 32);
    const tooltipHeight = 180;
    const gap = 18;
    const left = Math.max(
      16,
      Math.min(window.innerWidth - tooltipWidth - 16, rect.left + rect.width / 2 - tooltipWidth / 2)
    );
    const placeBelow = rect.bottom + tooltipHeight + gap < window.innerHeight;
    const top = placeBelow
      ? rect.bottom + gap
      : Math.max(16, rect.top - tooltipHeight - gap);

    setTourTooltip({
      top,
      left,
      width: tooltipWidth,
      arrow: placeBelow ? 'top' : 'bottom',
    });
  };

  const goToTourStep = (nextStep) => {
    setTourStep(nextStep);
    const step = tourSteps[nextStep];
    if (!step) return;

    if (step.scrollTo === 'home') {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    } else {
      document.getElementById(step.scrollTo)?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const startTour = () => {
    setStarted(false);
    goToTourStep(0);
  };

  const endTour = () => {
    setTourStep(null);
    setTourRect(null);
    try {
      window.localStorage.setItem('christmas-tour-complete', 'true');
    } catch {
      // The guide should still work when storage is unavailable.
    }
  };

  useEffect(() => {
    let timer;
    try {
      if (!window.localStorage.getItem('christmas-tour-complete')) {
        timer = window.setTimeout(() => goToTourStep(0), 900);
      }
    } catch {
      timer = window.setTimeout(() => goToTourStep(0), 900);
    }
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (tourStep === null) return undefined;

    const timer = window.setTimeout(updateTourPosition, reduceMotion ? 40 : 650);
    window.addEventListener('resize', updateTourPosition);
    window.addEventListener('scroll', updateTourPosition, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateTourPosition);
      window.removeEventListener('scroll', updateTourPosition, true);
    };
  }, [tourStep, reduceMotion]);

  return <main>
    <audio
      ref={audioRef}
      src="/music/just-the-way-you-are.mp3"
      loop
      preload="metadata"
    />
    <Snow />
    <nav className="nav">
      <a className="brand" href="#home"><span className="brand-mark">✳</span> A THOUSAND MILES</a>
      <span className="nav-note">A little Christmas surprise <span>✦</span></span>
      <button
        className="music-button"
        type="button"
        onClick={toggleMusic}
        data-tour="music"
        aria-label={musicPlaying ? 'Pause background music' : 'Play background music'}
      >
        <Music2 size={16}/>
        {musicPlaying ? 'Music on' : 'Music off'}
      </button>
    </nav>

    <section className="hero" id="home">
      <div className="hero-glow" />
      <div className="hero-copy">
        <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.8}} className="eyebrow"><span /> CHRISTMAS 2026 <span /></motion.div>
        <motion.h1 initial={{opacity:0,y:22}} animate={{opacity:1,y:0}} transition={{delay:.15,duration:.9}}>A thousand miles,<br/><em>one Christmas.</em></motion.h1>
        <motion.p initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:.3,duration:.8}}>For someone who makes the world feel a little warmer, no matter the distance.</motion.p>
        <motion.button className="gold-button" data-tour="surprise" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:.45}} onClick={openSurprise}>
          <Gift size={17}/> {started ? 'Your surprise is waiting below' : 'Open your Christmas surprise'} <span>↗</span>
        </motion.button>
        <div className="hero-footnote"><Heart size={13} fill="currentColor"/> Sent with love from Nigeria to the US</div>
      </div>
      <motion.div className="hero-art" initial={{opacity:0,scale:.94}} animate={{opacity:1,scale:1}} transition={{delay:.25,duration:1}}>
        <div className="art-frame">
          <div className="art-topline"><span>FOR YOU</span><span>WITH LOVE · 2026</span></div>
          <div className="art-photo"> <p>A SPECIAL CHRISTMAS CARD FROM ME.</p>
            <img src="https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=1000&q=90" alt="Warmly decorated Christmas tree" /></div>
          <div className="art-caption"><span>wherever you are,</span><strong>always remember you are really special to me.</strong></div>
          <div className="art-stamp">✳</div>
        </div>
        <span className="floating-star star-one">✦</span><span className="floating-star star-two">✧</span><span className="floating-star star-three">✳</span>
      </motion.div>
      <button className="scroll-cue" onClick={()=>scrollTo('note')}><ArrowDown size={15}/> SCROLL TO EXPLORE</button>
    </section>

    <RevealSection className={`intro section ${started?'revealed':''}`} id="note" tourTarget="note">
      <div className="section-kicker">01 — A NOTE FOR YOU</div>
      <div className="intro-content">
        <div className="intro-icon"><Heart size={22}/></div>
        <p className="overline">A LITTLE SOMETHING FROM AFAR</p>
        <h2>Some gifts don't<br/>fit inside a box.</h2>
        <p className="intro-text">This one is made of memories, a few words, and all the miles between us. I may not be there to hand you a present, but I wanted to make something that reminds you how appreciated you are.</p>
        <div className="signature">With warmth, <span> yours truly, TAIWO ♡</span></div>
      </div>
    </RevealSection>

    <RevealSection className="memories section" id="memories" tourTarget="memories">
      <div className="section-kicker">02 — LITTLE MOMENTS</div>
      <div className="section-heading"><div><p className="overline">A FEW REASONS TO SMILE</p><h2>Beautiful moments,<br/><em>kept close.</em></h2></div><p className="heading-aside">These are some of my favorite photos of you my queen.</p></div>
      <div className="photo-grid">
        {photos.map((photo,i)=><motion.button whileHover={{y:-7}} className={`photo-card photo-${i+1}`} key={photo.src} onClick={()=>setPhotoIndex(i)}>
          <img src={photo.src} alt={`Photo memory ${i+1}`} /><span className="photo-number">0{i+1}</span><span className="photo-caption">{photo.caption} <span>↗</span></span>
        </motion.button>)}
      </div>
    </RevealSection>

    <RevealSection className="letters section" id="letters" tourTarget="letters">
      <div className="section-kicker">03 — OPEN WHENEVER</div>
      <div className="letters-head"><p className="overline">A FEW WORDS, JUST FOR YOU</p><h2>For the moments<br/><em>in between.</em></h2><p>Choose a little note. There's no wrong time to open one.</p></div>
      <div className="letter-list">
        {letters.map((letter,i)=><button className="letter-row" key={letter.title} onClick={()=>setOpenLetter(letter)}><span className="letter-icon">{letter.icon}</span><span className="letter-title">{letter.title}</span><span className="letter-open">OPEN NOTE ↗</span></button>)}
      </div>
    </RevealSection>

    <RevealSection className="gift-section section" id="gift" tourTarget="gift">
      <div className="section-kicker">04 — ONE LAST THING</div>
      <div className="gift-inner">
        <div className="gift-copy"><p className="overline">YOUR LITTLE CHRISTMAS GIFT</p><h2>There's something<br/><em>inside for you.</em></h2><p>No wrapping paper needed. Just tap the gift and let this little surprise unfold.</p></div>
        <button className={`gift-box ${giftOpen?'is-open':''}`} onClick={()=>setGiftOpen(!giftOpen)} aria-label="Open Christmas gift">
          <span className="gift-sparkle s1">✦</span><span className="gift-sparkle s2">✧</span><span className="gift-lid"><i /></span><span className="gift-body"><i /></span><span className="gift-bow">✳</span>
          <span className="gift-hint">{giftOpen?'A little love, just for you':'TAP TO OPEN'}</span>
        </button>
        <AnimatePresence>{giftOpen&&<motion.div className="gift-reveal" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}><Sparkles size={20}/><p>My wish for you this Christmas:</p><strong>May your days be gentle, your heart be light, and the year ahead bring you beautiful things.</strong><span> Merry Christmas from TAIWO ♡</span></motion.div>}</AnimatePresence>
      </div>
    </RevealSection>

    <motion.footer
      className="footer"
      data-tour="footer"
      initial={reduceMotion ? false : { opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="footer-star">✳</div><p className="overline">FROM NIGERIA, WITH LOVE</p><h2>Different places.<br/><em>Same warm wishes.</em></h2><p className="footer-message">Merry Christmas. I hope this little surprise makes your day brighter.</p>
      <div className="footer-line" /><div className="footer-bottom"><span>MADE WITH ♡, JUST FOR YOU</span><span>CHRISTMAS 2026 · NG → US</span></div>
    </motion.footer>

    <button className="tour-launch" type="button" onClick={startTour} aria-label="Start the experience guide">
      <span>✦</span> Experience guide
    </button>

    {tourStep !== null && (
      <div className="tour-overlay" role="dialog" aria-modal="true" aria-label="Experience guide">
        {tourRect && (
          <div
            className="tour-spotlight"
            style={{
              top: tourRect.top,
              left: tourRect.left,
              width: tourRect.width,
              height: tourRect.height,
            }}
          />
        )}
        <motion.div
          className="tour-tooltip"
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          style={{
            top: tourTooltip.top,
            left: tourTooltip.left,
            width: tourTooltip.width,
          }}
        >
          <span className={`tour-arrow tour-arrow-${tourTooltip.arrow}`} aria-hidden="true" />
          <div className="tour-count">STEP {tourStep + 1} OF {tourSteps.length}</div>
          <h3>{tourSteps[tourStep].title}</h3>
          <p>{tourSteps[tourStep].text}</p>
          <div className="tour-actions">
            <button type="button" className="tour-close" onClick={endTour}>Skip guide</button>
            <div>
              {tourStep > 0 && (
                <button type="button" className="tour-back" onClick={() => goToTourStep(tourStep - 1)}>Back</button>
              )}
              <button
                type="button"
                className="tour-next"
                onClick={() => tourStep === tourSteps.length - 1
                  ? endTour()
                  : goToTourStep(tourStep + 1)}
              >
                {tourStep === tourSteps.length - 1 ? 'Finish' : 'Next'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )}

    <AnimatePresence>{openLetter&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setOpenLetter(null)}><motion.div className="letter-modal" initial={{y:25,scale:.97}} animate={{y:0,scale:1}} exit={{y:15,scale:.98}} onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setOpenLetter(null)}><X size={18}/></button><span className="modal-flower">{openLetter.icon}</span><p className="overline">A NOTE FOR YOU</p><h3>{openLetter.title}</h3><p>{openLetter.body}</p><span className="modal-sign">With love, always ♡</span></motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{photoIndex!==null&&<motion.div className="modal-backdrop photo-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setPhotoIndex(null)}><button className="photo-close" onClick={()=>setPhotoIndex(null)}><X/></button><button className="photo-arrow left" onClick={e=>{e.stopPropagation();nextPhoto(-1)}}><ChevronLeft/></button><motion.div className="lightbox" key={photoIndex} initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}}><img src={photos[photoIndex].src} alt={photos[photoIndex].caption}/><p>{photos[photoIndex].caption}</p></motion.div><button className="photo-arrow right" onClick={e=>{e.stopPropagation();nextPhoto(1)}}><ChevronRight/></button></motion.div>}</AnimatePresence>
  </main>;
}