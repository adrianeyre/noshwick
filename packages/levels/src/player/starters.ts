import airport from '../../starters/airport.json' with { type: 'json' };
import ancientEgypt from '../../starters/ancient-egypt.json' with { type: 'json' };
import arctic from '../../starters/arctic.json' with { type: 'json' };
import beach from '../../starters/beach.json' with { type: 'json' };
import bedroom from '../../starters/bedroom.json' with { type: 'json' };
import buildingSite from '../../starters/building-site.json' with { type: 'json' };
import city from '../../starters/city.json' with { type: 'json' };
import coralReef from '../../starters/coral-reef.json' with { type: 'json' };
import farmyard from '../../starters/farmyard.json' with { type: 'json' };
import garden from '../../starters/garden.json' with { type: 'json' };
import harbour from '../../starters/harbour.json' with { type: 'json' };
import hauntedHouse from '../../starters/haunted-house.json' with { type: 'json' };
import kitchen from '../../starters/kitchen.json' with { type: 'json' };
import robotFactory from '../../starters/robot-factory.json' with { type: 'json' };
import school from '../../starters/school.json' with { type: 'json' };
import stoneAgeCamp from '../../starters/stone-age-camp.json' with { type: 'json' };
import supermarket from '../../starters/supermarket.json' with { type: 'json' };
import sushiBar from '../../starters/sushi-bar.json' with { type: 'json' };
import type { PlayerLevel } from './format.ts';

/** The Level that a player can begin with in each World, instead of an empty floor. The Bot has beaten them all. */
export const STARTERS = {
  city,
  farmyard,
  school,
  supermarket,
  kitchen,
  bedroom,
  garden,
  'building site': buildingSite,
  airport,
  harbour,
  'sushi bar': sushiBar,
  arctic,
  'coral reef': coralReef,
  beach,
  'ancient egypt': ancientEgypt,
  'stone age camp': stoneAgeCamp,
  'robot factory': robotFactory,
  'haunted house': hauntedHouse,
} as unknown as Readonly<Record<string, PlayerLevel>>;
