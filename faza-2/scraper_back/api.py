from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import re
import pandas as pd
from main import skrejpuj
from deal import pripremi_podatke, treniraj_model, predvidi, top_deals
from backend import Baza

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/korisnici")
def korisnici():
    db = Baza()
    redovi = db.svi_korisnici()
    db.zatvori()
    return [{"id": r[0], "ime": r[1], "lozinka": r[2], "uloga": r[3]} for r in redovi]


@app.post("/korisnici")
def registruj(podaci: dict):
    ime = podaci.get("ime", "")
    lozinka = podaci.get("lozinka", "")

    db = Baza()
    for r in db.svi_korisnici():
        if r[1] == ime:
            db.zatvori()
            return {"greska": "Korisničko ime već postoji."}

    novi_id = db.dodaj_korisnika(ime, lozinka, "korisnik")
    db.zatvori()
    return {"id": novi_id, "ime": ime, "lozinka": lozinka, "uloga": "korisnik"}


@app.delete("/korisnici/{korisnik_id}")
def obrisi_korisnika(korisnik_id: int):
    db = Baza()
    db.obrisi_korisnika(korisnik_id)
    db.zatvori()
    return {"status": "ok"}


@app.put("/korisnici/{korisnik_id}")
def izmeni_ulogu(korisnik_id: int, podaci: dict):
    uloga = podaci.get("uloga", "korisnik")
    db = Baza()
    db.izmeni_ulogu(korisnik_id, uloga)
    db.zatvori()
    return {"status": "ok"}


@app.get("/oglasi")
def oglasi():
    db = Baza()
    redovi = db.svi_oglasi()
    db.zatvori()

    rezultat = []
    for oglas_id, naslov, cena, kilometraza, godiste, karoserija, gorivo, snaga, menjac, link, procenjena_cena, usteda in redovi:
        rezultat.append({
            "id": oglas_id,
            "naslov": naslov,
            "cena": cena,
            "kilometraza": kilometraza,
            "godiste": godiste,
            "karoserija": karoserija,
            "gorivo": gorivo,
            "snaga": snaga,
            "menjac": menjac,
            "link": link,
            "procenjena_cena": procenjena_cena,
            "usteda": usteda,
        })
    return rezultat


@app.delete("/oglasi/{oglas_id}")
def obrisi_oglas(oglas_id: int):
    db = Baza()
    db.obrisi_oglas(oglas_id)
    db.zatvori()
    return {"status": "ok"}


def cena_u_broj(cena):
    prva_linija = (cena or "").split("\n")[0]
    return int(re.sub(r"[^\d]", "", prva_linija) or 0)


def napravi_odgovor(oglas):
    return {
        "naslov": oglas["naslov"],
        "cena": oglas["cena"].split("\n")[0],
        "godiste": oglas["godiste"],
        "kilometraza": oglas["kilometraza"],
        "gorivo": oglas["gorivo"],
        "snaga": oglas["snaga"],
        "menjac": oglas["menjac"],
        "broj_vrata": oglas["broj_vrata"],
        "broj_sedista": oglas["broj_sedista"],
        "link": oglas["link"],
    }


@app.post("/proceni")
def proceni(podaci: dict):
    marka = podaci.get("marka", "")
    model = podaci.get("model", "")
    gorivo = podaci.get("gorivo", "")
    godiste = podaci.get("godiste")
    kilometraza = podaci.get("kilometraza")
    snaga = podaci.get("snaga")
    karoserija = podaci.get("karoserija", "")
    obim = podaci.get("obim", "brzi")

    godina_od = godiste - 2 if godiste else ""
    godina_do = godiste + 2 if godiste else ""

    obim_mapa = {"brzi": 10, "obimni": 100}
    max_strana = obim_mapa.get(obim, 10)

    oglasi = skrejpuj(marka, model, gorivo, godina_od, godina_do, kilometraza, snaga, karoserija, max_strana=max_strana)

    if not oglasi:
        return []

    df = pd.DataFrame(oglasi)
    df = pripremi_podatke(df)

    if len(df) < 20:
        rezultat = [napravi_odgovor(o) for o in oglasi]
        rezultat.sort(key=lambda x: cena_u_broj(x["cena"]))
        return rezultat[:5]

    ml_model, features = treniraj_model(df)
    df = predvidi(df, ml_model, features)
    deals = top_deals(df, 5)

    db = Baza()
    for _, row in deals.iterrows():
        db.ubaci_oglas(
            row["naslov"], row["cena"], row["kilometraza"], "",
            row["godiste"], row["karoserija"], row["gorivo"], row["kubikaza"],
            row["snaga"], row["menjac"], row["broj_vrata"], row["broj_sedista"],
            row["link"], int(round(row["procenjena_cena"])), int(round(row["usteda"])),
        )
    db.zatvori()

    rezultat = []
    for _, row in deals.iterrows():
        oglas = napravi_odgovor(row)
        oglas["procenjena_cena"] = int(round(row["procenjena_cena"]))
        oglas["usteda"] = int(round(row["usteda"]))
        rezultat.append(oglas)

    return rezultat
