import type { ChecklistCategoryDef } from '@/types/checklist'

export const CHECKLIST_CATEGORIES: readonly ChecklistCategoryDef[] = [
  {
    id: 'hotel',
    title: 'Hotel',
    items: [
      { id: 'hotel-smoke-detector', label: 'Smoke detector' },
      { id: 'hotel-clock', label: 'Clock' },
      { id: 'hotel-tv-box', label: 'TV box' },
      { id: 'hotel-mirror', label: 'Mirror' },
      { id: 'hotel-picture-frame', label: 'Picture frame' },
      { id: 'hotel-lamp', label: 'Lamp' },
      { id: 'hotel-power-adapter', label: 'Power adapter' },
      { id: 'hotel-curtain', label: 'Curtain' },
    ],
  },
  {
    id: 'bedroom',
    title: 'Bedroom',
    items: [
      { id: 'bedroom-smoke-detector', label: 'Smoke detector' },
      { id: 'bedroom-clock', label: 'Clock' },
      { id: 'bedroom-picture-frame', label: 'Picture frame' },
      { id: 'bedroom-lamp', label: 'Lamp' },
      { id: 'bedroom-mirror', label: 'Mirror' },
      { id: 'bedroom-power-adapter', label: 'Power adapter' },
      { id: 'bedroom-curtain', label: 'Curtain' },
      { id: 'bedroom-bookshelf', label: 'Bookshelf' },
    ],
  },
  {
    id: 'bathroom',
    title: 'Bathroom',
    items: [
      { id: 'bathroom-smoke-detector', label: 'Smoke detector' },
      { id: 'bathroom-mirror', label: 'Mirror' },
      { id: 'bathroom-power-adapter', label: 'Power adapter' },
      { id: 'bathroom-air-purifier', label: 'Air purifier' },
    ],
  },
  {
    id: 'living-room',
    title: 'Living Room',
    items: [
      { id: 'living-room-router', label: 'Router' },
      { id: 'living-room-tv-box', label: 'TV box' },
      { id: 'living-room-picture-frame', label: 'Picture frame' },
      { id: 'living-room-plant', label: 'Plant' },
      { id: 'living-room-air-purifier', label: 'Air purifier' },
      { id: 'living-room-lamp', label: 'Lamp' },
      { id: 'living-room-bookshelf', label: 'Bookshelf' },
      { id: 'living-room-curtain', label: 'Curtain' },
      { id: 'living-room-smoke-detector', label: 'Smoke detector' },
    ],
  },
  {
    id: 'office',
    title: 'Office',
    items: [
      { id: 'office-router', label: 'Router' },
      { id: 'office-power-adapter', label: 'Power adapter' },
      { id: 'office-smoke-detector', label: 'Smoke detector' },
      { id: 'office-plant', label: 'Plant' },
      { id: 'office-bookshelf', label: 'Bookshelf' },
      { id: 'office-lamp', label: 'Lamp' },
      { id: 'office-picture-frame', label: 'Picture frame' },
    ],
  },
]
