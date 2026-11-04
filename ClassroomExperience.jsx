import React, { useEffect, useMemo, useRef, useState } from 'react';

const WORD_GRID = [
  ['C','A','T','M','P'], ['D','O','G','S','U'], ['S','U','N','H','E'],
  ['H','E','N','A','R'], ['B','I','R','D','F'],
];

function speak(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US'; utterance.rate = 0.88; utterance.pitch = 1.08;
  window.speechSynthesis.speak(utterance);
  return true;
}

function useVoiceAnswer(onResult) {
  const [listening, setListening] = useState(false);
  const supported = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const recognitionRef = useRef(null);
  useEffect(() => () => { try { recognitionRef.current?.abort(); } catch {} }, []);
  function start() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return false;
    try {
      const recognition = new Recognition(); recognitionRef.current = recognition;
      recognition.lang = 'en-US'; recognition.interimResults = false; recognition.maxAlternatives = 1;
      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.onerror = () => setListening(false);
      recognition.onresult = event => onResult(event.results?.[0]?.[0]?.transcript || '');
      recognition.start(); return true;
    } catch { setListening(false); return false; }
  }
  return { listening, supported, start };
}

function VoiceAnswer({ onAnswer }) {
  const voice = useVoiceAnswer(onAnswer);
  return <button className={`voice-answer ${voice.listening ? 'listening' : ''}`} onClick={() => voice.supported ? voice.start() : speak('Voice answers are not available here. You can choose an answer on the screen.')}>{voice.listening ? '🎙️ Listening…' : '🎙️ Say your answer'}</button>;
}

function ChoiceButtons({ options, value, onChoose, large = false }) {
  return <div className={`play-choices ${large ? 'large' : ''}`}>{options.map(option => {
    const key = typeof option === 'string' ? option : option.value;
    const label = typeof option === 'string' ? option : option.label;
    return <button key={key} className={value === key ? 'picked' : ''} onClick={() => { onChoose(key); speak(label); }}>{label}</button>;
  })}</div>;
}

function WordDetectives({ onDone }) {
  const [target, setTarget] = useState('CAT'); const [selection, setSelection] = useState([]);
  const [found, setFound] = useState([]); const [dragging, setDragging] = useState(false); const [message, setMessage] = useState('');
  const targets = ['CAT','DOG','SUN','HEN'];
  useEffect(()=>{speak(`Can you find ${target}?`);},[target]);
  function addCell(r,c) {
    if(selection.some(cell=>cell.r===r&&cell.c===c))return;
    const next=[...selection,{r,c,letter:WORD_GRID[r][c]}];
    const word=next.map(cell=>cell.letter).join('');
    if(word===target){
      const nextFound=[...new Set([...found,target])];setFound(nextFound);setSelection([]);setMessage(`You found ${target}!`);speak(`You found ${target}! Brilliant detective work!`);
      if(nextFound.length===targets.length)onDone(`Found all four words: ${targets.join(', ')}.`);return;
    }
    if(!target.startsWith(word)){setSelection([]);setMessage('Lovely try! Let’s find the first letter and go again.');return;}
    setSelection(next);setMessage('');
  }
  return <div className="mini-game word-scene">
    <div className="scene-heading"><span className="scene-icon">🕵🏽‍♀️</span><div><b>Word Detective</b><small>Find each hidden word. Tap or drag across the letters.</small></div></div>
    <div className="word-progress">{targets.map(word=><span key={word} className={found.includes(word)?'word-found':''}>{found.includes(word)?'✓':word}</span>)}</div>
    <div className="word-callout"><span>🔎</span><div><small>YOUR MYSTERY WORD</small><strong>{target}</strong></div><button onClick={()=>speak(`Can you find ${target}?`)}>🔊 Hear it</button></div>
    <div className="detective-grid" onPointerUp={()=>setDragging(false)}>{WORD_GRID.map((row,r)=>row.map((letter,c)=>{
      const selected=selection.some(cell=>cell.r===r&&cell.c===c);
      return <button key={`${r}-${c}`} className={selected?'letter-picked':''} onPointerDown={e=>{e.preventDefault();setDragging(true);addCell(r,c);}} onPointerEnter={()=>{if(dragging)addCell(r,c);}} onClick={()=>{if(!dragging)addCell(r,c);}}>{letter}</button>;
    }))}</div>
    <div className="word-target-row">{targets.map(word=><button key={word} disabled={found.includes(word)} className={target===word?'active':''} onClick={()=>{setTarget(word);setSelection([]);setMessage('');speak(`Find ${word}`);}}>{found.includes(word)?'⭐':word}</button>)}</div>
    <p className="game-feedback-line">{message || `${found.length} of 4 words found`}</p>
  </div>;
}

