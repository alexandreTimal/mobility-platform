# Plan : fiches universités complètes (#12)

Issue : [#12](https://github.com/alexandreTimal/mobility-platform/issues/12), branche `data/12-fiches-universites-completes`.
Point de départ : les 100 universités de `data/raw/*.json` (#9), qui ont déjà leur identité, leurs coordonnées GPS, leur classement THE 2027 et leurs filières d'ingénierie, toutes sourcées. Les colonnes de la fiche existent en base (`destinations`) et valent `null` ([dictionnaire](../technique/modele-donnees.md#destinations)).

## 1. Décisions

| Sujet | Décision |
|---|---|
| Coût de la vie | **Sources officielles uniquement** (révisé après le pilote Océanie, 21/12) : le budget publié par l'université (colocation, milieu des fourchettes) ; à défaut, le minimum annuel exigé pour le visa étudiant par le gouvernement du pays ; à défaut, `null` avec la raison dans `notes`. Numbeo et Expatistan sont écartés : leurs conditions interdisent la collecte automatisée. |
| Langues d'enseignement | **Réelles et sourcées** (site de l'université : langue des cours ouverts aux étudiants en échange). Le dictionnaire de données passe ce champ de « Fictif » à « Réel ». |
| Descriptif | **80 à 120 mots en français**, rédigés par nous : l'université, ses points forts en ingénierie, la ville et la vie étudiante. Au moins une source, deux de préférence (site officiel et Wikipédia ou office du tourisme). Aucune phrase copiée. |
| Conditions d'accès et infos pratiques | **Fictives**, calculées par une règle déterministe à partir du classement (§3). |
| Méthode | **6 lots par continent**, comme pour #9 : collecte, contrôle automatique, relecture des cas douteux, un commit par lot. |

## 2. Format ajouté à chaque entrée de `data/raw`

```jsonc
{
  // … champs existants (#9) …
  "description": "Fondé en 1907, Imperial College London …",      // 80-120 mots, FR
  "teaching_languages": ["en"],                                   // ISO 639-1, langue principale d'abord
  "cost_of_living": {
    "housing_eur": 1150, "food_eur": 350, "transport_eur": 120,
    "total_monthly_eur": 1800,                 // total déclaré par la source (peut inclure d'autres postes)
    "original": { "currency": "GBP", "total_monthly": 1550 },
    "fx_rate": { "rate": 1.16, "date": "2026-12-01", "source": "https://www.ecb.europa.eu/…" },
    "source": "https://www.imperial.ac.uk/…/cost-of-living/",
    "source_type": "university",               // university | national | aggregator
    "retrieved_on": "2026-12-22"
  },
  "sources": {
    // … existantes …
    "description": ["https://…", "https://…"],
    "teaching_languages": "https://…"
  }
}
```

Points de format :
- Montants mensuels en euros arrondis à l'unité. Conversion au **taux de référence BCE** à une date unique pour tout le jeu (le 1er décembre 2026), notée dans `fx_rate`.
- Une source qui ne donne qu'un budget annuel ou par semestre est ramenée au mois. La règle de calcul est consignée dans `notes`.
- Un poste absent de la source vaut `null` : on ne l'invente pas.
- Le jsonb `cost_of_living` s'enrichit de `original`, `fx_rate`, `source_type` et `retrieved_on`. Le dictionnaire et le validateur Zod sont mis à jour en conséquence.

## 3. Règle des champs fictifs

Déterministe, versionnée et testée : une fonction pure dans `packages/generator` (à côté de `prestige`), appelée par une commande `pnpm data:fiches` qui écrit les valeurs dans `data/raw`. Les valeurs dépendent du rang THE, calculé comme dans le générateur d'étudiants (`parseRank`) : le milieu pour une tranche (`401-450` donne 425,5), 1 500 pour une université non classée (reporter).

| Palier | Rang | Nombre | Places | GPA min | Anglais min |
|---|---|---|---|---|---|
| A | ≤ 100 | 16 | 2 à 4 | 3,4 | C1 |
| B | 101 à 300 | 21 | 5 à 7 | 3,0 | B2 |
| C | 301 à 800 | 27 | 8 à 11 | 2,6 | B2 |
| D | 801 et plus, ou non classée | 36 | 12 à 14 | 2,2 | B1 |

Les seuils sont calés sur la cohorte de référence (`pnpm data:students`, graine par défaut), dont le GPA médian est de 2,94 et le 10e centile de 2,26. Les seuils sont atteints par 17 % des étudiants pour le palier A, 45 % pour le B, 74 % pour le C et 93 % pour le D. Avec un seuil de 2,7 pour le palier D, un tiers des étudiants n'aurait été admissible **nulle part**. Pour l'anglais (TOEIC ou IELTS convertis en CECRL), la cohorte compte 19 % de C1, 44 % de B2, 36 % de B1 et 1 % de A2.

- La variation à l'intérieur d'un palier (places) vient d'un hash de l'`id` : le résultat est reproductible et ne dépend pas de l'ordre des entrées.
- Exigence d'anglais : un cran de moins (sans descendre sous B1) quand l'anglais n'est pas une langue d'enseignement. L'étudiant doit alors surtout suivre les cours dans la langue locale.
- Les intervalles de places ne se chevauchent pas d'un palier à l'autre, pour garantir la monotonie.
- **Total des places visé : 850 à 950** (888 avec la règle actuelle) pour 1 000 étudiants. Il reste ainsi des étudiants non affectés, ce qui rend la métrique « % non-affectés » parlante. On recale le barème si le total sort de cette fourchette.
- `duration_months` et `period` : un semestre (5 mois, S1 ou S2 selon un hash) par défaut ; une année (10 mois) pour une partie du palier D, afin de couvrir les trois valeurs.
- `tuition_fees_eur` : 0 partout. Dans un accord d'échange, l'étudiant reste inscrit dans son école et ne paie pas de frais à l'université d'accueil ; la fiche affiche « exonéré ».
- Tests : déterminisme, monotonie (un meilleur rang ne donne jamais plus de places ni des seuils plus bas), total des places dans la fourchette, et part des étudiants de la cohorte de référence admissibles dans au moins une destination ≥ 90 %.

## 4. Lots et ordre

| Ordre | Lot | Universités | Pourquoi cet ordre |
|---|---|---|---|
| 1 | Océanie | 6 | **Pilote** : valider le format, le prompt de collecte et le contrôle sur un petit lot |
| 2 | Amérique du Nord | 14 | Pages « cost of attendance » très standardisées |
| 3 | Europe | 40 | Le plus gros lot, sources nationales disponibles (Campus France, DAAD…) |
| 4 | Asie | 20 | Sites plus hétérogènes |
| 5 | Amérique du Sud | 10 | Sites souvent en espagnol ou en portugais |
| 6 | Afrique | 10 | Sources de coût de la vie les plus rares, donc plus de recours aux agrégateurs |

Avant les lots, en une seule fois :
1. Le mapping du seed (`seed-data.ts`) pour tous les nouveaux champs (`null` s'ils sont absents), afin que chaque lot commité apparaisse tout de suite dans l'API.
2. Le validateur Zod, avec des nouveaux champs **facultatifs** pendant la collecte (sinon le test, qui lit le vrai `data/raw`, casserait la CI dès le premier lot). Ils deviennent obligatoires avec le dernier lot.
3. Les champs fictifs (§3), qui ne dépendent que du classement.

Déroulé d'un lot :
1. Collecte par des sous-agents (un pour 5 à 7 universités), qui reçoivent des consignes strictes : URL réelles uniquement, aucune valeur sans source, signaler un doute plutôt qu'inventer.
2. Contrôle automatique : schéma, URL vivantes, longueur du descriptif, total ≈ somme des postes (écart de plus de 40 % signalé), montant plausible pour le pays, aucune mention interdite, pas de recopie (recouvrement de texte avec la source).
3. Relecture humaine des cas signalés, et d'un échantillon d'au moins 20 % du lot vérifié sur la source.
4. Commit du lot (`feat(data): complète les fiches <continent> (#12)`).

## 5. À aligner avec l'API (#14, PR #73) avant de lancer

La PR #73 de Pierre-Alain lit déjà ces colonnes, et deux de ses hypothèses diffèrent de ce plan :
- **`teaching_languages`** : la PR attend des noms en français (`["Français", "Anglais"]`) et compare le filtre `language` en minuscules. Le plan propose des codes ISO 639-1 (`["fr", "en"]`), plus robustes, avec un libellé produit à l'affichage. Il faut choisir un des deux formats.
- **`cost_of_living`** : le type `CostOfLivingRow` de la PR déclare les quatre montants comme `number` (jamais `null`), et le mapping ne garde que `source`. Le plan autorise `null` pour un poste absent de la source et ajoute `original`, `fx_rate`, `source_type` et `retrieved_on`. Il faut soit adapter le type de l'API, soit compléter chaque poste manquant par une seconde source.

## 6. Livrables de #12

- [ ] `data/raw/*.json` : les 100 fiches complètes.
- [ ] `packages/generator` : règle des champs fictifs et ses tests, commande `pnpm data:fiches`.
- [ ] `packages/db/src/destinations.ts` : validateur Zod étendu (nouveaux champs requis) et test.
- [ ] `packages/db/src/seed-data.ts` : mapping des nouveaux champs vers les colonnes.
- [ ] `docs/technique/modele-donnees.md` : `teaching_languages` passe en réel, format de `cost_of_living` mis à jour, mentions « avant #12 » retirées.
- [ ] `data/README.md` et `docs/donnees/collecte-destinations.md` : méthode, sources du coût de la vie et règle des champs fictifs.
- [ ] README (section usage de l'IA) et `CHANGELOG.md`.

Hors périmètre : les photos (#13).

## 7. Corrections faites avant de commencer (21/12/2026)

- Universiti Malaya : la source des programmes renvoyait une 404 et pointe désormais vers `engine.um.edu.my/undergraduate`.
- Uniandes : la source n'est plus Wikipédia ES mais la page officielle des licences de la faculté d'ingénierie, et la liste des programmes a été complétée.
- Une vérification complète des 619 URL ne relève aucun autre lien mort. Les échecs restants viennent de sites qui bloquent les robots (403) ou dont le certificat TLS est mal configuré, et ils s'ouvrent dans un navigateur.
