# Gilded Rose — kata de refactoring en TypeScript

Implémentation TypeScript de l'exercice [Gilded Rose](https://github.com/emilybache/GildedRose-Refactoring-Kata),
menée comme un **refactoring à comportement constant** : les règles métier n'ont pas été modifiées
et la classe `Item` est restée intacte, comme l'exige le kata.

## Prérequis

- Node.js 18 ou plus récent

## Installation

```sh
npm install
```

## Lancer les tests

```sh
npm test
```

Mode surveillance :

```sh
npm run test:watch
```

La suite contient **24 tests** :

- des **tests de caractérisation** qui figent le comportement existant, qu'il soit correct ou non
  (article normal, Aged Brie, Sulfuras, Backstage passes, seuils 10/5 jours, péremption, bornes 0/50,
  article inconnu, Conjured) ;
- un **golden master** de 30 jours (`test/fixtures/golden-master-30-days.txt`) généré depuis
  l'implémentation d'origine, qui garantit qu'aucune sortie observable ne change.

Jest est l'unique lanceur de tests : les variantes Mocha, Vitest et Approvals fournies par le kata
ont été retirées pour éviter de maintenir trois fois les mêmes tests.

## Déroulé du travail

```
chore: import the TypeScript Gilded Rose kata
test:  characterize legacy Gilded Rose behaviour
refactor: extract per-item update rules
```

1. **Tests d'abord** : le comportement d'origine est figé, y compris ses défauts.
2. **Refactoring** : `GildedRose.updateQuality` délègue maintenant à une petite classe par type
   d'article, sans changer une seule valeur produite.
3. Chaque étape a été validée avec les tests au vert. Les tests ont aussi été vérifiés par mutation :
   casser volontairement une règle fait échouer la suite.

## Organisation du code

```
app/
├── gilded-rose.ts            point d'entrée, itère sur les articles
├── item-updater.ts           interface commune aux règles
├── normal-item-updater.ts    article normal (et tout nom inconnu)
├── aged-brie-updater.ts      Aged Brie
├── backstage-pass-updater.ts Backstage passes
├── sulfuras-updater.ts       Sulfuras (légendaire, jamais modifié)
├── item-updater-factory.ts   choisit la règle selon le nom
├── item-quality.ts           bornes de qualité 0..50
├── item-names.ts             noms des articles
└── item.ts                   classe Item fournie par le kata, non modifiée
```

## Comportement figé, non corrigé

Le but de l'exercice étant le refactoring, les défauts du code d'origine sont conservés :

- les articles **Conjured** ne sont pas implémentés : ils se dégradent comme un article normal ;
- **Sulfuras** ne voit jamais sa qualité ni sa date de péremption changer, et sa qualité n'est pas
  plafonnée à 50.

## Fixture de 30 jours

```sh
npx ts-node test/golden-master-text-test.ts 10
```
