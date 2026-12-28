import type { Recipe } from './recipe.ts';
import { AIRPORT } from './worlds/airport.ts';
import { ANCIENT_EGYPT } from './worlds/ancient-egypt.ts';
import { ARCTIC } from './worlds/arctic.ts';
import { BEACH } from './worlds/beach.ts';
import { BEDROOM } from './worlds/bedroom.ts';
import { BUILDING_SITE } from './worlds/building-site.ts';
import { CITY } from './worlds/city.ts';
import { CORAL_REEF } from './worlds/coral-reef.ts';
import { FARMYARD } from './worlds/farmyard.ts';
import { GARDEN } from './worlds/garden.ts';
import { HARBOUR } from './worlds/harbour.ts';
import { HAUNTED_HOUSE } from './worlds/haunted-house.ts';
import { KITCHEN } from './worlds/kitchen.ts';
import { ROBOT_FACTORY } from './worlds/robot-factory.ts';
import { SCHOOL } from './worlds/school.ts';
import { STONE_AGE_CAMP } from './worlds/stone-age-camp.ts';
import { SUPERMARKET } from './worlds/supermarket.ts';
import { SUSHI_BAR } from './worlds/sushi-bar.ts';

/** The Worlds that have patterns, which are all that are built, in the order of the Map. */
export const RECIPES: readonly Recipe[] = [
  CITY, FARMYARD, SCHOOL, SUPERMARKET, KITCHEN, BEDROOM, GARDEN, BUILDING_SITE, AIRPORT, HARBOUR,
  SUSHI_BAR, ARCTIC, CORAL_REEF, BEACH, ANCIENT_EGYPT, STONE_AGE_CAMP, ROBOT_FACTORY, HAUNTED_HOUSE,
];
