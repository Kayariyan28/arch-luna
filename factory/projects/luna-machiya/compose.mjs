// Composes project.json for the Luna Machiya demo.
// Shows how an agent can script an Arch Luna Model instead of hand-writing every coordinate.
// Run: node factory/projects/luna-machiya/compose.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const W = 7.2, D = 20; // building envelope (centreline)

// Shared wall skeleton (same on every level, openings differ)
const shell = (p, front, back, mid, store) => [
  { id: p + 'S', a: [0, D], b: [W, D], t: 0.25, type: 'exterior', material: 'timber' },
  { id: p + 'E', a: [W, 0], b: [W, D], t: 0.25, type: 'exterior', material: 'plaster' },
  { id: p + 'N', a: [0, 0], b: [W, 0], t: 0.25, type: 'exterior', material: 'plaster' },
  { id: p + 'W', a: [0, 0], b: [0, D], t: 0.25, type: 'exterior', material: 'plaster' },
  { id: p + 'i1', a: [0, 8], b: [3.2, 8], t: 0.15, type: 'interior', material: 'plaster' },
  { id: p + 'g1', a: [3.2, 8], b: [W, 8], t: 0.08, type: 'glass', material: 'glass' },
  { id: p + 'g2', a: [3.2, 8], b: [3.2, 11.6], t: 0.08, type: 'glass', material: 'glass' },
  { id: p + 'g3', a: [3.2, 11.6], b: [W, 11.6], t: 0.08, type: 'glass', material: 'glass' },
  { id: p + 'i2', a: [2.2, 0], b: [2.2, 8], t: 0.15, type: 'interior', material: 'plaster' },
  { id: p + 'p1', a: [0, 4.6], b: [2.2, 4.6], t: 0.1, type: 'partition', material: 'plaster' }
];

const voids = [rect(3.2, 8, W, 11.6), rect(0.45, 9.05, 2.75, 11.35)];

