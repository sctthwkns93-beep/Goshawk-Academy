// The Victorian relics, with their fact notes and chest questions. Approved by Scott, 27 Dec 2026
// (project doc app/time-dig-questions-victorians.md, which also says where the facts came from).
// The right answer is first; the screen shuffles them. The note answers its own question.
// ids are steady, so each can have its own recording later.
export const VICTORIAN_RELICS = [
  {
    id: 'victorians.slate', name: 'Writing slate', picture: 'vic_relic_slate', asks: [
      { id: 'dig.victorians.slate.1', note: 'Paper cost a lot of money, so Victorian children wrote on slates instead.',
        ask: 'Why did Victorian children write on slates?', answers: ['Paper cost a lot of money.', 'Paper was against the law.', 'Paper had not been invented.'] },
      { id: 'dig.victorians.slate.2', note: 'Children did not use chalk on their slates. They used a slate pencil, and it squeaked!',
        ask: 'What did children write on their slates with?', answers: ['A slate pencil.', 'A wax crayon.', 'A goose feather.'] },
      { id: 'dig.victorians.slate.3', note: 'A slate could be wiped clean and used again and again, so nobody could keep their work.',
        ask: 'What happened to work on a slate once it was finished?', answers: ['It was wiped off.', 'It was posted home.', 'It was hung on the wall.'] },
      { id: 'dig.victorians.slate.4', note: 'Forgotten your cloth? Some children cleaned their slates with spit and a sleeve. Yuck!',
        ask: 'How did some children clean a slate if they forgot their cloth?', answers: ['With spit and a sleeve.', 'With soap and a bucket.', 'With the school cat\'s tail.'] },
    ],
  },
  {
    id: 'victorians.stamp', name: 'Penny Black stamp', picture: 'vic_relic_stamp', asks: [
      { id: 'dig.victorians.stamp.1', note: 'The Penny Black went on sale in 1840. It was the world\'s first sticky postage stamp.',
        ask: 'What was special about the Penny Black?', answers: ['It was the first sticky postage stamp.', 'It was the biggest stamp ever made.', 'It was made of real silver.'] },
      { id: 'dig.victorians.stamp.2', note: 'The face on the Penny Black is Queen Victoria.',
        ask: 'Whose face is on the Penny Black?', answers: ['Queen Victoria.', 'Florence Nightingale.', 'Queen Elizabeth the First.'] },
      { id: 'dig.victorians.stamp.3', note: 'The Penny Black had no holes around its edges. Every stamp was cut out with scissors!',
        ask: 'How were Penny Black stamps separated?', answers: ['They were cut with scissors.', 'They were torn along the holes.', 'They were peeled off a roll.'] },
      { id: 'dig.victorians.stamp.4', note: 'The Penny Black lasted less than a year. A red stamp took its place.',
        ask: 'What colour was the stamp that took over from the Penny Black?', answers: ['Red.', 'Green.', 'Gold.'] },
    ],
  },
  {
    id: 'victorians.sweep_brush', name: 'Chimney brush', picture: 'vic_relic_sweep_brush', asks: [
      { id: 'dig.victorians.sweep_brush.1', note: 'Victorian homes were heated by coal fires. The soot from them filled up the chimneys.',
        ask: 'What made Victorian chimneys so dirty?', answers: ['Soot from coal fires.', 'Mud from the roof.', 'Leaves from the trees.'] },
      { id: 'dig.victorians.sweep_brush.2', note: 'Sweeps sent small children up chimneys, because they could squeeze inside.',
        ask: 'Why were children sent up chimneys?', answers: ['They were small enough to fit.', 'They could see in the dark.', 'They were stronger than adults.'] },
      { id: 'dig.victorians.sweep_brush.3', note: 'Climbing chimneys was very dangerous. In 1875 a new law finally put a stop to it.',
        ask: 'What did a law in 1875 do?', answers: ['Stopped children climbing chimneys.', 'Made every house have a chimney.', 'Put out every coal fire.'] },
      { id: 'dig.victorians.sweep_brush.4', note: 'Children who swept chimneys were called climbing boys, but some of them were girls.',
        ask: 'What were the children who swept chimneys called?', answers: ['Climbing boys.', 'Chimney mice.', 'Soot sprites.'] },
    ],
  },
  {
    id: 'victorians.penny_farthing', name: 'Penny farthing', picture: 'vic_relic_penny_farthing', asks: [
      { id: 'dig.victorians.penny_farthing.1', note: 'The penny farthing is named after two coins: a big penny and a little farthing.',
        ask: 'How did the penny farthing get its name?', answers: ['From two coins.', 'From its two inventors.', 'From two towns.'] },
      { id: 'dig.victorians.penny_farthing.2', note: 'The bigger the front wheel, the faster a penny farthing could go.',
        ask: 'Why did the penny farthing have such a big front wheel?', answers: ['To make it go faster.', 'To carry more shopping.', 'To keep the rider dry.'] },
      { id: 'dig.victorians.penny_farthing.3', note: 'If the big wheel hit a stone, the rider could tumble over the front. This was called a header.',
        ask: 'What was a header?', answers: ['Falling over the front.', 'A hat for riders.', 'Winning a race.'] },
      { id: 'dig.victorians.penny_farthing.4', note: 'In 1885 the safety bicycle arrived. It had a chain and was much easier to ride.',
        ask: 'What took over from the penny farthing?', answers: ['The safety bicycle.', 'The skateboard.', 'The motor scooter.'] },
    ],
  },
  {
    id: 'victorians.cracker', name: 'Christmas cracker', picture: 'vic_relic_cracker', asks: [
      { id: 'dig.victorians.cracker.1', note: 'Tom Smith, a sweet maker from London, invented the Christmas cracker in the 1840s.',
        ask: 'Who invented the Christmas cracker?', answers: ['A sweet maker from London.', 'A postman from Scotland.', 'A butler from the palace.'] },
      { id: 'dig.victorians.cracker.2', note: 'Tom Smith got the idea in Paris, where he saw sweets wrapped in a twist of paper.',
        ask: 'What gave Tom Smith the idea for crackers?', answers: ['Sweets in twisted paper.', 'A rolled up newspaper.', 'A very tall birthday cake.'] },
      { id: 'dig.victorians.cracker.3', note: 'Before there were cracker jokes, Tom Smith put love messages inside his sweet wrappers.',
        ask: 'What did Tom Smith put in his wrappers before there were jokes?', answers: ['Love messages.', 'Maths puzzles.', 'Train tickets.'] },
      { id: 'dig.victorians.cracker.4', note: 'The first crackers had no paper hats. Tom Smith\'s family added them later.',
        ask: 'Who added paper hats to crackers?', answers: ['Tom Smith\'s family.', 'Queen Victoria.', 'A Paris hat maker.'] },
    ],
  },
];
