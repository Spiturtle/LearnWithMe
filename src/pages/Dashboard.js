import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [user, setUser] = useState(null);
  const [decks, setDecks] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [editIdx, setEditIdx] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMessage, setPwdMessage] = useState('');
  const navigate = useNavigate();
  const profileRef = useRef();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!u) navigate('/login');
    else {
      setUser(u);
      setDecks(u.decks || []);
    }
  }, [navigate]);

  useEffect(() => {
    function closeDropdown(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    if (profileOpen) document.addEventListener('mousedown', closeDropdown);
    return () => document.removeEventListener('mousedown', closeDropdown);
  }, [profileOpen]);

  function saveUserDecks(newDecks, opts={}) {
    setDecks(newDecks);
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const i = users.findIndex(u => u.username === user.username);
    if (i >= 0) {
      users[i].decks = newDecks;
      if (opts.newUser) Object.assign(users[i], opts.newUser);
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('loggedInUser', JSON.stringify(users[i]));
      if(opts.newUser)setUser(users[i]);
    }
  }

  function handleLogout() {
    localStorage.removeItem('loggedInUser');
    navigate('/login');
  }
  function handleCreateDeck(e) {
    e.preventDefault();
    const newDeck = {
      title,
      desc,
      flashcards: [],
      id: Date.now(),
    };
    const newDecks = [...decks, newDeck];
    saveUserDecks(newDecks);
    setTitle(''); setDesc(''); setShowCreate(false);
  }
  function handleDeleteDeck(id) {
    const newDecks = decks.filter(d => d.id !== id);
    saveUserDecks(newDecks);
  }
  function handleEditDeck(idx) {
    setEditIdx(idx);
    setEditTitle(decks[idx].title);
    setEditDesc(decks[idx].desc);
  }
  function handleEditSave(idx) {
    const newDecks = decks.slice();
    newDecks[idx].title = editTitle;
    newDecks[idx].desc = editDesc;
    saveUserDecks(newDecks);
    setEditIdx(null);
  }
  function handleGoToDeck(id) {
    navigate(`/deck/${id}`);
  }
  function handleProfileClick() {
    setProfileOpen(v => !v);
  }
  function openPwdModal() {
    setShowPwdModal(true); setProfileOpen(false); setOldPwd(''); setNewPwd(''); setPwdMessage('');
  }
  function handlePwdSubmit(e){
    e.preventDefault();
    if(oldPwd!==user.password){ setPwdMessage('Old password incorrect.'); return;}
    if(!newPwd || newPwd.length<4){ setPwdMessage('New password must be at least 4 characters.'); return;}
    const users = JSON.parse(localStorage.getItem('users')||'[]');
    const idx = users.findIndex(u=>u.username===user.username);
    if(idx>=0) {
      users[idx].password=newPwd;
      localStorage.setItem('users',JSON.stringify(users));
      localStorage.setItem('loggedInUser',JSON.stringify(users[idx]));
      setPwdMessage('Password updated.');
      setTimeout(()=>setShowPwdModal(false),1200);
    }
  }
  if (!user) return null;
  //const initials = (user.username[0]||'U').toUpperCase();
  return (
    <div>
      <div className="app-header">
        <span className="header-spacer"></span>
        <span className="header-title">LearnWithMe</span>
        <span className="header-spacer"></span>
        <span className="profile-area" ref={profileRef}>
          <button aria-label="Profile" style={{background:'#fff',border:'2px solid #bbb',borderRadius:'50%',width:60,height:60,display:'inline-flex',alignItems:'center',justifyContent:'center',padding:0,cursor:'pointer',boxShadow: profileOpen?"0 0 0 3px #b9f":'0 2px 8px #ddd7',transition:"box-shadow .14s"}} onClick={handleProfileClick}>
            <svg viewBox="0 0 100 100" width="40" height="40">
              <circle cx="50" cy="50" r="46" fill="#ccc" />
              <circle cx="50" cy="38" r="18" fill="#aaa" />
              <path d="M20 77q6-17 30-17t30 17" stroke="#aaa" strokeWidth="6" fill="none" strokeLinecap="round" />
            </svg>
          </button>
          {profileOpen && (
            <div style={{position:'absolute',top:54,right:2,zIndex:10,background:'#fff',borderRadius:10,boxShadow:'0 2px 14px #7bb7ee71',padding:'12px 22px',minWidth:155,textAlign:'left'}}>
              <button onClick={handleLogout} style={{width:'100%',background:'var(--danger)',color:'#fff'}}>Logout</button>
            </div>
          )}
        </span>
      </div>
      <div className="container" style={{textAlign:'center'}}>
        <h2>Welcome, <span style={{color:'var(--accent)'}}>{user.username}</span></h2>
        <button onClick={()=>setShowCreate(true)} style={{marginBottom:16}}>+ Create Deck</button>
        {showCreate && (
          <div className="modal-over"><div className="modal-inner">
            <form onSubmit={handleCreateDeck}>
              <h4 style={{marginBottom:8}}>Create Deck</h4>
              <label>Title</label>
              <input value={title} required onChange={e=>setTitle(e.target.value)} autoFocus />
              <label>Description</label>
              <input value={desc} required onChange={e=>setDesc(e.target.value)} />
              <div className="flex gap-top">
                <button type="submit">Add Deck</button>
                <button type="button" onClick={()=>setShowCreate(false)}>Cancel</button>
              </div>
            </form>
          </div></div>
        )}
        {showPwdModal && (
          <div className="modal-over"><div className="modal-inner">
            <form onSubmit={handlePwdSubmit}>
              <h4 style={{marginBottom:10}}>Change Password</h4>
              <label>Old Password</label>
              <input type="password" value={oldPwd} onChange={e=>setOldPwd(e.target.value)} required autoFocus />
              <label>New Password</label>
              <input type="password" value={newPwd} onChange={e=>setNewPwd(e.target.value)} required />
              <div style={{color:pwdMessage.startsWith('Password updated')?'green':'red',fontSize:'0.99em',minHeight:18}}>{pwdMessage}</div>
              <div className="flex gap-top">
                <button type="submit">Change</button>
                <button type="button" onClick={()=>setShowPwdModal(false)}>Cancel</button>
              </div>
            </form>
          </div></div>
        )}
        <div style={{marginTop:10}}>
          {decks.length === 0 && <div style={{color: 'var(--font-light)'}}>No decks yet.</div>}
          {decks.map((deck, idx)=>(
            <div key={deck.id} className="deck-card flex" style={{justifyContent:'space-between'}}>
              <div style={{flex:1}}>
                {editIdx === idx ? (
                  <span>
                    <input value={editTitle} onChange={e=>setEditTitle(e.target.value)} className="flex" style={{marginRight:4}} />
                    <input value={editDesc} onChange={e=>setEditDesc(e.target.value)} className="flex" style={{marginRight:4}} />
                  </span>
                ) : (
                  <>
                    <div style={{fontWeight:'bold',fontSize:'1.10em'}}>{deck.title}</div>
                    <div style={{color:'var(--font-light)',fontSize:'.98em'}}>{deck.desc}</div>
                  </>
                )}
              </div>
              <div className="actions flex">
                {editIdx===idx ? (
                  <>
                    <button className="icon-btn" title="Save" onClick={()=>handleEditSave(idx)}>💾</button>
                    <button className="icon-btn" title="Cancel" onClick={()=>setEditIdx(null)}>✖</button>
                  </>
                ) : (
                  <>
                    <button className="icon-btn" title="Edit" onClick={()=>handleEditDeck(idx)}>✏️</button>
                    <button className="icon-btn" title="Delete" onClick={()=>handleDeleteDeck(deck.id)}>🗑️</button>
                    <button style={{fontWeight:'bold',marginLeft:3}} onClick={()=>handleGoToDeck(deck.id)}>Open</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
