// Automatisch erzeugt von tools/verschluesseln.mjs – nicht von Hand ändern.
// Jeder Eintrag ist für sich verschlüsselt (eigenes Salt, eigener IV):
//   willkommen: Schlüssel nur aus dem Kartenwort
//   final:      Schlüssel aus den Codewörtern (config.js) plus Kartenwort
// „echt“ ist das richtige Versteck, „test“ der Platzhalter (TESTWORT PLATZHALTER).
// Die App probiert die Einträge der Reihe nach.
export const EINTRAEGE = [
  {
    "art": "echt",
    "willkommen": {
      "iterations": 600000,
      "salt": "rEGaZWF0qL+81O+S2csIeg==",
      "iv": "VNvVq+wK3YHhjLYz",
      "data": "NvF9QkiOxkRLYlxwFHNVtJWsGhy4bHBDXm+I3jcjcdJBGqVkXL6KJPaZXtI="
    },
    "final": {
      "iterations": 600000,
      "salt": "QCXvDEq+3BXDtdybHsq3CA==",
      "iv": "mGwzrtNLEio3iXCx",
      "data": "DUpPmKZS14Ilzs22YZQEkYIS/2wh+sLX6iKRDvTFG6nOPa678oby0etq/32CuGSjtTIPAYLgno47qhB6yTpcEm/dA5nq9JCrBuOpLlGlX8vQEwzQ8221F5n2QSavPUbI6RyTUS+SUgOMcbMimMX7ePB6xlldrNdhrALgDwKyAM8y3xZdwNWotJGaKjobpuHXEoqIONCKAoRxmyuQ5MNNFkRKtP+Puuj29zuctct4Yd/2DYbjpSVWbn8okPLLwpH9gxHz"
    }
  },
  {
    "art": "test",
    "willkommen": {
      "iterations": 600000,
      "salt": "T+Pu57L4jhiJkA7tiRqb2g==",
      "iv": "PjnxVnDIg/BAaAXc",
      "data": "sCIJ4A5ELidWcCe3I0+FBKDAqjXRqVyoY7Eihe7ZMNYoW/jo5MPsxV5lqMoTE+Wy"
    },
    "final": {
      "iterations": 600000,
      "salt": "xOTU83bOWeVZsoVurIS9Iw==",
      "iv": "dR2Ij8Qk13uVOR3L",
      "data": "Fua3AmiyMsiFXwmFR2V08FmZ9vLkQx0NuEjiC10XRyzu75PlKCsrwlhMW6APlKj6U1Gg+84llq7ARS/+63KAd0sWTAA/tysOGxfpF9aciaZEhPM/n6b2+WasLRvxhyDG2nCVeaopFsyq0x62jwcnneKXKTeq6No+2kiMbiKC4WyLAgdxp5CPrSo="
    }
  }
];

export const WILLKOMMEN = EINTRAEGE.map((e) => e.willkommen);
export const FINAL = EINTRAEGE.map((e) => e.final);
