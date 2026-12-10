// Year 5 Science: Properties and changes of materials, Earth and space, Forces. Written by hand.
// Same line format as bank-y4-life.js. Never insert or reorder lines: replace lines in place.
import { table, barChart, solarSystem, dayNight, moonOrbit, lever, pulley, gears, parachute } from './pictures.js';

export const Y5_PHYSICAL = [
  { key: 'properties', unit: 'materials', name: 'Properties of materials',
    hint: 'Think about hardness, whether light passes through, whether it conducts heat or electricity, and whether it is magnetic.',
    pics: {
      scratch: () => table({ head: ['Material', 'Scratched by a nail?'], rows: [['chalk', 'yes'], ['wood', 'yes'], ['glass', 'no'], ['steel', 'no']] }),
      cups: () => barChart({ labels: ['Metal cup', 'Plastic cup', 'Polystyrene cup'], values: [40, 55, 70], axis: 'Water temperature after 20 min (°C)', step: 10, max: 80 }),
    },
    data: `
C|Which material is transparent?|glass|wood#metal#cardboard|Transparent materials let light through so you can see through them.
C|Which material is magnetic?|iron|plastic#aluminium#wood|Iron is attracted to magnets. Aluminium is a metal but it is not magnetic.
C|Which material is flexible?|rubber|glass#stone#brick|Flexible materials bend without breaking.
F|Metals are good conductors of heat.|true|That is why pan bases are made of metal.
C|Which material would be best for a window?|glass|wood#steel#cardboard|Glass is transparent and waterproof.
C|Which property makes rubber good for wellington boots?|It is waterproof.|It is transparent.#It is magnetic.#It conducts electricity.|Rubber keeps water out and also bends as you walk.
C|What is a thermal insulator?|a material that slows heat moving through it|a material that makes heat#a material that lets heat through easily#a magnet|Wool, plastic and polystyrene are thermal insulators.
C|Why are saucepan handles often made of plastic or wood?|They are thermal insulators, so they do not get too hot to hold.|They are magnetic.#They are transparent.#They conduct heat well.|Insulating handles stay cool enough to touch.
F|All metals are magnetic.|false|Only a few metals, such as iron, nickel and cobalt, are magnetic. Steel is magnetic because it contains iron.
C|Which material is opaque?|wood|glass#clear plastic#water|Opaque materials do not let light through.
C|Which material is the hardest?|diamond|chalk#wax#butter|Diamond is the hardest natural material.
C|Use the table. Which materials could the nail not scratch?|glass and steel|chalk and wood#chalk and glass#wood and steel|Glass and steel were not scratched, so they are the hardest here.|@scratch
C|Use the table. Which of these was scratched by the nail?|chalk|steel#glass#none of them|The table shows yes for chalk, so it is softer than the nail.|@scratch
C|Which material would make the best paper clip?|steel|wood#glass#paper|Steel is strong and springy, so it holds paper tightly.
C|Hot water was left in three cups. Which cup kept the water warmest?|polystyrene cup|metal cup#plastic cup#they were all the same|The polystyrene cup kept the water at 70 °C, the highest.|@cups
C|To make the cup test fair, what must be the same?|the amount and starting temperature of the water|the material of the cup#the temperature after 20 minutes#nothing|Only the cup material should change. The temperature at the end is what is measured.|@cups
C|Why are electrical wires made of copper inside and plastic outside?|Copper conducts electricity and plastic insulates it.|Plastic conducts and copper insulates.#Both are magnetic.#Copper is transparent.|The copper carries electricity and the plastic keeps people safe.
C|Which material would be best for a lunchbox that keeps food cool?|thick plastic with foam inside|thin metal#glass#tissue paper|Foam is a good thermal insulator and plastic is light and strong.
F|A material can be both transparent and waterproof.|true|Glass and clear plastic let light through and keep water out.
C|Which property should a parachute material have?|light and strong|heavy and stiff#magnetic#transparent|A light, strong fabric catches the air and does not tear.
` },

  { key: 'dissolving', unit: 'materials', name: 'Dissolving',
    hint: 'A soluble material dissolves in a liquid and makes a solution. An insoluble material does not dissolve.',
    pics: {
      sugar: () => barChart({ labels: ['Cold water', 'Warm water', 'Hot water'], values: [120, 60, 25], axis: 'Time to dissolve (seconds)', step: 20, max: 120 }),
      stir: () => table({ head: ['Test', 'Time to dissolve'], rows: [['not stirred', '180 s'], ['stirred', '50 s']] }),
    },
    data: `
C|What happens when sugar dissolves in water?|It mixes in so you cannot see it.|It turns into sand.#It sinks and stays as grains.#It makes the water freeze.|The sugar breaks into tiny parts and spreads through the water.
C|Which of these dissolves in water?|salt|sand#pebbles#flour|Salt is soluble. Sand, pebbles and flour do not dissolve.
C|What do we call a material that does not dissolve?|insoluble|soluble#transparent#magnetic|Sand is insoluble in water.
F|When salt dissolves in water, the salt is still there.|true|You cannot see it, but you can taste it, and you can get it back by evaporating the water.
C|What is the mixture made when a solid dissolves in a liquid?|a solution|a solid#a gas#a magnet|Salty water is a solution.
C|Which will dissolve sugar fastest?|hot water|cold water#ice#sand|Sugar dissolves faster in warmer water.
C|What happens to sand stirred into water?|It does not dissolve and settles at the bottom.|It dissolves completely.#It turns into salt.#It floats away as a gas.|Sand is insoluble, so it sinks when you stop stirring.
C|Use the chart. In which water did the sugar dissolve fastest?|hot water|cold water#warm water#they took the same time|Hot water took only 25 seconds.|@sugar
C|What conclusion can you make from the chart?|The warmer the water, the faster the sugar dissolved.|The colder the water, the faster it dissolved.#Temperature made no difference.#Sugar does not dissolve.|Times got shorter as the water got warmer.|@sugar
C|In the sugar test, what should be kept the same?|the amount of sugar and water|the temperature of the water#the time it takes#nothing|Only the water temperature should change. The time is what is measured.
C|Use the table. What does stirring do?|It makes the solid dissolve faster.|It makes it dissolve slower.#It stops it dissolving.#It makes no difference.|Stirring cut the time from 180 seconds to 50 seconds.|@stir
F|Every solid will dissolve in water if you stir it long enough.|false|Insoluble solids, such as sand, never dissolve, however long you stir.
C|How could you get salt back from salty water?|leave the water to evaporate|pour it through a sieve#freeze it#use a magnet|When the water evaporates, the salt crystals are left behind.
C|Which of these is a solution?|squash fully mixed with water|sand and water#oil and water#pebbles in water|In a solution you cannot see the separate parts.
C|Which would dissolve fastest in water?|sugar granules|a sugar cube#a big lump of sugar#a stone|Small grains have more surface for the water to reach.
C|Mo adds spoonfuls of salt to a glass of water and stirs. After many spoons, salt stays at the bottom. Why?|The water cannot dissolve any more salt.|Salt has turned insoluble.#The water has evaporated.#The salt has turned into sugar.|There is a limit to how much salt a glass of water can dissolve.
C|Is dissolving a reversible change?|yes, because the solid can be got back by evaporating|no, it can never be undone#only on cold days#only with sand|You can get the solid back, so dissolving is reversible.
C|Which material would dissolve in water?|coffee granules|plastic beads#marbles#rice|Instant coffee granules are soluble.
F|Oil dissolves in water.|false|Oil and water do not mix. The oil floats on top.
C|Why should the sugar test be repeated?|to check the results are reliable|to use up the sugar#to change the answer#to make it unfair|If repeat tests give similar results, you can trust them more.
` },

  { key: 'separating', unit: 'materials', name: 'Separating mixtures',
    hint: 'Sieve to separate big bits from small ones, filter to take out insoluble solids, evaporate to get back a dissolved solid, use a magnet for iron.',
    pics: {
      methods: () => table({ head: ['Mixture', 'Best way to separate'], rows: [['rice and flour', 'sieve'], ['sand and water', 'filter'], ['salt and water', 'evaporate'], ['iron filings and sand', 'magnet']] }),
    },
    data: `
C|Which tool separates stones from soil?|a sieve|a magnet#a thermometer#a spoon of sugar|The small soil bits fall through the holes and the stones stay in the sieve.
C|Which can separate iron filings from sand?|a magnet|a sieve#water#a filter paper|Iron is magnetic, so the magnet pulls it out.
C|How can you separate sand from water?|filtering|using a magnet#freezing#stirring|Filter paper lets water through but traps the sand.
F|You can separate salt from salty water by evaporating the water.|true|The water evaporates, and the salt is left behind.
C|What is a mixture?|two or more materials mixed together|one pure material#a type of magnet#a single grain of sand|Mixtures can often be separated again.
C|Which mixture could you separate with a sieve?|rice and flour|salt and water#sugar and water#squash and water|Flour grains fall through the holes. The rice stays in the sieve.
C|What does filter paper do?|lets liquid through but traps solid bits|dissolves solids#makes things magnetic#heats the water|The tiny holes in filter paper stop solid grains passing through.
C|Why can't you get dissolved salt out of water with filter paper?|The dissolved salt passes through with the water.|The salt is magnetic.#The salt is too big.#Filter paper dissolves.|Dissolved salt is in tiny pieces that go through the filter.
C|Use the table. How should you separate sand and water?|filter it|use a magnet#evaporate it and keep the water#sieve it|Filtering traps the sand and lets the water through.|@methods
C|Use the table. Why is a magnet used for iron filings and sand?|Iron is magnetic but sand is not.|Sand is magnetic.#Both are magnetic.#Magnets dissolve sand.|The magnet picks up only the iron.|@methods
F|A sieve can separate sugar that has dissolved in water.|false|Dissolved sugar passes through any sieve. Evaporate the water to get the sugar back.
C|A mixture of sand, salt and water. Which order separates them all?|filter, then evaporate|evaporate, then use a magnet#use a magnet, then sieve#sieve, then freeze|Filtering removes the sand. Evaporating the water leaves the salt.
C|Which method would separate paper clips from rice?|a magnet|filtering#evaporating#dissolving|Steel paper clips are magnetic.
C|How are dried peas separated from flour?|use a sieve|use a magnet#filter them#evaporate them|The peas are much bigger than the flour grains.
C|Kim filters muddy water. The water looks clearer but is not safe to drink. Why?|Tiny germs and dissolved things can still pass through.|Filtering makes water dirty.#The mud dissolved in the filter.#Water cannot be filtered.|Filtering removes bits you can see, not germs or dissolved substances.
C|Which method separates a soluble solid from a liquid?|evaporating|sieving#using a magnet#filtering|The liquid evaporates and leaves the solid behind.
C|Why would you leave salty water on a sunny windowsill, not in a cupboard?|Warmth makes the water evaporate faster.|Light makes salt magnetic.#The cupboard is too big.#Salt only forms in sunlight.|Heat speeds up evaporation.
C|Sam has a mixture of iron nails, sand and salt. What should he do first?|use a magnet to take out the nails|evaporate it#heat it until it melts#add more nails|Removing the nails first leaves sand and salt, which can then be separated with water and a filter.
F|Separating a mixture usually gets back the materials that were mixed.|true|Mixing is a reversible change, so the materials can be separated again.
C|Which mixture is hardest to separate?|flour baked into a cake|rice and dried peas#paper clips and sand#sand and water|Baking makes a new material, an irreversible change.
` },

  { key: 'changes', unit: 'materials', name: 'Reversible and irreversible changes',
    hint: 'A reversible change can be undone, like melting or dissolving. An irreversible change makes new materials, like burning or cooking.',
    pics: {
      fizz: () => table({ head: ['Mixed with vinegar', 'What happened?'], rows: [['bicarbonate of soda', 'fizzed, bubbles of gas'], ['sand', 'nothing'], ['salt', 'dissolved, no bubbles']] }),
      rust: () => barChart({ labels: ['Dry air', 'Water only', 'Water and air', 'Salty water and air'], values: [0, 1, 4, 9], axis: 'Rust after 1 week (out of 10)', step: 2, max: 10 }),
    },
    data: `
C|Which is a reversible change?|melting ice|burning wood#baking bread#frying an egg|Melted ice can be frozen again.
C|Which is an irreversible change?|burning paper|freezing water#melting chocolate#dissolving sugar|Burning makes new materials, such as ash and smoke, that cannot change back.
F|Cooking an egg is a reversible change.|false|A cooked egg cannot become raw again.
C|What does irreversible mean?|it cannot be changed back|it can easily be undone#it happens slowly#it only happens to water|Irreversible changes make new materials.
C|Which change makes a new material?|rusting|melting#freezing#dissolving|Rust is a new material made when iron reacts with water and air.
C|Which is a reversible change?|dissolving salt in water|burning a candle wick#cooking a cake#rusting a nail|You can get the salt back by evaporating the water.
F|Freezing water into ice is a reversible change.|true|Ice can melt back into water.
C|What sign shows a new material may have been made?|bubbles of gas appear|the material gets wet#it changes shape when squashed#it is cut in half|Fizzing, burning or a big colour change can mean a new material.
C|Use the table. Which mixture made a new material?|vinegar and bicarbonate of soda|vinegar and sand#vinegar and salt#none of them|The fizzing was a gas being made, a sign of an irreversible change.|@fizz
C|Use the table. Why is salt in vinegar not an irreversible change?|The salt only dissolved and no new material was made.|The salt made bubbles.#The salt turned into sand.#The vinegar froze.|Dissolving is reversible. No gas or new material appeared.|@fizz
C|Which is an irreversible change?|a match burning|water boiling#chocolate melting#butter softening|Burning cannot be undone.
C|Plaster of Paris is mixed with water and sets hard. What kind of change is this?|irreversible|reversible#melting#evaporating|The set plaster cannot become powder and water again.
C|Is mixing sand and pebbles reversible or irreversible?|reversible|irreversible#neither#both|You can sieve them apart again.
C|Use the chart. Which conditions made the most rust?|salty water and air|dry air#water only#water and air|Salty water and air gave a rust score of 9.|@rust
C|What do the results show iron needs to rust quickly?|both water and air|dry air only#no water at all#darkness|Little rust formed without both water and air.|@rust
C|In the rust test, what should be the same in every tube?|the type and size of the nail|what the nail is in#how much rust forms#nothing|Only the conditions change. The rust is what is measured.
F|When wood burns, the ash can be turned back into wood.|false|Burning is irreversible. The wood has become new materials.
C|Why is baking a cake an irreversible change?|The heat makes new materials that cannot change back.|The cake can be turned back into flour and eggs.#The cake melts.#Nothing changes.|You cannot get the eggs and flour back out of a baked cake.
C|Which pair are both reversible changes?|melting and dissolving|burning and rusting#cooking and melting#rusting and freezing|Melting and dissolving can both be undone.
C|Why do people paint iron gates?|Paint keeps water and air away, so the iron does not rust.|Paint makes iron magnetic.#Paint makes iron melt.#Paint makes rust grow faster.|Rusting needs water and air, so paint protects the iron.
` },

  { key: 'solarsystem', unit: 'space', name: 'The Sun and planets',
    hint: 'The Sun is a star. Eight planets orbit it: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.',
    pics: {
      earth: () => solarSystem({ mark: 3 }),
      jupiter: () => solarSystem({ mark: 5 }),
      neptune: () => solarSystem({ mark: 8 }),
      numbered: () => solarSystem({ names: false }),
      years: () => table({ head: ['Planet', 'Time to orbit the Sun'], rows: [['Mercury', '88 Earth days'], ['Earth', '365 days (1 year)'], ['Mars', 'about 2 Earth years'], ['Jupiter', 'about 12 Earth years']] }),
    },
    data: `
C|What is the Sun?|a star|a planet#a moon#a comet|The Sun is a star, a huge ball of hot gas that gives out light and heat.
C|How many planets are in our solar system?|8|7#9#12|There are eight planets. Pluto is now called a dwarf planet.
C|Which planet do we live on?|Earth|Mars#Venus#Jupiter|We live on Earth, the third planet from the Sun.
F|The planets orbit (travel around) the Sun.|true|Each planet follows its own path, called an orbit, around the Sun.
C|Which planet is closest to the Sun?|Mercury|Venus#Earth#Neptune|Mercury is the first planet from the Sun.
C|Which is the largest planet?|Jupiter|Earth#Mars#Mercury|Jupiter is the biggest planet in our solar system.
C|Which planet has large, bright rings?|Saturn|Mars#Venus#Mercury|Saturn is famous for its rings of ice and rock.
C|Which planet is marked "?"|Earth|Venus#Mars#Mercury|Earth is the third planet from the Sun.|@earth
C|Which planet is marked "?"|Jupiter|Saturn#Mars#Uranus|Jupiter is the fifth planet and the largest.|@jupiter
C|Which planet is furthest from the Sun?|Neptune|Uranus#Saturn#Mercury|Neptune is the eighth planet.|@neptune
C|Which planet is number 4?|Mars|Earth#Jupiter#Venus|The order is Mercury, Venus, Earth, Mars, so Mars is number 4.|@numbered
C|Why is the Sun so important to Earth?|It gives us light and heat.|It gives us rain.#It makes the tides alone.#It is made of rock.|Without the Sun's light and heat, nothing could live on Earth.
C|How long does it take the Earth to orbit the Sun once?|about 365 days|24 hours#one month#one week|One orbit takes about 365 days, which is one year.
F|The Sun, Earth and Moon are roughly the shape of spheres.|true|They are all ball shaped.
C|Use the table. Which planet takes the least time to orbit the Sun?|Mercury|Earth#Mars#Jupiter|Mercury takes only 88 Earth days.|@years
C|What pattern does the table show?|The further a planet is from the Sun, the longer its orbit takes.|Closer planets take longer.#All planets take one year.#There is no pattern.|Mercury is closest and quickest. Jupiter is furthest of these and slowest.|@years
C|Which list is in the right order from the Sun?|Mercury, Venus, Earth, Mars|Venus, Mercury, Earth, Mars#Earth, Mars, Venus, Mercury#Mercury, Earth, Venus, Mars|Mercury is closest, then Venus, Earth and Mars.
C|People once thought the Sun went round the Earth. What did scientists such as Copernicus show?|The Earth goes round the Sun.|The Sun goes round the Moon.#The Earth does not move.#The planets go round the Moon.|Careful observations showed that the Earth and planets orbit the Sun.
F|The Sun is the largest star in the universe.|false|The Sun looks big because it is close. Many stars are much bigger.
C|Why do we see the Sun but not other stars in the daytime?|The Sun's light is so bright it hides the fainter stars.|Other stars go out in the day.#Other stars are behind the Moon.#Stars only exist at night.|The stars are still there, but the bright daytime sky hides them.
` },

  { key: 'daynight', unit: 'space', name: 'Day and night',
    hint: 'The Earth spins once every 24 hours. The side facing the Sun has day; the side facing away has night.',
    pics: {
      earth: () => dayNight(),
      shadow: () => barChart({ labels: ['9 am', '12 noon', '3 pm'], values: [140, 60, 120], axis: 'Shadow of a stick (cm)', step: 20, max: 160 }),
    },
    data: `
C|What causes day and night?|the Earth spinning|the Sun going out#the Moon blocking the Sun#clouds covering the sky|As the Earth spins, different places face the Sun.
C|How long does the Earth take to spin round once?|24 hours|1 hour#1 week#365 days|One full spin is one day of 24 hours.
F|It is night on the side of the Earth facing away from the Sun.|true|That side gets no light from the Sun.
C|Is it day or night at A?|day|night#both#neither|A is on the side facing the Sun.|@earth
C|Is it day or night at B?|night|day#both#neither|B is on the side facing away from the Sun.|@earth
C|In which direction does the Sun seem to rise?|east|west#north#south|The Sun appears to rise in the east and set in the west.
C|Where does the Sun seem to set?|in the west|in the east#in the north#in the south|The Sun appears to set in the west.
C|Why does the Sun seem to move across the sky?|The Earth is spinning.|The Sun is orbiting the Earth.#The wind blows it.#The Moon pushes it.|The Sun stays still. We are the ones turning.
C|As the Earth turns, what will happen at B?|It will move into the light and day will start.|It will stay dark forever.#It will move closer to the Sun.#The Sun will move to B.|Spinning carries B round to face the Sun.|@earth
F|The whole Earth has daytime at the same time.|false|Only the half facing the Sun has day. That is why other countries have different times.
C|When it is daytime in the UK, it can be night time in Australia. Why?|Australia is on the other side of the spinning Earth.|Australia has no Sun.#The Moon covers Australia.#Australia is closer to the Sun.|Places on opposite sides of the Earth face the Sun at different times.
C|Use the chart. When was the shadow shortest?|12 noon|9 am#3 pm#it was the same all day|At noon the shadow was only 60 cm long.|@shadow
C|Why was the shadow shortest at noon?|The Sun was highest in the sky.|The Sun was lowest.#The stick got shorter.#The Sun had gone in.|When the Sun is high, shadows are short.|@shadow
C|What is the line the Earth spins around called?|its axis|its orbit#its equator#its shadow|The Earth spins on an imaginary line through the North and South Poles.
C|Why do we have time zones?|Different places face the Sun at different times.|Some countries have longer days.#Clocks run at different speeds.#The Sun is in two places.|Noon happens at different times around the spinning Earth.
C|Ella records the shadow of a stick every hour. What must stay the same?|the stick and where it stands|the time of each reading#the length of the shadow#nothing|Only the time changes. The shadow is what she measures.
C|How many times does the Earth spin while it orbits the Sun once?|about 365|about 12#24#1|Each spin is a day, and there are about 365 days in a year.
F|Sundials use shadows to tell the time.|true|As the Sun seems to move, the shadow moves round the dial.
C|What would happen if the Earth stopped spinning?|One side would have very long days and the other very long nights.|Day and night would stay the same.#The Sun would start spinning.#There would be no Moon.|Spinning is what gives us day and night.
C|In the UK, where is the Sun in the sky at midday?|in the south|in the north#in the east#in the west|At midday the Sun is at its highest point, in the southern sky.
` },

  { key: 'moon', unit: 'space', name: 'The Moon',
    hint: 'The Moon orbits the Earth about once every 27 days. It reflects light from the Sun.',
    pics: {
      orbit: () => moonOrbit(),
      phases: () => table({ head: ['Night', 'How much Moon looked lit'], rows: [['1', 'thin crescent'], ['8', 'half'], ['15', 'full'], ['22', 'half']] }),
    },
    data: `
C|What does the Moon orbit?|the Earth|the Sun only#Mars#Jupiter|The Moon travels around the Earth.
F|The Moon makes its own light.|false|The Moon reflects light from the Sun.
C|Roughly what shape is the Moon?|a sphere|a cube#a flat disc#a cone|The Moon is ball shaped.
C|About how long does the Moon take to orbit the Earth?|about 27 days|24 hours#365 days#1 week|One orbit takes about 27 days, close to a month.
C|What does the dotted line show?|the Moon's path around the Earth|the Earth's path around the Sun#a rocket#a shadow|The Moon follows an orbit around the Earth.|@orbit
C|Why can we see the Moon at night?|It reflects light from the Sun.|It is on fire.#It glows by itself.#Street lights light it up.|Sunlight bounces off the Moon to our eyes.
F|The Moon is a natural satellite of the Earth.|true|A satellite is something that orbits a planet. The Moon is natural, not made by people.
C|Why does the Moon seem to change shape?|We see different amounts of its sunlit side as it orbits.|It really changes shape.#Clouds cover parts of it.#The Earth's shadow eats it every night.|Half the Moon is always lit, but from Earth we see different amounts of the lit half.
C|What are the different shapes of the Moon called?|phases|orbits#seasons#eclipses|Phases include crescent, half and full moon.
C|Use the table. On which night did the Moon look full?|15|1#8#22|On night 15 the Moon looked full.|@phases
C|Use the table. About how long from full Moon to the next full Moon?|about a month|about a week#about a day#about a year|The phases repeat about every 29 days, roughly a month.|@phases
C|Which is larger, the Earth or the Moon?|the Earth|the Moon#they are the same size#it changes|The Earth is about 4 times wider than the Moon.
C|In 1969 people first stood on the Moon. Why did astronauts need space suits?|There is no air to breathe on the Moon.|The Moon is too sunny to see.#The Moon is made of water.#The Moon is too windy.|The Moon has no air, so astronauts carried their own.
C|How is the Moon's orbit like the Earth's orbit?|Both travel around something bigger.|Both go round the Moon.#Both take 24 hours.#Both make their own light.|The Moon orbits the Earth, and the Earth orbits the Sun.
C|Ravi draws the Moon every clear night for a month. What will his drawings show?|the Moon's shape changing in a pattern|the Moon staying exactly the same#the Moon getting closer each night#the Moon turning into a star|Regular observations show the phases repeating.
F|At new Moon, we can hardly see the Moon at all.|true|The lit side faces away from us.
C|Why is it useful for Ravi to record the date of each drawing?|so he can see how long the pattern takes|to make the Moon brighter#so the drawings are neater#it is not useful|With dates, he can work out how many days the phases take to repeat.
C|Which pair are both in orbit?|the Moon around the Earth, and the Earth around the Sun|the Sun around the Earth, and the Moon around Mars#the Earth around the Moon, and the Sun around the Moon#the Sun around the Moon, and the Earth around Mars|The Moon orbits the Earth. The Earth orbits the Sun.
C|Why do we always see the same side of the Moon?|The Moon spins once in the same time it takes to orbit the Earth.|The Moon does not move at all.#The other side is always dark.#The Earth blocks the other side.|Its spin and orbit take the same time, so one side always faces us.
C|How long does it take sunlight reflected from the Moon to reach us?|about one second|about one day#about one year#it never reaches us|Light is very fast. Moonlight reaches Earth in just over a second.
` },

  { key: 'gravity', unit: 'forces', name: 'Gravity',
    hint: 'Gravity pulls things towards the Earth. Weight is the force of gravity, measured in newtons (N).',
    pics: {
      drop: () => table({ head: ['Object dropped', 'Time to land'], rows: [['tennis ball', '0.6 s'], ['football', '0.6 s'], ['flat paper', '2.1 s'], ['screwed up paper', '0.7 s']] }),
    },
    data: `
C|What force pulls things down towards the Earth?|gravity|friction#magnetism#air resistance|Gravity pulls everything towards the centre of the Earth.
C|What happens when you let go of a ball?|It falls to the ground.|It floats up.#It stays in the air.#It flies sideways forever.|Gravity pulls the ball down.
C|What unit are forces measured in?|newtons|kilograms#metres#litres|Forces, including weight, are measured in newtons (N).
F|Weight is a force.|true|Weight is the pull of gravity on an object.
C|What instrument measures forces?|a newton meter|a thermometer#a ruler#a stopwatch|A newton meter has a spring that stretches when pulled.
C|Who is famous for explaining gravity after thinking about a falling apple?|Isaac Newton|Charles Darwin#Florence Nightingale#Neil Armstrong|Isaac Newton described how gravity works.
F|Gravity only works on heavy objects.|false|Gravity pulls on everything, light or heavy.
C|What is the difference between mass and weight?|Mass is how much stuff; weight is the pull of gravity on it.|They are exactly the same.#Weight is in kilograms and mass is in newtons.#Mass changes on the Moon but weight does not.|Mass is measured in kilograms. Weight is a force measured in newtons.
C|On the Moon, an astronaut weighs less than on Earth. Why?|The Moon's gravity is weaker.|The astronaut has lost mass.#There is no gravity at all on the Moon.#The space suit is lighter there.|The Moon has less pull, so weight is less. Mass stays the same.
C|Why does a ball thrown upwards come back down?|Gravity pulls it back.|Air pushes it down.#It runs out of air.#The ground pulls it with magnets.|Gravity slows it down and then pulls it back to the ground.
C|Use the table. Which two objects took the same time to land?|tennis ball and football|flat paper and football#tennis ball and flat paper#flat paper and screwed up paper|Both balls landed in 0.6 seconds.|@drop
C|Use the table. Why did the flat paper take longest?|More air resistance slowed it down.|It is heavier.#Gravity does not pull paper.#It was dropped from higher.|The flat sheet pushes against lots of air.|@drop
C|In the dropping test, what should be the same for each object?|the height it is dropped from|the object being dropped#the time it takes to land#nothing|Only the object changes. The time is what is measured.
C|Which way does gravity pull?|towards the centre of the Earth|away from the Earth#sideways#towards the Sun only|Everywhere on Earth, down means towards the centre.
C|An apple has a mass of 100 g. About what does it weigh on Earth?|1 newton|100 newtons#10 newtons#1,000 newtons|On Earth, every 100 g weighs about 1 newton.
F|Without gravity, the Moon would not stay in orbit around the Earth.|true|Gravity between the Earth and Moon keeps the Moon on its path.
C|Why do you need to drop objects several times in a test?|to check the results and spot mistakes|to change the answer#to make the objects lighter#it is not needed|Timing by hand is tricky, so repeats give more reliable results.
C|Galileo dropped balls of different weights. What did he find?|Without air resistance, they fall at the same speed.|Heavy balls always fall much faster.#Light balls float.#Balls do not fall.|If air resistance is tiny, heavy and light balls land together.
C|What would a newton meter read if it held a 2 kg bag on Earth?|about 20 N|about 2 N#about 200 N#0 N|Each kilogram weighs about 10 newtons on Earth.
C|An astronaut has a mass of 70 kg on Earth. What is her mass on the Moon?|70 kg|about 12 kg#0 kg#700 kg|Mass does not change. Only weight changes on the Moon.
` },

  { key: 'resistance', unit: 'forces', name: 'Air and water resistance',
    hint: 'Air and water resistance push against things moving through them. Streamlined shapes cut through more easily.',
    pics: {
      chute: () => parachute(),
      chutes: () => barChart({ labels: ['10 cm', '20 cm', '30 cm', '40 cm'], values: [1, 2, 3, 4], axis: 'Time to fall (seconds)', step: 1, max: 5 }),
      shapes: () => table({ head: ['Shape of plasticine', 'Time to sink (s)'], rows: [['ball', '2.4'], ['cube', '2.7'], ['pointed (streamlined)', '1.6'], ['flat', '4.0']] }),
    },
    data: `
C|What force slows down a parachute?|air resistance|gravity#magnetism#friction from the ground|Air pushes up against the large canopy.
C|What force slows a swimmer down?|water resistance|gravity#magnetism#air resistance|Water pushes against the swimmer.
C|What does streamlined mean?|shaped to move easily through air or water|very heavy#very rough#full of holes|Fish and fast cars have smooth, pointed shapes.
F|A parachute works because it traps lots of air.|true|The big canopy pushes against lots of air, so it falls slowly.
C|Which arrow shows air resistance?|A|B#both#neither|Air resistance pushes up against the falling parachute.|@chute
C|Which arrow shows gravity?|B|A#both#neither|Gravity pulls the parachutist down.|@chute
C|Which shape would fall slowest?|an open sheet of paper|a scrunched paper ball#a marble#a stone|The open sheet pushes against the most air.
C|Use the chart. What happens to the falling time as the parachute gets bigger?|It goes up.|It goes down.#It stays the same.#It goes up, then down.|The bigger the canopy, the longer the fall.|@chutes
C|Use the chart. How long did the 30 cm parachute take to fall?|3 seconds|2 seconds#4 seconds#30 seconds|Its bar reaches 3.|@chutes
C|In the parachute test, what should be changed?|the size of the canopy|the height it is dropped from#the weight hanging from it#how the time is measured|Only the canopy size changes. Everything else stays the same.|@chutes
C|Why are boats pointed at the front?|to reduce water resistance|to look nice#to make the boat heavier#to catch more water|A pointed front cuts through water more easily.
F|Air resistance only happens on windy days.|false|Air pushes on anything moving through it, even on still days.
C|Use the table. Which shape sank fastest?|pointed (streamlined)|ball#cube#flat|It took only 1.6 seconds.|@shapes
C|Use the table. Which shape had the most water resistance?|flat|pointed (streamlined)#ball#cube|It took the longest, 4.0 seconds, so the water slowed it most.|@shapes
C|Why do cyclists crouch down low in races?|to reduce air resistance|to see the road better#to make the bike heavier#to rest their legs|A low shape pushes against less air.
C|Why does a feather fall more slowly than a coin?|The feather has much more air resistance for its weight.|Gravity does not pull feathers.#Coins have more air resistance.#Feathers are magnetic.|Both are pulled by gravity, but air slows the feather far more.
C|Which animal has a streamlined shape for swimming?|dolphin|hedgehog#tortoise#cow|Dolphins have smooth, pointed bodies.
C|Why should each plasticine shape use the same amount of plasticine?|so only the shape is being tested|so it sinks faster#so it floats#it does not matter|Using the same mass keeps the test fair.|@shapes
F|Water resistance is usually greater than air resistance for the same shape at the same speed.|true|Water is much thicker than air, so it pushes back harder.
C|A skydiver opens her parachute. What happens?|She slows down because air resistance increases.|She speeds up.#Gravity stops pulling her.#She floats upwards forever.|The big canopy greatly increases air resistance.
` },

  { key: 'friction', unit: 'forces', name: 'Friction',
    hint: 'Friction acts between surfaces that rub together. Rough surfaces give more friction than smooth ones.',
    pics: {
      ramp: () => barChart({ labels: ['Carpet', 'Wood', 'Ice', 'Sandpaper'], values: [80, 150, 260, 40], axis: 'Distance a car rolled (cm)', step: 50, max: 300 }),
      shoes: () => table({ head: ['Shoe', 'Force to start sliding'], rows: [['trainer', '12 N'], ['wellington boot', '9 N'], ['ballet shoe', '3 N'], ['football boot', '15 N']] }),
    },
    data: `
C|What is friction?|a force between surfaces that rub together|a force that pulls things up#a type of magnet#a kind of light|Friction acts when surfaces slide or try to slide over each other.
C|Which surface has the most friction?|sandpaper|ice#glass#polished wood|Rough surfaces grip more.
C|Which surface has the least friction?|ice|carpet#grass#sandpaper|Ice is very smooth and slippery.
F|Friction can slow things down.|true|Friction acts against movement.
C|Why do trainers have patterned soles?|to give more friction so you do not slip|to look nice only#to make them lighter#to make you slip|The pattern helps the sole grip the ground.
C|Which helps a bike stop?|friction from the brakes|gravity#magnets#air pressure in the tyres|Brakes rub on the wheel, and friction slows it.
F|Rubbing your hands together makes them warm because of friction.|true|Friction can produce heat.
C|Use the chart. On which surface did the car roll furthest?|ice|carpet#wood#sandpaper|The car rolled 260 cm on ice, which has the least friction.|@ramp
C|Use the chart. What is the pattern?|The rougher the surface, the shorter the distance.|The rougher the surface, the further it rolled.#Surface makes no difference.#Ice has the most friction.|Sandpaper is roughest and the car went the shortest distance.|@ramp
C|In the ramp test, what must be kept the same?|the car and the height of the ramp|the surface#the distance rolled#nothing|Only the surface changes. The distance is what is measured.|@ramp
C|Why do we put grit on icy roads?|to increase friction so cars do not skid|to melt the car tyres#to make the road smoother#to decrease friction|Grit makes the surface rougher, giving tyres more grip.
C|Why is oil put on a squeaky bike chain?|to reduce friction|to increase friction#to make the bike heavier#to stop it moving|Oil helps the parts slide over each other easily.
C|Use the table. Which shoe had the best grip?|football boot|trainer#wellington boot#ballet shoe|It needed the biggest force, 15 N, to start sliding.|@shoes
C|Use the table. Which shoe would be most likely to slip?|ballet shoe|football boot#trainer#wellington boot|It needed only 3 N to slide, so it has the least grip.|@shoes
C|What did the newton meter measure in the shoe test?|the force needed to pull each shoe|the mass of the shoe#the size of the shoe#the time it took|A newton meter measures forces in newtons.|@shoes
F|Friction is always unhelpful.|false|Friction lets us walk, grip pencils and stop cars.
C|Why do curling players sweep the ice in front of the stone?|to reduce friction so it slides further|to make it stop sooner#to make the ice rougher#to cool the stone|Sweeping smooths and warms the ice slightly, reducing friction.
C|Why should each shoe in the test carry the same weight inside?|Heavier shoes press down harder and have more friction.|So they look the same.#It makes no difference.#So they slide faster.|Weight changes friction, so it must be kept the same for a fair test.|@shoes
C|What happens to a ball rolling on grass without anything pushing it?|It slows down and stops because of friction.|It speeds up.#It rolls forever.#It floats.|Friction with the grass and air resistance slow it down.
C|A box is hard to push across a carpet but easy across a polished floor. Why?|The carpet gives more friction.|The polished floor gives more friction.#The box is heavier on carpet.#Gravity is stronger on carpet.|The rougher carpet grips the box more.
` },

  { key: 'mechanisms', unit: 'forces', name: 'Levers, pulleys and gears',
    hint: 'Levers, pulleys and gears let a small force have a bigger effect.',
    pics: {
      lever: () => lever({ pivot: 0.3 }),
      far: () => lever({ pivot: 0.7 }),
      pulley: () => pulley(),
      gears: () => gears(),
      seesaw: () => table({ head: ['Distance of push from pivot', 'Force needed to lift the load'], rows: [['10 cm', '40 N'], ['20 cm', '20 N'], ['40 cm', '10 N']] }),
    },
    data: `
C|What is the point a lever turns on called?|pivot|pulley#gear#axle|The pivot (or fulcrum) is the point the lever turns around.
C|Which of these is a lever?|a seesaw|a ball#a cup#a pencil case|A seesaw turns on a pivot in the middle.
C|What is a pulley?|a wheel with a rope that helps lift loads|a type of lever with no pivot#a toothed wheel#a spring|Pulling down on the rope lifts the load up.
F|Gears are wheels with teeth that fit together.|true|When one gear turns, it turns the other.
C|Why do we use levers?|to lift or move loads with a smaller force|to make things heavier#to make friction#to measure time|A lever can make a small push lift a big load.
C|Which tool uses a lever?|a bottle opener|a ruler#a sponge#a spoon of sugar|The opener turns on a pivot to lift the cap.
C|Where would you find gears?|inside a bicycle|in a sandwich#in a glass of water#in a pillow|Bicycle chains link gear wheels.
C|The pivot in this lever is close to the load. What does that mean?|A small push can lift the load.|A huge push is needed.#The load cannot be lifted.#The lever will not turn.|The closer the pivot is to the load, the less force you need.|@lever
C|Look at this lever. What could make it easier to lift the load?|move the pivot closer to the load|move the pivot further from the load#make the load heavier#push nearer the pivot|Moving the pivot towards the load reduces the force needed.|@far
C|What does this pulley let you do?|pull down to lift the load up|push the load sideways#make the load lighter in kilograms#turn gears|A single pulley changes the direction of the force.|@pulley
C|Gear A turns clockwise. Which way does gear B turn?|anticlockwise|clockwise#it does not turn#both ways at once|Gears that touch always turn in opposite directions.|@gears
C|The small gear A turns the big gear B. Which turns faster?|gear A|gear B#they turn at the same speed#neither turns|The small gear has to turn more times for each turn of the big gear.|@gears
C|Use the table. What happens to the force needed as you push further from the pivot?|It gets smaller.|It gets bigger.#It stays the same.#It goes up, then down.|At 10 cm it took 40 N. At 40 cm it took only 10 N.|@seesaw
C|Use the table. What force was needed when pushing 20 cm from the pivot?|20 N|40 N#10 N#80 N|The table shows 20 N at 20 cm.|@seesaw
F|Using more pulleys can make it easier to lift a heavy load.|true|Several pulleys share the load, so you need less force.
C|Why is a long spanner easier to use than a short one?|The longer handle means a smaller force is needed.|Long spanners are lighter.#Short spanners have no pivot.#Long spanners make nuts smaller.|Pushing further from the pivot gives more turning effect.
C|Which of these uses gears?|a clock with hands|a seesaw#a wheelbarrow handle#a crowbar|Gears inside the clock turn the hands at different speeds.
C|In the lever test, what should stay the same?|the load and where it sits|the distance of the push#the force needed#nothing|Only the distance of the push changes. The force is what is measured.|@seesaw
C|Archimedes said, "Give me a place to stand and I will move the Earth." What was he talking about?|how powerful a long lever can be|how heavy the Earth is#how gears make clocks#how pulleys make ropes|With a long enough lever, a small force can move a huge load.
C|Why do cranes on building sites use pulleys?|to lift heavy loads with less force|to make loads heavier#to slow the work down#to keep the crane warm|Pulleys make lifting heavy materials easier.
` },
];