const SOUND_ROUNDS = [
  {q:'What sound starts the word MOON?', options:[['/m/','🌙'],['/s/','☀️'],['/d/','🐶']], answer:'/m/'},
  {q:'What sound starts the word SUN?', options:[['/m/','🌙'],['/s/','☀️'],['/c/','🐱']], answer:'/s/'},
  {q:'What sound starts the word CAT?', options:[['/c/','🐱'],['/d/','🐶'],['/h/','🎩']], answer:'/c/'},
  {q:'What sound starts the word DOG?', options:[['/m/','🌙'],['/d/','🐶'],['/s/','☀️']], answer:'/d/'},
  {q:'Which word rhymes with CAT?', options:[['HAT','🎩'],['DOG','🐶'],['SUN','☀️']], answer:'HAT'},
  {q:'Which word rhymes with BUG?', options:[['PIG','🐷'],['RUG','🧶'],['BED','🛏️']], answer:'RUG'},
  {q:'Which word rhymes with CAKE?', options:[['CUP','🥤'],['LAKE','🌊'],['BIKE','🚲']], answer:'LAKE'},
  {q:'Which word rhymes with HOP?', options:[['TOP','🌀'],['FISH','🐟'],['HEN','🐔']], answer:'TOP'},
];
function SoundRhyme({onDone}) {
  const [index,setIndex]=useState(0); const [answers,setAnswers]=useState([]); const [message,setMessage]=useState(''); const round=SOUND_ROUNDS[index];
  useEffect(()=>{speak(round.q);},[index]);
  function choose(value) { const next=[...answers,{question:round.q,answer:value,correct:value===round.answer}]; setAnswers(next); if(value===round.answer){setMessage('That’s it! You got it!');speak('That’s it! You got it!');}else{setMessage('Good listening. Let’s try the next one.');speak(`The answer is ${round.answer}. Let’s keep going.`);} if(index===SOUND_ROUNDS.length-1){onDone(next.map(a=>`${a.question} ${a.answer}${a.correct?' ✓':''}`).join(' | '));}else setIndex(index+1); }
  return <div className="mini-game sound-scene"><div className="scene-heading"><span className="scene-icon">🎵</span><div><b>Sound & Rhyme Garden</b><small>Listen, then tap the picture that answers.</small></div></div><div className="round-meter">ROUND {index+1} OF {SOUND_ROUNDS.length}<span style={{'--progress':`${(index/SOUND_ROUNDS.length)*100}%`}}/></div><div className="sound-prompt"><button onClick={()=>speak(round.q)}>🔊</button><strong>{round.q}</strong></div><div className="picture-options">{round.options.map(([value,emoji])=><button key={value} onClick={()=>choose(value)}><span>{emoji}</span><b>{value}</b></button>)}</div><div className="voice-row"><VoiceAnswer onAnswer={spoken=>{const normalized=spoken.toLowerCase();const match=round.options.find(([value])=>normalized.includes(value.replaceAll('/','').toLowerCase()) || (value==='/m/'&&normalized.includes('em')) || (value==='/s/'&&normalized.includes('ess')) || (value==='/c/'&&normalized.includes('see')) || (value==='/d/'&&normalized.includes('dee')));if(match)choose(match[0]);else speak('I did not catch that. Try tapping a picture.');}}/></div><p className="game-feedback-line">{message || 'You can hear the question as many times as you like.'}</p></div>;
}

