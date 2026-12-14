import sqlite3
import pandas as pd
import re
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.ensemble import RandomForestRegressor


def ocisti_snagu(text):
    if pd.isna(text):
        return 0
    text = str(text)
    match = re.search(r'(\d+)\s*KS', text)
    if match:
        return int(match.group(1))
    if text.isdigit():
        return int(text)
    return 0


def ima_oznaku(text, keywords):
    if not isinstance(text, str):
        return 0
    text = text.lower()
    for key in keywords:
        if key in text:
            return 1
    return 0


def pripremi_podatke(df):
    df = df.copy()

    df['cena_num'] = df['cena'].astype(str).str.split('\n').str[0].str.replace(r'[^\d]', '', regex=True)
    df['cena_num'] = pd.to_numeric(df['cena_num'], errors='coerce')
    df['km_num'] = pd.to_numeric(df['kilometraza'].astype(str).str.replace(r'[^\d]', '', regex=True), errors='coerce')
    df['godiste_num'] = pd.to_numeric(df['godiste'], errors='coerce')
    df['snaga_num'] = df['snaga'].apply(ocisti_snagu)

    df['menjac_num'] = df['menjac'].apply(lambda x: 1 if x == 'Automatski' else 0)

    df['karoserija'] = df['karoserija'].fillna('Nepoznato').replace('', 'Nepoznato')
    dummies = pd.get_dummies(df['karoserija'], prefix='kar')
    df = pd.concat([df, dummies], axis=1)

    df['is_quattro'] = df['naslov'].apply(lambda x: ima_oznaku(x, ['quattro', '4x4', '4wd']))
    df['is_s_line'] = df['naslov'].apply(lambda x: ima_oznaku(x, ['s-line', 's line', 'sline']))
    df['is_nav'] = df['naslov'].apply(lambda x: ima_oznaku(x, ['nav', 'navi', 'gps', 'map']))

    df = df.dropna(subset=['cena_num', 'godiste_num', 'km_num'])
    df = df[(df['cena_num'] > 1000) & (df['cena_num'] < 100000)]

    return df


def feature_kolone(df):
    kar_kolone = [c for c in df.columns if c.startswith('kar_')]
    return ['godiste_num', 'km_num', 'snaga_num', 'menjac_num'] + kar_kolone + ['is_quattro', 'is_s_line', 'is_nav']


def treniraj_model(df):
    features = feature_kolone(df)
    X = df[features].fillna(0)
    y = df['cena_num']
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    return model, features


def predvidi(df, model, features):
    df = df.copy()
    X = df[features].fillna(0)
    df['procenjena_cena'] = model.predict(X)
    df['usteda'] = df['procenjena_cena'] - df['cena_num']
    df['usteda_procenat'] = (df['usteda'] / df['procenjena_cena']) * 100
    return df


def top_deals(df, top_n=5):
    return df.sort_values(by='usteda_procenat', ascending=False).head(top_n)


if __name__ == "__main__":
    print("Učitavam podatke iz baze...")
    conn = sqlite3.connect("automobili.db")
    df = pd.read_sql_query("SELECT * FROM oglasi", conn)
    conn.close()

    df = df.rename(columns={'datum_proizvodnje': 'godiste', 'snaga_ks': 'snaga'})
    df = pripremi_podatke(df)

    print(f"Treniram model na {len(df)} automobila...")
    model, features = treniraj_model(df)
    df = predvidi(df, model, features)
    deals = top_deals(df, 5)

    print("\n" + "=" * 50)
    print("TOP 5 NAJBOLJIH PRILIKA (DEAL HUNTER)")
    print("=" * 50)

    for index, row in deals.iterrows():
        print(f"VOZILO: {row['naslov']}")
        print(f"Link: {row['link']}")
        print(f"Godište: {row['godiste']} | KM: {row['kilometraza']} | Snaga: {row['snaga']} | Menjač: {row['menjac']}")
        print(f"CENA: {row['cena_num']:.0f} €")
        print(f"REALNA VREDNOST: {row['procenjena_cena']:.0f} €")
        print(f"UŠTEDA: {row['usteda']:.0f} € ({row['usteda_procenat']:.1f}%)")
        print("-" * 50)

    plt.figure(figsize=(12, 6))
    sns.scatterplot(data=df, x='km_num', y='cena_num', alpha=0.6, label='Tržište')
    sns.scatterplot(data=deals, x='km_num', y='cena_num', color='red', s=100, label='TOP PRILIKE')
    plt.title('Deal Hunter: Odnos cene i kilometraže (Crveno = Best Buy)')
    plt.xlabel('Kilometraža')
    plt.ylabel('Cena (€)')
    plt.legend()
    plt.grid(True)
    plt.show()

    vaznost = pd.Series(model.feature_importances_, index=features).sort_values(ascending=False)
    print("\n" + "=" * 50)
    print("ŠTA NAJVIŠE UTIČE NA CENU? (Feature Importance)")
    print("=" * 50)
    print(vaznost)

    plt.figure(figsize=(10, 6))
    sns.barplot(x=vaznost, y=vaznost.index)
    plt.title("Šta tvom modelu najviše znači?")
    plt.xlabel("Uticaj na cenu (0-1)")
    plt.show()
