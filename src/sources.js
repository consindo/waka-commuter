import sa22023 from '../static/shapes/sa2-2023-optimized.json?url'
import sa22023small from '../static/shapes/sa2-2023-small-optimized.json?url'
import sa32023 from '../static/shapes/sa3-2023-optimized.json?url'
import sa32023small from '../static/shapes/sa3-2023-small-optimized.json?url'

const useSa1 = window.location.search.includes('mode=sa1')
const useSa3 = window.location.search.includes('mode=sa3')
const useTa = window.location.search.includes('mode=ta')

const origins = [
  'home',
  'work',
  'education',
  'leisure',
  'shop',
  'escort',
  'business',
  'other',
]
const destinations = origins.filter((i) => i !== 'home')
const modes = ['walk', 'ride', 'car', 'bus', 'ferry', 'train', 'bike']
let times = []
for (let i = 0; i < 24; i++) {
  times.push(`${i.toString().padStart(2, '0')}:00`)
  times.push(`${i.toString().padStart(2, '0')}:30`)
}

const aklBaseSegment = origins
  .flatMap((origin) =>
    destinations.flatMap((dest) =>
      modes.flatMap((mode) =>
        times.flatMap((time) => `2023-XXX-${origin}-${dest}-${mode}-${time}`)
      )
    )
  )
  .join('|')

