import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function shuffle(arr) {
  return arr.map(v => [Math.random(), v]).sort().map(a => a[1]);
}

function FlashcardQuiz() {
  const { deckId } = useParams();
  const [user, setUser] = useState(null);
  const [deck, setDeck] = useState(null);
  const [step, setStep] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [answer, setAnswer] = useState('');
  const [shuffled, setShuffled] = useState([]);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef();
  const [progress, setProgress] = useState([]);
  const [answerStatus, setAnswerStatus] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!u) return navigate('/login');
    setUser(u);
    const found = (u.decks||[]).find(d=>d.id===Number(deckId));
    if (found) {
      setDeck(found);
      setShuffled(shuffle(found.flashcards||[]));
      setTimer(found.flashcards?.[0]?.timer||10);
    }
  }, [deckId, navigate]);

  useEffect(()=>{
    if (!deck) return;
    if (step>=shuffled.length) return;
    setShowAnswer(false);
    setAnswer('');
    setAnswerStatus(null);
    setTimer(shuffled[step]?.timer||10);
    timerRef.current && clearInterval(timerRef.current);
    timerRef.current = setInterval(()=>setTimer(t=>t>0?t-1:0),1000);
    return ()=>clearInterval(timerRef.current);
  },[step,deck,shuffled]);

  useEffect(()=>{if(timer===0&&!showAnswer){setShowAnswer(true);}},[timer,showAnswer]);

  if(!deck) return <div className="container">Deck not found.</div>;
  if(shuffled.length===0) return <div className="container">No flashcards in this deck.</div>;
  if(step >= shuffled.length) {
    const curProg = JSON.parse(localStorage.getItem('progress')||'{}');
    curProg[user.username] = curProg[user.username]||{};
    curProg[user.username][deck.id]={correct:progress.filter(x=>x).length,total:progress.length};
    localStorage.setItem('progress',JSON.stringify(curProg));
    return (
      <div>
        <div className="app-header">
          <span className="header-title" style={{margin:'0 auto'}}>LearnWithMe</span>
        </div>
        <div className="container">
          <h2>Quiz Complete!</h2>
          <div className="progress-bar-track" style={{margin:'18px auto',height:22}}>
            <div className="progress-bar-fill" style={{width:'100%',height:'100%',background:'var(--success)'}}></div>
          </div>
          <div style={{margin:'16px 0',fontSize:'1.2em',color:'var(--success)'}}>✅ Correct: {progress.filter(x=>x).length} / {progress.length} ({((progress.filter(x=>x).length/progress.length)*100).toFixed(0)}%)</div>
          <button onClick={()=>navigate(`/dashboard`)}>Back to Dashboard</button>
        </div>
      </div>
    );
  }
  const card = shuffled[step];
  let choices = card.type === 'mc' ? card.choices : [];
  function check(ans){
    const correct = card.answer.trim().toLowerCase() === ans.trim().toLowerCase();
    setProgress(p=>[...p,correct]);
    setShowAnswer(true);
    setAnswerStatus(correct ? 'correct' : 'wrong');
  }
  return (
    <div>
      <div className="app-header">
        <span className="header-title" style={{margin:'0 auto'}}>LearnWithMe</span>
      </div>
      <div className="container" style={{maxWidth:500}}>
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:'1.12em'}}>Q{step+1}/{shuffled.length}: <b>{card.question}</b></div>
        </div>
        <div className="progress-bar-track" style={{margin:'18px auto 12px',height:20}}>
          <div className="progress-bar-fill" style={{width:`${Math.max(0,((timer/(card.timer||10))*100))}%`}}></div>
        </div>
        <div style={{margin:'18px 0'}}>
          {card.type==='mc' ? (
            choices.map((c,i)=>(
              <button key={i} disabled={showAnswer} className="card" style={{width:'100%',margin:'8px 0',fontSize:'1.04em'}} onClick={()=>check(c)}>{c}</button>
            ))
          ) : (
            <span className="flex">
              <input disabled={showAnswer} value={answer} onChange={e=>setAnswer(e.target.value)} style={{fontSize:'1.1em',flex:1}} placeholder="Your answer..." />
              <button disabled={showAnswer} style={{marginLeft:10}} onClick={()=>check(answer)}>Submit</button>
            </span>
          )}
        </div>
        <div style={{margin:'6px 0',fontWeight:'bold',color:'#226',textAlign:'center'}}>Timer: {timer}s</div>
        {showAnswer && (
          <div style={{marginTop:22,textAlign:'center',fontSize:'1.15em',color:answerStatus==='correct'?'var(--success)':'#e25757'}}>
            <div>{answerStatus==='correct'? 'Correct!':'Wrong or Time up!'}</div>
            <div style={{fontSize:'1em',marginTop:8}}>Correct answer: <b>{card.answer}</b></div>
            <button style={{marginTop:10}} onClick={()=>{setStep(s=>s+1);}}>Next</button>
          </div>
        )}
        <div style={{marginTop:25}}>
          <strong>Progress:</strong>
          <div className="progress-bar-track" style={{height:17}}>
            <div className="progress-bar-fill" style={{width:`${(progress.length/shuffled.length)*100}%`}}></div>
          </div>
          {progress.length>0 && (
            <div style={{color:'var(--accent)',marginTop:5}}>{progress.filter(x=>x).length} correct / {progress.length} answered</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FlashcardQuiz;
