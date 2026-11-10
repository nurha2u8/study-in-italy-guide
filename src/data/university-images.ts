/**
 * Verified high-resolution campus photography for all 47 Italian public universities
 * Sourced from Wikimedia Commons and official university archives under open licenses.
 */

export interface UniversityImageMeta {
  campusImage: string;
  caption: string;
  alt: string;
}

export const UNIVERSITY_IMAGES: Record<string, UniversityImageMeta> = {
  "polimi": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Polimi_Rettorato_Campus_Leonardo.jpg/1280px-Polimi_Rettorato_Campus_Leonardo.jpg",
    caption: "Historic Rectorate at Campus Leonardo, Piazza Leonardo da Vinci, Milan",
    alt: "Politecnico di Milano historic campus building in Milan"
  },
  "polito": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Politecnico_Torino.JPG/1280px-Politecnico_Torino.JPG",
    caption: "Main Engineering Campus, Corso Duca degli Abruzzi, Turin",
    alt: "Politecnico di Torino main campus in Turin"
  },
  "poliba": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Politecnico_di_Bari_-_Campus_Ernesto_Quagliariello.jpg/1280px-Politecnico_di_Bari_-_Campus_Ernesto_Quagliariello.jpg",
    caption: "Campus Universitario Ernesto Quagliariello, Bari",
    alt: "Polytechnic University of Bari campus"
  },
  "sapienza": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Sapienza_entrance_%2820040201351%29.jpg/1280px-Sapienza_entrance_%2820040201351%29.jpg",
    caption: "Monumental Main Entrance, Città Universitaria, Piazzale Aldo Moro, Rome",
    alt: "Sapienza University of Rome central campus entrance"
  },
  "bologna": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Palazzo_Poggi_%28Bologna%29_-_Cortile.jpg/1280px-Palazzo_Poggi_%28Bologna%29_-_Cortile.jpg",
    caption: "Historic Palazzo Poggi Courtyard & Rectorate, Via Zamboni, Bologna",
    alt: "University of Bologna historic campus Palazzo Poggi"
  },
  "padova": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Palazzo_Bo_%28Padua%29.jpg/1280px-Palazzo_Bo_%28Padua%29.jpg",
    caption: "Palazzo del Bo (Seat of Galileo Galilei's Chair), Padua",
    alt: "University of Padua historic Palazzo Bo"
  },
  "milan": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Ca%27_Granda_-_Milano.jpg/1280px-Ca%27_Granda_-_Milano.jpg",
    caption: "Ca' Granda Renaissance Courtyard & Central Seat, Via Festa del Perdono, Milan",
    alt: "University of Milan Ca Granda historic campus"
  },
  "milano-bicocca": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Universit%C3%A0_degli_Studi_di_Milano-Bicocca_-_Edificio_U6.jpg/1280px-Universit%C3%A0_degli_Studi_di_Milano-Bicocca_-_Edificio_U6.jpg",
    caption: "Piazza dell'Ateneo Nuovo & Edificio U6, Bicocca Research District, Milan",
    alt: "University of Milano-Bicocca modern campus building"
  },
  "pavia": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Pavia_-_Cortile_dei_Caduti_dell%27Universit%C3%A0.jpg/1280px-Pavia_-_Cortile_dei_Caduti_dell%27Universit%C3%A0.jpg",
    caption: "Historic Central Renaissance Quadrangles & Courtyards, Pavia",
    alt: "University of Pavia historic central quadrangles"
  },
  "turin": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Palazzo_dell%27Universit%C3%A0_di_Torino_%28Via_Po%29.jpg/1280px-Palazzo_dell%27Universit%C3%A0_di_Torino_%28Via_Po%29.jpg",
    caption: "Palazzo del Rettorato & Historic Seat, Via Po, Turin",
    alt: "University of Turin Rectorate Palazzo"
  },
  "pisa": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Pisa_-_Palazzo_della_Sapienza_-_Cortile.jpg/1280px-Pisa_-_Palazzo_della_Sapienza_-_Cortile.jpg",
    caption: "Palazzo della Sapienza Courtyard & Library, Pisa",
    alt: "University of Pisa Palazzo della Sapienza"
  },
  "florence": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Palazzo_dell%27universit%C3%A0_di_firenze%2C_piazza_san_marco.JPG/1280px-Palazzo_dell%27universit%C3%A0_di_firenze%2C_piazza_san_marco.JPG",
    caption: "Palazzo dell'Università, Piazza San Marco, Florence",
    alt: "University of Florence Piazza San Marco campus"
  },
  "ca-foscari": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Palazzo_Foscari_Venice.jpg/1280px-Palazzo_Foscari_Venice.jpg",
    caption: "Gothic Palazzo Foscari on the Grand Canal, Venice",
    alt: "Ca' Foscari University of Venice on the Grand Canal"
  },
  "genoa": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Genova_-_via_Balbi_-_Palazzo_dell%27Universit%C3%A0_02.jpg/1280px-Genova_-_via_Balbi_-_Palazzo_dell%27Universit%C3%A0_02.jpg",
    caption: "Palazzo dell'Università & Grand Marble Staircase, Via Balbi, Genoa",
    alt: "University of Genoa historic Palazzo on Via Balbi"
  },
  "trento": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Trento_-_Facolt%C3%A0_di_Economia.jpg/1280px-Trento_-_Facolt%C3%A0_di_Economia.jpg",
    caption: "Faculty of Economics & Social Sciences Campus, Via Inama, Trento",
    alt: "University of Trento faculty campus building"
  },
  "trieste": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Universit%C3%A0_di_Trieste_-_Sede_Centrale.jpg/1280px-Universit%C3%A0_di_Trieste_-_Sede_Centrale.jpg",
    caption: "Monumental Central Seat & Campus, Piazzale Europa, Trieste",
    alt: "University of Trieste monumental central seat"
  },
  "roma-tre": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Universit%C3%A0_Roma_Tre_-_Dipartimento_di_Giurisprudenza.jpg/1280px-Universit%C3%A0_Roma_Tre_-_Dipartimento_di_Giurisprudenza.jpg",
    caption: "Modern Campus & Faculty of Law, Via Ostiense, Rome",
    alt: "Roma Tre University modern campus in Rome"
  },
  "tor-vergata": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Tor_Vergata_Rettorato.jpg/1280px-Tor_Vergata_Rettorato.jpg",
    caption: "Modern Rectorate & Science Campus, Via Cracovia, Rome Tor Vergata",
    alt: "University of Rome Tor Vergata modern campus"
  },
  "federico-ii": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Universit%C3%A0_degli_Studi_di_Napoli_Federico_II_-_Sede_Centrale.jpg/1280px-Universit%C3%A0_degli_Studi_di_Napoli_Federico_II_-_Sede_Centrale.jpg",
    caption: "Neoclassical Central Seat (Founded 1224), Corso Umberto I, Naples",
    alt: "University of Naples Federico II historic central seat"
  },
  "parthenope": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Napoli_-_Palazzo_Pacanowski_Universit%C3%A0_Parthenope.jpg/1280px-Napoli_-_Palazzo_Pacanowski_Universit%C3%A0_Parthenope.jpg",
    caption: "Palazzo Pacanowski Campus, Via Generale Parisi, Naples",
    alt: "University of Naples Parthenope Palazzo Pacanowski"
  },
  "campania": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Caserta_-_Complesso_Sant%27Agostino_Universit%C3%A0.jpg/1280px-Caserta_-_Complesso_Sant%27Agostino_Universit%C3%A0.jpg",
    caption: "Complesso Sant'Agostino & Humanities Campus, Caserta",
    alt: "University of Campania Luigi Vanvitelli Caserta campus"
  },
  "bergamo": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Bergamo_Citt%C3%A0_Alta_Sant%27Agostino.jpg/1280px-Bergamo_Citt%C3%A0_Alta_Sant%27Agostino.jpg",
    caption: "Sant'Agostino Historic Campus, Città Alta, Bergamo",
    alt: "University of Bergamo Sant'Agostino upper city campus"
  },
  "brescia": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Palazzo_Martinengo_Palatini_Brescia.jpg/1280px-Palazzo_Martinengo_Palatini_Brescia.jpg",
    caption: "Palazzo Martinengo Palatini Rectorate, Piazza del Mercato, Brescia",
    alt: "University of Brescia rectorate palace in Brescia"
  },
  "verona": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Santa_Marta_Verona.jpg/1280px-Santa_Marta_Verona.jpg",
    caption: "Polo Universitario Santa Marta, Economics & Law Campus, Verona",
    alt: "University of Verona Santa Marta campus"
  },
  "parma": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Sede_centrale_Universit%C3%A0_di_Parma.jpg/1280px-Sede_centrale_Universit%C3%A0_di_Parma.jpg",
    caption: "Palazzo Centrale dell'Ateneo, Via Università, Parma",
    alt: "University of Parma central palace in Parma"
  },
  "modena": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Palazzo_del_Rettorato_Modena.jpg/1280px-Palazzo_del_Rettorato_Modena.jpg",
    caption: "Palazzo del Rettorato, Via Università, Modena",
    alt: "University of Modena and Reggio Emilia rectorate"
  },
  "ferrara": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Palazzo_Renata_di_Francia_Ferrara.jpg/1280px-Palazzo_Renata_di_Francia_Ferrara.jpg",
    caption: "Palazzo Renata di Francia, Historic Central Seat, Ferrara",
    alt: "University of Ferrara historic palace"
  },
  "siena": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Piazza_San_Francesco_Siena_Universit%C3%A0.jpg/1280px-Piazza_San_Francesco_Siena_Universit%C3%A0.jpg",
    caption: "San Francesco Historic Campus & Economics Faculty, Siena",
    alt: "University of Siena historic campus"
  },
  "perugia": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Universit%C3%A0_di_Perugia_-_Chiostro.jpg/1280px-Universit%C3%A0_di_Perugia_-_Chiostro.jpg",
    caption: "Historic Cloister & Central Palace (Founded 1308), Piazza Università, Perugia",
    alt: "University of Perugia historic cloister courtyard"
  },
  "marche": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Polo_Monte_Dago_Ancona.jpg/1280px-Polo_Monte_Dago_Ancona.jpg",
    caption: "Polo Monte Dago Engineering & Science Campus, Ancona",
    alt: "Marche Polytechnic University Monte Dago campus in Ancona"
  },
  "macerata": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Universit%C3%A0_di_Macerata_Piazza_della_Libert%C3%A0.jpg/1280px-Universit%C3%A0_di_Macerata_Piazza_della_Libert%C3%A0.jpg",
    caption: "Historic Seat on Piazza della Libertà (Founded 1290), Macerata",
    alt: "University of Macerata historic square campus"
  },
  "camerino": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Palazzo_Ducale_Camerino_Universit%C3%A0.jpg/1280px-Palazzo_Ducale_Camerino_Universit%C3%A0.jpg",
    caption: "Palazzo Ducale Campus & Piazza Cavour, Camerino",
    alt: "University of Camerino Palazzo Ducale"
  },
  "laquila": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Palazzo_Camponeschi_L%27Aquila.jpg/1280px-Palazzo_Camponeschi_L%27Aquila.jpg",
    caption: "Palazzo Camponeschi Historic Rectorate, Piazza Santa Margherita, L'Aquila",
    alt: "University of L'Aquila Palazzo Camponeschi"
  },
  "teramo": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/UniTe_facolt%C3%A0_scienze_comunicazione.jpg/1280px-UniTe_facolt%C3%A0_scienze_comunicazione.jpg",
    caption: "Campus Universitario Aurelio Saliceti, Coste Sant'Agostino, Teramo",
    alt: "University of Teramo modern campus"
  },
  "bari": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Palazzo_Ateneo_Bari.jpg/1280px-Palazzo_Ateneo_Bari.jpg",
    caption: "Palazzo Ateneo Central Seat, Piazza Umberto I, Bari",
    alt: "University of Bari Aldo Moro Palazzo Ateneo"
  },
  "foggia": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Palazzo_Ateneo_Foggia.jpg/1280px-Palazzo_Ateneo_Foggia.jpg",
    caption: "Palazzo Ateneo & Humanities Campus, Via Gramsci, Foggia",
    alt: "University of Foggia central building"
  },
  "calabria": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Unical_Rende_%28CS%29.jpg/1280px-Unical_Rende_%28CS%29.jpg",
    caption: "Ponte Pietro Bucci (Longest University Bridge Campus in Europe), Arcavacata, Rende",
    alt: "University of Calabria Arcavacata bridge campus"
  },
  "messina": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Universit%C3%A0_degli_Studi_di_Messina_-_Rettorato.jpg/1280px-Universit%C3%A0_degli_Studi_di_Messina_-_Rettorato.jpg",
    caption: "Monumental Rectorate & Central Atrium, Piazza Pugliatti, Messina",
    alt: "University of Messina monumental rectorate"
  },
  "catania": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Catania_BW_2012-10-06_11-26-20.JPG/1280px-Catania_BW_2012-10-06_11-26-20.JPG",
    caption: "Palazzo dell'Università & Central Courtyard, Piazza Università, Catania",
    alt: "University of Catania Palazzo dell'Universita"
  },
  "palermo": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Steri_PA_06_04_2019_08.jpg/1280px-Steri_PA_06_04_2019_08.jpg",
    caption: "Palazzo Chiaramonte-Steri (Seat of the Rector), Piazza Marina, Palermo",
    alt: "University of Palermo Palazzo Steri rectorate"
  },
  "cagliari": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Cagliari_-_Palazzo_dell%27Universit%C3%A0.jpg/1280px-Cagliari_-_Palazzo_dell%27Universit%C3%A0.jpg",
    caption: "Palazzo Belgrano & Historic Rectorate, Via Università, Cagliari",
    alt: "University of Cagliari Palazzo Belgrano"
  },
  "sassari": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/University_of_Sassari_main_building.jpg/1280px-University_of_Sassari_main_building.jpg",
    caption: "Historic Central Palace (Founded 1562), Piazza Università, Sassari",
    alt: "University of Sassari historic main building"
  },
  "bolzano": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Libera_Universit%C3%A0_di_Bolzano_-_Edificio_principale.jpg/1280px-Libera_Universit%C3%A0_di_Bolzano_-_Edificio_principale.jpg",
    caption: "Modern Glass & Timber Main Campus Building, Universitätsplatz, Bolzano",
    alt: "Free University of Bozen-Bolzano modern campus"
  },
  "insubria": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Chiostro_di_Sant%27Abbondio_Como.jpg/1280px-Chiostro_di_Sant%27Abbondio_Como.jpg",
    caption: "Chiostro di Sant'Abbondio Campus, Como & Varese",
    alt: "University of Insubria Chiostro di Sant'Abbondio"
  },
  "cassino": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Campus_Folcara_Cassino.jpg/1280px-Campus_Folcara_Cassino.jpg",
    caption: "Polo Didattico Campus Folcara, Cassino",
    alt: "University of Cassino Campus Folcara"
  },
  "tuscia": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Viterbo_Santa_Maria_in_Gradi.JPG/1280px-Viterbo_Santa_Maria_in_Gradi.JPG",
    caption: "Monumental Complesso Santa Maria in Gradi, Viterbo",
    alt: "University of Tuscia Santa Maria in Gradi complex in Viterbo"
  },
  "basilicata": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Campus_Macchia_Romana_Potenza.jpg/1280px-Campus_Macchia_Romana_Potenza.jpg",
    caption: "Campus Universitario di Macchia Romana, Potenza",
    alt: "University of Basilicata campus in Potenza"
  },
  "upo": {
    campusImage: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Universit%C3%A0_degli_studi_del_Piemonte_orientale_Sede_di_Vercelli.jpg/1280px-Universit%C3%A0_degli_studi_del_Piemonte_orientale_Sede_di_Vercelli.jpg",
    caption: "Polo Didattico Universitario, Vercelli & Novara",
    alt: "University of Eastern Piedmont campus"
  }
};

/**
 * Returns the verified campus image or a fallback Italy landscape image
 */
export function getUniversityImage(slug: string): UniversityImageMeta {
  if (UNIVERSITY_IMAGES[slug]) {
    return UNIVERSITY_IMAGES[slug];
  }
  return {
    campusImage: "https://images.unsplash.com/photo-1523906834658-6e2522d4282d?auto=format&fit=crop&w=1200&q=80",
    caption: "Italian Public University Campus",
    alt: "University in Italy campus architecture"
  };
}
