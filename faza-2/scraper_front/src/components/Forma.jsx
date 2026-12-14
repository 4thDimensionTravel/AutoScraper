import { useState } from 'react'

const marke = ['Audi', 'BMW', 'Mercedes-Benz', 'Volkswagen', 'Opel', 'Renault', 'Škoda', 'Toyota']

const modeli = {
  'Audi': ['A3', 'A4', 'A6', 'Q5'],
  'BMW': ['Serija 1', 'Serija 3', 'Serija 5', 'X3'],
  'Mercedes-Benz': ['A klasa', 'C klasa', 'E klasa', 'GLC'],
  'Volkswagen': ['Golf', 'Passat', 'Polo', 'Tiguan'],
  'Opel': ['Astra', 'Corsa', 'Insignia', 'Mokka'],
  'Renault': ['Clio', 'Megane', 'Captur', 'Kadjar'],
  'Škoda': ['Fabia', 'Octavia', 'Superb', 'Kodiaq'],
  'Toyota': ['Yaris', 'Corolla', 'RAV 4', 'Auris'],
}

const goriva = ['Benzin', 'Dizel', 'Benzin + Gas', 'Hibrid', 'Električni']

const karoserije = ['Limuzina', 'Hečbek', 'Karavan', 'Kupe', 'Kabriolet/Roadster', 'Monovolumen (MiniVan)', 'Džip/SUV', 'Pickup']

function Forma({ onPretraga, loading }) {
  const [marka, setMarka] = useState('')
  const [model, setModel] = useState('')
  const [gorivo, setGorivo] = useState('')
  const [karoserija, setKaroserija] = useState('')
  const [godiste, setGodiste] = useState('')
  const [kilometraza, setKilometraza] = useState('')
  const [snaga, setSnaga] = useState('')
  const [obim, setObim] = useState('brzi')

  const posalji = (event) => {
    event.preventDefault()

    const podaci = {
      marka,
      model,
      gorivo,
      karoserija,
      godiste: Number(godiste),
      kilometraza: Number(kilometraza),
      snaga: Number(snaga),
      obim,
    }

    onPretraga(podaci)
  }

  return (
    <form className="forma" onSubmit={posalji}>
      <div className="polje">
        <label>Marka</label>
        <select value={marka} onChange={(e) => { setMarka(e.target.value); setModel('') }}>
          <option value="">Izaberi marku</option>
          {marke.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div className="polje">
        <label>Model</label>
        <select value={model} onChange={(e) => setModel(e.target.value)} disabled={!marka}>
          <option value="">Izaberi model</option>
          {(modeli[marka] || []).map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div className="polje">
        <label>Gorivo</label>
        <select value={gorivo} onChange={(e) => setGorivo(e.target.value)}>
          <option value="">Izaberi gorivo</option>
          {goriva.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      <div className="polje">
        <label>Karoserija</label>
        <select value={karoserija} onChange={(e) => setKaroserija(e.target.value)}>
          <option value="">Izaberi karoseriju</option>
          {karoserije.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      </div>

      <div className="polje">
        <label>Godište</label>
        <input type="number" min="1990" max="2026" value={godiste} onChange={(e) => setGodiste(e.target.value)} placeholder="npr. 2015" />
      </div>

      <div className="polje">
        <label>Kilometraža do (km)</label>
        <input type="number" min="0" value={kilometraza} onChange={(e) => setKilometraza(e.target.value)} placeholder="npr. 120000" />
      </div>

      <div className="polje">
        <label>Snaga (KS)</label>
        <input type="number" min="50" max="500" value={snaga} onChange={(e) => setSnaga(e.target.value)} placeholder="npr. 150" />
      </div>

      <div className="polje">
        <label>Obim pretrage</label>
        <select value={obim} onChange={(e) => setObim(e.target.value)}>
          <option value="brzi">Brzi (do 10 strana)</option>
          <option value="obimni">Obimni (sve strane)</option>
        </select>
      </div>

      <button className="dugme" type="submit" disabled={loading}>
        {loading ? 'Učitavanje...' : 'Proceni vrednost'}
      </button>
    </form>
  )
}

export default Forma
