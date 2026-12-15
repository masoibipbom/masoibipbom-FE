import { CUTSCENE_IDS, cutsceneUrl } from '../cutscene/cutscenes'
import { ROLE_NAMES } from '../game/labels'
import type { RoleView } from '../protocol/generated/RoleView'
import { CHARACTER_MODELS, characterUrl } from '../scene/characters'
import { type CardFace, cardArtUrl } from '../scene/role-card'
import {
  FOREST_MODELS,
  forestModelUrl,
  MOUNTAIN_MODELS,
  mountainModelUrl,
  VILLAGE_MODELS,
  villageModelUrl,
} from '../scene/village-models'

export type Asset =
  | { readonly kind: 'fonts' }
  | { readonly kind: 'file'; readonly url: string }
  | { readonly kind: 'video'; readonly url: string }

const ROLES: readonly RoleView[] = Object.keys(ROLE_NAMES).filter(
  (key): key is RoleView => key in ROLE_NAMES,
)

export const CARD_FACES: readonly CardFace[] = ['back', ...ROLES]

const TEXTURES = [
  '/models/town/Textures/colormap.png',
  '/models/forest/Textures/colormap.png',
  '/models/platformer/Textures/colormap.png',
  '/models/characters/Textures/colormap.png',
  '/ui/panel-border.png',
  '/ui/divider.png',
]

export function roomAssets(): readonly Asset[] {
  const files = [
    ...VILLAGE_MODELS.map(villageModelUrl),
    ...FOREST_MODELS.map(forestModelUrl),
    ...MOUNTAIN_MODELS.map(mountainModelUrl),
    ...CHARACTER_MODELS.map(characterUrl),
    ...TEXTURES,
    ...CARD_FACES.map(cardArtUrl),
  ]
  return [
    { kind: 'fonts' },
    ...files.map((url) => ({ kind: 'file' as const, url })),
    ...CUTSCENE_IDS.map((id) => ({ kind: 'video' as const, url: cutsceneUrl(id) })),
  ]
}
