// Maths topics, Years 4 and 5: Data (bar charts, time and line graphs, tables and timetables).
import { rand, pick, band, choices, shuffle } from './helpers.js';
import { barChart, lineGraph, table } from '../pictures.js';

const SURVEYS = [
  { title: 'favourite fruit', what: 'children', labels: ['Apple', 'Banana', 'Grape', 'Orange', 'Pear'] },
  { title: 'favourite pet', what: 'children', labels: ['Cat', 'Dog', 'Fish', 'Rabbit', 'Hamster'] },
  { title: 'how children get to school', what: 'children', labels: ['Walk', 'Car', 'Bus', 'Bike', 'Scooter'] },
  { title: 'birds seen in the garden', what: 'birds', labels: ['Robin', 'Blue tit', 'Sparrow', 'Pigeon', 'Magpie'] },
  { title: 'books read in a week', what: 'books', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
];

function barCharts(level) {
  const survey = pick(SURVEYS);
  const step = band(level, pick([1, 2]), pick([2, 5]), pick([2, 10]));
  const count = band(level, 4, 5, 5);
  const labels = survey.labels.slice(0, count);
  // Values on the scale lines at easier levels, halfway between at harder ones.
  const unit = level >= 7 ? step / 2 : step;
  const values = labels.map(() => unit * rand(1, Math.round((step * 10) / unit)));
  const max = Math.ceil(Math.max(...values) / step) * step + step;
  const picture = barChart(labels, values, max, step, `Number of ${survey.what}`);
  const i = rand(0, count - 1);
  // Need at least two different bar heights to compare; otherwise make a new chart.
  const j = values.findIndex((v, k) => k !== i && v !== values[i]);
  if (j < 0) return barCharts(level);
  const r = band(level, rand(0, 1), rand(0, 2), rand(1, 3));
  const intro = `This bar chart shows ${survey.title}.`;
  if (r === 0) {
    return {
      idPart: `read.${labels.join('.')}.${values.join('.')}.${i}`, type: 'number', picture, answer: values[i],
      prompt: `${intro} How many for ${labels[i]}?`,
      hint: `Go to the top of the ${labels[i]} bar, then across to the scale. Each line is worth ${step}.`,
      explanation: `The ${labels[i]} bar reaches ${values[i]}.`,
    };
  }
  if (r === 1) {
    const top = values.indexOf(Math.max(...values));
    const bottom = values.indexOf(Math.min(...values));
    const most = Math.random() < 0.5;
    const unique = values.filter((v) => v === values[most ? top : bottom]).length === 1;
    if (unique) {
      const answer = labels[most ? top : bottom];
      return {
        idPart: `${most ? 'most' : 'least'}.${labels.join('.')}.${values.join('.')}`, type: 'choice', picture,
        prompt: `${intro} Which had the ${most ? 'most' : 'fewest'}?`, choices: shuffle(labels.slice(0, 4).includes(answer) ? labels.slice(0, 4) : [...labels.slice(0, 3), answer]), answer,
        hint: `Look for the ${most ? 'tallest' : 'shortest'} bar.`,
        explanation: `The ${most ? 'tallest' : 'shortest'} bar is ${answer}.`,
      };
    }
  }
  if (r <= 2) {
    const [a, b] = values[i] > values[j] ? [i, j] : [j, i];
    return {
      idPart: `diff.${labels.join('.')}.${values.join('.')}.${a}.${b}`, type: 'number', picture, answer: values[a] - values[b],
      prompt: `${intro} How many more for ${labels[a]} than ${labels[b]}?`,
      hint: 'Read both bars, then take the smaller number away from the bigger one.',
      explanation: `${labels[a]} is ${values[a]} and ${labels[b]} is ${values[b]}. ${values[a]} - ${values[b]} = ${values[a] - values[b]}.`,
    };
  }
  const total = values.reduce((x, y) => x + y, 0);
  return {
    idPart: `total.${labels.join('.')}.${values.join('.')}`, type: 'number', picture, answer: total,
    prompt: `${intro} What is the total of all the bars?`,
    hint: 'Read every bar, then add them all together.',
    explanation: `${values.join(' + ')} = ${total}.`,
  };
}

function timeGraphs(year) {
  return (level) => {
    const hours = ['9am', '10am', '11am', '12pm', '1pm', '2pm', '3pm'];
    const kind = pick(['temperature', 'plant']);
    const step = kind === 'temperature' ? (level >= 7 ? 2 : 5) : (level >= 7 ? 2 : 5);
    let v = rand(1, 4) * step;
    const values = hours.map(() => { v = kind === 'temperature' ? Math.max(0, v + pick([-1, 0, 1, 1]) * step) : v + pick([0, 1, 1, 2]) * step; return v; });
    const labels = kind === 'temperature' ? hours : ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'];
    const max = Math.ceil(Math.max(...values) / step) * step + step;
    const picture = lineGraph(labels, values, max, step, kind === 'temperature' ? 'Temperature (°C)' : 'Height (cm)');
    const intro = kind === 'temperature' ? 'This graph shows the temperature during a day.' : 'This graph shows how tall a sunflower grew each week.';
    const i = rand(0, labels.length - 1);
    if (year === 4 || level <= 4 || Math.random() < 0.4) {
      return {
        idPart: `read.${kind}.${values.join('.')}.${i}`, type: 'number', picture, answer: values[i],
        prompt: `${intro} What was the ${kind === 'temperature' ? 'temperature' : 'height'} at ${labels[i]}?`,
        say: `${intro} What was the ${kind === 'temperature' ? 'temperature' : 'height'} at ${labels[i].replace('Wk', 'week')}?`,
        answerText: kind === 'temperature' ? `${values[i]}°C` : `${values[i]} cm`,
        hint: `Find ${labels[i]} along the bottom, go up to the line, then across to the scale.`,
        explanation: `At ${labels[i]} the line is at ${values[i]}.`,
      };
    }
    let j = rand(0, labels.length - 1);
    while (j === i) j = rand(0, labels.length - 1);
    const [a, b] = i < j ? [i, j] : [j, i];
    const diff = Math.abs(values[b] - values[a]);
    return {
      idPart: `change.${kind}.${values.join('.')}.${a}.${b}`, type: 'number', picture, answer: diff,
      prompt: `${intro} What is the difference between ${labels[a]} and ${labels[b]}?`,
      say: `${intro} What is the difference between ${labels[a].replace('Wk', 'week')} and ${labels[b].replace('Wk', 'week')}?`,
      answerText: kind === 'temperature' ? `${diff}°C` : `${diff} cm`,
      hint: 'Read both values, then find the difference.',
      explanation: `${labels[a]}: ${values[a]}. ${labels[b]}: ${values[b]}. The difference is ${diff}.`,
    };
  };
}

function two(x) { return String(x).padStart(2, '0'); }
function hm(mins) { return `${two(Math.floor(mins / 60) % 24)}:${two(mins % 60)}`; }
const ROUTES = [
  ['Station', 'Market', 'Library', 'Park', 'School'],
  ['Harbour', 'High Street', 'Museum', 'Castle', 'Zoo'],
];

function timetables(level) {
  const stops = pick(ROUTES).slice(0, band(level, 3, 4, 5));
  const gaps = stops.slice(1).map(() => rand(1, band(level, 3, 4, 5)) * 5 + band(level, 0, 0, rand(0, 4)));
  const starts = [rand(84, 96) * 5];
  starts.push(starts[0] + rand(4, 8) * 5);
  starts.push(starts[1] + rand(4, 8) * 5);
  const times = starts.map((st) => { let t = st; return stops.map((_, k) => { if (k > 0) t += gaps[k - 1]; return t; }); });
  const rows = [['Stop', 'Bus 1', 'Bus 2', 'Bus 3'], ...stops.map((s, k) => [s, ...times.map((bus) => hm(bus[k]))])];
  const picture = table(rows);
  const b = rand(0, 2);
  const k = rand(1, stops.length - 1);
  if (level <= 4 || Math.random() < 0.5) {
    const answer = hm(times[b][k]);
    return {
      idPart: `arrive.${starts.join('.')}.${gaps.join('.')}.${b}.${k}`, type: 'choice', picture,
      prompt: `When does Bus ${b + 1} get to ${stops[k]}?`,
      choices: choices(answer, () => hm(pick(times)[pick([k, k - 1, Math.min(k + 1, stops.length - 1)])])), answer,
      hint: `Find ${stops[k]} on the left, then go across to the Bus ${b + 1} column.`,
      explanation: `Bus ${b + 1} gets to ${stops[k]} at ${answer}.`,
    };
  }
  const from = rand(0, k - 1);
  const mins = times[b][k] - times[b][from];
  return {
    idPart: `journey.${starts.join('.')}.${gaps.join('.')}.${b}.${from}.${k}`, type: 'number', picture, answer: mins, answerText: `${mins} minutes`,
    prompt: `How many minutes does Bus ${b + 1} take from ${stops[from]} to ${stops[k]}?`,
    hint: 'Read both times for that bus, then count on from the first to the second.',
    explanation: `Bus ${b + 1} leaves ${stops[from]} at ${hm(times[b][from])} and reaches ${stops[k]} at ${hm(times[b][k])}. That is ${mins} minutes.`,
  };
}

export const DATA_TOPICS = [
  { key: 'y4.bar_charts', year: 4, area: 'data', name: 'Bar charts', make: barCharts },
  { key: 'y4.time_graphs', year: 4, area: 'data', name: 'Time graphs', make: timeGraphs(4) },
  { key: 'y5.line_graphs', year: 5, area: 'data', name: 'Line graphs', make: timeGraphs(5) },
  { key: 'y5.timetables', year: 5, area: 'data', name: 'Timetables', make: timetables },
];
