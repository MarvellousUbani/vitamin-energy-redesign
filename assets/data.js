// Product data for the mockup. In the Shopify build this comes from the
// collection/product objects (Liquid or Storefront API), not a static file.
// Review counts are the ones shown on the live homepage. Price is the 12-pack
// price shown on the live site for Orange Tango and Berry Vibe.

export const PACK_PRICE = 29.95;
export const FREE_SHIPPING_AT = 59;

export const FLAVORS = [
  { id: 'orange-tango',        name: 'Orange Tango',        color: '#FF6B0A', deep: '#B93A00', cap: '#FFC400', on: '#1C0B02', reviews: 29,  line: 'Immune+' },
  { id: 'berry-vibe',          name: 'Berry Vibe',          color: '#A51CA8', deep: '#5E0A66', cap: '#3B0A6B', on: '#FFFFFF', reviews: 136, line: 'Focus+' },
  { id: 'blue-raspberry-twist',name: 'Blue Raspberry Twist',color: '#1766FF', deep: '#0A36A8', cap: '#DCEBFF', on: '#FFFFFF', reviews: 83 },
  { id: 'acai-pomegranate',    name: 'Açaí Pomegranate',    color: '#7C1150', deep: '#45062B', cap: '#1B2A8A', on: '#FFFFFF', reviews: 55 },
  { id: 'sour-apple',          name: 'Sour Apple',          color: '#86DC1E', deep: '#3F8A00', cap: '#10240A', on: '#10240A', reviews: 41,  line: 'Workout+' },
  { id: 'fruit-punch',         name: 'Fruit Punch',         color: '#E3164A', deep: '#980A30', cap: '#FFB3C7', on: '#FFFFFF', reviews: 33 },
  { id: 'grape-pop',           name: 'Grape Pop',           color: '#6A2BD9', deep: '#3B1296', cap: '#FFD23F', on: '#FFFFFF', reviews: 28 },
  { id: 'tropical-infusion',   name: 'Tropical Infusion',   color: '#F23A1F', deep: '#A81E0A', cap: '#2FBF71', on: '#FFFFFF', reviews: 26 },
  { id: 'strawberry-spark',    name: 'Strawberry Spark',    color: '#FF5C85', deep: '#C2244F', cap: '#2E9E4F', on: '#2A0611' },
  { id: 'watermelon-crush',    name: 'Watermelon Crush',    color: '#22BF6E', deep: '#0E7C43', cap: '#FF5577', on: '#04200F' },
  { id: 'pineapple-fusion',    name: 'Pineapple Fusion',    color: '#FFC914', deep: '#CC8F00', cap: '#2E9E4F', on: '#241A00' },
];

export const byId = (id) => FLAVORS.find((f) => f.id === id) || FLAVORS[0];

export const money = (n) => '$' + n.toFixed(2);
