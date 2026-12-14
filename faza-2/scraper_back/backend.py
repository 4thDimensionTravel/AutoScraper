import sqlite3

class Baza:
    def __init__(self, db_name="automobili.db"):
        self.conn = sqlite3.connect(db_name)
        self.cursor = self.conn.cursor()
        self.kreiraj_tabelu()

    def kreiraj_tabelu(self):
        query = """
        CREATE TABLE IF NOT EXISTS oglasi (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            naslov TEXT,
            cena TEXT,
            kilometraza TEXT,
            datum TEXT,
            datum_proizvodnje TEXT,
            karoserija TEXT,
            gorivo TEXT,
            kubikaza TEXT,
            snaga_ks TEXT,
            menjac TEXT,
            broj_vrata TEXT,
            broj_sedista TEXT,
            link TEXT,
            datum_unosa DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        """
        self.cursor.execute(query)
        self.conn.commit()

        for kolona in ["menjac", "broj_vrata", "broj_sedista", "procenjena_cena", "usteda"]:
            try:
                self.cursor.execute(f"ALTER TABLE oglasi ADD COLUMN {kolona} TEXT")
                self.conn.commit()
            except sqlite3.OperationalError:
                pass

        self.cursor.execute("""
        CREATE TABLE IF NOT EXISTS korisnici (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ime TEXT,
            lozinka TEXT,
            uloga TEXT
        );
        """)
        self.conn.commit()

        self.cursor.execute("SELECT COUNT(*) FROM korisnici")
        if self.cursor.fetchone()[0] == 0:
            self.cursor.execute("INSERT INTO korisnici (ime, lozinka, uloga) VALUES ('admin', 'admin123', 'admin')")
            self.cursor.execute("INSERT INTO korisnici (ime, lozinka, uloga) VALUES ('korisnik', 'korisnik123', 'korisnik')")
            self.conn.commit()

    def ubaci_oglas(self, naslov, cena, kilometraza, datum, datum_proizvodnje, karoserija, gorivo, kubikaza, snaga, menjac, broj_vrata, broj_sedista, link, procenjena_cena=None, usteda=None):
        self.cursor.execute("SELECT COUNT(*) FROM oglasi WHERE link = ?", (link,))
        if self.cursor.fetchone()[0] > 0:
            return

        query = """
        INSERT INTO oglasi (naslov, cena, kilometraza, datum, datum_proizvodnje, karoserija, gorivo, kubikaza, snaga_ks, menjac, broj_vrata, broj_sedista, link, procenjena_cena, usteda)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """
        
        try:
            self.cursor.execute(query, (naslov, cena, kilometraza, datum, datum_proizvodnje, karoserija, gorivo, kubikaza, snaga, menjac, broj_vrata, broj_sedista, link, procenjena_cena, usteda))
            self.conn.commit()
        except sqlite3.Error as e:
            print(f"Greška pri upisu u bazu: {e}")

    def zatvori(self):
        self.conn.close()

    def svi_oglasi(self):
        self.cursor.execute(
            "SELECT id, naslov, cena, kilometraza, datum_proizvodnje, karoserija, gorivo, snaga_ks, menjac, link, procenjena_cena, usteda FROM oglasi ORDER BY id DESC"
        )
        return self.cursor.fetchall()

    def obrisi_oglas(self, oglas_id):
        self.cursor.execute("DELETE FROM oglasi WHERE id = ?", (oglas_id,))
        self.conn.commit()

    def dodaj_korisnika(self, ime, lozinka, uloga):
        self.cursor.execute("INSERT INTO korisnici (ime, lozinka, uloga) VALUES (?, ?, ?)", (ime, lozinka, uloga))
        self.conn.commit()
        return self.cursor.lastrowid

    def svi_korisnici(self):
        self.cursor.execute("SELECT id, ime, lozinka, uloga FROM korisnici ORDER BY id")
        return self.cursor.fetchall()

    def obrisi_korisnika(self, korisnik_id):
        self.cursor.execute("DELETE FROM korisnici WHERE id = ?", (korisnik_id,))
        self.conn.commit()

    def izmeni_ulogu(self, korisnik_id, uloga):
        self.cursor.execute("UPDATE korisnici SET uloga = ? WHERE id = ?", (uloga, korisnik_id))
        self.conn.commit()