function ColorCount({onDone}) {
  const [colors,setColors]=useState({}); const [selectedColor,setSelectedColor]=useState('#ff6f91'); const [round,setRound]=useState(0); const [tapped,setTapped]=useState([]); const [answers,setAnswers]=useState([]); const [message,setMessage]=useState('');
  const flowers=Array.from({length:5},(_,i)=>i); const prompts=[{q:'How many flowers are in the garden?',n:5,emoji:'🌼'},{q:'How many wings does a butterfly have?',n:4,emoji:'🦋'},{q:'How many fish are swimming?',n:4,emoji:'🐠'},{q:'How many bubbles are floating?',n:5,emoji:'🫧'},{q:'How many windows are on the little house?',n:2,emoji:'🪟'}]; const current=prompts[round];
  useEffect(()=>{speak(current.q);},[round]);
  const palette=[['#ff6f91','Pink'],['#ffd34e','Yellow'],['#9b83e8','Purple'],['#68c99b','Green']];
  function answer(n){const next=[...answers,{question:current.q,answer:String(n),correct:n===current.n}];setAnswers(next);setMessage(n===current.n?'You counted them! Wonderful!':`Good try! There are ${current.n}.`);speak(n===current.n?'You counted them! Wonderful!':`There are ${current.n}.`);if(round===prompts.length-1)onDone(next.map(a=>`${a.question} ${a.answer}${a.correct?' ✓':''}`).join(' | '));else setRound(round+1);}
  return <div className="mini-game count-scene"><div className="scene-heading"><span className="scene-icon">🌷</span><div><b>Color & Count Garden</b><small>Color the flowers, tap each picture, and count together.</small></div></div><div className="garden-stage"><div className="garden-sky">☁️　☀️　☁️</div><div className="flower-row">{flowers.map(i=><button key={i} onClick={()=>setColors(v=>({...v,[i]:selectedColor}))} aria-label={`Color flower ${i+1}`}><span className="flower-art">{Array.from({length:6},(_,petal)=><i key={petal} style={{background:colors[i]||'#ff91b8',transform:`rotate(${petal*60}deg) translateY(-10px)`}}/>)}<b/></span></button>)}</div><div className="garden-grass">🌱　🌿　🌱　🌿　🌱</div></div><div className="color-palette"><small>CHOOSE A COLOR · TAP A FLOWER</small>{palette.map(([color,label])=><button key={color} className={selectedColor===color?'active':''} style={{background:color}} onClick={()=>{setSelectedColor(color);speak(label);}} aria-label={label}/>) }</div><div className="count-question"><small>COUNTING CHALLENGE {round+1} / {prompts.length}</small><strong>{current.emoji} {current.q}</strong><button className="replay" onClick={()=>speak(current.q)}>🔊 Hear question</button><div className="count-tap-row">{Array.from({length:current.n},(_,i)=><button key={i} className={tapped.includes(`${round}-${i}`)?'counted':''} onClick={()=>setTapped(v=>v.includes(`${round}-${i}`)?v:[...v,`${round}-${i}`])}>{current.emoji}</button>)}</div><ChoiceButtons options={['1','2','3','4','5','6']} onChoose={v=>answer(Number(v))}/><div className="voice-row"><VoiceAnswer onAnswer={spoken=>{const words={one:1,two:2,three:3,four:4,five:5,six:6};const normalized=spoken.toLowerCase().replace(/[^a-z0-9]/g,'');const n=Number(spoken.match(/\d+/)?.[0]||words[normalized]);if(n>=1&&n<=6)answer(n);else speak('Try saying a number from one to six.');}}/></div></div><p className="game-feedback-line">{message || 'Tap each picture as you count it.'}</p></div>;
}

