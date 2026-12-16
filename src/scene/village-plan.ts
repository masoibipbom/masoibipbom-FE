import { forestProps, nearRiver } from './forest-layout'
import { nearHerd } from './herd'
import { type Prop, villageExtras, villageProps } from './layout'
import { nearRoads, villageRoads, walkingRoute } from './village-path'
import { atGate, GATE_ROADS, GATE_TURN_BACK, nearWall } from './village-wall'

const VILLAGE_SEED = 20261214
const VILLAGE_COUNTS = { houses: 8, trees: 22, rocks: 2, lanterns: 4 }
const FOREST_SEED = 20261215
const RIVER_TREE_MARGIN = 1.2
const PATH_PROP_MARGIN = 0.8
const TREE_MARGIN = 0.7
const HOUSE_CLEARANCE = 2.2
const WALL_CLEARANCE = 1.2
const HERD_CLEARANCE = 1.5

const allProps: readonly Prop[] = [
  ...villageProps(VILLAGE_SEED, VILLAGE_COUNTS),
  ...villageExtras(VILLAGE_COUNTS.houses),
]

const houses = allProps.filter((prop) => prop.kind === 'house')

export const VILLAGE_ROADS = villageRoads(allProps, GATE_ROADS)

export const WALKING_ROUTE = walkingRoute(VILLAGE_ROADS, atGate(0, -GATE_TURN_BACK))

export const VILLAGE_LAYOUT: readonly Prop[] = allProps.filter((prop) => {
  if (prop.kind === 'tree') {
    return (
      !nearRiver(prop.x, prop.z, RIVER_TREE_MARGIN) &&
      !nearWall(prop.x, prop.z, WALL_CLEARANCE) &&
      !nearRoads(VILLAGE_ROADS, prop.x, prop.z, TREE_MARGIN) &&
      houses.every((house) => Math.hypot(house.x - prop.x, house.z - prop.z) > HOUSE_CLEARANCE)
    )
  }
  return prop.kind !== 'rock' || !nearRoads(VILLAGE_ROADS, prop.x, prop.z, PATH_PROP_MARGIN)
})

export const FOREST_LAYOUT = forestProps(FOREST_SEED, VILLAGE_LAYOUT).filter(
  (prop) =>
    !nearRoads(VILLAGE_ROADS, prop.x, prop.z, PATH_PROP_MARGIN) &&
    !nearWall(prop.x, prop.z, WALL_CLEARANCE) &&
    !nearHerd(prop.x, prop.z, HERD_CLEARANCE),
)
