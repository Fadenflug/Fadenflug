// Automatisch erzeugt von tools/verschluesseln.mjs – nicht von Hand ändern.
// Jeder Eintrag ist für sich verschlüsselt (eigenes Salt, eigener IV):
//   willkommen: Schlüssel nur aus dem Kartenwort
//   final:      Schlüssel aus den Codewörtern (config.js) plus Kartenwort
// „echt“ ist das richtige Versteck, „test“ der Platzhalter (TEST).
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
      "salt": "BEMeokfuUMAT94a9cF5opQ==",
      "iv": "qKlpjjXPht0xgCuA",
      "data": "IO52ZzQP+G4JyES564QzuUodFo43dhahS2cZ4lHHdlz6E1YMPhmSmf70Ygp4CvF4"
    },
    "final": {
      "iterations": 600000,
      "salt": "j3qBPfdZ6BEwDoIKnhm5Cw==",
      "iv": "3Mr48xf6dd+5yqeJ",
      "data": "C5tIossV28LzlnnheGbDn6paNnDOEK/q0M+CuysGrjsWfEAkg0QY/gWzLLhmQNxGyvJl1Ay0fo9eCEaBrOoNjTyOKRJi7Hl60lluqkRNDmgo+tOFx4U2qCi1ZouKrPRAqEaR9WlS8uremKubS6Yl+XxUWsGASarD4BFriJ32xYFEQbZua2/22vE="
    }
  }
];

export const WILLKOMMEN = EINTRAEGE.map((e) => e.willkommen);
export const FINAL = EINTRAEGE.map((e) => e.final);
