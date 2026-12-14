const API_AUTA = 'http://localhost:3000/automobili';
const API_KORISNICI = 'http://localhost:3000/korisnici';

const prijavaSekcija = document.getElementById('prijava');
const formaPrijava = document.getElementById('forma-prijava');
const greskaPrijava = document.getElementById('greska-prijava');
const formaRegistracija = document.getElementById('forma-registracija');
const greskaRegistracija = document.getElementById('greska-registracija');
const linkRegistracija = document.getElementById('link-registracija');
const linkPrijava = document.getElementById('link-prijava');
const statusSekcija = document.getElementById('status');
const statusTekst = document.getElementById('status-tekst');
const dugmeOdjava = document.getElementById('odjava');

const forma = document.getElementById('forma');
const tbody = document.getElementById('tbody');
const dugme = document.getElementById('dugme');

let trenutniKorisnik = JSON.parse(localStorage.getItem('korisnik') || 'null');

function prikaziPrijavu() {
  formaPrijava.classList.remove('skriveno');
  greskaPrijava.classList.remove('skriveno');
  linkRegistracija.classList.remove('skriveno');
  formaRegistracija.classList.add('skriveno');
  greskaRegistracija.classList.add('skriveno');
  linkPrijava.classList.add('skriveno');
}

function prikaziRegistraciju() {
  formaPrijava.classList.add('skriveno');
  greskaPrijava.classList.add('skriveno');
  linkRegistracija.classList.add('skriveno');
  formaRegistracija.classList.remove('skriveno');
  greskaRegistracija.classList.remove('skriveno');
  linkPrijava.classList.remove('skriveno');
}

function prikaziStanje() {
  if (trenutniKorisnik) {
    prijavaSekcija.classList.add('skriveno');
    statusSekcija.classList.remove('skriveno');
    statusTekst.textContent = 'Prijavljen kao ' + trenutniKorisnik.ime + ' (' + trenutniKorisnik.uloga + ')';
    forma.classList.remove('skriveno');
  } else {
    prijavaSekcija.classList.remove('skriveno');
    statusSekcija.classList.add('skriveno');
    forma.classList.add('skriveno');
    prikaziPrijavu();
  }
  ucitaj();
}

async function ucitaj() {
  const odgovor = await fetch(API_AUTA);
  const automobili = await odgovor.json();
  prikazi(automobili);
}

function prikazi(automobili) {
  tbody.innerHTML = '';

  for (const auto of automobili) {
    const red = document.createElement('tr');

    let akcije = '';
    if (trenutniKorisnik) {
      akcije += `<button class="izmeni" data-id="${auto.id}">Izmeni</button>`;
    }
    if (trenutniKorisnik && trenutniKorisnik.uloga === 'admin') {
      akcije += `<button class="obrisi" data-id="${auto.id}">Obriši</button>`;
    }

    red.innerHTML = `
      <td>${auto.marka}</td>
      <td>${auto.model}</td>
      <td>${auto.cena} €</td>
      <td>${auto.godiste}</td>
      <td>${auto.gorivo}</td>
      <td>${akcije}</td>
    `;

    tbody.appendChild(red);
  }
}

formaPrijava.addEventListener('submit', async (e) => {
  e.preventDefault();

  const ime = document.getElementById('ime').value;
  const lozinka = document.getElementById('lozinka').value;

  const odgovor = await fetch(API_KORISNICI);
  const korisnici = await odgovor.json();
  const korisnik = korisnici.find((k) => k.ime === ime && k.lozinka === lozinka);

  if (korisnik) {
    trenutniKorisnik = korisnik;
    localStorage.setItem('korisnik', JSON.stringify(korisnik));
    greskaPrijava.textContent = '';
    formaPrijava.reset();
    prikaziStanje();
  } else {
    greskaPrijava.textContent = 'Pogrešno korisničko ime ili lozinka.';
  }
});

formaRegistracija.addEventListener('submit', async (e) => {
  e.preventDefault();

  const ime = document.getElementById('ime-reg').value;
  const lozinka = document.getElementById('lozinka-reg').value;

  const odgovor = await fetch(API_KORISNICI);
  const korisnici = await odgovor.json();

  if (korisnici.some((k) => k.ime === ime)) {
    greskaRegistracija.textContent = 'Korisničko ime već postoji.';
    return;
  }

  const noviOdgovor = await fetch(API_KORISNICI, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ime, lozinka, uloga: 'korisnik' }),
  });
  const noviKorisnik = await noviOdgovor.json();

  trenutniKorisnik = noviKorisnik;
  localStorage.setItem('korisnik', JSON.stringify(noviKorisnik));
  greskaRegistracija.textContent = '';
  formaRegistracija.reset();
  prikaziStanje();
});

linkRegistracija.addEventListener('click', prikaziRegistraciju);
linkPrijava.addEventListener('click', prikaziPrijavu);

dugmeOdjava.addEventListener('click', () => {
  trenutniKorisnik = null;
  localStorage.removeItem('korisnik');
  prikaziStanje();
});

forma.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = document.getElementById('auto-id').value;

  const auto = {
    marka: document.getElementById('marka').value,
    model: document.getElementById('model').value,
    cena: Number(document.getElementById('cena').value),
    godiste: Number(document.getElementById('godiste').value),
    gorivo: document.getElementById('gorivo').value,
  };

  if (id) {
    await fetch(`${API_AUTA}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auto),
    });
  } else {
    await fetch(API_AUTA, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auto),
    });
  }

  forma.reset();
  document.getElementById('auto-id').value = '';
  dugme.textContent = 'Sačuvaj';
  ucitaj();
});

tbody.addEventListener('click', async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('obrisi')) {
    await fetch(`${API_AUTA}/${id}`, { method: 'DELETE' });
    ucitaj();
  }

  if (e.target.classList.contains('izmeni')) {
    const odgovor = await fetch(`${API_AUTA}/${id}`);
    const auto = await odgovor.json();

    document.getElementById('auto-id').value = auto.id;
    document.getElementById('marka').value = auto.marka;
    document.getElementById('model').value = auto.model;
    document.getElementById('cena').value = auto.cena;
    document.getElementById('godiste').value = auto.godiste;
    document.getElementById('gorivo').value = auto.gorivo;
    dugme.textContent = 'Sačuvaj izmenu';
  }
});

prikaziStanje();
