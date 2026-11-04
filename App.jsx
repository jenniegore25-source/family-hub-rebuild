import React, { useEffect, useMemo, useState } from 'react';
import { hasSupabaseConfig, supabase } from './supabase';
import HumanAvatar from './components/HumanAvatar';
import ClassroomExperience from './ClassroomExperience';
import AntonioPlayZone, { AntonioActivityRows } from './AntonioPlayZone';

const PROFILE_ORDER = ['mom', 'dad', 'cely', 'antonio', 'xander'];
const PROFILE_STYLE = {
  mom: { emoji: '🌙', color: '#7869d8', note: 'Calm, intentional, in control', theme: 'Indigo · teal · violet', interests: 'Celestial details, sleek style' },
  dad: { emoji: '🚚', color: '#3286c8', note: 'Markets, miles & making moves', theme: 'Navy · graphite · electric blue', interests: 'Trading, trucking, sports' },
  cely: { emoji: '🎀', color: '#d77db9', note: 'Creative, stylish & cat-obsessed', theme: 'Pink · lavender · lilac', interests: 'Fashion, bows, cats' },
  antonio: { emoji: '🏁', color: '#e18a42', note: 'Always ready for the next adventure', theme: 'Blue · orange · red', interests: 'Monster trucks, racing' },
  xander: { emoji: '🏀', color: '#4d91c9', note: 'Big energy, big plays', theme: 'Blue · orange · sporty', interests: 'Sports, sneakers, trucks' },
};
const NAV = [['⌂', 'Home'], ['◉', 'Family'], ['▦', 'Activities'], ['▣', 'Calendar'], ['✓', 'Tasks'], ['♡', 'Health']];
const AVATAR_DEFAULTS = { ageStage: 'big-kid', skinTone: 'medium', faceShape: 'soft-oval', eyeShape: 'almond', eyeColor: 'brown', browStyle: 'natural', noseStyle: 'soft', mouthStyle: 'natural', hairTexture: 'curly', hairStyle: 'shoulder-curls', hairColor: 'dark-brown', hairLength: 'shoulder', clothing: 'everyday', clothingColor: '#4d91c9', secondaryClothingColor: '#263247', accessories: [], details: [], modelAssetId: null };
const AVATAR_OPTIONS = {
  ageStage: [['baby','Baby'],['toddler','Toddler'],['little-kid','Little kid'],['big-kid','Big kid'],['teen','Teen'],['adult','Adult']],
  skinTone: [['porcelain','Porcelain'],['light','Light'],['light-medium','Light medium'],['medium','Medium'],['olive','Olive'],['tan','Tan'],['deep','Deep'],['rich-deep','Rich deep']],
  faceShape: [['soft-oval','Soft oval'],['round','Round'],['heart','Heart'],['long-oval','Long oval'],['square-soft','Soft square']],
  eyeShape: [['almond','Almond'],['round','Round'],['hooded','Hooded'],['wide','Wide'],['monolid','Monolid']],
  eyeColor: [['brown','Brown'],['dark-brown','Dark brown'],['hazel','Hazel'],['green','Green'],['blue','Blue'],['gray','Gray']],
  browStyle: [['natural','Natural'],['soft-arch','Soft arch'],['straight','Straight'],['full','Full'],['defined','Defined']],
  noseStyle: [['soft','Soft'],['narrow','Narrow'],['rounded','Rounded'],['wide','Wide'],['defined','Defined']],
  mouthStyle: [['natural','Natural'],['full','Full'],['soft','Soft'],['wide','Wide']],
  hairTexture: [['straight','Straight'],['wavy','Wavy'],['curly','Curly'],['coily','Coily'],['locs','Locs'],['braided','Braided'],['twists','Twists']],
  hairStyle: [['short-crop','Short crop'],['long-straight','Long straight'],['waves','Waves'],['shoulder-curls','Shoulder curls'],['afro','Afro'],['puff','Puff'],['ponytail','Ponytail'],['high-ponytail','High ponytail'],['bun','Bun'],['box-braids','Box braids'],['knotless-braids','Knotless braids'],['cornrows','Cornrows'],['two-strand-twists','Two-strand twists'],['locs','Locs'],['bald','Bald']],
  hairLength: [['shaved','Shaved'],['short','Short'],['shoulder','Shoulder length'],['long','Long'],['extra-long','Extra long']],
  clothing: [['everyday','Everyday outfit'],['school','School outfit'],['dress','Dress'],['sport','Sportswear'],['pajamas','Pajamas'],['formal','Formal outfit'],['overalls','Overalls'],['hoodie','Hoodie'],['racing-suit','Racing jacket, shorts & boots']],
};
const AVATAR_ACCESSORIES = [['glasses','Glasses'],['headband','Headband'],['bow','Bow'],['earrings','Earrings'],['hat','Hat'],['necklace','Necklace'],['backpack','Backpack']];
const AVATAR_DETAILS = [['freckles','Freckles'],['dimples','Dimples'],['beauty-mark','Beauty mark'],['braces','Braces']];
const HAIR_COLORS = ['black','dark-brown','brown','auburn','red','copper','dirty-blonde','blonde','platinum','silver','gray','pink','purple','blue'];

