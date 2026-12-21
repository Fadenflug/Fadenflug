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
      "salt": "AFpuyWLMdpqY30rlKNeX0Q==",
      "iv": "SnwNblv/HCSlcj+L",
      "data": "eFrR6UUt98v62OoAis0R4plERT/uffS2n73E/majh0/l773eWsJvM23TCD4="
    },
    "final": {
      "iterations": 600000,
      "salt": "jdcjjzuErl/GpEdSu9gxJA==",
      "iv": "7DfA82mg7ra/igDi",
      "data": "FBZ2iPAcVfSGGQ09AuVy0FfxZ4yd0BU4CQQ/aFwZIYqLR6YVXtI78KWz4mR4yuoLw8uo8WmhRBZMwigg8MG7SqTRL/3xflDqnFqxj+zvSKdjgxixBapLa2xqx3KsLTBmD8DBvFK9YJZNINB/u0BRioiHVm1cEgsGKp513ghe"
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
