import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div>
      <div className="app-header">LearnWithMe</div>
      <div className="container" style={{ textAlign: 'center', marginTop:20 }}>
        <h2 style={{marginBottom:8}}>Flashcards. Fast. Fun. Inspired by Kahoot.</h2>
        <p style={{ color: 'var(--font-light)', fontSize:'1.15em', marginBottom:36 }}>
          Master anything, anywhere. Create, play, and track your learning.
        </p>
        <div className="flex" style={{justifyContent:'center',marginTop:30}}>
          <Link to="/login"><button>Login</button></Link>
          <Link to="/register"><button>Register</button></Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