const L0 = {
  id: 'L0', name: 'Level 01', use: 'Café & kitchen', elevation: 0, height: 3.6, slab: 0.3,
  outline: rect(0, 0, W, D), voids: [],
  walls: shell('L0'),
  openings: [
    { id: 'D01', wall: 'L0S', type: 'double', at: 1.6, w: 1.4, h: 2.4, tag: 'D01' },
    { id: 'W01', wall: 'L0S', type: 'glazing', at: 4.7, w: 4.0, sill: 0.3, h: 2.7, tag: 'W01' },
    { id: 'D05', wall: 'L0N', type: 'door', at: 6.3, w: 0.9, h: 2.1, swing: 'right', tag: 'D05' },
    { id: 'W02', wall: 'L0N', type: 'window', at: 3.7, w: 1.6, sill: 1.0, h: 1.2, tag: 'W02' },
    { id: 'D02', wall: 'L0i1', type: 'door', at: 1.1, w: 0.9, h: 2.1, swing: 'left', tag: 'D02' },
    { id: 'D03', wall: 'L0i1', type: 'door', at: 2.65, w: 0.8, h: 2.1, swing: 'right', tag: 'D03' },
    { id: 'S01', wall: 'L0g2', type: 'sliding', at: 1.8, w: 1.2, h: 2.4, tag: 'S01' },
    { id: 'D04', wall: 'L0i2', type: 'door', at: 2.3, w: 0.8, h: 2.1, swing: 'left', tag: 'D04' }
  ],
  rooms: [
    { id: 'R001', no: '001', name: 'Café', use: 'cafe', zone: 'public', finish: 'concrete', polygon: rect(0, 11.6, W, D) },
    { id: 'R002', no: '002', name: 'Entry Hall & Stair', use: 'circulation', zone: 'circulation', finish: 'stone', polygon: rect(0, 8, 3.2, 11.6) },
    { id: 'R003', no: '003', name: 'Tsubo-niwa Court', use: 'outdoor', zone: 'outdoor', finish: 'grass', polygon: rect(3.2, 8, W, 11.6) },
    { id: 'R004', no: '004', name: 'Kitchen', use: 'kitchen', zone: 'service', finish: 'tile', polygon: rect(2.2, 0, W, 8) },
    { id: 'R005', no: '005', name: 'Accessible WC', use: 'wc', zone: 'service', finish: 'tile', polygon: rect(0, 4.6, 2.2, 8) },
    { id: 'R006', no: '006', name: 'Store', use: 'store', zone: 'service', finish: 'concrete', polygon: rect(0, 0, 2.2, 4.6) }
  ],
  furniture: [
    { id: 'f01', type: 'bar-counter', x: 5.2, y: 13.0, rot: 0, label: 'Espresso bar' },
    { id: 'f02', type: 'counter-display', x: 0.475, y: 15.0, rot: 270, label: 'Pastry case' },
    { id: 'f03', type: 'cafe-table-2', x: 2.7, y: 15.2, rot: 0 },
    { id: 'f04', type: 'cafe-table-2', x: 2.7, y: 17.4, rot: 0 },
    { id: 'f05', type: 'cafe-table-2', x: 4.3, y: 15.2, rot: 0 },
    { id: 'f06', type: 'cafe-table-2', x: 4.3, y: 17.4, rot: 0 },
    { id: 'f07', type: 'round-table-4', x: 6.05, y: 16.4, rot: 0 },
    { id: 'f08', type: 'bench', x: 5.4, y: 19.45, rot: 180, label: 'Window bench' },
    { id: 'f09', type: 'plant', x: 6.75, y: 19.4 },
    { id: 'f10', type: 'plant', x: 0.5, y: 19.4 },
    { id: 'f11', type: 'kitchen-run', x: 6.75, y: 4.0, rot: 90 },
    { id: 'f12', type: 'kitchen-run', x: 3.9, y: 0.45, rot: 0 },
    { id: 'f13', type: 'kitchen-island', x: 4.4, y: 4.3, rot: 90 },
    { id: 'f14', type: 'fridge', x: 2.625, y: 6.2, rot: 270 },
    { id: 'f15', type: 'bookshelf', x: 0.3, y: 1.3, rot: 270, label: 'Dry store' },
    { id: 'f16', type: 'bookshelf', x: 0.3, y: 2.8, rot: 270, label: 'Dry store' },
    { id: 'f17', type: 'wc', x: 0.475, y: 6.9, rot: 270 },
    { id: 'f18', type: 'basin', x: 1.5, y: 4.875, rot: 0 },
    { id: 'f19', type: 'tree-small', x: 5.3, y: 9.8 },
    { id: 'f20', type: 'planter', x: 6.5, y: 11.15, rot: 0 }
  ],
  stairs: [{ id: 'ST1', type: 'spiral', x: 1.6, y: 10.2, r: 1.1, risers: 20, start: 90, sweep: 340, to: 'L1' }],
  people: [
    { x: 5.2, y: 12.15, pose: 'stand' }, { x: 2.7, y: 15.75, pose: 'sit' }, { x: 4.3, y: 16.85, pose: 'sit' },
    { x: 1.4, y: 18.4, pose: 'walk' }, { x: 6.05, y: 17.2, pose: 'sit' }, { x: 4.6, y: 2.8, pose: 'stand' }
  ],
  circulation: [[[1.6, 21.6], [1.6, 18.6], [1.5, 13.6], [2.4, 11.9], [2.6, 10.9]], [[1.6, 18.6], [3.5, 14.0], [4.2, 13.7]], [[2.6, 9.4], [2.65, 8.0], [3.4, 6.2], [5.6, 6.0]]],
  flags: [{ text: 'PUBLIC ZONE', x: 3.4, y: 18.6 }, { text: 'SERVICE ZONE', x: 5.6, y: 1.8 }, { text: 'LIGHT WELL', x: 6.4, y: 8.8 }]
};

