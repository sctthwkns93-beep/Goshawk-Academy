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
  // Ten more, approved by Scott, 28 Dec 2026 (project doc app/time-dig-questions-victorians-batch-2.md).
  {
    id: 'victorians.magic_lantern', name: 'Magic lantern', picture: 'vic_relic_magic_lantern', asks: [
      { id: 'dig.victorians.magic_lantern.1', note: 'A magic lantern threw big pictures onto a wall, long before there was television.',
        ask: 'What did a magic lantern do?', answers: ['Showed big pictures on a wall.', 'Granted three wishes.', 'Warmed up a cold bedroom.'] },
      { id: 'dig.victorians.magic_lantern.2', note: 'The pictures for a magic lantern were on slides made of glass.',
        ask: 'What were magic lantern slides made of?', answers: ['Glass.', 'Wood.', 'Leather.'] },
      { id: 'dig.victorians.magic_lantern.3', note: 'There was no light bulb inside early magic lanterns. A candle lit up the pictures.',
        ask: 'What lit up the pictures in early magic lanterns?', answers: ['A candle.', 'A torch.', 'A light bulb.'] },
      { id: 'dig.victorians.magic_lantern.4', note: 'Families could hire slides for a picture show, often at Christmas or for a birthday.',
        ask: 'How could a family get new slides for a show?', answers: ['They hired them.', 'They printed them at home.', 'They grew them in the garden.'] },
    ],
  },
  {
    id: 'victorians.pocket_watch', name: 'Pocket watch', picture: 'vic_relic_pocket_watch', asks: [
      { id: 'dig.victorians.pocket_watch.1', note: 'Many Victorian men kept a watch on a chain, tucked into a waistcoat pocket.',
        ask: 'Where did many Victorian men keep their watch?', answers: ['In a waistcoat pocket.', 'Strapped to an ankle.', 'Under a hat.'] },
      { id: 'dig.victorians.pocket_watch.2', note: 'Towns once set their clocks by the sun, so the time was different from town to town.',
        ask: 'Why did towns once have different times?', answers: ['Each set its clocks by the sun.', 'Each had a different calendar.', 'Clocks had not been invented.'] },
      { id: 'dig.victorians.pocket_watch.3', note: 'Trains needed everyone to agree the time, so railways all began to use London time.',
        ask: 'What made it important for towns to share one time?', answers: ['The railways.', 'The post boxes.', 'The bicycles.'] },
      { id: 'dig.victorians.pocket_watch.4', note: 'Many Victorian pocket watches were wound up with a tiny key.',
        ask: 'How were many Victorian pocket watches wound up?', answers: ['With a tiny key.', 'With a battery.', 'With a long rope.'] },
    ],
  },
  {
    id: 'victorians.telephone', name: 'Telephone', picture: 'vic_relic_telephone', asks: [
      { id: 'dig.victorians.telephone.1', note: 'Alexander Graham Bell, who was born in Scotland, patented the telephone in 1876.',
        ask: 'Who patented the telephone in 1876?', answers: ['Alexander Graham Bell.', 'Isambard Kingdom Brunel.', 'Charles Dickens.'] },
      { id: 'dig.victorians.telephone.2', note: 'In 1878 Bell showed his telephone to Queen Victoria at her house on the Isle of Wight.',
        ask: 'Which queen did Bell show his telephone to?', answers: ['Queen Victoria.', 'Queen Anne.', 'Queen Elizabeth the First.'] },
      { id: 'dig.victorians.telephone.3', note: 'Queen Victoria liked the telephone so much that she wanted to buy it.',
        ask: 'What did Queen Victoria think of the telephone?', answers: ['She liked it and wanted it.', 'She banned it from the palace.', 'She thought it was a toy boat.'] },
      { id: 'dig.victorians.telephone.4', note: 'London\'s first telephone exchange opened in 1879, with only a handful of customers.',
        ask: 'How many customers did London\'s first exchange have?', answers: ['Only a handful.', 'About a million.', 'Every family in the city.'] },
    ],
  },
  {
    id: 'victorians.box_camera', name: 'Box camera', picture: 'vic_relic_box_camera', asks: [
      { id: 'dig.victorians.box_camera.1', note: 'In 1888 the Kodak box camera made taking photographs much easier for ordinary people.',
        ask: 'What did the Kodak box camera of 1888 do?', answers: ['Made taking photos easier.', 'Played moving films.', 'Printed newspapers.'] },
      { id: 'dig.victorians.box_camera.2', note: 'The first Kodak came ready filled with enough film for 100 pictures.',
        ask: 'How many pictures could the first Kodak take?', answers: ['100.', '2.', '10,000.'] },
      { id: 'dig.victorians.box_camera.3', note: 'When the film was full, the whole camera was posted back to the factory.',
        ask: 'What happened when the film was full?', answers: ['The camera was posted to the factory.', 'The camera was thrown in the fire.', 'The camera was washed in a bucket.'] },
      { id: 'dig.victorians.box_camera.4', note: 'The first Kodak photographs were not square or oblong. They were round!',
        ask: 'What shape were the first Kodak photographs?', answers: ['Round.', 'Triangle.', 'Star.'] },
    ],
  },
  {
    id: 'victorians.toy_train', name: 'Toy steam train', picture: 'vic_relic_toy_train', asks: [
      { id: 'dig.victorians.toy_train.1', note: 'Some Victorian toy trains really ran on steam. A little flame heated water inside.',
        ask: 'What made some Victorian toy trains go?', answers: ['Steam from heated water.', 'A battery in the middle.', 'A mouse on a wheel.'] },
      { id: 'dig.victorians.toy_train.2', note: 'Toy steam engines were nicknamed dribblers, because they left trails of water on the floor.',
        ask: 'What were toy steam engines nicknamed?', answers: ['Dribblers.', 'Sneezers.', 'Gigglers.'] },
      { id: 'dig.victorians.toy_train.3', note: 'Dribblers leaked water as they went, so they could leave a puddle trail behind them.',
        ask: 'What did a dribbler leave behind it?', answers: ['A trail of water.', 'A trail of sand.', 'A trail of sweets.'] },
      { id: 'dig.victorians.toy_train.4', note: 'Other toy trains ran on clockwork. You wound them up with a key.',
        ask: 'How did you start a clockwork train?', answers: ['Wound it up with a key.', 'Plugged it into the wall.', 'Filled it with coal.'] },
    ],
  },
  {
    id: 'victorians.nurse_lamp', name: 'Nurse\'s lamp', picture: 'vic_relic_nurse_lamp', asks: [
      { id: 'dig.victorians.nurse_lamp.1', note: 'Florence Nightingale was a nurse who was called the Lady with the Lamp.',
        ask: 'Who was called the Lady with the Lamp?', answers: ['Florence Nightingale.', 'Queen Victoria.', 'Grace Darling.'] },
      { id: 'dig.victorians.nurse_lamp.2', note: 'At night Florence walked around the hospital with a light, checking on wounded soldiers.',
        ask: 'Why did Florence carry a lamp at night?', answers: ['To check on her patients.', 'To catch the night train.', 'To read the stars.'] },
      { id: 'dig.victorians.nurse_lamp.3', note: 'Florence nursed soldiers during the Crimean War, at a hospital in Turkey.',
        ask: 'In which war did Florence Nightingale nurse soldiers?', answers: ['The Crimean War.', 'The First World War.', 'The Wars of the Roses.'] },
      { id: 'dig.victorians.nurse_lamp.4', note: 'Paintings often show a genie style lamp, but Florence really used a folding Turkish lantern.',
        ask: 'What kind of light did Florence really use?', answers: ['A folding lantern.', 'An electric torch.', 'A flaming stick.'] },
    ],
  },
  {
    id: 'victorians.miner_lamp', name: 'Miner\'s lamp', picture: 'vic_relic_miner_lamp', asks: [
      { id: 'dig.victorians.miner_lamp.1', note: 'Coal mines could fill with a gas that exploded if it touched an open flame.',
        ask: 'Why were candles dangerous in coal mines?', answers: ['Gas could explode.', 'Coal could melt.', 'Wax attracted rats.'] },
      { id: 'dig.victorians.miner_lamp.2', note: 'In 1815 a scientist called Humphry Davy invented a safety lamp for miners.',
        ask: 'Who invented the Davy lamp?', answers: ['Humphry Davy.', 'David Livingstone.', 'Charles Darwin.'] },
      { id: 'dig.victorians.miner_lamp.3', note: 'The Davy lamp had a fine wire mesh around the flame, to stop it setting the gas alight.',
        ask: 'What went around the flame of a Davy lamp?', answers: ['Fine wire mesh.', 'Thick wool.', 'A paper bag.'] },
      { id: 'dig.victorians.miner_lamp.4', note: 'The holes in the Davy lamp\'s mesh let the light shine out to the miners.',
        ask: 'What could pass out through the holes in the mesh?', answers: ['Light.', 'Water.', 'Coal.'] },
    ],
  },
  {
    id: 'victorians.zoetrope', name: 'Zoetrope', picture: 'vic_relic_zoetrope', asks: [
      { id: 'dig.victorians.zoetrope.1', note: 'A zoetrope is a spinning drum. Look through its slits and the pictures seem to move.',
        ask: 'What happens when you look into a spinning zoetrope?', answers: ['The pictures seem to move.', 'The pictures turn into sweets.', 'The pictures disappear for ever.'] },
      { id: 'dig.victorians.zoetrope.2', note: 'You watched a zoetrope by peeping through thin slits cut in its side.',
        ask: 'How did you watch a zoetrope?', answers: ['Through slits in the side.', 'Through a keyhole in the floor.', 'Through a long telescope.'] },
      { id: 'dig.victorians.zoetrope.3', note: 'The pictures in a zoetrope were on a paper strip that sat inside the drum.',
        ask: 'Where were the pictures in a zoetrope?', answers: ['On a strip inside the drum.', 'On a flag above the drum.', 'On the floor under the drum.'] },
      { id: 'dig.victorians.zoetrope.4', note: 'The zoetrope was also called the Wheel of Life.',
        ask: 'What was another name for the zoetrope?', answers: ['The Wheel of Life.', 'The Wheel of Fortune.', 'The Wheel of Cheese.'] },
    ],
  },
  {
    id: 'victorians.flat_iron', name: 'Flat iron', picture: 'vic_relic_flat_iron', asks: [
      { id: 'dig.victorians.flat_iron.1', note: 'A flat iron had no plug. It was heated on the stove or by the fire.',
        ask: 'How was a flat iron heated?', answers: ['On a stove or by a fire.', 'By plugging it in.', 'By leaving it in the sun.'] },
      { id: 'dig.victorians.flat_iron.2', note: 'People used two irons: one for ironing while the other one heated up.',
        ask: 'Why did people use two flat irons?', answers: ['One heated while one was used.', 'One for each foot.', 'One was for cooking eggs.'] },
      { id: 'dig.victorians.flat_iron.3', note: 'Flat irons were also called sad irons. Sad was an old word for solid.',
        ask: 'What did sad mean in sad iron?', answers: ['Solid.', 'Unhappy.', 'Shiny.'] },
      { id: 'dig.victorians.flat_iron.4', note: 'Flat irons were made of heavy cast iron, so ironing was very hard work.',
        ask: 'What made ironing such hard work?', answers: ['The irons were very heavy.', 'The irons were made of ice.', 'The irons had no handles.'] },
    ],
  },
  {
    id: 'victorians.police_helmet', name: 'Police helmet', picture: 'vic_relic_police_helmet', asks: [
      { id: 'dig.victorians.police_helmet.1', note: 'In the 1860s London police swapped their tall top hats for helmets.',
        ask: 'What did London police wear before helmets?', answers: ['Top hats.', 'Crowns.', 'Woolly hats.'] },
      { id: 'dig.victorians.police_helmet.2', note: 'Police were nicknamed Bobbies and Peelers, after Sir Robert Peel who set up the London force.',
        ask: 'Why were police called Bobbies?', answers: ['After Sir Robert Peel.', 'Because their heads bobbed.', 'After a famous police dog.'] },
      { id: 'dig.victorians.police_helmet.3', note: 'The first London police carried a rattle to call for help. Later they used whistles.',
        ask: 'What did the first London police use to call for help?', answers: ['A rattle.', 'A telephone.', 'A drum.'] },
      { id: 'dig.victorians.police_helmet.4', note: 'A police helmet is strong and tall, to help protect the officer\'s head.',
        ask: 'What is a police helmet for?', answers: ['Protecting the head.', 'Keeping sandwiches.', 'Catching rain to drink.'] },
    ],
  },
];
