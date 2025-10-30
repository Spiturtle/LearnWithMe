import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function DeckView() {
  const { deckId } = useParams();
  const [deck, setDeck] = useState(null);
  const [user, setUser] = useState(null);
  const [flashQ, setFlashQ] = useState('');
  const [flashA, setFlashA] = useState('');
  const [flashType, setFlashType] = useState('id');
  const [flashChoice1, setFlashChoice1] = useState('');
  const [flashChoice2, setFlashChoice2] = useState('');
  const [flashChoice3, setFlashChoice3] = useState('');
  const [timer, setTimer] = useState(10);
  const [editIdx, setEditIdx] = useState(null);
  const [editQ, setEditQ] = useState('');
  const [editA, setEditA] = useState('');
  const [editType, setEditType] = useState('id');
  const [editChoices, setEditChoices] = useState(['','']);
  const [editTimer, setEditTimer] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    const curUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!curUser) return navigate('/login');
    setUser(curUser);
    const found = (curUser.decks||[]).find(d=>d.id===Number(deckId));
    if (found) setDeck(found);
  }, [deckId, navigate]);

  function saveDeck(newDeck) {
    const users = JSON.parse(localStorage.getItem('users')||'[]');
    const i = users.findIndex(u=>u.username===user.username);
    if (i >= 0) {
      users[i].decks = users[i].decks.map(d => d.id===newDeck.id ? newDeck : d);
      localStorage.setItem('users',JSON.stringify(users));
      localStorage.setItem('loggedInUser',JSON.stringify(users[i]));
      setDeck(newDeck);
    }
  }

  function handleAddFlash(e) {
    e.preventDefault();
    const newFlash = {
      question: flashQ,
      answer: flashA,
      type: flashType,
      choices: flashType==="mc" ? [flashChoice1, flashChoice2, flashChoice3, flashA] : [],
      timer: Number(timer),
      id: Date.now()
    };
    const newDeck = { ...deck, flashcards: [...(deck.flashcards||[]), newFlash] };
    saveDeck(newDeck);
    setFlashQ(''); setFlashA(''); setFlashChoice1(''); setFlashChoice2(''); setFlashChoice3(''); setTimer(10); setFlashType('id');
  }

  function handleDeleteFlash(id) {
    const newDeck = { ...deck, flashcards: deck.flashcards.filter(f=>f.id!==id) };
    saveDeck(newDeck);
  }

  function handleEditFlash(idx) {
    const f=deck.flashcards[idx];
    setEditIdx(idx);
    setEditQ(f.question);
    setEditA(f.answer);
    setEditType(f.type);
    setEditChoices(f.choices||['','']);
    setEditTimer(f.timer||10);
  }
  function handleEditFlashSave(idx) {
    const fcs=deck.flashcards.slice();
    fcs[idx]={...fcs[idx],question:editQ,answer:editA,type:editType,choices:editType==="mc"?editChoices:[ ],timer:editTimer};
    saveDeck({...deck,flashcards:fcs}); setEditIdx(null);
  }
  const handleTitleEdit = v=>{const nd={...deck,title:v};saveDeck(nd);};
  const handleDescEdit = v=>{const nd={...deck,desc:v};saveDeck(nd);};
  if (!deck) return <div className="container">Deck not found.</div>;
  return (
    <div>
      <div className="app-header">
        <span className="header-title" style={{margin:'0 auto'}}>LearnWithMe</span>
      </div>
      <div className="container">
        <h2 style={{marginBottom:7}}>Deck: <input value={deck.title} onChange={e=>handleTitleEdit(e.target.value)} style={{fontSize:'1.1em',fontWeight:'bold',background:'var(--card-bg)',border:'none',borderBottom:'2px solid #ddd',outline:'none',width:'60%'}} /></h2>
        <div style={{marginBottom:17}}>Description: <input value={deck.desc} onChange={e=>handleDescEdit(e.target.value)} style={{width:'80%',background:'var(--card-bg)',border:'none',borderBottom:'2px solid #ddd'}} /></div>
        <h3 style={{marginTop:20}}>Flashcards</h3>
        {(deck.flashcards||[]).length===0 && <div style={{color:'var(--font-light)'}}>No flashcards yet. Add one!</div>}
        <ul style={{padding:0}}>
          {(deck.flashcards||[]).map((f,idx)=>(
            <li key={f.id} className="flashcard-card flex" style={{justifyContent:'space-between',listStyle:'none',alignItems:'flex-start'}}>
              <div style={{flex:1}}>
                {editIdx===idx ? (
                  <span>
                    <input value={editQ} onChange={e=>setEditQ(e.target.value)} style={{marginRight:4}} />
                    <input value={editA} onChange={e=>setEditA(e.target.value)} style={{marginRight:4}} />
                    <select value={editType} onChange={e=>setEditType(e.target.value)}>
                      <option value="id">Identification</option>
                      <option value="mc">Multiple Choice</option>
                    </select>
                    {editType==="mc" && [0,1,2].map(i=>(
                      <input key={i} placeholder={`Choice ${i+1}`} value={editChoices[i]||''} style={{marginLeft:4}} onChange={e=>{
                        const arr=[...editChoices];arr[i]=e.target.value;setEditChoices(arr);} } />))}
                    <input type="number" min={2} max={99} value={editTimer} onChange={e=>setEditTimer(Number(e.target.value))} style={{width:50,marginLeft:6}} /> s
                  </span>
                ) : (
                  <span style={{fontSize:'1.05em'}}>
                    <strong>Q:</strong> {f.question} <br/>
                    <strong>A:</strong> {f.type==="mc"? ('['+(f.choices||[]).join(', ')+']') : f.answer} <br/>
                    <span style={{fontSize:'0.96em',color:'#487'}}>Type: <b>{f.type==='mc'?'Multiple Choice':'Identification'}</b>, Timer: {f.timer}s</span>
                  </span>
                )}
              </div>
              <div className="actions flex" style={{alignItems:'center'}}>
                {editIdx===idx ? (
                  <>
                    <button className="icon-btn" title="Save" onClick={()=>handleEditFlashSave(idx)}>💾</button>
                    <button className="icon-btn" title="Cancel" onClick={()=>setEditIdx(null)}>✖</button>
                  </>
                ) : (
                  <>
                    <button className="icon-btn" title="Edit" onClick={()=>handleEditFlash(idx)}>✏️</button>
                    <button className="icon-btn" title="Delete" onClick={()=>handleDeleteFlash(f.id)}>🗑️</button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
        <form onSubmit={handleAddFlash} className="card" style={{marginTop:22,marginBottom:30}}>
          <h4 style={{marginBottom:10}}>Add Flashcard</h4>
          <label>Question</label>
          <input value={flashQ} required onChange={e=>setFlashQ(e.target.value)} />
          <label>Answer</label>
          <input value={flashA} required onChange={e=>setFlashA(e.target.value)} />
          <label>Type</label>
          <select value={flashType} onChange={e=>setFlashType(e.target.value)} style={{marginLeft:8}}>
            <option value="id">Identification</option>
            <option value="mc">Multiple Choice</option>
          </select>
          {flashType==="mc" && (
            <div className="flex">
              <input placeholder="Choice 1" value={flashChoice1} required onChange={e=>setFlashChoice1(e.target.value)} />
              <input placeholder="Choice 2" value={flashChoice2} required onChange={e=>setFlashChoice2(e.target.value)} />
              <input placeholder="Choice 3" value={flashChoice3} required onChange={e=>setFlashChoice3(e.target.value)} />
              <small style={{color:'#567'}}>Enter correct answer above in Answer field.</small>
            </div>
          )}
          <label>Timer (seconds)</label>
          <input type="number" value={timer} min={2} max={99} onChange={e=>setTimer(e.target.value)} />
          <button type="submit" style={{width:'100%',marginTop:8}}>Add Card</button>
        </form>
        <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:'22px',marginTop:'18px'}}>
          <button style={{background:'var(--accent)',color:'#fff',padding:'14px 38px',fontSize:'1.08em',display:'block'}} onClick={()=>navigate(`/quiz/${deck.id}`)}>Start Quiz</button>
          <button style={{background: 'var(--accent)', color:'#fff', padding:'14px 38px', fontSize:'1.08em',display:'block'}} onClick={()=>navigate('/dashboard')}>Dashboard</button>
        </div>
      </div>
    </div>
  );
}

export default DeckView;