const MATH_ROUNDS=[{a:3,b:2,op:'+',answer:5},{a:4,b:3,op:'+',answer:7},{a:5,b:4,op:'+',answer:9},{a:5,b:2,op:'−',answer:3},{a:6,b:3,op:'−',answer:3},{a:8,b:4,op:'−',answer:4}];
function MathPlayground({onDone}) {
  const [index,setIndex]=useState(0);const [removed,setRemoved]=useState([]);const [answers,setAnswers]=useState([]);const [message,setMessage]=useState('');const round=MATH_ROUNDS[index];
  const total=round.op==='+'?round.a+round.b:round.a;const remaining=round.op==='+'?total:round.a-removed.length;
  useEffect(()=>{speak(`${round.a} ${round.op==='−'?'take away':'plus'} ${round.b}`);},[index]);
  function choose(value){const next=[...answers,{question:`${round.a} ${round.op} ${round.b} = ?`,answer:String(value),correct:value===round.answer}];setAnswers(next);setMessage(value===round.answer?'Math star! You solved it!':`The answer is ${round.answer}. Let’s keep practicing!`);speak(value===round.answer?'Math star! You solved it!':`The answer is ${round.answer}.`);if(index===MATH_ROUNDS.length-1)onDone(next.map(a=>`${a.question} ${a.answer}${a.correct?' ✓':''}`).join(' | '));else{setIndex(index+1);setRemoved([]);}}
  return <div className="mini-game math-scene"><div className="scene-heading"><span className="scene-icon">🧮</span><div><b>Math Playground</b><small>Move the counters. Then choose how many.</small></div></div><div className="equation-board"><div className="equation-label">LET’S SOLVE THIS ONE</div><div className="equation">{round.a} <span>{round.op}</span> {round.b} <span>=</span> ?</div><div className="counter-groups"><div>{Array.from({length:round.a},(_,i)=><button key={`a${i}`} className={round.op==='−'&&removed.includes(i)?'counter gone':'counter'} onClick={()=>{if(round.op==='−')setRemoved(v=>v.includes(i)?v.filter(x=>x!==i):[...v,i]);}}>{round.op==='−'&&removed.includes(i)?'':'🔵'}</button>)}</div>{round.op==='+'&&<><b>+</b><div>{Array.from({length:round.b},(_,i)=><span className="counter" key={`b${i}`}>🔵</span>)}</div></>}</div><p>{round.op==='+'?`Count both groups. How many altogether?`:`Tap ${round.b} counters to take them away. ${remaining} left.`}</p></div><button className="replay" onClick={()=>speak(`${round.a} ${round.op==='−'?'take away':'plus'} ${round.b}. ${round.op==='−'?'Tap the counters to take some away.':'Count both groups.'}`)}>🔊 Hear directions</button><ChoiceButtons large options={Array.from({length:9},(_,i)=>String(i+1))} onChoose={v=>choose(Number(v))}/><div className="voice-row"><VoiceAnswer onAnswer={spoken=>{const words={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9};const normalized=spoken.toLowerCase().replace(/[^a-z0-9]/g,'');const n=Number(spoken.match(/\d+/)?.[0]||words[normalized]);if(n>=1&&n<=9)choose(n);else speak('Try saying a number from one to nine.');}}/></div><p className="game-feedback-line">{message || `Problem ${index+1} of ${MATH_ROUNDS.length}`}</p></div>;
}

