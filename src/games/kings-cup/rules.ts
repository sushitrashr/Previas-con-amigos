import type { Rank } from '../../engine/deck';

export type RuleCategory = 'group' | 'pick' | 'reflex' | 'active' | 'king';

export interface KingsCupRule {
  readonly rank: Rank;
  readonly title: string;
  readonly tag: string;
  readonly category: RuleCategory;
  readonly description: string;
  readonly tip?: string;
}

export const KINGS_CUP_RULES: Readonly<Record<Rank, KingsCupRule>> = {
  A: {
    rank: 'A',
    title: 'Cascada',
    tag: 'Grupal',
    category: 'group',
    description:
      'Todos empiezan a tomar al mismo tiempo. Nadie puede parar hasta que deje de tomar la persona a su derecha.',
    tip: 'Empieza y corta primero quien sacó el As.',
  },
  '2': {
    rank: '2',
    title: 'Tú tomas',
    tag: 'Elige a alguien',
    category: 'pick',
    description: 'Señala a cualquier persona de la mesa para que tome un trago.',
  },
  '3': {
    rank: '3',
    title: 'Yo tomo',
    tag: 'Te toca',
    category: 'pick',
    description: 'Mala suerte: te toca tomar un trago a ti ahora mismo.',
  },
  '4': {
    rank: '4',
    title: 'Suelo',
    tag: 'Reflejos',
    category: 'reflex',
    description: '¡Todos tocan el suelo con la mano! La última persona en lograrlo toma un trago.',
  },
  '5': {
    rank: '5',
    title: 'Chicos',
    tag: 'Grupal',
    category: 'group',
    description: 'Todos los chicos de la mesa levantan el vaso y toman un trago.',
  },
  '6': {
    rank: '6',
    title: 'Chicas',
    tag: 'Grupal',
    category: 'group',
    description: 'Todas las chicas de la mesa levantan el vaso y toman un trago.',
  },
  '7': {
    rank: '7',
    title: 'Cielo',
    tag: 'Reflejos',
    category: 'reflex',
    description: '¡Manos arriba apuntando al cielo! La última persona en levantar la mano toma.',
  },
  '8': {
    rank: '8',
    title: 'Compañero',
    tag: 'Efecto activo',
    category: 'active',
    description:
      'Elige a un compañero de trago. Cada vez que tú tomes, esa persona también toma (y viceversa).',
    tip: 'El vínculo se mantiene hasta que salga otro 8.',
  },
  '9': {
    rank: '9',
    title: 'Rima',
    tag: 'Palabra rápida',
    category: 'group',
    description:
      'Di una palabra. En sentido horario todos deben decir una palabra que rime. Quien repita o dude, toma.',
  },
  '10': {
    rank: '10',
    title: 'Categorías',
    tag: 'Ronda rápida',
    category: 'group',
    description:
      'Elige una categoría (marcas de cerveza, países, series...). Por turnos nombran una; quien falle o repita, toma.',
  },
  J: {
    rank: 'J',
    title: 'Crea una regla',
    tag: 'Nueva regla',
    category: 'active',
    description:
      'Inventa una regla para toda la partida (ej. "prohibido decir sí" o "tomar con la izquierda"). Quien la rompa, toma.',
    tip: 'Guárdala abajo para que nadie se olvide.',
  },
  Q: {
    rank: 'Q',
    title: 'Maestro de Preguntas',
    tag: 'Efecto activo',
    category: 'active',
    description:
      'Eres el Maestro de Preguntas hasta que salga otra Q. Si alguien responde una pregunta tuya, toma un trago.',
    tip: 'Solo te salvas respondiendo con otra pregunta.',
  },
  K: {
    rank: 'K',
    title: 'Copa del Rey',
    tag: 'Copa del Rey',
    category: 'king',
    description:
      'Sirve un poco de tu bebida en la copa central. ¡Quien saque el 4º Rey se la toma completa!',
  },
};

export const ORDERED_RANKS: readonly Rank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
] as const;

export function getKingSpecificText(kingsDrawn: number): {
  readonly headline: string;
  readonly body: string;
  readonly isFinalKing: boolean;
} {
  if (kingsDrawn >= 4) {
    return {
      headline: '¡4º Y ÚLTIMO REY!',
      body: '¡Llegó el momento! Te toca tomar TODA la Copa del Rey del centro.',
      isFinalKing: true,
    };
  }
  if (kingsDrawn === 3) {
    return {
      headline: '3er Rey · ¡Último aviso!',
      body: 'Sirve un buen chorro en la copa central. ¡El próximo Rey se la toma entera!',
      isFinalKing: false,
    };
  }
  if (kingsDrawn === 2) {
    return {
      headline: '2º Rey · Se llena la copa',
      body: 'Sirve un poco de tu bebida en la copa del centro. Quedan 2 Reyes en la baraja.',
      isFinalKing: false,
    };
  }
  return {
    headline: '1er Rey · Inaugura la copa',
    body: 'Sirve un poco de tu bebida en la copa del centro. Quedan 3 Reyes en la baraja.',
    isFinalKing: false,
  };
}