const L1 = {
  id: 'L1', name: 'Level 02', use: 'Dining / programme flex', elevation: 3.6, height: 3.3, slab: 0.3,
  outline: rect(0, 0, W, D), voids,
  walls: shell('L1'),
  openings: [
    { id: 'W03', wall: 'L1S', type: 'lattice', at: 3.6, w: 6.2, sill: 0.8, h: 1.8, tag: 'W03' },
    { id: 'W04', wall: 'L1N', type: 'window', at: 4.7, w: 2.0, sill: 0.9, h: 1.4, tag: 'W04' },
    { id: 'D11', wall: 'L1i1', type: 'door', at: 1.1, w: 0.9, h: 2.1, swing: 'left', tag: 'D11' },
    { id: 'D12', wall: 'L1i1', type: 'door', at: 2.65, w: 0.8, h: 2.1, swing: 'right', tag: 'D12' },
    { id: 'D13', wall: 'L1i2', type: 'door', at: 2.3, w: 0.8, h: 2.1, swing: 'left', tag: 'D13' }
  ],
  rooms: [
    { id: 'R101', no: '101', name: 'Dining Hall', use: 'dining', zone: 'public', finish: 'timber', polygon: rect(0, 11.6, W, D), group: 'G1' },
    { id: 'R102', no: '102', name: 'Stair Hall', use: 'circulation', zone: 'circulation', finish: 'timber', polygon: rect(0, 8, 3.2, 11.6) },
    { id: 'R104', no: '104', name: 'Private Dining', use: 'dining', zone: 'public', finish: 'tatami', polygon: rect(2.2, 0, W, 8) },
    { id: 'R105', no: '105', name: 'WC', use: 'wc', zone: 'service', finish: 'tile', polygon: rect(0, 4.6, 2.2, 8) },
    { id: 'R106', no: '106', name: 'Linen Store', use: 'store', zone: 'service', finish: 'timber', polygon: rect(0, 0, 2.2, 4.6) }
  ],
  furniture: [
    { id: 'f31', type: 'round-table-4', x: 3.9, y: 2.3, rot: 0 },
    { id: 'f32', type: 'round-table-4', x: 5.8, y: 5.4, rot: 0 },
    { id: 'f33', type: 'display-shelf', x: 2.475, y: 5.4, rot: 270, label: 'Tableware' },
    { id: 'f34', type: 'wc', x: 0.475, y: 6.9, rot: 270 },
    { id: 'f35', type: 'basin', x: 1.5, y: 4.85, rot: 0 },
    { id: 'f36', type: 'bookshelf', x: 0.3, y: 2.0, rot: 270, label: 'Linen' },
    { id: 'f37', type: 'plant', x: 6.7, y: 0.6 }
  ],
  stairs: [{ id: 'ST2', type: 'spiral', x: 1.6, y: 10.2, r: 1.1, risers: 19, start: 90, sweep: 340, to: 'L2' }],
  people: [{ x: 3.9, y: 3.1, pose: 'sit' }, { x: 5.8, y: 4.6, pose: 'sit' }],
  circulation: [[[2.6, 10.9], [2.2, 12.4], [1.6, 14.0], [1.6, 18.0]], [[2.6, 9.4], [2.65, 8.0], [3.6, 5.6]]],
  flags: [{ text: 'GATHERING ZONE', x: 5.6, y: 18.8 }]
};

