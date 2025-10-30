import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Progress() {
  const [progress, setProgress] = useState({});
  const [user, setUser] = useState(null);
  const [decks, setDecks] = useState([]);
  const navigate = useNavigate();

  useEffect(()=>{
    const u=JSON.parse(localStorage.getItem('loggedInUser'));
    if(!u)return navigate('/login');
    setUser(u);
    setDecks(u.decks||[]);
    const p=JSON.parse(localStorage.getItem('progress')||'{}');
    setProgress(p[u.username]||{});
  },[navigate]);
  if(!user) return null;
  return (
    <div>
      <div className="app-header">LearnWithMe
        <button className="icon-btn" style={{float:'right',marginTop:-10}} onClick={()=>navigate('/dashboard')}>← Dashboard</button>
      </div>
      <div className="container">
        <h2>Your Progress</h2>
        {decks.length===0 && <div style={{color:'var(--font-light)'}}>No decks.</div>}
        {decks.map(deck=>(
          <div key={deck.id} className="progress-card">
            <div><strong>{deck.title}</strong></div>
            <div style={{color:'var(--font-light)',fontSize:'.98em'}}>{deck.desc}</div>
            <div style={{marginTop:7}}>
              {progress[deck.id] ? (
                <>
                  <span style={{color:'var(--success)',fontWeight:'bold',fontSize:'1.10em'}}>Correct: {progress[deck.id].correct} / {progress[deck.id].total}</span>
                  <div className="progress-bar-track" style={{marginTop:6,height:17}}>
                    <div className="progress-bar-fill" style={{width:`${(progress[deck.id].correct/(progress[deck.id].total||1))*100}%`}}></div>
                  </div>
                </>
              ) : (
                <span style={{color:'#aaa'}}>No progress yet.</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export default Progress;
