from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import re
import pandas as pd
from main import skrejpuj
from deal import pripremi_podatke, treniraj_model, predvidi, top_deals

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
    obim = podaci.get("obim", "brzi")

    godina_od = godiste - 2 if godiste else ""
    godina_do = godiste + 2 if godiste else ""

    obim_mapa = {"brzi": 10, "obimni": 100}
    max_strana = obim_mapa.get(obim, 10)

    oglasi = skrejpuj(marka, model, gorivo, godina_od, godina_do, kilometraza, snaga, max_strana=max_strana)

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

    rezultat = []
    for _, row in deals.iterrows():
        oglas = napravi_odgovor(row)
        oglas["procenjena_cena"] = int(round(row["procenjena_cena"]))
        oglas["usteda"] = int(round(row["usteda"]))
        rezultat.append(oglas)

    return rezultat