const L2 = {
  id: 'L2', name: 'Level 03', use: 'Owner residence', elevation: 6.9, height: 3.0, slab: 0.3,
  outline: rect(0, 0, W, D), voids,
  walls: shell('L2'),
  openings: [
    { id: 'W05', wall: 'L2S', type: 'window', at: 2.0, w: 2.4, sill: 0.9, h: 1.5, tag: 'W05' },
    { id: 'W06', wall: 'L2S', type: 'window', at: 5.3, w: 2.4, sill: 0.9, h: 1.5, tag: 'W06' },
    { id: 'W07', wall: 'L2N', type: 'window', at: 4.7, w: 2.4, sill: 0.9, h: 1.4, tag: 'W07' },
    { id: 'D21', wall: 'L2i1', type: 'door', at: 1.65, w: 0.8, h: 2.1, swing: 'left', tag: 'D21' },
    { id: 'D22', wall: 'L2i1', type: 'door', at: 2.65, w: 0.8, h: 2.1, swing: 'right', tag: 'D22' },
    { id: 'D23', wall: 'L2i2', type: 'door', at: 2.3, w: 0.8, h: 2.1, swing: 'right', tag: 'D23' }
  ],
  rooms: [
    { id: 'R201', no: '201', name: 'Living & Kitchen', use: 'living', zone: 'private', finish: 'timber', polygon: rect(0, 11.6, W, D) },
    { id: 'R202', no: '202', name: 'Landing', use: 'circulation', zone: 'circulation', finish: 'timber', polygon: rect(0, 8, 3.2, 11.6) },
    { id: 'R203', no: '203', name: 'Master Suite', use: 'bedroom', zone: 'private', finish: 'tatami', polygon: rect(2.2, 0, W, 8), group: 'G2' },
    { id: 'R204', no: '204', name: 'Bath', use: 'bath', zone: 'service', finish: 'tile', polygon: rect(0, 4.6, 2.2, 8) },
    { id: 'R205', no: '205', name: 'Walk-in Closet', use: 'store', zone: 'private', finish: 'timber', polygon: rect(0, 0, 2.2, 4.6) }
  ],
  furniture: [
    { id: 'f41', type: 'kitchen-run', x: 6.75, y: 14.0, rot: 90 },
    { id: 'f42', type: 'fridge', x: 6.725, y: 16.0, rot: 90 },
    { id: 'f43', type: 'dining-table-4', x: 4.2, y: 13.9, rot: 90 },
    { id: 'f44', type: 'tv-unit', x: 0.35, y: 17.0, rot: 270 },
    { id: 'f45', type: 'rug', x: 1.95, y: 17.0, rot: 90 },
    { id: 'f46', type: 'sofa-3', x: 2.95, y: 17.0, rot: 90 },
    { id: 'f47', type: 'coffee-table', x: 1.75, y: 17.0, rot: 90 },
    { id: 'f48', type: 'armchair', x: 1.7, y: 18.95, rot: 180 },
    { id: 'f49', type: 'plant', x: 6.6, y: 19.35 },
    { id: 'f50', type: 'bathtub', x: 0.5, y: 6.3, rot: 270 },
    { id: 'f51', type: 'basin', x: 1.5, y: 4.875, rot: 0 },
    { id: 'f52', type: 'wc', x: 1.775, y: 6.4, rot: 90 },
    { id: 'f53', type: 'wardrobe', x: 0.425, y: 1.2, rot: 270 },
    { id: 'f54', type: 'wardrobe', x: 0.425, y: 2.6, rot: 270 },
    { id: 'f55', type: 'piano', x: 4.9, y: 19.4, rot: 180 }
  ],
  stairs: [],
  people: [{ x: 3.6, y: 15.6, pose: 'stand' }, { x: 4.2, y: 14.6, pose: 'sit' }],
  circulation: [[[2.6, 10.9], [2.4, 12.6], [3.4, 15.2], [5.6, 15.0]], [[2.6, 9.4], [2.75, 8.0], [4.0, 6.0]]],
  flags: [{ text: 'PRIVATE ZONE', x: 5.6, y: 1.2 }]
};

