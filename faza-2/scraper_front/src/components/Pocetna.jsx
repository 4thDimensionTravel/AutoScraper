import { useState } from 'react'
import Forma from './Forma'
import Rezultati from './Rezultati'
import DobreKupovine from './DobreKupovine'

const API_URL = 'http://localhost:8000/proceni'

function Pocetna() {
  const [rezultati, setRezultati] = useState(null)
  const [loading, setLoading] = useState(false)
  const [greska, setGreska] = useState('')

  const posaljiPretragu = async (podaci) => {
    setLoading(true)
    setGreska('')

    try {
      const odgovor = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(podaci),
      })
      const rezultati = await odgovor.json()
      setRezultati(rezultati)
    } catch {
      setRezultati(null)
      setGreska('Greška pri povezivanju sa serverom.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sadrzaj">
      <h1 className="naslov">AutoScraper</h1>
      <p className="podnaslov">Unesi podatke vozila da proceniš njegovu realnu vrednost</p>

      <Forma onPretraga={posaljiPretragu} loading={loading} />
      <Rezultati rezultati={rezultati} loading={loading} greska={greska} />
      <DobreKupovine />
    </div>
  )
}

export default Pocetna
