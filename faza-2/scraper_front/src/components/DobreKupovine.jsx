import { useState, useEffect } from 'react'

const API_URL = 'http://localhost:8000/oglasi'

function DobreKupovine() {
  const [oglasi, setOglasi] = useState([])
  const [loading, setLoading] = useState(true)

  const ucitaj = async () => {
    setLoading(true)
    try {
      const odgovor = await fetch(API_URL)
      const podaci = await odgovor.json()
      setOglasi(podaci)
    } catch {
      setOglasi([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    ucitaj()
  }, [])

  return (
    <div className="dobre-kupovine">
      <h2>Dobre kupovine</h2>
      {loading ? (
        <p className="poruka">Učitavanje...</p>
      ) : oglasi.length === 0 ? (
        <p className="poruka">Još nema sačuvanih kupovina.</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th>Naslov</th>
              <th>Cena</th>
              <th>Ušteda</th>
              <th>Godište</th>
              <th>Kilometraža</th>
              <th>Gorivo</th>
              <th>Menjač</th>
              <th>Link</th>
            </tr>
          </thead>
          <tbody>
            {oglasi.map((o) => (
              <tr key={o.link}>
                <td>{o.naslov}</td>
                <td>{o.cena}</td>
                <td>{o.usteda ? o.usteda + ' €' : '-'}</td>
                <td>{o.godiste}</td>
                <td>{o.kilometraza}</td>
                <td>{o.gorivo}</td>
                <td>{o.menjac}</td>
                <td><a href={o.link} target="_blank" rel="noreferrer">Oglas</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default DobreKupovine
