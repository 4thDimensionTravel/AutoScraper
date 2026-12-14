import { useState, useEffect } from 'react'

const API_KORISNICI = 'http://localhost:8000/korisnici'
const API_OGLASI = 'http://localhost:8000/oglasi'

function Admin() {
  const [korisnici, setKorisnici] = useState([])
  const [oglasi, setOglasi] = useState([])
  const [loadingK, setLoadingK] = useState(true)
  const [loadingO, setLoadingO] = useState(true)

  const ucitajKorisnike = async () => {
    setLoadingK(true)
    try {
      const odgovor = await fetch(API_KORISNICI)
      const podaci = await odgovor.json()
      setKorisnici(podaci)
    } catch {
      setKorisnici([])
    } finally {
      setLoadingK(false)
    }
  }

  const ucitajOglase = async () => {
    setLoadingO(true)
    try {
      const odgovor = await fetch(API_OGLASI)
      const podaci = await odgovor.json()
      setOglasi(podaci)
    } catch {
      setOglasi([])
    } finally {
      setLoadingO(false)
    }
  }

  useEffect(() => {
    ucitajKorisnike()
    ucitajOglase()
  }, [])

  const obrisiKorisnika = async (id) => {
    await fetch(`${API_KORISNICI}/${id}`, { method: 'DELETE' })
    ucitajKorisnike()
  }

  const promeniUlogu = async (k) => {
    const novaUloga = k.uloga === 'admin' ? 'korisnik' : 'admin'
    await fetch(`${API_KORISNICI}/${k.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uloga: novaUloga }),
    })
    ucitajKorisnike()
  }

  const obrisiOglas = async (id) => {
    await fetch(`${API_OGLASI}/${id}`, { method: 'DELETE' })
    ucitajOglase()
  }

  return (
    <div className="sadrzaj">
      <h1 className="naslov">Admin panel</h1>

      <h2 className="sekcija-naslov">Korisnici</h2>
      {loadingK ? (
        <p className="poruka">Učitavanje...</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th>Korisničko ime</th>
              <th>Uloga</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {korisnici.map((k) => (
              <tr key={k.id}>
                <td>{k.ime}</td>
                <td>{k.uloga}</td>
                <td>
                  <button className="dugme-uloga" onClick={() => promeniUlogu(k)}>
                    {k.uloga === 'admin' ? 'Učini korisnikom' : 'Učini adminom'}
                  </button>
                  <button className="dugme-obrisi" onClick={() => obrisiKorisnika(k.id)}>Obriši</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2 className="sekcija-naslov">Vozila</h2>
      {loadingO ? (
        <p className="poruka">Učitavanje...</p>
      ) : oglasi.length === 0 ? (
        <p className="poruka">Baza je prazna.</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th>Naslov</th>
              <th>Cena</th>
              <th>Ušteda</th>
              <th>Godište</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {oglasi.map((o) => (
              <tr key={o.id}>
                <td>{o.naslov}</td>
                <td>{o.cena}</td>
                <td>{o.usteda ? o.usteda + ' €' : '-'}</td>
                <td>{o.godiste}</td>
                <td>
                  <button className="dugme-obrisi" onClick={() => obrisiOglas(o.id)}>Obriši</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Admin
