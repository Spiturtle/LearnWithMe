import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => (u.username === login || u.email === login) && u.password === password);
    if (user) {
      localStorage.setItem('loggedInUser', JSON.stringify(user));
      navigate('/dashboard');
    } else {
      setError('Invalid username/email or password.');
    }
  }

  return (
    <div>
      <div className="app-header">LearnWithMe</div>
      <div className="container" style={{maxWidth:400}}>
        <h2 style={{textAlign:'center',marginBottom:16}}>Login</h2>
        <form onSubmit={handleSubmit}>
          <label>Username or Email</label>
          <input value={login} autoFocus onChange={e => setLogin(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          {error && <div style={{color: 'var(--danger)', marginBottom: 8, fontSize:'1.02em'}}>{error}</div>}
          <button style={{width:'100%',marginTop:10}}>Login</button>
        </form>
        <div style={{marginTop: 18, textAlign:'center', color: 'var(--font-light)', fontSize:'1em'}}>
          Don&apos;t have an account? <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