function PatternParty({onDone}) {
  const rounds=[{items:['🟦','🟦','🟦','🟦','🟦'],options:['🟦','⭐','🔺'],answer:'🟦',q:'What comes next?'},{items:['⭐','⭐','🟦','⭐','⭐','🟦'],options:['⭐','🟦','🔺'],answer:'⭐',q:'What comes next in this pattern?'},{items:['🍎','🍌','🍎','🍌'],options:['🍎','🍌','🍇'],answer:'🍎',q:'What comes next?'}];
  const [index,setIndex]=useState(0);const [message,setMessage]=useState('');const [own,setOwn]=useState([]);const round=rounds[index];
  useEffect(()=>{speak(round.q);},[index]);
  function choose(v){setMessage(v===round.answer?'You spotted the pattern!':'Nice try. Look at what repeats!');speak(v===round.answer?'You spotted the pattern!':'Look at what repeats.');if(index===rounds.length-1)onDone(`Completed three patterns. Last answer: ${v}. Created pattern: ${own.join(' ')||'not started'}`);else setIndex(index+1);}
  return <div className="mini-game pattern-scene"><div className="scene-heading"><span className="scene-icon">⭐</span><div><b>Pattern Party</b><small>Look closely. What should come next?</small></div></div><div className="pattern-board"><div className="equation-label">{round.q}</div><div className="pattern-sequence">{round.items.map((item,i)=><span key={i}>{item}</span>)}<span className="pattern-missing">?</span></div><ChoiceButtons large options={round.options} onChoose={choose}/><div className="voice-row"><VoiceAnswer onAnswer={spoken=>{const t=spoken.toLowerCase();const match=round.options.find(v=>v==='🟦'&&(t.includes('square')||t.includes('blue'))||v==='⭐'&&(t.includes('star'))||v==='🔺'&&(t.includes('triangle'))||v==='🍎'&&t.includes('apple')||v==='🍌'&&t.includes('banana')||v==='🍇'&&t.includes('grape'));if(match)choose(match);else speak('Try tapping the shape you think comes next.');}}/></div></div><div className="make-pattern"><b>🎨 Make your own pattern</b><p>Tap shapes to build a repeating pattern.</p><div className="pattern-maker">{own.map((v,i)=><span key={i}>{v}</span>)}</div><div className="pattern-tools">{['🟦','⭐','🔺'].map(v=><button key={v} onClick={()=>setOwn(x=>[...x,v])}>{v}</button>)}<button onClick={()=>setOwn([])}>Clear</button></div></div><p className="game-feedback-line">{message || `Pattern ${index+1} of ${rounds.length}`}</p></div>;
}

function CreativeChallenge({onDone}) {
  useEffect(()=>{speak('Help the bee follow the path to the flower. Then draw your own picture.');},[]);
  const [path,setPath]=useState([]);const [drawing,setDrawing]=useState(false);const [mazeSteps,setMazeSteps]=useState([[0,0]]);const [mazeDone,setMazeDone]=useState(false);const svgRef=useRef(null);
  const route=[[0,0],[0,1],[1,1],[2,1],[2,2],[2,3],[3,3],[4,3],[4,4]];
  const key=(r,c)=>`${r}-${c}`;
  function stepMaze(r,c){if(mazeDone)return;const expected=route[mazeSteps.length];if(expected&&expected[0]===r&&expected[1]===c){const next=[...mazeSteps,[r,c]];setMazeSteps(next);if(next.length===route.length){setMazeDone(true);speak('You helped the bee find the flower!');}}}
  function point(e){const rect=svgRef.current.getBoundingClientRect();return `${((e.clientX-rect.left)/rect.width*100).toFixed(1)},${((e.clientY-rect.top)/rect.height*100).toFixed(1)}`;}
  function start(e){setDrawing(true);setPath([point(e)]);}
  function move(e){if(drawing)setPath(v=>[...v,point(e)]);}
  function end(){setDrawing(false);}
  return <div className="mini-game creative-scene"><div className="scene-heading"><span className="scene-icon">🐝</span><div><b>Creative Challenge</b><small>Guide the bee to the flower, then make your own picture.</small></div></div><div className="maze-card"><div className="maze-instructions"><b>🌼 Help the bee find the flower!</b><small>Tap the next glowing square, or drag your finger along the path.</small></div><div className="maze-grid" onPointerLeave={()=>{}}>{Array.from({length:5},(_,r)=>Array.from({length:5},(_,c)=>{const isRoute=route.some(([rr,cc])=>rr===r&&cc===c);const visited=mazeSteps.some(([rr,cc])=>rr===r&&cc===c);const next=route[mazeSteps.length];const isNext=next&&next[0]===r&&next[1]===c;return <button key={key(r,c)} className={`${isRoute?'maze-open':'maze-wall'} ${visited?'maze-visited':''} ${isNext?'maze-next':''}`} onPointerDown={e=>{e.preventDefault();stepMaze(r,c);}} onPointerEnter={()=>stepMaze(r,c)}>{r===0&&c===0?'🐝':r===4&&c===4?'🌼':visited?'✨':''}</button>;}))}</div><div className="maze-status">{mazeDone?'🌟 You made it!':`${mazeSteps.length-1} of ${route.length-1} steps`}</div></div><div className="drawing-header"><b>🖍️ Your drawing studio</b><button onClick={()=>setPath([])}>Clear</button></div><svg ref={svgRef} className="drawing-canvas" viewBox="0 0 500 230" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerLeave={end}><rect width="500" height="230" rx="18" fill="#fffdf6"/><path d={path.map((p,i)=>`${i?'L':'M'} ${p}`).join(' ')} fill="none" stroke="#e76aa5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg><p className="canvas-hint">Use your finger or mouse to draw. Add as many details as you like!</p><button className="finish-drawing" disabled={!mazeDone||path.length<2} onClick={()=>{speak('Beautiful work! You helped the bee and made your own picture.');onDone(`Completed the bee maze and created a drawing with ${path.length} drawing points.`);}}>I finished my picture ⭐</button>{!mazeDone&&<p className="game-feedback-line">Finish the maze to unlock your drawing celebration.</p>}</div>;
}