const WORKBOOK_MARKER = 'FAMILYHUB_CELY_WORKBOOK_V1:';
const ANTONIO_MARKER = 'FAMILYHUB_ANTONIO_PLAY_V1:';
const CELY_WORKBOOK_LESSONS = [
  { title: 'Word Detectives', subtitle: 'Find words hiding in the puzzle.', emoji: '🔎', skill: 'Word recognition', workbookPages: [2, 9], tasks: [
    { prompt: 'Find these words in the word search: CAT, DOG, SUN, HEN. Which word did you find first?', type: 'text' },
    { prompt: 'Color the sun yellow and the fish blue. Tell your grown-up when you are done.', type: 'text' },
    { prompt: 'Which word did you choose to write from the word hunt: THE, AND, or YOU?', type: 'choice', options: ['THE','AND','YOU'] },
    { prompt: 'Choose one word from THE, AND, YOU and type it here.', type: 'text' },
  ]},
  { title: 'Sound & Rhyme', subtitle: 'Listen for first sounds and words that rhyme.', emoji: '🎵', skill: 'Beginning sounds and rhyming', workbookPages: [7, 8], tasks: [
    { prompt: 'Which letter starts MOON?', type: 'choice', options: ['M','S','C','D'] },
    { prompt: 'Which letter starts SUN?', type: 'choice', options: ['M','S','C','D'] },
    { prompt: 'Which letter starts CAT?', type: 'choice', options: ['M','S','C','D'] },
    { prompt: 'Which letter starts DOG?', type: 'choice', options: ['M','S','C','D'] },
    { prompt: 'Match each first sound: M–moon, S–sun, C–cat, D–dog. Which pair would you like to say aloud?', type: 'text' },
    { prompt: 'Which word rhymes with CAT?', type: 'choice', options: ['HAT','SUN','DOG'] },
    { prompt: 'Which word rhymes with BUG?', type: 'choice', options: ['BED','RUG','PIG'] },
    { prompt: 'Which word rhymes with CAKE?', type: 'choice', options: ['BIKE','LAKE','CUP'] },
    { prompt: 'Which word rhymes with HOP?', type: 'choice', options: ['TOP','FISH','HEN'] },
  ]},
  { title: 'Color & Count', subtitle: 'Explore the garden, butterfly, ocean, and house.', emoji: '🌼', skill: 'Counting and number recognition', workbookPages: [3, 4, 5, 6, 10], tasks: [
    { prompt: 'Color the flowers in the garden. How many flowers are there?', type: 'text' },
    { prompt: 'How many wings does a butterfly have?', type: 'choice', options: ['2','4','6'] },
    { prompt: 'Color the fish. How many fish are there?', type: 'text' },
    { prompt: 'How many bubbles are there?', type: 'text' },
    { prompt: 'How many windows are on the house?', type: 'choice', options: ['1','2','3'] },
    { prompt: 'Color the house and draw a path to its door. Tell your grown-up when your path is finished.', type: 'text' },
    { prompt: 'Count the shapes. The workbook asks you to color 5 circles red and 3 stars yellow. How many circles are there?', type: 'text' },
    { prompt: 'How many stars are there?', type: 'text' },
    { prompt: 'Which group has more: circles or stars?', type: 'choice', options: ['Circles','Stars','They are equal'] },
  ]},
  { title: 'Math Playground', subtitle: 'Add dots, then take some away.', emoji: '🧮', skill: 'Early addition and subtraction', workbookPages: [11, 12], tasks: [
    { prompt: '3 + 2 = ?', type: 'choice', options: ['4','5','6'] },
    { prompt: '4 + 3 = ?', type: 'choice', options: ['6','7','8'] },
    { prompt: '5 + 4 = ?', type: 'choice', options: ['8','9','10'] },
    { prompt: 'Draw dots to solve 6 + 2. What is the answer?', type: 'text' },
    { prompt: 'Start with 5 dots and cross out 2. How many are left?', type: 'choice', options: ['2','3','4'] },
    { prompt: 'Start with 6 dots and cross out 3. How many are left?', type: 'choice', options: ['2','3','4'] },
    { prompt: 'Try 8 − 4. How many are left?', type: 'text' },
  ]},
  { title: 'Pattern Party', subtitle: 'Spot what comes next and make your own pattern.', emoji: '⭐', skill: 'Patterns and sequencing', workbookPages: [13], tasks: [
    { prompt: 'Finish the pattern: square, square, square, square, square, __, __, __. What shape comes next?', type: 'text' },
    { prompt: 'Finish the pattern: star, star, square, star, star, square, __, __, __.', type: 'choice', options: ['star, star, square','square, star, star','star, square, star'] },
    { prompt: 'Create your own pattern. Tell us what repeats.', type: 'text' },
  ]},
  { title: 'Creative Challenge', subtitle: 'Help the bee, then make a picture of your own.', emoji: '🐝', skill: 'Fine motor and problem-solving', workbookPages: [14], tasks: [
    { prompt: 'Draw a path to help the bee find the flower. Tell Mom or Dad when you finish.', type: 'text' },
    { prompt: 'Draw your own picture and add three details. What did you draw?', type: 'text' },
  ]},
];

const CELY_STARTER_LOOK = { ageStage: 'big-kid', skinTone: 'medium', faceShape: 'soft-oval', eyeShape: 'almond', eyeColor: 'dark-brown', browStyle: 'natural', noseStyle: 'soft', mouthStyle: 'natural', hairTexture: 'straight', hairStyle: 'high-ponytail', hairColor: 'black', hairLength: 'shoulder', clothing: 'racing-suit', clothingColor: '#e7a900', secondaryClothingColor: '#263247', accessories: [], details: [], modelAssetId: "cely-character.glb" };

