import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.username === username)) {
      setError('Username already taken.');
      return;
    }
    if (users.find(u => u.email === email)) {
      setError('Email already registered.');
      return;
    }
    const newUser = { username, email, password, decks: [] };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('loggedInUser', JSON.stringify(newUser));
    navigate('/dashboard');
  }

  return (
    <div>
      <div className="app-header">LearnWithMe</div>
      <div className="container" style={{maxWidth:400}}>
        <h2 style={{textAlign:'center',marginBottom:18}}>Register</h2>
        <form onSubmit={handleSubmit}>
          <label>Username</label>
          <input value={username} autoFocus onChange={e => setUsername(e.target.value)} required />
          <label>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          {error && <div style={{color: 'var(--danger)', marginBottom: 8, fontSize:'1.02em'}}>{error}</div>}
          <button style={{width:'100%',marginTop:10}}>Register</button>
        </form>
        <div style={{marginTop: 18, textAlign:'center', color: 'var(--font-light)', fontSize:'1em'}}>
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