const sources = {
  commuterview: {
    shapeFile: useSa3 ? sa32023small : sa22023small,
    dynamicShapeFiles: [
      {
        url: useSa3 ? sa32023 : sa22023,
        bbox: [
          [161, -48],
          [186, -32],
        ],
        zoom: 6,
      },
    ],
    initialPosition: [173, -40, 5.5],
    isModeGraphsEnabled: true,
    mapAreaLabelsToggleValue: false,
    canMultiSelect: false,
    isMapAreaLabelsEnabled: 'name',
    segments: [
      '2023-workplace',
      '2023-education',
      '2018-workplace',
      '2018-education',
    ],
    detailsControls: ['Workplace', 'Education'],
    detailsSecondaryControls: ['2023', '2018', 'Comparison'],
    brandingClass: 'statsnz',
  },
  ason: {
    title: 'Ason Group Explorer',
    shapeFile: '/shapes/australia-sa2-2021-truncated.json',
    secondaryShapeFile: '/shapes/australia-dzn-2021-truncated.json',
    tertiaryShapeFile: '/shapes/australia-tz-2016-nsw.json',
    dynamicShapeFiles: [
      {
        url: '/shapes/australia-sa2-2021-nsw.json',
        bbox: [
          [141, -37.5],
          [154, -28],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2021-vic.json',
        bbox: [
          [141, -39],
          [151, -34],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2021-qld.json',
        bbox: [
          [138, -29],
          [153, -10],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2021-wa.json',
        bbox: [
          [112, -35],
          [129, -12],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2021-sa.json',
        bbox: [
          [129, -38],
          [141, -26],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2021-tas.json',
        bbox: [
          [143, -44],
          [149, -39],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2021-nt.json',
        bbox: [
          [129, -26],
          [138, -10],
        ],
        zoom: 5,
      },
    ],
    dynamicSecondaryShapeFiles: [
      {
        url: '/shapes/australia-dzn-2021-nsw.json',
        bbox: [
          [141, -37.5],
          [154, -28],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2021-vic.json',
        bbox: [
          [141, -39],
          [151, -34],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2021-qld.json',
        bbox: [
          [138, -29],
          [153, -10],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2021-wa.json',
        bbox: [
          [112, -35],
          [129, -12],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2021-sa.json',
        bbox: [
          [129, -38],
          [141, -26],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2021-tas.json',
        bbox: [
          [143, -44],
          [149, -39],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2021-nt.json',
        bbox: [
          [129, -26],
          [138, -10],
        ],
        zoom: 5,
      },
    ],
    dataset2ShapeFile: '/shapes/australia-sa2-2016-truncated.json',
    dataset2SecondaryShapeFile: '/shapes/australia-dzn-2016-truncated.json',
    dataset2DynamicShapeFiles: [
      {
        url: '/shapes/australia-sa2-2016-nsw.json',
        bbox: [
          [141, -37.5],
          [154, -28],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2016-vic.json',
        bbox: [
          [141, -39],
          [151, -34],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2016-qld.json',
        bbox: [
          [138, -29],
          [153, -10],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2016-wa.json',
        bbox: [
          [112, -35],
          [129, -12],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2016-sa.json',
        bbox: [
          [129, -38],
          [141, -26],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2016-tas.json',
        bbox: [
          [143, -44],
          [149, -39],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-sa2-2016-nt.json',
        bbox: [
          [129, -26],
          [138, -10],
        ],
        zoom: 5,
      },
    ],
    dataset2DynamicSecondaryShapeFiles: [
      {
        url: '/shapes/australia-dzn-2016-nsw.json',
        bbox: [
          [141, -37.5],
          [154, -28],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2016-vic.json',
        bbox: [
          [141, -39],
          [151, -34],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2016-qld.json',
        bbox: [
          [138, -29],
          [153, -10],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2016-wa.json',
        bbox: [
          [112, -35],
          [129, -12],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2016-sa.json',
        bbox: [
          [129, -38],
          [141, -26],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2016-tas.json',
        bbox: [
          [143, -44],
          [149, -39],
        ],
        zoom: 6,
      },
      {
        url: '/shapes/australia-dzn-2016-nt.json',
        bbox: [
          [129, -26],
          [138, -10],
        ],
        zoom: 5,
      },
    ],
    initialPosition: [133, -25, 4],
    isModeGraphsEnabled: true,
    isMapAreaLabelsEnabled: false,
    canMultiSelect: true,
    segments: ['2021-sa2', '2021-dzn', '2016-sa2', '2016-dzn'],
    detailsControls: ['SA2', 'DZN', 'TZ'],
    detailsSecondaryControls: ['2021', '2016'],
    brandingClass: 'ason',
  },
  aucklandcouncil: {
    shapeFile: useSa3
      ? '/shapes/akl-sa3-2026-optimized.json'
      : useSa1
        ? '/shapes/akl-sa1-2026-optimized.json'
        : useTa
          ? '/shapes/akl-ta-2026-optimized.json'
          : '/shapes/akl-sa2-2026-optimized.json',
    initialPosition: [174.77, -36.85, 8],
    isModeGraphsEnabled: true,
    mapAreaLabelsToggleValue: false,
    canMultiSelect: true,
    isMapAreaLabelsEnabled: 'name',
    segments: [
      useSa3
        ? aklBaseSegment.split('XXX').join('sa3')
        : useSa1
          ? aklBaseSegment.split('XXX').join('sa1')
          : useTa
            ? aklBaseSegment.split('XXX').join('ta')
            : aklBaseSegment.split('XXX').join('sa2'),
    ],
    detailsControls: [],
    detailsSecondaryControls: [],
    brandingClass: 'aucklandcouncil',
  },
  wsp: {
    title: 'WSP Commuter',
    shapeFile: '/shapes/wsp-zones-optimized.json',
    initialPosition: [172.5, -43.53, 9.5],
    isModeGraphsEnabled: false,
    mapAreaLabelsToggleValue: true,
    canMultiSelect: true,
    isMapAreaLabelsEnabled: 'friendlyName',
    segments: [
      '2018-am2hr',
      '2018-ip4hr',
      '2018-pm2hr',
      '2018-dy',
      '2028-am2hr',
      '2028-ip4hr',
      '2028-pm2hr',
      '2028-dy',
      '2038-am2hr',
      '2038-ip4hr',
      '2038-pm2hr',
      '2038-dy',
      '2048-am2hr',
      '2048-ip4hr',
      '2048-pm2hr',
      '2048-dy',
    ],
    detailsControls: ['AM2hr', 'IP4hr', 'PM2hr', 'DY'],
    detailsSecondaryControls: ['2018', '2028', '2038', '2048'],
    brandingClass: 'wsp',
  },
}

export const getSource = () => {
  const source = import.meta.env.VITE_WAKA_COMMUTER_SOURCE || 'commuterview'
  const sourceObj = sources[source]
  if (sourceObj === undefined || sourceObj.shapeFile === undefined) {
    console.error('Could not find source', source, sourceObj)
  }
  return sources[source]
}
