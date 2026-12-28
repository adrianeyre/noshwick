/** What stands in for a World in the pictures of the interface: three of its objects, each larger than the last, and its ground. */
export interface Scene {
  readonly small: string;
  readonly middle: string;
  readonly large: string;
  /** The two shades of the ground. */
  readonly ground: readonly [string, string];
}

const GRASS = ['#a3d982', '#8fcb6b'] as const;

/** By the name of the World's folder. */
export const SCENES: Readonly<Record<string, Scene>> = {
  city: { small: 'parcel', middle: 'taxi', large: 'bakery', ground: ['#efe6d2', '#e6dbc3'] },
  farmyard: { small: 'chicken', middle: 'sheep', large: 'barn', ground: GRASS },
  school: { small: 'football', middle: 'school desk', large: 'school bus', ground: GRASS },
  supermarket: { small: 'watermelon', middle: 'trolley', large: 'delivery lorry', ground: ['#ece6da', '#e2dacb'] },
  kitchen: { small: 'teapot', middle: 'kitchen chair', large: 'fridge', ground: ['#eef4ee', '#d3e8e2'] },
  bedroom: { small: 'teddy bear', middle: 'armchair', large: 'wardrobe', ground: ['#ecd3a8', '#e3c694'] },
  garden: { small: 'garden gnome', middle: 'wheelbarrow', large: 'shed', ground: GRASS },
  'building-site': { small: 'hard hat', middle: 'cement mixer', large: 'digger', ground: ['#f0d9ae', '#e7cc9a'] },
  airport: { small: 'suitcase', middle: 'baggage tug', large: 'aeroplane', ground: ['#dfe3e6', '#d1d7dc'] },
  harbour: { small: 'barrel', middle: 'motorboat', large: 'cargo ship', ground: ['#7fd0e0', '#6cc3d6'] },
  'sushi-bar': { small: 'salmon nigiri', middle: 'bonsai', large: 'sushi boat', ground: ['#f4f1ea', '#dcebe5'] },
  arctic: { small: 'puffin', middle: 'walrus', large: 'iceberg', ground: ['#eaf5fb', '#d8ebf5'] },
  'coral-reef': { small: 'clownfish', middle: 'sea turtle', large: 'shipwreck', ground: ['#a9e6d9', '#95dbcd'] },
  beach: { small: 'beach ball', middle: 'sandcastle', large: 'headland lighthouse', ground: ['#f7dfae', '#f0d39b'] },
  'ancient-egypt': { small: 'clay jar', middle: 'donkey', large: 'pyramid', ground: ['#f0dcae', '#e7cf9a'] },
  'stone-age-camp': { small: 'berry basket', middle: 'wolf', large: 'mammoth', ground: GRASS },
  'robot-factory': { small: 'robot head', middle: 'robot dog', large: 'giant robot', ground: ['#d6dfe8', '#c7d3de'] },
  'haunted-house': { small: 'pumpkin lantern', middle: 'cauldron', large: 'haunted mansion', ground: GRASS },
};

/** The achievements that stand in the picture above all of them, by the kind of their models. */
export const AWARDS = ['achievement first bite', 'achievement giant appetite', 'achievement star struck'] as const;

/** Every kind of object that has a picture in the folder "objects". */
export const PICTURED: readonly string[] = [...new Set(Object.values(SCENES).flatMap(({ small, middle, large }) => [small, middle, large])), ...AWARDS];
