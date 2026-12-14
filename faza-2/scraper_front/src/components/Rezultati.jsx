function Rezultati({ rezultati, loading, greska }) {
  if (loading) {
    return <p className="poruka">Učitavanje...</p>
  }

  if (greska) {
    return <p className="greska">{greska}</p>
  }

  if (rezultati === null) {
    return <p className="poruka">Unesi podatke i klikni "Proceni vrednost".</p>
  }

  if (rezultati.length === 0) {
    return <p className="poruka">Nema pronađenih oglasa za ove parametre.</p>
  }

  return (
    <div className="kartice">
      <h2>Top ponude</h2>
      {rezultati.map((auto) => (
        <a key={auto.link} href={auto.link} target="_blank" rel="noreferrer" className="kartica">
          <div className="naziv">{auto.naslov}</div>
          <div className="cena">{auto.cena}</div>
          {auto.procenjena_cena !== undefined && (
            <div className="vrednost">Realna vrednost: ~{auto.procenjena_cena} € · Ušteda: {auto.usteda} €</div>
          )}
          <div className="info">
            {[auto.godiste, auto.kilometraza, auto.snaga, auto.menjac].filter(Boolean).join(' · ')}
          </div>
        </a>
      ))}
    </div>
  )
}

export default Rezultati
