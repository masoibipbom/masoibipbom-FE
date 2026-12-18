import { CUTSCENE_IDS, cutsceneUrl } from '../cutscene/cutscenes'
import { ROLE_NAMES } from '../game/labels'
import type { RoleView } from '../protocol/generated/RoleView'
import { CHARACTER_MODELS, characterUrl } from '../scene/characters'
import { type CardFace, cardArtUrl } from '../scene/role-card'
import {
  FOREST_MODELS,
  forestModelUrl,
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
  '/models/characters/Textures/colormap.png',
  '/ui/divider.png',
  '/ui/wood.png',
  '/ui/iron-frame.png',
  '/ui/stone.png',
  '/ui/moss-wide.png',
  '/ui/moss-small.png',
]

export const ROOM_LOADING_IMAGES: readonly string[] = [1, 2, 3, 4].map(
  (index) => `/ui/loading-room-${index}.webp`,
)

const START_FILES = [
  '/intro-title.webp',
  '/ui/night-backdrop.webp',
  '/ui/night-panel.webp',
  '/ui/room-panel.webp',
  '/ui/menu-button.webp',
  '/ui/icon-button.webp',
]

export function startAssets(): readonly Asset[] {
  return [{ kind: 'fonts' }, ...START_FILES.map((url) => ({ kind: 'file' as const, url }))]
}

export function roomAssets(): readonly Asset[] {
  const files = [
    ...VILLAGE_MODELS.map(villageModelUrl),
    ...FOREST_MODELS.map(forestModelUrl),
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
