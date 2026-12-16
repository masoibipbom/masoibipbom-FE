import { forestProps, nearRiver } from './forest-layout'
import { type Prop, villageExtras, villageProps } from './layout'
import { nearPath, villagePath } from './village-path'

const VILLAGE_SEED = 20261214
const VILLAGE_COUNTS = { houses: 8, trees: 22, rocks: 2, lanterns: 4 }
const FOREST_SEED = 20261215
const RIVER_TREE_MARGIN = 1.2
const PATH_PROP_MARGIN = 0.4

const allProps: readonly Prop[] = [
  ...villageProps(VILLAGE_SEED, VILLAGE_COUNTS),
  ...villageExtras(VILLAGE_COUNTS.houses),
]

export const VILLAGE_PATH = villagePath(allProps)

export const VILLAGE_LAYOUT: readonly Prop[] = allProps.filter((prop) => {
  if (prop.kind === 'tree') {
    return !nearRiver(prop.x, prop.z, RIVER_TREE_MARGIN)
  }
  return prop.kind !== 'rock' || !nearPath(VILLAGE_PATH, prop.x, prop.z, PATH_PROP_MARGIN)
})

export const FOREST_LAYOUT = forestProps(FOREST_SEED, VILLAGE_LAYOUT).filter(
  (prop) => prop.castShadow || !nearPath(VILLAGE_PATH, prop.x, prop.z, PATH_PROP_MARGIN),
)
