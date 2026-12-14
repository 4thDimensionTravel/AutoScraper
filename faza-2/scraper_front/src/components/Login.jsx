import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = 'http://localhost:8000/korisnici'

function Login({ setKorisnik }) {
  const [prikazRegistracije, setPrikazRegistracije] = useState(false)

  const [ime, setIme] = useState('')
  const [lozinka, setLozinka] = useState('')
  const [greska, setGreska] = useState('')

  const [imeReg, setImeReg] = useState('')
  const [lozinkaReg, setLozinkaReg] = useState('')
  const [greskaReg, setGreskaReg] = useState('')

  const navigate = useNavigate()

  const prijaviSe = async (event) => {
    event.preventDefault()

    const odgovor = await fetch(API_URL)
    const korisnici = await odgovor.json()
    const korisnik = korisnici.find((k) => k.ime === ime && k.lozinka === lozinka)

    if (korisnik) {
      sessionStorage.setItem('korisnik', JSON.stringify(korisnik))
      setKorisnik(korisnik)
      navigate('/')
    } else {
      setGreska('Pogrešno korisničko ime ili lozinka.')
    }
  }

  const registrujSe = async (event) => {
    event.preventDefault()

    const odgovor = await fetch(API_URL)
    const korisnici = await odgovor.json()

    if (korisnici.some((k) => k.ime === imeReg)) {
      setGreskaReg('Korisničko ime već postoji.')
      return
    }

    const noviOdgovor = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ime: imeReg, lozinka: lozinkaReg, uloga: 'korisnik' }),
    })
    const noviKorisnik = await noviOdgovor.json()

    sessionStorage.setItem('korisnik', JSON.stringify(noviKorisnik))
    setKorisnik(noviKorisnik)
    navigate('/')
  }

  if (prikazRegistracije) {
    return (
      <div className="sadrzaj">
        <form className="forma" onSubmit={registrujSe}>
          <h2 className="naslov">Registracija</h2>
          <div className="polje">
            <label>Korisničko ime</label>
            <input value={imeReg} onChange={(e) => setImeReg(e.target.value)} required />
          </div>
          <div className="polje">
            <label>Lozinka</label>
            <input type="password" value={lozinkaReg} onChange={(e) => setLozinkaReg(e.target.value)} required />
          </div>
          {greskaReg && <p className="greska">{greskaReg}</p>}
          <button className="dugme" type="submit">Registruj se</button>
          <button type="button" className="link" onClick={() => setPrikazRegistracije(false)}>Imaš nalog? Prijavi se</button>
        </form>
      </div>
    )
  }

  return (
    <div className="sadrzaj">
      <form className="forma" onSubmit={prijaviSe}>
        <h2 className="naslov">Prijava</h2>
        <div className="polje">
          <label>Korisničko ime</label>
          <input value={ime} onChange={(e) => setIme(e.target.value)} required />
        </div>
        <div className="polje">
          <label>Lozinka</label>
          <input type="password" value={lozinka} onChange={(e) => setLozinka(e.target.value)} required />
        </div>
        {greska && <p className="greska">{greska}</p>}
        <button className="dugme" type="submit">Prijavi se</button>
        <p className="napomena">Prijava za probu: admin / admin123 ili korisnik / korisnik123</p>
        <button type="button" className="link" onClick={() => setPrikazRegistracije(true)}>Nemaš nalog? Registruj se</button>
      </form>
    </div>
  )
}

export default Login
