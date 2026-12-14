import { useState } from 'react'
import { Routes, Route, Navigate, Link } from 'react-router-dom'
import Pocetna from './components/Pocetna'
import Login from './components/Login'
import Admin from './components/Admin'

function App() {
  const [korisnik, setKorisnik] = useState(JSON.parse(sessionStorage.getItem('korisnik') || 'null'))

  const odjava = () => {
    sessionStorage.removeItem('korisnik')
    setKorisnik(null)
  }

  return (
    <div>
      <nav className="nav">
        <Link to="/">Početna</Link>
        {korisnik ? (
          <>
            {korisnik.uloga === 'admin' && <Link to="/admin">Admin panel</Link>}
            <span className="korisnik">{korisnik.ime} ({korisnik.uloga})</span>
            <button onClick={odjava}>Odjava</button>
          </>
        ) : (
          <Link to="/login">Prijava</Link>
        )}
      </nav>

      <Routes>
        <Route path="/" element={<Pocetna />} />
        <Route path="/login" element={<Login setKorisnik={setKorisnik} />} />
        <Route
          path="/admin"
          element={korisnik && korisnik.uloga === 'admin' ? <Admin /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </div>
  )
}

export default App