const project = {
  schema: 'arch-luna/1.0',
  meta: {
    name: 'Luna Machiya', subtitle: '月の町家', code: 'ALM-001', client: 'Demonstration brief', architect: 'Arch Luna knowledge factory',
    date: '2026-11-28', revision: 'P03 · Concept', scale: '1:100',
    description: 'Adaptive reuse concept for a deep, narrow urban lot: café at street level, a flexible programme floor above, and an owner residence on top, organised around a tsubo-niwa light well and a spiral stair.',
    assumptions: [
      'Lot taken as 7.5 × 21 m; building envelope 7.2 × 20 m on wall centrelines.',
      'Height district assumed 15 m. Verify the actual height district on the Kyoto City map.',
      'Floor-to-floor heights: 3.6 m on Level 01, 3.3 m on Level 02, 3.0 m on Level 03.',
      'East and west walls are party walls, so there are no side openings.',
      'Fire zone assumed quasi-fire-prevention district. Façade timber must be treated or protected.'
    ],
    notes: ['All dimensions in millimetres unless noted.', 'Do not scale from drawing.', 'Interior dimensions are to wall centrelines.', 'Levels are FFL relative to ±0.000 at the café floor.']
  },
  site: {
    location: { name: 'Shimogyo-ku, Kyoto (illustrative lot)', lat: 34.9985, lon: 135.7588, timezone: 9, elevation: 32 },
    northAngle: 0,
    boundary: [[-0.15, -0.4], [7.35, -0.4], [7.35, 20.6], [-0.15, 20.6]],
    climate: {
      koppen: 'Cfa · humid subtropical', summer: 'Hot and humid, August mean about 28 °C. Rainy season (tsuyu) from June to July.',
      winter: 'Cold and dry, January mean about 5 °C, with basin cold air.', rain: 'About 1,500–1,600 mm a year',
      wind: 'Calm basin. Summer breezes are weak, so stack ventilation matters more than cross-ventilation.', confidence: 'published · general climate normals, verify against JMA Kyoto station'
    },
    regulation: [
      { rule: 'City height districts', value: '10 / 12 / 15 / 20 / 25 / 31 m tiers (since 2007)', source: 'UNESCO best-practice doc on Kyoto landscape policy', confidence: 'published' },
      { rule: 'Height limit for this lot', value: '15 m (assumed)', source: 'n/a', confidence: 'assumed' },
      { rule: 'Landscape ordinance', value: 'Controls on external design, colour and roof form; prior permission in special control areas', source: 'Kyoto City New Urban Landscape Ordinances (2007)', confidence: 'published' },
      { rule: 'Kyoto Machiya Ordinance', value: 'Applies to wooden buildings built before 1950 with a traditional structure. Covers demolition notice and subsidies.', source: 'Kyoto City Machiya Ordinance (2017)', confidence: 'published' },
      { rule: 'Habitable room daylight', value: 'Glazing ≥ 1/7 of floor area (BSL Art. 28)', source: 'Japan Building Standards Act', confidence: 'published' },
      { rule: 'Coverage / FAR', value: '80% / 400% (assumed commercial district)', source: 'n/a', confidence: 'assumed' }
    ],
    drivers: [
      { id: 'D1', title: 'Light into a 20 m deep plan', evidence: 'Party walls on both sides; only the two short ends have outlook.', move: 'A tsubo-niwa light well at mid-depth, plus a glazed stair hall beside it.' },
      { id: 'D2', title: 'Public front, private back', evidence: 'Shopping-street frontage on the south.', move: 'Café at the street with a kōshi lattice above. The residence sits on the top floor, at the back.' },
      { id: 'D3', title: 'Humid summers', evidence: 'Cfa climate with weak winds.', move: 'Stack ventilation through the spiral stair void and the open-topped light well.' },
      { id: 'D4', title: 'Fit the height district', evidence: '15 m limit assumed.', move: 'Three storeys to 9.9 m with gable ridges at about 11.9 m.' },
      { id: 'D5', title: 'Vernacular roofscape', evidence: 'Machiya rows with tiled gables parallel to the street.', move: 'Two gables with ridges parallel to the street and a flat link over the stair hall.' },
      { id: 'D6', title: 'Flexible middle floor', evidence: 'The brief mixes hospitality and a home.', move: 'Level 02 takes a dining hall, co-working or a gallery without changes to the structure.' }
    ],
    vernacular: ['Unagi-no-nedoko deep plan', 'Mise-no-ma shop front', 'Tōri-niwa passage', 'Tsubo-niwa pocket court', 'Kōshi lattice', 'Mushiko-mado', 'Kirizuma gable roofs'],
    sources: [
      { title: 'UNESCO: Kyoto landscape policy best practice', url: 'https://whc.unesco.org/document/116517' },
      { title: 'Kyoto City: Kyo-machiya', url: 'https://kyomachiya.city.kyoto.lg.jp/en/about/' },
      { title: 'CTBUH: Kyoto may relax height limits', url: 'https://www.ctbuh.org/news/kyoto-may-relax-height-limits' },
      { title: 'Kyoto Journal: Urban renewal in Kyoto', url: 'https://kyotojournal.org/kyoto-notebook/urban-renewal-in-kyoto/' },
      { title: 'Designing Buildings Wiki: Floor plan', url: 'https://www.designingbuildings.co.uk/wiki/Floor_plan' },
      { title: 'UMD: Understanding Floor Plans', url: 'https://4service.umd.edu/sites/default/files/2024-02/Understanding-Floor-Plans.pdf' }
    ],
    context: [
      { type: 'building', id: 'C1', footprint: rect(-7.1, -1, -0.15, 19.7), height: 7.4, roof: 'gable', label: 'Neighbour machiya' },
      { type: 'building', id: 'C2', footprint: rect(-14.6, -0.5, -7.3, 19.8), height: 6.6, roof: 'gable' },
      { type: 'building', id: 'C3', footprint: rect(7.35, 0.4, 14.6, 20.2), height: 9.4, roof: 'flat', label: '3F shop-house' },
      { type: 'building', id: 'C4', footprint: rect(14.8, -0.2, 21.5, 19.9), height: 7.0, roof: 'gable' },
      { type: 'building', id: 'C5', footprint: rect(-9, 28.6, 3.6, 40), height: 7.2, roof: 'gable' },
      { type: 'building', id: 'C6', footprint: rect(3.9, 28.6, 16, 40), height: 10.2, roof: 'flat' },
      { type: 'street', id: 'ST', rect: [-18, 21, 24, 28.4], name: 'Shopping street · 6.0 m', footpath: 1.2 },
      { type: 'tree', x: 0.8, y: 22.2, h: 5.2 }, { type: 'tree', x: 6.6, y: 22.2, h: 4.6 }, { type: 'tree', x: 13.0, y: 22.2, h: 5.0 },
      { type: 'person', x: 3.2, y: 23.4, pose: 'walk' }, { type: 'person', x: 9.4, y: 25.2, pose: 'bike' },
      { type: 'person', x: -4.0, y: 22.6, pose: 'dog' }, { type: 'person', x: 11.0, y: 22.5, pose: 'stand' }, { type: 'person', x: -1.0, y: 26.4, pose: 'child' }
    ]
  },
  grid: { x: [{ id: 'A', pos: 0 }, { id: 'B', pos: 2.2 }, { id: 'C', pos: 3.2 }, { id: 'D', pos: 7.2 }], y: [{ id: '1', pos: 0 }, { id: '2', pos: 4.6 }, { id: '3', pos: 8 }, { id: '4', pos: 11.6 }, { id: '5', pos: 20 }] },
  levels: [L0, L1, L2],
  roofs: [
    { id: 'RF1', type: 'gable', rect: [0, 11.6, W, D], base: 9.9, pitch: 25, ridge: 'x', overhang: 0.45, material: 'tile-roof' },
    { id: 'RF2', type: 'gable', rect: [0, 0, W, 8], base: 9.9, pitch: 25, ridge: 'x', overhang: 0.45, material: 'tile-roof' },
    { id: 'RF3', type: 'flat', rect: [0, 8, 3.2, 11.6], base: 9.9, parapet: 0.3, skylight: true, material: 'metal-roof' }
  ],
  alternatives: [
    {
      id: 'G1', title: 'Level 02 front room · programme', level: 'L1', room: 'R101', active: 'A', recommended: 'A',
      rationale: 'The dining hall carries the café programme up one floor. It shares the kitchen stack below and uses the kōshi frontage for evening light. At 72 occupants it triggers a second means of escape (checker EGRESS_EXITS). Either add the rear external escape stair or cap the floor at 49 covers. Co-working is the fallback: its furniture comes in without changes to the structure.',
      options: [
        {
          id: 'A', name: 'Dining Hall', roomName: 'Dining Hall', roomUse: 'dining', finish: 'timber',
          summary: 'Two 10-cover communal tables and a tableware wall. Serviced from the kitchen below by the stair hall.',
          scores: { daylight: 4, flow: 4, privacy: 2, flex: 2, cost: 2 },
          furniture: [
            { id: 'a1', type: 'long-table', x: 3.7, y: 14.3, rot: 0 }, { id: 'a2', type: 'long-table', x: 3.7, y: 17.5, rot: 0 },
            { id: 'a3', type: 'display-shelf', x: 6.875, y: 15.9, rot: 90, label: 'Tableware wall' }, { id: 'a4', type: 'plant', x: 6.7, y: 19.3 }
          ],
          people: [{ x: 3.0, y: 13.6, pose: 'sit' }, { x: 4.4, y: 15.0, pose: 'sit' }, { x: 2.6, y: 18.2, pose: 'sit' }, { x: 5.9, y: 12.6, pose: 'walk' }]
        },
        {
          id: 'B', name: 'Co-working Studio', roomName: 'Co-working Studio', roomUse: 'office', finish: 'timber',
          summary: 'Two 4-desk benches set at right angles to the lattice for glare-free light, with a lounge corner and a reference wall.',
          scores: { daylight: 3, flow: 3, privacy: 3, flex: 4, cost: 3 },
          furniture: [
            { id: 'b1', type: 'desk-bench-4', x: 3.0, y: 13.9, rot: 90 }, { id: 'b2', type: 'desk-bench-4', x: 3.0, y: 17.6, rot: 90 },
            { id: 'b3', type: 'sofa-2', x: 5.9, y: 19.2, rot: 180 }, { id: 'b4', type: 'coffee-table', x: 5.9, y: 18.1, rot: 0 },
            { id: 'b5', type: 'bookshelf', x: 6.9, y: 14.2, rot: 90 }, { id: 'b6', type: 'armchair', x: 6.4, y: 16.6, rot: 270 }
          ],
          people: [{ x: 2.4, y: 14.4, pose: 'sit' }, { x: 3.6, y: 17.0, pose: 'sit' }, { x: 5.4, y: 16.0, pose: 'stand' }]
        },
        {
          id: 'C', name: 'Gallery & Tea Salon', roomName: 'Gallery & Tea Salon', roomUse: 'gallery', finish: 'tatami',
          summary: 'Three plinths in an enfilade, a long display wall and a tea table by the lattice. Open, flexible and cheapest to fit out.',
          scores: { daylight: 4, flow: 5, privacy: 2, flex: 5, cost: 1 },
          furniture: [
            { id: 'c1', type: 'display-plinth', x: 2.4, y: 14.0, rot: 0 }, { id: 'c2', type: 'display-plinth', x: 4.2, y: 14.0, rot: 0 }, { id: 'c3', type: 'display-plinth', x: 6.0, y: 14.0, rot: 0 },
            { id: 'c4', type: 'display-shelf', x: 0.325, y: 16.6, rot: 270, label: 'Display wall' }, { id: 'c5', type: 'bench', x: 3.4, y: 16.4, rot: 0 },
            { id: 'c6', type: 'rug', x: 5.6, y: 18.3, rot: 0 }, { id: 'c7', type: 'round-table-4', x: 5.6, y: 18.3, rot: 0 }
          ],
          people: [{ x: 2.9, y: 14.6, pose: 'stand' }, { x: 4.6, y: 15.2, pose: 'walk' }, { x: 5.6, y: 17.5, pose: 'sit' }]
        }
      ]
    },
    {
      id: 'G2', title: 'Level 03 rear suite · household', level: 'L2', room: 'R203', active: 'A', recommended: 'A',
      rationale: 'One suite keeps the rear façade glazing whole and gives the study north light. The two-room split works for a family but makes the inner room a pass-through. Use it only if a second bedroom is essential.',
      options: [
        {
          id: 'A', name: 'Master Suite + Study', roomName: 'Master Suite', roomUse: 'bedroom', finish: 'tatami',
          summary: 'Bed head against the east party wall, a north-light study desk and a reading chair by the light well.',
          scores: { daylight: 4, flow: 4, privacy: 5, flex: 2, cost: 2 },
          furniture: [
            { id: 'm1', type: 'bed-double', x: 6.05, y: 4.4, rot: 90 }, { id: 'm2', type: 'nightstand', x: 6.85, y: 3.1, rot: 90 }, { id: 'm3', type: 'nightstand', x: 6.85, y: 5.7, rot: 90 },
            { id: 'm4', type: 'wardrobe', x: 2.575, y: 6.2, rot: 270 }, { id: 'm5', type: 'desk', x: 4.4, y: 0.475, rot: 0, label: 'North-light study' },
            { id: 'm6', type: 'armchair', x: 3.4, y: 3.4, rot: 45 }, { id: 'm7', type: 'rug', x: 4.4, y: 4.4, rot: 90 }
          ],
          people: [{ x: 4.4, y: 1.1, pose: 'sit' }]
        },
        {
          id: 'B', name: 'Two Bedrooms', roomName: 'Bedrooms 1 & 2', roomUse: 'bedroom', finish: 'tatami',
          summary: 'A stud partition at grid 1–2 makes two single rooms, each with a desk and a wardrobe. The inner room is reached through the outer one.',
          scores: { daylight: 3, flow: 2, privacy: 3, flex: 3, cost: 3 },
          walls: [{ id: 'PW1', a: [2.2, 4.0], b: [7.2, 4.0], t: 0.1, type: 'partition', material: 'plaster' }],
          openings: [{ id: 'D24', wall: 'PW1', type: 'door', at: 0.75, w: 0.8, h: 2.1, swing: 'left', tag: 'D24' }],
          furniture: [
            { id: 'k1', type: 'bed-single', x: 6.05, y: 1.4, rot: 90 }, { id: 'k2', type: 'desk', x: 4.0, y: 0.475, rot: 0 }, { id: 'k3', type: 'wardrobe', x: 4.9, y: 3.65, rot: 180 },
            { id: 'k4', type: 'bed-single', x: 6.05, y: 6.6, rot: 90 }, { id: 'k5', type: 'desk', x: 4.2, y: 7.575, rot: 180 }, { id: 'k6', type: 'wardrobe', x: 4.6, y: 4.35, rot: 0 }
          ],
          people: [{ x: 4.0, y: 1.1, pose: 'sit' }, { x: 3.4, y: 6.0, pose: 'child' }]
        }
      ]
    }
  ],
  annotations: [
    { n: 1, title: 'Kōshi lattice façade', body: 'Timber lattice over Level 02 glazing. It filters the street view and the low south sun, and keeps the vernacular rhythm of the street.', level: 'L1', at: [3.6, 20.2, 2.0] },
    { n: 2, title: 'Tsubo-niwa light well', body: 'A 4.0 × 3.6 m open court that brings light and stack air to the middle of a 20 m deep plan.', level: 'L0', at: [5.3, 9.8, 2.6] },
    { n: 3, title: 'Spiral stair, Ø 2.2 m', body: '20 risers at 180 mm on Level 01 and 19 at 174 mm on Level 02, set in a glazed hall beside the court.', level: 'L0', at: [1.6, 10.2, 2.4] },
    { n: 4, title: 'Kitchen stack', body: 'The service zone is stacked at the rear on every floor, so the WCs share one riser.', level: 'L0', at: [4.4, 4.2, 1.2] },
    { n: 5, title: 'Twin gables', body: 'Tiled 25° gables with ridges parallel to the street, joined by a flat link over the stair hall.', level: 'roof', at: [3.6, 15.8, 11.2] }
  ],
  view: { style: 'carbon-console', camera: 'iso-sw', cut: true, cutHeight: 2.2, explode: 0, upTo: 'L2', layers: { furniture: true, people: true, trees: true, labels: true, flags: true, circulation: true, context: true, roof: false, annotations: true, dims: true } }
};

writeFileSync(join(here, 'project.json'), JSON.stringify(project, null, 1));
console.log('wrote project.json');
