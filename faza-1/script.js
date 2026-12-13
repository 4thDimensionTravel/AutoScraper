const API = 'http://localhost:3000/automobili';

const forma = document.getElementById('forma');
const tbody = document.getElementById('tbody');
const dugme = document.getElementById('dugme');

async function ucitaj() {
  const odgovor = await fetch(API);
  const automobili = await odgovor.json();
  prikazi(automobili);
}

function prikazi(automobili) {
  tbody.innerHTML = '';

  for (const auto of automobili) {
    const red = document.createElement('tr');

    red.innerHTML = `
      <td>${auto.marka}</td>
      <td>${auto.model}</td>
      <td>${auto.cena} €</td>
      <td>${auto.godiste}</td>
      <td>${auto.gorivo}</td>
      <td>
        <button class="izmeni" data-id="${auto.id}">Izmeni</button>
        <button class="obrisi" data-id="${auto.id}">Obriši</button>
      </td>
    `;

    tbody.appendChild(red);
  }
}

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
    await fetch(`${API}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auto),
    });
  } else {
    await fetch(API, {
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
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    ucitaj();
  }

  if (e.target.classList.contains('izmeni')) {
    const odgovor = await fetch(`${API}/${id}`);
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

ucitaj();
