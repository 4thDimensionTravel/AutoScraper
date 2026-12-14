import sys
import time
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from backend import Baza


def gorivo_slug(gorivo):
    mapa = {
        "Benzin": "gasoline",
        "Dizel": "diesel",
        "Benzin + Gas": "gasolineLpg",
        "Hibrid": "hybrid",
        "Električni": "electric",
    }
    return mapa.get(gorivo, "")


def karoserija_slug(karoserija):
    mapa = {
        "Limuzina": "sedan",
        "Hečbek": "hatchback",
        "Karavan": "caravan",
        "Kupe": "coupe",
        "Kabriolet/Roadster": "cabrioletOrRoadster",
        "Monovolumen (MiniVan)": "minivan",
        "Džip/SUV": "suv",
        "Pickup": "pickup",
    }
    return mapa.get(karoserija, "")


def skrejpuj(marka, model, gorivo="", godina_od="", godina_do="", kilometraza="", snaga="", karoserija="", max_strana=2):
    chrome_options = Options()
    prefs = {"profile.managed_default_content_settings.images": 2}
    chrome_options.add_experimental_option("prefs", prefs)

    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)
    driver.maximize_window()

    base_url = "https://www.polovniautomobili.com/auto-oglasi/pretraga"
    params = f"?brand={marka.lower()}&model[]={model.lower().replace(' ', '-')}"

    slug = gorivo_slug(gorivo)
    if slug:
        params += f"&fuel[]={slug}"
    if karoserija:
        kslug = karoserija_slug(karoserija)
        if kslug:
            params += f"&chassis[]={kslug}"
    if godina_od:
        params += f"&yearFrom={godina_od}"
    if godina_do:
        params += f"&yearTo={godina_do}"
    if kilometraza:
        params += f"&mileageTo={kilometraza}"
    if snaga:
        params += f"&powerFrom={round(float(snaga) * 0.735)}"
    params += "&showOldNew=all&sort=basic"

    full_url = base_url + params

    oglasi = []

    try:
        driver.get(full_url)

        wait = WebDriverWait(driver, 10)

        try:
            cookie_btn = WebDriverWait(driver, 2).until(EC.element_to_be_clickable((By.CSS_SELECTOR, "[data-testid='cookieNotification'] button")))
            cookie_btn.click()
        except:
            pass

        broj_strane = 1

        while True:
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "article[data-testid='featuredAd']")))

            for oglas in driver.find_elements(By.CSS_SELECTOR, "article[data-testid='featuredAd']"):
                try:
                    naslov_link = oglas.find_element(By.CSS_SELECTOR, "a[data-testid='adCardDetailPageTitle']")
                    naslov = naslov_link.text.strip()
                    link = naslov_link.get_attribute("href")
                    if link.startswith("/"):
                        link = "https://www.polovniautomobili.com" + link

                    try:
                        cena = oglas.find_element(By.CSS_SELECTOR, "[data-testid='globalAdCardPriceTestId']").text.strip()
                    except:
                        cena = oglas.find_element(By.CSS_SELECTOR, "[data-testid='globalAdCardNewPriceDataTestId']").text.strip()
                    cena = cena.split("+")[0].strip()

                    godiste = ""
                    kilometraza_v = ""
                    snaga_v = ""
                    gorivo_v = ""
                    karoserija = ""
                    kubikaza = ""
                    menjac = ""
                    broj_vrata = ""
                    broj_sedista = ""

                    for item in oglas.find_elements(By.CSS_SELECTOR, "[class*='adDescItem']"):
                        t = item.get_attribute("title") or ""
                        if "km" in t.lower():
                            kilometraza_v = t
                        elif "kw" in t.lower() or "ks" in t.lower():
                            snaga_v = t
                        elif "|" in t:
                            delovi = t.split("|")
                            gorivo_v = delovi[0].strip()
                            kubikaza = delovi[1].strip() if len(delovi) > 1 else ""
                        elif "." in t and t.split(".")[0].strip().isdigit():
                            delovi = t.split(".", 1)
                            godiste = delovi[0].strip()
                            karoserija = delovi[1].strip() if len(delovi) > 1 else ""
                        elif "brzina" in t.lower() or "automat" in t.lower():
                            menjac = "Manuelni" if "manu" in t.lower() else "Automatski"
                        elif "vrata" in t.lower() or "sedišta" in t.lower():
                            delovi = t.split(",")
                            broj_vrata = delovi[0].strip() if delovi else ""
                            broj_sedista = delovi[1].strip() if len(delovi) > 1 else ""

                    oglasi.append({
                        "naslov": naslov,
                        "cena": cena,
                        "kilometraza": kilometraza_v,
                        "godiste": godiste,
                        "karoserija": karoserija,
                        "gorivo": gorivo_v,
                        "kubikaza": kubikaza,
                        "snaga": snaga_v,
                        "menjac": menjac,
                        "broj_vrata": broj_vrata,
                        "broj_sedista": broj_sedista,
                        "link": link,
                    })
                except:
                    continue

            if broj_strane >= max_strana:
                break

            try:
                sledeca_strana = driver.find_element(By.CSS_SELECTOR, "li.ant-pagination-next:not(.ant-pagination-disabled)")
                sledeca_strana.click()
                time.sleep(3)
                broj_strane += 1
            except:
                break

    except Exception as e:
        print(f"Greška: {e}")
    finally:
        driver.quit()

    return oglasi


if __name__ == "__main__":
    marka = sys.argv[1] if len(sys.argv) > 1 else "Audi"
    model = sys.argv[2] if len(sys.argv) > 2 else "A3"
    godina_od = sys.argv[3] if len(sys.argv) > 3 else "2012"
    godina_do = sys.argv[4] if len(sys.argv) > 4 else "2020"

    oglasi = skrejpuj(marka, model, godina_od=godina_od, godina_do=godina_do, max_strana=50)

    db = Baza()
    for oglas in oglasi:
        db.ubaci_oglas(
            oglas["naslov"], oglas["cena"], oglas["kilometraza"], "",
            oglas["godiste"], oglas["karoserija"], oglas["gorivo"], oglas["kubikaza"],
            oglas["snaga"], oglas["menjac"], oglas["broj_vrata"], oglas["broj_sedista"],
            oglas["link"],
        )
    db.zatvori()

    print(f"Upisano {len(oglasi)} oglasa u bazu.")