const GAME_META={
  'Word Detectives':{tag:'WORD QUEST',sub:'Find the hidden words',tone:'violet'},
  'Sound & Rhyme':{tag:'SOUND GARDEN',sub:'Listen for sounds and rhymes',tone:'orange'},
  'Color & Count':{tag:'COLOR GARDEN',sub:'Paint, tap, and count',tone:'green'},
  'Math Playground':{tag:'NUMBER PARK',sub:'Play with numbers',tone:'pink'},
  'Pattern Party':{tag:'PATTERN PARADE',sub:'Spot what comes next',tone:'blue'},
  'Creative Challenge':{tag:'IMAGINATION ISLAND',sub:'Draw and explore',tone:'purple'},
};

export default function ClassroomExperience({ activities, submissions, profile, onSubmit, busy }) {
  const [openId,setOpenId]=useState(null);const [completed,setCompleted]=useState({});const [support,setSupport]=useState({});
  const lessons=useMemo(()=>activities.map(activity=>{try{return{activity,lesson:JSON.parse(activity.description.slice('FAMILYHUB_CELY_WORKBOOK_V1:'.length))};}catch{return null;}}).filter(Boolean).sort((a,b)=>a.lesson.lessonNumber-b.lesson.lessonNumber),[activities]);
  if(!lessons.length)return profile.role==='child'?<div className="classroom-empty"><span>🌈</span><h3>Your adventures are getting ready!</h3><p>Mom or Dad will add your first learning game soon.</p></div>:<div className="classroom-empty"><span>🪄</span><h3>Cely’s classroom is ready for its next adventure.</h3><p>Assign the workbook adventures to see them here.</p></div>;
  const games={'Word Detectives':WordDetectives,'Sound & Rhyme':SoundRhyme,'Color & Count':ColorCount,'Math Playground':MathPlayground,'Pattern Party':PatternParty,'Creative Challenge':CreativeChallenge};
  return <section className="adventure-hub">
    {profile.role==='child'&&<div className="adventure-welcome"><div><span className="adventure-kicker">✨ YOUR LEARNING PLAYGROUND ✨</span><h2>Hi, Cely! Ready to play?</h2><p>Pick an adventure. Your helper will read everything aloud.</p><button className="welcome-audio" onClick={()=>speak('Hi Cely! Welcome to your learning playground. Choose an adventure and let’s have fun!')}>🔊 Hear your welcome</button></div><div className="welcome-mascot" aria-hidden="true">🦄</div></div>}
    {profile.role==='parent'&&<div className="classroom-parent-intro"><span>📚 CELY’S LEARNING JOURNEY</span><h2>Adventure progress</h2><p>Review completed games and the answers Cely shared.</p></div>}
    <div className="adventure-grid">{lessons.map(({activity,lesson})=>{
      const sent=submissions.some(s=>s.activity_id===activity.id&&s.child_id===profile.id);const review=submissions.filter(s=>s.activity_id===activity.id);const isOpen=openId===activity.id;let parsed=null;
      if(profile.role==='parent'&&review.length){try{parsed=JSON.parse(review[0].response_text);}catch{parsed={answers:[]};}}
      const meta=GAME_META[lesson.title]||{tag:'LEARNING ADVENTURE',sub:lesson.subtitle,tone:'blue'};const Game=games[lesson.title];
      return <article className={`adventure-card ${meta.tone}`} key={activity.id}>
        <div className="adventure-card-top"><span className="adventure-number">ADVENTURE {lesson.lessonNumber}</span><span className="adventure-emoji">{lesson.emoji}</span></div>
        <div className="adventure-card-copy"><span className="adventure-tag">{meta.tag}</span><h3>{lesson.title}</h3><p>{meta.sub}</p><span className="adventure-skill">{lesson.skill}</span></div>
        {profile.role==='child'&&(sent?<div className="adventure-complete">🌟 Adventure completed!</div>:<button className="adventure-start" onClick={()=>{setOpenId(isOpen?null:activity.id);if(!isOpen)speak(`Let’s play ${lesson.title}! ${meta.sub}.`);}}>{isOpen?'Close game':'Let’s play'} <span>→</span></button>)}
        {profile.role==='parent'&&<div className="adventure-parent-status">{review.length?<><b>✓ Submitted</b><small>{new Date(review[0].created_at).toLocaleString()}</small>{(parsed?.answers||[]).map((item,i)=><p key={i}><strong>{item.question}</strong><br/>{item.answer||'Completed'}</p>)}</>:<small>Waiting for Cely to play this adventure.</small>}</div>}
        {profile.role==='child'&&isOpen&&<div className="adventure-game"><div className="game-toolbar"><span>🎧 Your audio helper is ready</span><button onClick={()=>speak(`Welcome to ${lesson.title}. ${meta.sub}. You can ask me to repeat any direction.`)}>▶ Hear directions</button></div>{Game&&<Game key={activity.id} onDone={answer=>setCompleted(v=>({...v,[activity.id]:answer}))}/>}<div className="support-check"><span>How did you play?</span><button className={(support[activity.id]||'by-myself')==='by-myself'?'chosen':''} onClick={()=>setSupport(v=>({...v,[activity.id]:'by-myself'}))}>🙋 By myself</button><button className={support[activity.id]==='with-help'?'chosen':''} onClick={()=>setSupport(v=>({...v,[activity.id]:'with-help'}))}>🤝 With a little help</button></div><button className="adventure-finish" disabled={busy||!completed[activity.id]} onClick={()=>onSubmit(activity,[{question:lesson.title,answer:completed[activity.id]},{question:'Support level',answer:support[activity.id]||'by-myself'},{question:'Skill focus',answer:lesson.skill}])}>{busy?'Saving your adventure…':'Finish adventure ⭐'}</button><p className="game-note">You can listen, tap, speak, or ask a grown-up to help. No reading or typing required.</p></div>}
      </article>;
    })}</div>
    {profile.role==='child'&&<a className="printable-link" href="/workbooks/cely/cely-picture-puzzle-workbook.pdf" target="_blank" rel="noreferrer">Want to color on paper too? Open the printable workbook ↗</a>}
  </section>;
}
