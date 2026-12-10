// Zdjęcia replik z Wikimedia Commons (wolne licencje). Pliki: public/repliki/<slug>.jpg; podpisy na stronie repliki i na /zdjecia.
// pozycja: object-position, gdy przycięcie do okładki ma pokazać inny fragment niż środek.

export interface Zdjecie {
  autor: string;
  licencja: string;
  zrodlo: string;
  pozycja?: string;
  /** całe zdjęcie na białym tle (object-fit: contain), np. przedmiot sfotografowany na białym tle */
  caly?: boolean;
}

export const ZDJECIA: Record<string, Zdjecie> = {
  maska: { autor: "Thomas Clouet", licencja: "CC BY 4.0", zrodlo: "https://commons.wikimedia.org/wiki/File:Gold_Death_Mask_of_Tutankhamun.jpg" },
  dzban: { autor: "Gary Todd", licencja: "CC0", zrodlo: "https://commons.wikimedia.org/wiki/File:Ancient_Egypt_Pottery_(28642558672).jpg" },
  rosetta: { autor: "Hans Hillewaert", licencja: "CC BY-SA 4.0", zrodlo: "https://commons.wikimedia.org/wiki/File:Rosetta_Stone.JPG" },
  skarabeusz: { autor: "Metropolitan Museum of Art", licencja: "CC0", zrodlo: "https://commons.wikimedia.org/wiki/File:Ancient_Egyptian_Scarabs.jpg" },
  fresk: { autor: "autor nieznany", licencja: "domena publiczna", zrodlo: "https://commons.wikimedia.org/wiki/File:Autor_nieznany,_%C5%9Bw._Anna_-_fragment_postaci._Malowid%C5%82o_%C5%9Bcienne.jpg" },
  kalendarz: { autor: "Gary Todd", licencja: "CC0", zrodlo: "https://commons.wikimedia.org/wiki/File:Aztec_Sun_Stone_or_Calendar_Stone.jpg" },
  piramida: { autor: "Diego Delso", licencja: "CC BY-SA 3.0", zrodlo: "https://commons.wikimedia.org/wiki/File:Templo_el_Castillo_-_Chichen_Itza-Yucatan-Mexico0222.jpg" },
  lama: { autor: "Alexandre Buisse", licencja: "CC BY-SA 3.0", zrodlo: "https://commons.wikimedia.org/wiki/File:Llama_on_Machu_Picchu.jpg", pozycja: "60% 40%" },
  zwoj: { autor: "Ardon Bar Hama", licencja: "domena publiczna", zrodlo: "https://commons.wikimedia.org/wiki/File:Great_Isaiah_Scroll_Ch53.jpg" },
  wojownik: { autor: "Gary Lee Todd", licencja: "CC0", zrodlo: "https://commons.wikimedia.org/wiki/File:Qin_Terracotta_Warrior_08.jpg" },
  kolumna: { autor: "Zhengan", licencja: "CC BY-SA 4.0", zrodlo: "https://commons.wikimedia.org/wiki/File:G%C3%B6bekli_Tepe_Pillar.JPG" },
  menhir: { autor: "garethwiscombe", licencja: "CC BY 2.0", zrodlo: "https://commons.wikimedia.org/wiki/File:Stonehenge2007_07_30.jpg" },
  mechanizm: { autor: "Logg Tandy", licencja: "CC BY 4.0", zrodlo: "https://commons.wikimedia.org/wiki/File:Antikythera_Fragment_A_(Front).webp" },
  amfora: { autor: "Gary Todd", licencja: "domena publiczna", zrodlo: "https://commons.wikimedia.org/wiki/File:Pompeii_Ruins_Pottery_Amphorae_(48440813227).jpg" },
  helm: { autor: "Geni", licencja: "domena publiczna", zrodlo: "https://commons.wikimedia.org/wiki/File:Sutton_Hoo_helmet_2016.png" },
  dysk: { autor: "anagoria", licencja: "domena publiczna", zrodlo: "https://commons.wikimedia.org/wiki/File:1600_Himmelsscheibe_von_Nebra_sky_disk_anagoria.jpg" },
  wenus: { autor: "Matthias Kabel", licencja: "CC BY 2.5", zrodlo: "https://commons.wikimedia.org/wiki/File:Venus_of_Willendorf_frontview_retouched_2.jpg" },
  wieza: { autor: "Przemek Pietrak", licencja: "CC BY 3.0", zrodlo: "https://commons.wikimedia.org/wiki/File:Biskupin_-_Gate.jpg" },
  malowidlo: { autor: "HTO", licencja: "domena publiczna", zrodlo: "https://commons.wikimedia.org/wiki/File:Lascaux,_horse.JPG" },
  siekiera: { autor: "Bullenwächter", licencja: "CC BY 3.0", zrodlo: "https://commons.wikimedia.org/wiki/File:ReconstructedOetziAxe.jpg", caly: true },
};