function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [familyItems, setFamilyItems] = useState([]);
  const [records, setRecords] = useState([]);
  const [healthCheckins, setHealthCheckins] = useState([]);
  const [checkinMood, setCheckinMood] = useState('happy');
  const [checkinNote, setCheckinNote] = useState('');
  const [checkinError, setCheckinError] = useState('');
  const [activities, setActivities] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [newActivity, setNewActivity] = useState({ child_id: 'cely', title: '', description: '', activity_type: 'learning', due_date: '' });
  const [responseText, setResponseText] = useState({});
  const [page, setPage] = useState('Home');
  const [selected, setSelected] = useState('mom');
  const [authMode, setAuthMode] = useState('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pinProfile, setPinProfile] = useState('cely');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [newItem, setNewItem] = useState({ kind: 'event', title: '', d: '', t: '', notes: '', audience: 'all' });

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => { if (alive) setSession(data.session); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (alive) setSession(nextSession);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!session?.user || !supabase) { setProfile(null); setProfiles([]); return; }
    let alive = true;
    (async () => {
      setBusy(true); setError('');
      const { data, error: loadError } = await supabase.from('profiles').select('id,name,emoji,role,email,auth_user_id,settings').order('id');
      if (!alive) return;
      if (loadError) { setError(loadError.message); setBusy(false); return; }
      const ordered = [...(data || [])].sort((a, b) => PROFILE_ORDER.indexOf(a.id) - PROFILE_ORDER.indexOf(b.id));
      setProfiles(ordered);
      const current = ordered.find(p => p.auth_user_id === session.user.id);
      if (!current) {
        setError('Your sign-in worked, but this account is not linked to a family profile yet. A parent needs to link this account before it can access family information.');
        setBusy(false); return;
      }
      setProfile(current); setSelected(current.id);
      await refreshFamily(current);
      if (alive) setBusy(false);
    })();
    return () => { alive = false; };
  }, [session?.user?.id]);

  async function refreshFamily(current = profile) {
    if (!supabase || !current) return;
    const [itemsResult, recordsResult, activitiesResult, submissionsResult, checkinsResult] = await Promise.all([
      supabase.from('family_items').select('*').order('d', { ascending: true, nullsFirst: false }),
      current.role === 'parent' ? supabase.from('records').select('*').order('created_at', { ascending: false }) : Promise.resolve({ data: [], error: null }),
      supabase.from('activities').select('*').order('due_date', { ascending: true, nullsFirst: false }),
      supabase.from('activity_submissions').select('*').order('created_at', { ascending: false }),
      supabase.from('health_checkins').select('*').order('created_at', { ascending: false }).limit(40),
    ]);
    if (itemsResult.error) setError(itemsResult.error.message); else setFamilyItems(itemsResult.data || []);
    if (recordsResult.error) setError(recordsResult.error.message); else setRecords(recordsResult.data || []);
    if (activitiesResult.error) setError(activitiesResult.error.message); else setActivities(activitiesResult.data || []);
    if (submissionsResult.error) setError(submissionsResult.error.message); else setSubmissions(submissionsResult.data || []);
    if (checkinsResult.error) { setCheckinError(checkinsResult.error.message); setHealthCheckins([]); }
    else { setCheckinError(''); setHealthCheckins(checkinsResult.data || []); }
  }

  async function emailSignIn(event) {
    event.preventDefault(); setBusy(true); setError('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) setError(signInError.message);
    setBusy(false);
  }

  async function pinSignIn(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('family-pin-auth', {
        body: { action: 'login', profile_id: pinProfile, pin },
      });
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      if (!data?.token_hash) throw new Error('The PIN service did not return a sign-in token.');
      const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: data.token_hash, type: 'magiclink' });
      if (verifyError) throw verifyError;
      setPin('');
    } catch (e) { setError(e.message || 'Unable to sign in with that PIN.'); }
    setBusy(false);
  }


  async function createActivity(event) {
    event.preventDefault();
    if (profile?.role !== 'parent') return;
    setBusy(true); setError('');
    const { error: insertError } = await supabase.from('activities').insert({
      ...newActivity, title: newActivity.title.trim(), description: newActivity.description.trim() || null,
      due_date: newActivity.due_date || null, assigned_by: profile.id, status: 'assigned',
    });
    if (insertError) setError(insertError.message);
    else { setNotice('Activity assigned.'); setNewActivity({ ...newActivity, title: '', description: '', due_date: '' }); await refreshFamily(); }
    setBusy(false);
  }

  async function addCelyWorkbook() {
    if (profile?.role !== 'parent') return;
    setBusy(true); setError('');
    const existing = activities.filter(a => a.child_id === 'cely' && a.description?.startsWith(WORKBOOK_MARKER));
    if (existing.length) { setNotice('Cely’s workbook lessons are already in her classroom.'); setBusy(false); return; }
    const rows = CELY_WORKBOOK_LESSONS.map((lesson, index) => ({
      child_id: 'cely', title: lesson.title,
      description: WORKBOOK_MARKER + JSON.stringify({ ...lesson, lessonNumber: index + 1, source: 'Cely Picture & Puzzle Workbook' }),
      activity_type: 'learning', due_date: null, assigned_by: profile.id, status: 'assigned',
    }));
    const { error: insertError } = await supabase.from('activities').insert(rows);
    if (insertError) setError(insertError.message);
    else { setNotice('Cely’s six workbook lessons are now in her classroom.'); await refreshFamily(); }
    setBusy(false);
  }

  async function addAntonioActivities() {
    if (profile?.role !== 'parent') return;
    setBusy(true); setError('');
    const existing = activities.filter(a => a.child_id === 'antonio' && a.description?.startsWith(ANTONIO_MARKER));
    if (existing.length) { setNotice('Antonio’s playroom activities are already set up.'); setBusy(false); return; }
    const rows = AntonioActivityRows('antonio', profile.id).map(row => ({ ...row, description: row.description }));
    const { error: insertError } = await supabase.from('activities').insert(rows);
    if (insertError) setError(insertError.message);
    else { setNotice('Antonio’s six repeatable play activities are ready!'); await refreshFamily(); }
    setBusy(false);
  }

  async function submitActivity(activity) {
    if (profile?.role !== 'child') return;
    setBusy(true); setError('');
    const { error: submitError } = await supabase.from('activity_submissions').insert({
      activity_id: activity.id, child_id: profile.id, response_text: responseText[activity.id]?.trim() || 'Completed',
    });
    if (submitError) setError(submitError.message);
    else { setNotice('Your activity was sent to Mom and Dad.'); setResponseText(v => ({ ...v, [activity.id]: '' })); await refreshFamily(); }
    setBusy(false);
  }

  async function submitWorkbookAnswers(activity, answers) {
    if (profile?.role !== 'child') return;
    setBusy(true); setError('');
    const payload = { source: activity.description?.startsWith(ANTONIO_MARKER) ? 'Antonio Playroom' : 'Cely Picture & Puzzle Workbook', answers, submittedAt: new Date().toISOString() };
    const { error: submitError } = await supabase.from('activity_submissions').insert({
      activity_id: activity.id, child_id: profile.id, response_text: JSON.stringify(payload),
    });
    if (submitError) setError(submitError.message);
    else { setNotice('Adventure complete! Your answers were sent to Mom and Dad.'); await refreshFamily(); }
    setBusy(false);
  }

  async function submitHealthCheckin(event) {
    event.preventDefault();
    if (profile?.role !== 'child') return;
    setBusy(true); setError(''); setCheckinError('');
    const { error: insertError } = await supabase.from('health_checkins').insert({
      profile_id: profile.id, mood: checkinMood, note: checkinNote.trim() || null,
    });
    if (insertError) setCheckinError(insertError.message);
    else { setNotice('Your check-in was shared with Mom and Dad.'); setCheckinNote(''); await refreshFamily(); }
    setBusy(false);
  }

  async function signOut() { await supabase.auth.signOut(); setSession(null); setProfile(null); setProfiles([]); setFamilyItems([]); setRecords([]); setPage('Home'); }

  async function addFamilyItem(event) {
    event.preventDefault();
    if (!profile || profile.role !== 'parent') return;
    setBusy(true); setError('');
    const payload = { ...newItem, title: newItem.title.trim(), d: newItem.d || null, t: newItem.t || null, notes: newItem.notes.trim() || null };
    const { error: insertError } = await supabase.from('family_items').insert(payload);
    if (insertError) setError(insertError.message);
    else { setNotice('Added to the family calendar.'); setNewItem({ kind: 'event', title: '', d: '', t: '', notes: '', audience: 'all' }); await refreshFamily(); }
    setBusy(false);
  }

  async function toggleDone(item) {
    if (profile?.role !== 'parent') return;
    const { error: updateError } = await supabase.from('family_items').update({ done: !item.done }).eq('id', item.id);
    if (updateError) setError(updateError.message); else await refreshFamily();
  }

  async function saveProfile() {
    if (!editing || profile?.role !== 'parent') return;
    const base = profiles.find(p => p.id === editing.id);
    const settings = { ...(base?.settings || {}), ...(editing.settings || {}), family_hub: { ...(base?.settings?.family_hub || {}), ...(editing.settings?.family_hub || {}), ...(editing.family_hub || {}) } };
    const { error: updateError } = await supabase.from('profiles').update({ name: editing.name, emoji: editing.emoji, settings }).eq('id', editing.id);
    if (updateError) setError(updateError.message);
    else { setNotice('Profile saved.'); setEditing(null); const { data } = await supabase.from('profiles').select('id,name,emoji,role,email,auth_user_id,settings').order('id'); const ordered = [...(data || [])].sort((a,b)=>PROFILE_ORDER.indexOf(a.id)-PROFILE_ORDER.indexOf(b.id)); setProfiles(ordered); setProfile(ordered.find(p=>p.id===profile.id)); }
  }

  const activeProfile = profiles.find(p => p.id === selected) || profile;
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const upcoming = useMemo(() => familyItems.filter(i => !i.d || i.d >= new Date().toISOString().slice(0, 10)).slice(0, 5), [familyItems]);

  if (!hasSupabaseConfig) return <div className="auth-shell"><div className="auth-card"><Brand/><h1>Connect Family Hub</h1><p>This rebuild is ready for your Supabase connection. Add the project URL and publishable key to the environment settings before signing in.</p><div className="setup-note"><b>Setup needed</b><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_PUBLISHABLE_KEY</code></div></div></div>;
  if (!session) return <div className="auth-shell"><div className="auth-card"><Brand/><div className="eyebrow">YOUR FAMILY, IN SYNC</div><h1>Welcome home.</h1><p>Sign in to your family's private space.</p><div className="auth-tabs"><button className={authMode==='email'?'active':''} onClick={()=>{setAuthMode('email');setError('')}}>Parent email</button><button className={authMode==='pin'?'active':''} onClick={()=>{setAuthMode('pin');setError('')}}>Family PIN</button></div>{authMode==='email'?<form onSubmit={emailSignIn} className="auth-form"><label>Email address<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="primary full" disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button></form>:<form onSubmit={pinSignIn} className="auth-form"><label>Choose your profile<select value={pinProfile} onChange={e=>setPinProfile(e.target.value)}>{profilesForPin.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>4-digit PIN<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{4}" maxLength={4} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,4))} required/></label><button className="primary full" disabled={busy||pin.length!==4}>{busy?'Checking PIN…':'Continue'}</button><small className="helper">PIN sign-in is available for profiles that have already been securely set up.</small></form>}{error&&<div className="error-box">{error}</div>}<div className="auth-foot">Private family access · Protected by Supabase authentication</div></div></div>;

  if (!profile && busy) return <div className="auth-shell"><div className="auth-card"><Brand/><p>Loading your family space…</p></div></div>;
  if (!profile) return <div className="auth-shell"><div className="auth-card"><Brand/><h1>Profile link needed</h1><p>{error || 'This account is not linked to a family profile.'}</p><button className="quiet" onClick={signOut}>Sign out</button></div></div>;

  const visibleItems = familyItems.filter(i => profile.role === 'parent' || i.audience === 'all');
  return <div className="app-shell"><aside className="sidebar"><Brand/><div className="side-label">WORKSPACE</div><nav>{NAV.map(([icon,label])=><button key={label} className={page===label?'nav-active':''} onClick={()=>setPage(label)}><span>{icon}</span>{label}{label==='Health'&&<i>PRIVATE</i>}</button>)}</nav><div className="side-bottom"><div className="mini-family">{profiles.map(p=><span key={p.id} style={{'--avatar':p.settings?.family_hub?.color || PROFILE_STYLE[p.id]?.color}}>{p.name?.slice(0,1)}</span>)}</div><small>Signed in as {profile.name}</small><b>Family Hub <em>CONNECTED</em></b><button className="signout" onClick={signOut}>Sign out ↗</button></div></aside><main className="main"><header className="topbar"><div className="crumb">Family Hub <span>/</span> {page}</div><div className="top-right"><span className="status-dot"></span><small>LIVE FAMILY DATA</small><button className="user-chip" onClick={()=>setPage('Family')}><span className="tiny-avatar" style={{'--avatar':PROFILE_STYLE[profile.id]?.color}}>{profile.name?.slice(0,1)}</span>{profile.name}⌄</button></div></header><div className="content">
    {page==='Home'&&<><div className="welcome"><div><div className="eyebrow">YOUR FAMILY, IN SYNC</div><h1>Good day, {profile.name} <span>✦</span></h1><p>{today} · Here's what's happening with your crew.</p></div><div className="weather">✦ <span><b>Make today count</b><small>Your family, all in one place.</small></span></div></div><div className="stats"><div className="stat"><small>UP NEXT</small><strong>{upcoming[0]?.title || 'Nothing scheduled'}</strong><span>{upcoming[0]?.d || 'Add a family event'}</span></div><div className="stat"><small>FAMILY ITEMS</small><strong>{visibleItems.length} <i>on the board</i></strong><span>Shared events and reminders</span></div><div className="stat"><small>HEALTH RECORDS</small><strong>{profile.role==='parent'?records.length:'Private'}</strong><span>{profile.role==='parent'?'Parent-only access':'Ask a parent for help'}</span></div></div><section className="section-head"><div><div className="eyebrow">YOUR PEOPLE</div><h2>Family profiles</h2></div><button className="quiet" onClick={()=>setPage('Family')}>View all →</button></section><div className="people">{profiles.map(p=><button className={'person-card '+(selected===p.id?'selected':'')} key={p.id} onClick={()=>{setSelected(p.id);setPage('Family')}}><span className="human-avatar-status">Human character<br/><small>Profile</small></span><b>{p.name}</b><small>{p.role==='parent'?'Parent':'Child'}</small><span className="card-arrow">↗</span></button>)}</div><section className="section-head"><div><div className="eyebrow">COMING UP</div><h2>Family rhythm</h2></div><button className="quiet" onClick={()=>setPage('Calendar')}>Open calendar →</button></section><div className="panel"><div className="panel-title"><b>Upcoming family plans</b><span className="pill">Synced</span></div>{upcoming.length?upcoming.map(item=><div className="item-row" key={item.id}><span>{item.kind==='appointment'?'🩺':item.kind==='reminder'?'🔔':item.kind==='announcement'?'📣':item.kind==='goal'?'🎯':'📅'}</span><div><b>{item.title}</b><small>{item.d||'No date'} {item.t||''} · {item.audience==='parents'?'Parents':'Everyone'}</small></div></div>):<p className="empty-state">Nothing on the family board yet.</p>}</div></>}
    {page==='Family'&&<><div className="page-intro"><div className="eyebrow">THE PEOPLE WHO MAKE IT HOME</div><h1>Meet the family</h1><p>Each person has their own saved human-character design. Parents can customize the family models.</p></div><div className="family-layout"><div className="family-list">{profiles.map(p=><button key={p.id} className={'family-row '+(selected===p.id?'active':'')} onClick={()=>setSelected(p.id)}><span className="human-avatar-status">Human character<br/><small>Profile</small></span><span><b>{p.name}</b><small>{p.role==='parent'?'Parent':'Child'}</small></span><span className="arrow">→</span></button>)}</div>{activeProfile&&<div className="profile-detail"><div className="profile-hero" style={{'--avatar':activeProfile.settings?.family_hub?.color||PROFILE_STYLE[activeProfile.id]?.color}}><HumanAvatar className="profile-human-model" avatar={activeProfile.settings?.family_hub?.avatar} name={activeProfile.name} /><div><span className="pill light">{activeProfile.role} profile</span><h2>{activeProfile.name}</h2><p>{PROFILE_STYLE[activeProfile.id]?.note}</p></div></div><div className="detail-body"><div><small>PERSONAL THEME</small><b>{activeProfile.settings?.family_hub?.theme||PROFILE_STYLE[activeProfile.id]?.theme}</b></div><div><small>INTERESTS & STYLE</small><b>{activeProfile.settings?.family_hub?.interests||PROFILE_STYLE[activeProfile.id]?.interests}</b></div>{profile.role==='parent'&&<button className="primary" onClick={()=>setEditing({...activeProfile,settings:{...(activeProfile.settings||{}),family_hub:{...(activeProfile.settings?.family_hub||{}),color:activeProfile.settings?.family_hub?.color||PROFILE_STYLE[activeProfile.id]?.color}}})}>Customize profile ✦</button>}<p className="fine">Avatar preferences are saved to this family profile. The visual character will use a real human 3D model—not emoji, geometric primitives, or abstract artwork.</p></div></div>}</div></>}
    {page==='Calendar'&&<><PageIntro eyebrow="MAKE ROOM FOR WHAT MATTERS" title="Family calendar" text="Events, appointments, reminders and plans shared across the family."/>{profile.role==='parent'&&<form className="create-panel" onSubmit={addFamilyItem}><h3>Add to the family calendar</h3><div className="form-grid"><label>Type<select value={newItem.kind} onChange={e=>setNewItem({...newItem,kind:e.target.value})}><option value="event">Event</option><option value="appointment">Appointment</option><option value="reminder">Reminder</option><option value="announcement">Announcement</option><option value="goal">Goal</option></select></label><label>Title<input value={newItem.title} onChange={e=>setNewItem({...newItem,title:e.target.value})} required maxLength={120}/></label><label>Date<input type="date" value={newItem.d} onChange={e=>setNewItem({...newItem,d:e.target.value})}/></label><label>Time<input type="time" value={newItem.t} onChange={e=>setNewItem({...newItem,t:e.target.value})}/></label><label>Audience<select value={newItem.audience} onChange={e=>setNewItem({...newItem,audience:e.target.value})}><option value="all">Everyone</option><option value="parents">Parents only</option></select></label><label>Notes<input value={newItem.notes} onChange={e=>setNewItem({...newItem,notes:e.target.value})}/></label></div><button className="primary" disabled={busy}>Save family item</button></form>}<div className="panel">{visibleItems.length?visibleItems.map(item=><div className="item-row" key={item.id}><span>{item.kind==='appointment'?'🩺':item.kind==='reminder'?'🔔':item.kind==='announcement'?'📣':item.kind==='goal'?'🎯':'📅'}</span><div><b>{item.title}</b><small>{item.d||'No date'} {item.t||''} · {item.audience==='parents'?'Parents only':'Everyone'}{item.notes?' · '+item.notes:''}</small></div>{profile.role==='parent'&&<button className="check-button" onClick={()=>toggleDone(item)}>{item.done?'✓':'○'}</button>}</div>):<p className="empty-state">No family plans yet.</p>}</div></>}
    {page==='Tasks'&&<><PageIntro eyebrow="SMALL STEPS, BIG WINS" title="Tasks & responsibilities" text="Parent-assigned activities and responsibilities, tracked with each child."/>{profile.role==='parent'&&<form className="create-panel" onSubmit={createActivity}><h3>Assign a task or activity</h3><div className="form-grid"><label>For<select value={newActivity.child_id} onChange={e=>setNewActivity({...newActivity,child_id:e.target.value})}>{profiles.filter(p=>p.role==='child').map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Type<select value={newActivity.activity_type} onChange={e=>setNewActivity({...newActivity,activity_type:e.target.value})}>{['learning','reading','hands_on','creative','practice','other'].map(t=><option key={t} value={t}>{t.replace('_',' ')}</option>)}</select></label><label>Task title<input required maxLength={160} value={newActivity.title} onChange={e=>setNewActivity({...newActivity,title:e.target.value})}/></label><label>Due date<input type="date" value={newActivity.due_date} onChange={e=>setNewActivity({...newActivity,due_date:e.target.value})}/></label><label className="wide">Details<input value={newActivity.description} onChange={e=>setNewActivity({...newActivity,description:e.target.value})}/></label></div><button className="primary" disabled={busy}>Assign task</button></form>}<div className="activity-list">{activities.length?activities.map(a=><ActivityCard key={a.id} activity={a} profiles={profiles} profile={profile} submissions={submissions} responseText={responseText} setResponseText={setResponseText} onSubmit={submitActivity}/>):<div className="panel"><p className="empty-state">No tasks have been assigned yet.</p></div>}</div></>}
    {page==='Activities'&&<><PageIntro eyebrow="LEARN, PLAY, GROW" title={profile.id==='cely'?'Cely’s Classroom':profile.id==='antonio'?'Antonio’s Playroom':'Family Activities'} text={profile.role==='parent'?'Cely has learning adventures; Antonio has repeatable play activities. Review their progress here.':'Choose something fun and play at your own pace.'}/>{profile.role==='parent'&&<><div className="create-panel classroom-teacher"><h3>Cely’s Teacher Corner</h3><p>Add the six playful learning adventures based on her workbook.</p><button className="primary" onClick={addCelyWorkbook} disabled={busy}>{busy?'Adding lessons…':'Add Cely’s workbook lessons'}</button></div><div className="create-panel classroom-teacher antonio-teacher"><h3>Antonio’s Playroom</h3><p>Set up six repeatable, audio-led activities. No lesson plan or workbook updates needed.</p><button className="primary" onClick={addAntonioActivities} disabled={busy}>{busy?'Setting up playroom…':'Set up Antonio’s play activities'}</button></div></>}{(profile.role==='parent'||profile.id==='cely')&&<WorkbookClassroom activities={activities.filter(a=>a.description?.startsWith(WORKBOOK_MARKER) && (profile.role==='parent' || a.child_id===profile.id))} submissions={submissions} profile={profile} onSubmit={submitWorkbookAnswers} busy={busy}/ >}{(profile.role==='parent'||profile.id==='antonio')&&<AntonioPlayZone activities={activities.filter(a=>a.description?.startsWith(ANTONIO_MARKER) && (profile.role==='parent'||a.child_id===profile.id))} submissions={submissions} profile={profile} onSubmit={submitWorkbookAnswers} busy={busy}/>}<div className="activity-list">{activities.filter(a=>!a.description?.startsWith(WORKBOOK_MARKER)&&!a.description?.startsWith(ANTONIO_MARKER)&&(profile.role==='parent'||a.child_id===profile.id)).map(a=><ActivityCard key={a.id} activity={a} profiles={profiles} profile={profile} submissions={submissions} responseText={responseText} setResponseText={setResponseText} onSubmit={submitActivity}/>)}</div></>}
    {page==='Health'&&<><PageIntro eyebrow="CARE, WITH PRIVACY BUILT IN" title="Family health" text="Children can share a simple daily mood check-in. Detailed records remain private to Mom and Dad."/>
      {profile.role==='child' ? <div className="panel health-checkin"><h3>How are you feeling today?</h3><p>Choose the face that feels closest. Mom and Dad can see your check-in.</p><form onSubmit={submitHealthCheckin}><div className="mood-options">{[['great','😄','Great'],['happy','🙂','Good'],['okay','😐','Okay'],['sad','😢','Sad'],['upset','😟','Having a hard day']].map(([value,emoji,label])=><button type="button" key={value} className={checkinMood===value?'mood-option chosen':'mood-option'} onClick={()=>setCheckinMood(value)} aria-pressed={checkinMood===value}><span>{emoji}</span><small>{label}</small></button>)}</div><label className="checkin-note">Anything you want Mom or Dad to know? <input value={checkinNote} onChange={e=>setCheckinNote(e.target.value)} maxLength={250} placeholder="Optional note"/></label><button className="primary" disabled={busy}>{busy?'Sending…':'Share check-in'}</button></form><p className="fine">Your private health records are not shown here.</p></div> : <><div className="panel"><div className="panel-title"><b>Recent family check-ins</b><span className="pill">Parent view</span></div>{healthCheckins.length?healthCheckins.map(c=><div className="item-row" key={c.id}><span className="checkin-face">{({great:'😄',happy:'🙂',okay:'😐',sad:'😢',upset:'😟'})[c.mood]||'♡'}</span><div><b>{profiles.find(p=>p.id===c.profile_id)?.name||c.profile_id}</b><small>{c.checkin_date} · {c.note||({great:'Great',happy:'Good',okay:'Okay',sad:'Sad',upset:'Having a hard day'})[c.mood]||c.mood}</small></div></div>):<p className="empty-state">No child check-ins yet.</p>}</div><div className="panel health-records"><div className="panel-title"><b>Private health records</b><span className="pill">Parents only</span></div>{records.length?records.map(r=><div className="item-row" key={r.id}><span>♡</span><div><b>{r.title||r.category||'Health record'}</b><small>{r.d||'Date not recorded'} · {r.note||'No notes'}</small></div></div>):<p className="empty-state">No detailed health records have been added yet. Health entry and secure document uploads are the next parent-health milestone.</p>}</div></>}
      {checkinError&&<div className="inline-error">Health check-ins need their database setup before this feature can save: {checkinError}</div>}
    </>}
    {error&&<div className="inline-error">{error}</div>}{notice&&<div className="inline-notice">{notice}</div>}
    </div></main>{editing&&<div className="modal-backdrop" onClick={()=>setEditing(null)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">MAKE IT THEIRS</div><h2>Customize {editing.name}</h2></div><button className="close" onClick={()=>setEditing(null)}>×</button></div><label>Display name<input value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})}/></label><label>Accent color<div className="swatches">{['#7869d8','#3286c8','#d77db9','#e18a42','#4d91c9','#36a99d','#b66f8e','#65758f'].map(c=><button type="button" key={c} aria-label={c} className={(editing.settings?.family_hub?.color===c?'swatch chosen':'swatch')} style={{background:c}} onClick={()=>setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),color:c}}})}/>)}</div></label><div className="avatar-editor"><div className="avatar-editor-heading"><b>Human character details</b><small>These settings define the person model. They do not create an icon or geometric avatar.</small></div>{editing.id==='cely'&&<button type="button" className="quiet avatar-preset-button" onClick={()=>setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),avatar:{...AVATAR_DEFAULTS,...(editing.settings?.family_hub?.avatar||{}),...CELY_STARTER_LOOK}}}})}>Apply Cely’s photo-inspired starter look ✦</button>}{Object.entries(AVATAR_OPTIONS).map(([field,options])=><label key={field}>{({ageStage:'Age stage',skinTone:'Skin tone',faceShape:'Face shape',eyeShape:'Eye shape',eyeColor:'Eye color',browStyle:'Eyebrow style',noseStyle:'Nose shape',mouthStyle:'Mouth shape',hairTexture:'Hair texture',hairStyle:'Hair style',hairLength:'Hair length',clothing:'Clothing'})[field]}<select value={(editing.settings?.family_hub?.avatar||AVATAR_DEFAULTS)[field]||AVATAR_DEFAULTS[field]} onChange={e=>setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),avatar:{...AVATAR_DEFAULTS,...(editing.settings?.family_hub?.avatar||{}),[field]:e.target.value}}}})}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>)}<label>Hair color<select value={(editing.settings?.family_hub?.avatar||AVATAR_DEFAULTS).hairColor||'dark-brown'} onChange={e=>setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),avatar:{...AVATAR_DEFAULTS,...(editing.settings?.family_hub?.avatar||{}),hairColor:e.target.value}}}})}>{HAIR_COLORS.map(c=><option key={c} value={c}>{c.replaceAll('-',' ').replace(/\b\w/g,x=>x.toUpperCase())}</option>)}</select></label><label>Clothing color<input type="color" value={(editing.settings?.family_hub?.avatar||AVATAR_DEFAULTS).clothingColor||'#4d91c9'} onChange={e=>setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),avatar:{...AVATAR_DEFAULTS,...(editing.settings?.family_hub?.avatar||{}),clothingColor:e.target.value}}}})}/></label><label>Outfit trim color<input type="color" value={(editing.settings?.family_hub?.avatar||AVATAR_DEFAULTS).secondaryClothingColor||'#263247'} onChange={e=>setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),avatar:{...AVATAR_DEFAULTS,...(editing.settings?.family_hub?.avatar||{}),secondaryClothingColor:e.target.value}}}})}/></label><div className="accessory-picker"><b>Accessories</b><div>{AVATAR_ACCESSORIES.map(([value,label])=>{const chosen=(editing.settings?.family_hub?.avatar?.accessories||[]).includes(value);return <button type="button" key={value} className={chosen?'accessory-chip chosen':'accessory-chip'} onClick={()=>{const current=editing.settings?.family_hub?.avatar||AVATAR_DEFAULTS;const accessories=current.accessories||[];const next=chosen?accessories.filter(x=>x!==value):[...accessories,value];setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),avatar:{...AVATAR_DEFAULTS,...current,accessories:next}}}})}}>{label}</button>})}</div></div><div className="accessory-picker"><b>Distinctive details</b><div>{AVATAR_DETAILS.map(([value,label])=>{const chosen=(editing.settings?.family_hub?.avatar?.details||[]).includes(value);return <button type="button" key={value} className={chosen?'accessory-chip chosen':'accessory-chip'} onClick={()=>{const current=editing.settings?.family_hub?.avatar||AVATAR_DEFAULTS;const details=current.details||[];const next=chosen?details.filter(x=>x!==value):[...details,value];setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),avatar:{...AVATAR_DEFAULTS,...current,details:next}}}})}}>{label}</button>})}</div></div></div><label>Interests & style<input value={editing.settings?.family_hub?.interests||PROFILE_STYLE[editing.id]?.interests||''} onChange={e=>setEditing({...editing,settings:{...(editing.settings||{}),family_hub:{...(editing.settings?.family_hub||{}),interests:e.target.value}}})}/></label><div className="modal-actions"><button className="quiet" onClick={()=>setEditing(null)}>Cancel</button><button className="primary" onClick={saveProfile}>Save profile</button></div></div></div>}</div>;
}

const profilesForPin = [
  { id: 'dad', name: 'Dad' }, { id: 'cely', name: 'Cely' }, { id: 'antonio', name: 'Antonio' },
];
function Brand(){return <div className="brand"><div className="brand-mark">✦</div><div><b>family<span>hub</span></b><small>TOGETHER, IN SYNC</small></div></div>}
function PageIntro({eyebrow,title,text}){return <div className="page-intro"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{text}</p></div>}
function WorkbookClassroom({ activities, submissions, profile, onSubmit, busy }) {
  return <ClassroomExperience activities={activities} submissions={submissions} profile={profile} onSubmit={onSubmit} busy={busy}/>;
}

function ActivityCard({activity,profiles,profile,submissions,responseText,setResponseText,onSubmit}) {
  const child = profiles.find(p => p.id === activity.child_id);
  const sent = submissions.filter(s => s.activity_id === activity.id);
  const mine = sent.some(s => s.child_id === profile.id);
  return <article className="panel activity-card"><div className="activity-top"><span className="pill">{activity.activity_type?.replace('_',' ') || 'activity'}</span><span className="activity-due">{activity.due_date ? `Due ${activity.due_date}` : 'No due date'}</span></div><h3>{activity.title}</h3>{activity.description&&<p>{activity.description}</p>}<small className="activity-assignee">{profile.role==='parent'?`For ${child?.name || 'family member'}`:'Assigned to you'} · {activity.status}</small>{profile.role==='child'&&!mine&&<div className="submit-activity"><input placeholder="Add a note (optional)" value={responseText[activity.id]||''} onChange={e=>setResponseText(v=>({...v,[activity.id]:e.target.value}))}/><button className="primary" onClick={()=>onSubmit(activity)} disabled={false}>Mark complete</button></div>}{profile.role==='child'&&mine&&<div className="submission-state">✓ Sent to your parents</div>}{profile.role==='parent'&&sent.length>0&&<div className="submission-state">{sent.length} submission{sent.length===1?'':'s'} received</div>}</article>;
}
function PagePlaceholder({icon,title,text}){return <div className="placeholder"><div className="placeholder-icon">{icon}</div><div className="eyebrow">NEXT MIGRATION SLICE</div><h1>{title}</h1><p>{text}</p></div>}
export default App;
