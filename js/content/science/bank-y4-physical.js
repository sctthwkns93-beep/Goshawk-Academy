// Year 4 Science: States of matter, Sound, Electricity. Written by hand.
// Same line format as bank-y4-life.js. Never insert or reorder lines: replace lines in place.
import { circuit, waterCycle, thermometer, barChart, table, bottles } from './pictures.js';

export const Y4_PHYSICAL = [
  { key: 'solidsliquidsgases', unit: 'states', name: 'Solids, liquids and gases',
    hint: 'Solids keep their shape. Liquids flow and take the shape of their container. Gases spread out to fill any space.',
    pics: {
      shape: () => table({ head: ['Material', 'Keeps its shape?', 'Can be poured?'], rows: [['brick', 'yes', 'no'], ['milk', 'no', 'yes'], ['rice', 'each grain does', 'yes']] }),
    },
    data: `
C|Which of these is a solid?|wooden block|water#steam#air|A wooden block keeps its own shape, so it is a solid.
C|Which of these is a liquid?|milk|ice#sand#oxygen|Milk flows and takes the shape of its container.
C|Which of these is a gas?|the air in a balloon|juice#a stone#butter|Air is a gas. It spreads out to fill the balloon.
F|A liquid takes the shape of its container.|true|Pour water into a jug or a glass and it takes that shape.
C|Which of these keeps its own shape?|a solid|a liquid#a gas#juice|Solids keep their shape unless you cut, bend or break them.
F|A gas can spread out to fill a whole room.|true|That is why you can smell cooking from across the room.
C|Which of these can be poured?|orange juice|a brick#a pencil#an ice cube|Liquids can be poured. Orange juice is a liquid.
C|Sand can be poured. Why is it still a solid?|Each grain keeps its own shape.|It is wet.#It is a gas.#It is heavy.|Sand is made of tiny solid grains. Each grain keeps its shape.
F|Gases have no weight at all.|false|Gases do have weight. A pumped up ball weighs a little more than a flat one.
C|What happens when you push a gas into a smaller space?|It can be squashed into the smaller space.|It turns into a solid.#It disappears.#It gets bigger.|Gases can be squashed. That is how a bike pump fills a tyre.
C|Which of these is not a liquid?|chocolate bar|honey#oil#vinegar|A chocolate bar keeps its shape, so it is a solid.
C|Which group are all gases?|oxygen, steam, carbon dioxide|water, oxygen, ice#steam, milk, air#wood, air, water|Oxygen, steam and carbon dioxide are all gases.
C|Josh weighs a flat ball, then pumps it full of air and weighs it again. What should he find?|The pumped up ball weighs a little more.|It weighs less.#It weighs exactly the same.#It floats off the scales.|The air pumped in has weight, so the ball gets a little heavier.
C|Which of these is a solid with lots of gas trapped inside?|sponge|water#steam#juice|A sponge is a solid full of tiny air pockets.
C|Why can you smell cooking from another room?|Gas from the food spreads through the air.|The smell is a solid.#The walls are thin.#Liquids fly through the air.|Gases spread out and fill the space, carrying the smell.
C|Shaving foam is a liquid with lots of what trapped inside it?|gas|sand#metal#ice|Foam is made of bubbles of gas trapped in a liquid.
F|A fizzy drink has gas in it.|true|The bubbles are carbon dioxide gas.
C|Use the table. Which material is a liquid?|milk|brick#rice#none of them|Milk does not keep its shape and can be poured.|@shape
C|Use the table. Rice can be poured. Which result shows it is a solid?|Each grain keeps its shape.|It can be poured.#It is in the table.#It is a food.|Being able to pour it is not enough. Each grain is a solid that keeps its shape.|@shape
C|Which state of matter flows and fills the whole of any container it is in?|gas|liquid#solid#ice|A liquid only fills the bottom of a container. A gas spreads to fill all of it.
` },

  { key: 'changingstate', unit: 'states', name: 'Changing state',
    hint: 'Melting: solid to liquid. Freezing: liquid to solid. Evaporating: liquid to gas. Condensing: gas to liquid.',
    pics: {
      warm: () => thermometer(25, { min: -10, max: 50, step: 10 }),
      cold: () => thermometer(-5, { min: -20, max: 30, step: 10 }),
      boil: () => thermometer(100, { min: 0, max: 120, step: 20 }),
      melt: () => barChart({ labels: ['Fridge', 'Classroom', 'Sunny windowsill'], values: [90, 45, 20], axis: 'Time to melt (minutes)', step: 10, max: 90 }),
    },
    data: `
C|What happens to ice when it warms up?|It melts.|It freezes.#It condenses.#It gets harder.|When ice warms above 0 °C it melts into water.
C|What is it called when a liquid turns into a solid?|freezing|melting#evaporating#boiling|Water freezes into ice when it gets cold enough.
C|What is it called when a liquid turns into a gas?|evaporating|freezing#melting#condensing|Water evaporates into water vapour, a gas.
F|Chocolate melts when it is warmed.|true|Heat turns solid chocolate into a liquid.
C|At what temperature does water freeze?|0 °C|10 °C#50 °C#100 °C|Water freezes at 0 degrees Celsius.
C|At what temperature does water boil?|100 °C|0 °C#50 °C#37 °C|Water boils at 100 degrees Celsius.
C|What is it called when a gas turns into a liquid?|condensing|melting#freezing#evaporating|When water vapour cools, it condenses into drops of water.
C|What temperature does the thermometer show?|25 °C|20 °C#30 °C#35 °C|The liquid stops halfway between 20 and 30, which is 25 °C.|@warm
C|What temperature does the thermometer show?|−5 °C|5 °C#−10 °C#0 °C|The liquid stops halfway between 0 and −10, which is 5 degrees below zero.|@cold
C|Why do wet clothes on a washing line dry?|The water evaporates into the air.|The water freezes.#The water melts.#The pegs soak it up.|Warm air and wind make the water evaporate.
C|Why do drops of water appear on a cold window?|Water vapour in the air condenses on the cold glass.|Rain comes through the glass.#The glass melts.#Ice evaporates from the glass.|Water vapour cools when it touches cold glass and turns back into liquid.
F|Water can evaporate without boiling.|true|Puddles dry up on a sunny day even though they never boil.
C|Ice cream is left in the sun. What change of state happens?|melting|freezing#condensing#evaporating|The solid ice cream warms up and becomes a liquid.
C|Ice cubes were left in three places. Where did they melt fastest?|sunny windowsill|fridge#classroom#they all melted at the same time|The sunny windowsill bar is shortest: 20 minutes.|@melt
C|What conclusion can you make from this bar chart?|The warmer the place, the faster the ice melted.|The colder the place, the faster the ice melted.#Ice melts at the same speed everywhere.#Ice never melts in a fridge.|The warmest place had the shortest time and the coldest place had the longest.|@melt
C|To make the ice test fair, what must be kept the same?|the size of the ice cubes|the place each cube is left#nothing at all#the time each cube takes to melt|The place is what is being tested and the time is what is measured. Everything else stays the same.
C|Which change of state happens when a puddle disappears on a sunny day?|evaporation|condensation#freezing#melting|The water turns into water vapour and goes into the air.
C|Butter, chocolate and ice all do what when they are warmed gently?|melt|boil#freeze#condense|Each one turns from a solid into a liquid.
F|Different materials melt at different temperatures.|true|Ice melts at 0 °C, but iron must be heated in a very hot furnace to melt.
C|This thermometer is in a pan of water on a hob. What is the water doing?|boiling|freezing#melting#condensing|The thermometer shows 100 °C, the temperature at which water boils.|@boil
` },

  { key: 'watercycle', unit: 'states', name: 'The water cycle',
    hint: 'Water evaporates, condenses into clouds, falls as rain (precipitation) and collects in rivers and seas.',
    pics: {
      cycle: () => waterCycle(),
      dishes: () => barChart({ labels: ['Sunny place', 'Shady place'], values: [20, 60], axis: 'Water left (ml)', step: 20, max: 100 }),
    },
    data: `
C|What is happening at arrow 1?|Water evaporates from the sea.|Rain falls.#Water flows back to the sea.#Clouds form.|The Sun warms the sea and water rises into the air as water vapour.|@cycle
C|What is happening at number 3?|Rain falls from the cloud.|Water evaporates.#Water flows into the sea.#The Sun heats the sea.|Water falls from the cloud as rain. This is precipitation.|@cycle
C|What heats the water in the sea so it evaporates?|the Sun|the Moon#the wind#the clouds|Heat from the Sun makes water evaporate.
F|Clouds are made of tiny drops of water.|true|Water vapour cools and condenses into tiny drops, which we see as clouds.
C|What is rain, snow or hail called in the water cycle?|precipitation|evaporation#condensation#collection|Any water falling from clouds is precipitation.
C|Where does most rain water end up?|in rivers, lakes and the sea|in the sky forever#inside rocks forever#in space|Rain collects and flows into rivers, lakes and the sea.
F|The water cycle uses the same water again and again.|true|The same water keeps going round: up as vapour, down as rain.
C|What happens at number 2?|Water vapour cools and condenses to form clouds.|Water evaporates from the sea.#Rain falls.#Water flows downhill.|High in the sky the air is cold, so water vapour condenses into cloud.|@cycle
C|What is happening at number 4?|Water flows back to the sea.|Water evaporates.#Clouds form.#Rain falls.|Rain collects in rivers that flow back to the sea. This is collection.|@cycle
C|Why does water vapour condense into clouds high in the sky?|The air up there is colder.|The air up there is hotter.#The wind pushes it together.#Clouds pull water up.|Cold air cools water vapour, so it condenses.
C|What is the name for water when it is a gas in the air?|water vapour|ice#rain#hail|Water as a gas is called water vapour.
C|Which part of the water cycle is collection?|water gathering in rivers, lakes and seas|water falling as rain#water turning into a gas#clouds forming|Collection is when water gathers together again on the ground.
C|Amir puts the same amount of water in two dishes, one in a sunny place and one in a shady place. What is he testing?|whether warmth makes water evaporate faster|whether water is wet#how heavy dishes are#what colour water is|He changes only the place, so he is testing whether warmth affects evaporation.
C|Amir measured the water left after 3 days. In which place did more water evaporate?|the sunny place|the shady place#the same in both#no water evaporated|Less water was left in the sunny dish, so more had evaporated.|@dishes
C|Both dishes started with 100 ml. How much water evaporated from the sunny dish?|80 ml|20 ml#60 ml#40 ml|20 ml was left. 100 take away 20 is 80 ml.|@dishes
C|Puddles dry up faster on a warm, windy day. Why?|Warmth and wind both speed up evaporation.|Wind makes the water freeze.#Less rain falls on windy days.#The Sun cools the water.|Warm, moving air takes water vapour away quickly.
C|Which list shows the water cycle in the right order?|evaporation, condensation, precipitation, collection|condensation, evaporation, collection, precipitation#precipitation, evaporation, collection, condensation#collection, condensation, evaporation, precipitation|Water evaporates, condenses into clouds, falls as precipitation and collects, then starts again.
F|The water you drink today may once have been in the sea.|true|Water has been going round the water cycle for millions of years.
C|Why does a mirror steam up after a hot shower?|Water vapour condenses on the cold mirror.|The mirror evaporates.#Water freezes on the mirror.#The mirror melts.|Warm, wet air cools on the mirror and turns back into tiny drops.
C|Why is the water cycle important for living things?|It brings fresh water to the land.|It stops the wind.#It makes the Sun shine.#It turns water into rock.|Rain gives plants, animals and people the fresh water they need.
` },

  { key: 'soundsmade', unit: 'sound', name: 'How sounds are made',
    hint: 'Every sound is made by something vibrating. The vibrations travel to your ear.',
    pics: {
      muffle: () => table({ head: ['Material around the clock', 'Could still hear it from'], rows: [['foil', '8 m'], ['bubble wrap', '5 m'], ['cotton wool', '2 m']] }),
    },
    data: `
C|What makes all sounds?|vibrations|light#magnets#heat|Sounds are made when something vibrates, moving quickly back and forth.
C|When you pluck a guitar string, what does it do?|vibrates|melts#stays still#glows|The string vibrates, and that makes the sound.
F|Sound can travel through air.|true|Vibrations pass through the air to your ears.
C|Which part of your body collects sound?|ears|eyes#nose#hands|Your ears collect sound vibrations.
C|You hit a drum. What vibrates to make the sound?|the drum skin|the light#the drum's colour#nothing|The skin vibrates when you hit it.
F|Sound can travel through empty space where there is no air.|false|Sound needs something to travel through, such as air, water or a solid.
C|Sound can travel through solids, liquids and what else?|gases|light#empty space#shadows|Sound travels through gases such as air, as well as solids and liquids.
C|How does sound get from a bell to your ear?|Vibrations travel through the air.|Light carries it.#It jumps.#Magnets pull it.|The bell makes the air vibrate, and the vibrations reach your ear.
C|Why does a ruler twanged on a desk make a sound?|It vibrates.|It glows.#It melts.#It is stuck down.|The ruler moves up and down quickly. That vibration makes the sound.
F|Whales can hear each other through water.|true|Sound travels well through water.
C|What is the part inside your ear that vibrates when sound reaches it?|eardrum|ear lobe#nose#tongue|The eardrum vibrates and sends signals to your brain.
C|Which would muffle (block) sound best?|thick curtains|a glass window#a thin sheet of metal#thin paper|Thick, soft materials soak up sound vibrations.
C|Use the table. Which material muffled the sound best?|cotton wool|foil#bubble wrap#they were all the same|With cotton wool you had to be closest, only 2 m, to hear the clock.|@muffle
C|In this test, what should stay the same each time?|the clock and the listener|the material#how far away you can hear it#nothing|Only the material should change, so the test is fair.|@muffle
C|Why should the clock test be done more than once?|to check the results are reliable|to change the clock each time#to finish faster#to make the clock louder|Repeating a test shows whether the results are the same each time.
C|Why do astronauts on a spacewalk use radios to talk?|There is no air in space to carry sound.|Space is too noisy.#Their helmets are too thick.#Sound is too fast in space.|With no air there is nothing to carry the vibrations.
C|A string telephone (two cups joined by a string) works best when the string is:|pulled tight|loose and floppy#wet#cut in half|A tight string carries the vibrations from one cup to the other.
F|Sound gets fainter as it travels further from where it was made.|true|The vibrations spread out and get weaker.
C|What do all musical instruments do to make a sound?|make something vibrate|use electricity#use strings#use keys|Strings, skins, reeds and air inside pipes all vibrate.
C|What makes the buzz of a bee?|its wings vibrating quickly|its legs walking#its eyes#its stripes|A bee's wings beat very fast, and the vibrations make the buzz.
` },

  { key: 'pitch', unit: 'sound', name: 'Pitch',
    hint: 'Pitch is how high or low a sound is. Faster vibrations make a higher pitch.',
    pics: {
      bottles: () => bottles([20, 50, 80]),
      bands: () => table({ head: ['Rubber band', 'Pitch when plucked'], rows: [['thin', 'high'], ['medium', 'middle'], ['thick', 'low']] }),
    },
    data: `
C|What does pitch mean?|how high or low a sound is|how loud a sound is#how long a sound lasts#how far a sound goes|A whistle has a high pitch. A big drum has a low pitch.
C|Which guitar string makes the highest pitch?|a short, thin, tight string|a long string#a thick string#a loose string|Short, thin and tight strings vibrate fastest, so they sound highest.
F|A big drum makes a lower sound than a small drum.|true|A big drum skin vibrates more slowly, so it sounds lower.
C|Which animal makes a high pitched sound?|mouse|lion#cow#bear|A mouse squeaks with a high pitch.
C|What happens to the pitch when you tighten a guitar string?|It goes higher.|It goes lower.#It stays the same.#It gets quieter.|A tighter string vibrates faster, so the pitch rises.
F|Pitch and volume mean the same thing.|false|Pitch is how high or low a sound is. Volume is how loud or quiet it is.
C|Which instrument usually plays the lowest notes?|double bass|violin#recorder#triangle|The double bass is big with long, thick strings, so its notes are low.
C|You blow across the top of each bottle. Which makes the highest pitch?|C|A#B#they all sound the same|When you blow, the air inside vibrates. C has the least air, so it sounds highest.|@bottles
C|A short tube and a long tube are blown. Which makes the lower note?|the long tube|the short tube#both the same#neither|A long column of air vibrates more slowly, so it sounds lower.
C|Why does a small drum have a higher pitch than a big one?|Its skin vibrates faster.|Its skin vibrates more slowly.#It is louder.#It is made of plastic.|Smaller skins vibrate faster, which makes a higher pitch.
C|On a xylophone, which bars play the highest notes?|the shortest bars|the longest bars#the widest bars#the middle bars|Short bars vibrate faster, so they play higher notes.
F|Fast vibrations make high pitched sounds.|true|The faster something vibrates, the higher the pitch.
C|Use the table. What pattern does it show?|The thicker the band, the lower the pitch.|The thicker the band, the higher the pitch.#Thickness makes no difference.#The thinner the band, the lower the pitch.|Thin was high and thick was low.|@bands
C|Lily tests whether the length of a ruler hanging over a desk changes the pitch. What should she change?|the length hanging over the edge|the desk#how hard she twangs it#the room she is in|The length is the one thing she is testing, so it is the only thing she changes.
C|In Lily's test, what should she keep the same?|how hard she twangs the ruler|the length over the edge#the pitch#nothing at all|Twanging with the same force keeps the test fair. The pitch is what she listens for.
C|You tap each bottle gently with a spoon. Which makes the highest pitch?|A|C#B#they all sound the same|When you tap, the glass and water vibrate. A has the least water, so it vibrates fastest. This is the opposite of blowing.|@bottles
C|A guitarist presses a string down to make the part that vibrates shorter. What happens to the pitch?|It gets higher.|It gets lower.#It stays the same.#It gets quieter.|A shorter string vibrates faster, so the pitch rises.
C|Why does a man's voice usually sound lower than a young child's?|His vocal cords are longer and thicker.|He shouts more.#His ears are bigger.#He breathes faster.|Longer, thicker vocal cords vibrate more slowly.
F|A recorder plays a lower note when you cover more of its holes.|true|Covering more holes makes a longer column of air vibrate, which sounds lower.
C|Which change would not change the pitch of a guitar string?|plucking it harder|making it tighter#making it shorter#using a thicker string|Plucking harder makes the sound louder, not higher.
` },

  { key: 'volume', unit: 'sound', name: 'Volume',
    hint: 'Bigger vibrations make louder sounds. Sounds get fainter as you move further away.',
    pics: {
      distance: () => barChart({ labels: ['1 m', '2 m', '4 m', '8 m'], values: [80, 70, 60, 50], axis: 'Sound level (dB)', step: 10, max: 90 }),
      playground: () => table({ head: ['Time', 'Sound level'], rows: [['9 am', '60 dB'], ['lunchtime', '85 dB'], ['3 pm', '65 dB']] }),
    },
    data: `
C|What does volume mean?|how loud or quiet a sound is|how high or low a sound is#how long a sound lasts#what makes a sound|Volume tells us how loud a sound is.
C|How do you make a drum sound louder?|hit it harder|hit it more gently#paint it#hit it less often|Hitting harder makes bigger vibrations, which are louder.
F|Sounds get quieter the further away you are.|true|The vibrations spread out and get weaker.
C|What unit is used to measure how loud a sound is?|decibels|metres#grams#degrees Celsius|Sound level is measured in decibels (dB).
C|Which sound is the loudest?|a fire alarm|a whisper#a ticking watch#a cat purring|A fire alarm is made loud so everyone hears it.
F|Bigger vibrations make louder sounds.|true|The bigger the vibrations, the louder the sound.
C|Why do people wear ear defenders near loud machines?|to protect their hearing|to keep warm#to hear better#to look smart|Very loud sounds can damage hearing.
C|Why is a whisper quiet?|The vibrations are small.|The vibrations are large.#It is high pitched.#It travels fast.|Small vibrations make quiet sounds.
C|What happens to the sound level as you move further from the speaker?|It goes down.|It goes up.#It stays the same.#It goes up, then down.|Each bar is shorter than the last as the distance grows.|@distance
C|What was the sound level at 4 m?|60 dB|70 dB#50 dB#80 dB|Find 4 m along the bottom. Its bar reaches 60.|@distance
F|Covering your ears makes sounds seem quieter.|true|Your hands block some of the vibrations.
C|Which would make a guitar sound quieter?|plucking the string gently|plucking harder#tightening the string#making the string shorter|Gentle plucking makes smaller vibrations. Tightening or shortening changes the pitch.
C|Why can very loud sounds damage your ears?|Very strong vibrations can harm the inside of the ear.|They are too high.#They make your ears grow.#They are made of light.|Strong vibrations can damage the delicate parts inside the ear.
C|Noah wants to measure how loud the playground is at different times. Which tool should he use?|a sound level meter|a thermometer#a ruler#a stopwatch|A sound level meter (or data logger) measures sound in decibels.
C|Use the table. When was the playground loudest?|lunchtime|9 am#3 pm#it was the same all day|Lunchtime had the highest reading, 85 dB.|@playground
C|Why does a sound get fainter as you walk away from it?|The vibrations spread out and get weaker.|The sound gets higher.#The air stops it completely.#Sound can only travel 1 metre.|As vibrations spread out over a bigger space, they get weaker.
C|Which would be best on the walls of a music room to stop sound escaping?|thick, soft foam|thin glass#shiny metal sheets#paper|Thick, soft materials soak up sound vibrations.
F|A sound can be loud and low pitched at the same time.|true|Thunder is a loud, low sound.
C|You speak through a cone, like a megaphone. Why does your voice sound louder to someone in front of you?|The cone sends more of the sound towards them.|The cone makes your voice higher.#The cone stores sound.#The cone cools the air.|The cone stops the sound spreading out everywhere, so more of it goes forward.
C|Which sound has the smallest vibrations?|a pin dropping|a door slamming#a lion roaring#thunder|Quiet sounds come from small vibrations.
` },

  { key: 'circuits', unit: 'electricity', name: 'Circuits and components',
    hint: 'A bulb lights only if the circuit is a complete loop with a cell.',
    pics: {
      cellA: () => circuit({ top: ['bulb'], bottom: ['cell'], labels: { 1: 'A' } }),
      bulbA: () => circuit({ top: ['bulb'], bottom: ['cell'], labels: { 0: 'A' } }),
      simple: () => circuit({ top: ['bulb'], bottom: ['cell'] }),
      gap: () => circuit({ top: ['bulb', 'gap'], bottom: ['cell'] }),
      buzzerA: () => circuit({ top: ['buzzer'], bottom: ['cell'], labels: { 0: 'A' } }),
      nocell: () => circuit({ top: ['bulb'], bottom: [] }),
      motor: () => circuit({ top: ['bulb', 'motor'], bottom: ['cell'] }),
      gap2: () => circuit({ top: ['bulb', 'buzzer', 'gap'], bottom: ['cell'] }),
      results: () => table({ head: ['Circuit', 'Did the bulb light?'], rows: [['cell, bulb, full loop', 'yes'], ['bulb, wires, no cell', 'no'], ['cell, bulb, gap in loop', 'no']] }),
    },
    data: `
C|What is part A?|cell|bulb#switch#buzzer|A cell (often called a battery) pushes electricity around the circuit.|@cellA
C|What is part A?|bulb|cell#switch#motor|A bulb lights up when electricity flows through it.|@bulbA
C|What does a cell do in a circuit?|It pushes electricity around the circuit.|It makes light.#It stops electricity.#It makes a sound.|The cell is the power source for the circuit.
F|A circuit must be a complete loop for a bulb to light.|true|Electricity can only flow around a complete loop.
F|The bulb in this circuit will light.|true|There is a cell and a complete loop, so electricity can flow.|@simple
F|The bulb in this circuit will light.|false|There is a gap, so the loop is not complete.|@gap
C|Which part makes a sound in a circuit?|buzzer|bulb#cell#wire|A buzzer makes a sound when electricity flows through it.
C|What does a motor do in a circuit?|It spins.|It lights up.#It makes a beep.#It stores electricity.|A motor turns, and can make things like fans move.
C|What is part A?|buzzer|motor#bulb#switch|This is a buzzer. It makes a sound in a complete circuit.|@buzzerA
C|Why will this bulb not light?|There is no cell.|The wire is too long.#There is only one bulb.#The bulb is too big.|Without a cell, nothing pushes electricity around the circuit.|@nocell
C|Which of these uses mains electricity?|a kettle plugged into the wall|a torch#a battery toy car#a battery remote control|Mains electricity comes from wall sockets.
F|Mains electricity is much more dangerous than a cell.|true|Mains electricity is very powerful and can kill. Never play with sockets.
C|Mo wants to test if adding more cells makes a bulb brighter. What should he change?|the number of cells|the bulb#the switch#the length of the wires|The number of cells is what he is testing, so it is the only thing he changes.
C|In Mo's test, what should he keep the same?|the bulb and the wires|the number of cells#how bright the bulb is#nothing|Keeping the bulb and wires the same makes the test fair.
F|The bulb and the motor will both work in this circuit.|true|They are in a complete loop with a cell, so electricity flows through both.|@motor
C|What would make the bulb and buzzer in this circuit work?|join the gap with a wire|add another gap#take out the cell#remove the bulb|Joining the gap completes the loop.|@gap2
F|If the only bulb in a simple loop breaks, the loop is still complete.|false|A broken bulb makes a gap in the loop, so the circuit stops working.
C|Which of these is not needed to make a bulb light?|a switch|a cell#wires#a complete loop|A switch is useful, but a cell, wires and a complete loop are enough to light a bulb.
C|Use the table. What do the results show a bulb needs?|a cell and a complete loop|only a bulb#only wires#a gap in the loop|The bulb only lit when there was a cell and a full loop.|@results
C|Why should you never poke anything into a plug socket?|Mains electricity can give a deadly shock.|It wastes batteries.#It makes the lights flicker.#The socket will run out of power.|Mains electricity is strong enough to badly hurt or kill.
` },

  { key: 'switches', unit: 'electricity', name: 'Switches',
    hint: 'An open switch makes a gap. A closed switch completes the loop.',
    pics: {
      open: () => circuit({ top: ['bulb', 'switch-open'], bottom: ['cell'] }),
      closed: () => circuit({ top: ['bulb', 'switch-closed'], bottom: ['cell'] }),
      switchA: () => circuit({ top: ['bulb', 'switch-open', 'buzzer'], bottom: ['cell'], labels: { 1: 'A' } }),
      closedgap: () => circuit({ top: ['bulb', 'switch-closed', 'gap'], bottom: ['cell'] }),
      two: () => circuit({ top: ['bulb', 'switch-open'], bottom: ['cell', 'switch-closed'] }),
      both: () => circuit({ top: ['buzzer', 'switch-closed', 'motor'], bottom: ['cell'] }),
      results: () => table({ head: ['Switch', 'Bulb'], rows: [['open', 'off'], ['closed', 'on'], ['open', 'off'], ['closed', 'on']] }),
    },
    data: `
C|What does a switch do?|It opens or closes a gap in a circuit.|It makes electricity.#It makes the bulb brighter.#It stores electricity.|A switch lets you break or complete the loop.
F|The bulb will light with the switch like this.|false|The switch is open, so there is a gap in the loop.|@open
F|The bulb will light with the switch like this.|true|The switch is closed, so the loop is complete.|@closed
C|When a switch is on, is the circuit complete or broken?|complete|broken#empty#melted|Switching on closes the gap and completes the loop.
C|Which of these has a switch?|a torch|a pencil#a spoon#a book|A torch has a switch to turn the light on and off.
F|Turning a switch off makes a gap in the circuit.|true|Off means the switch is open, leaving a gap.
C|Why are switches useful?|They let us turn things on and off easily.|They make cells last forever.#They make bulbs brighter.#They make circuits longer.|Switches control when electricity flows.
C|What could you do to make this bulb light?|close the switch|take out the cell#add a gap#turn the bulb upside down|Closing the switch completes the loop.|@open
C|What is part A?|switch|cell#bulb#buzzer|Part A is a switch. It is open, so nothing works yet.|@switchA
F|The bulb will light.|false|The switch is closed, but there is still a gap in the loop.|@closedgap
C|A doorbell rings only while you press the button. What is the button?|a switch|a cell#a bulb#a wire|Pressing the button closes the circuit, like a switch.
C|What are the parts inside a switch that touch made from, so electricity can pass?|metal|plastic#wood#rubber|Metal is a conductor, so electricity flows when the metal parts touch.
C|Isla made a pressure pad switch from card and foil for a burglar alarm. How can she test it?|Step on it and listen for the buzzer.|Look at its colour.#Weigh it.#Leave it in a cupboard.|Pressing the pad should close the circuit and sound the buzzer.
C|Isla's buzzer sounded in 9 out of 10 tests. What does this tell her?|It mostly works, but she should find out why it failed once.|It never works.#It always works perfectly.#The cell is the wrong colour.|Most results show it works, but she should check what went wrong in one test.
C|Which change would make this bulb light?|close the top switch|open the bottom switch#remove the bulb#add a gap|The bottom switch is closed already. Closing the top one completes the loop.|@two
F|In a simple loop circuit, one switch can turn off all the parts.|true|Opening the switch breaks the only loop, so everything stops.
C|Why do light switches on walls have plastic covers?|Plastic is an insulator, so it keeps us safe from shocks.|Plastic is shiny.#Plastic is a conductor.#Plastic is heavy.|Plastic does not let electricity pass, so it protects your fingers.
C|Use the table. What do the results show?|The bulb is on only when the switch is closed.|The bulb is on when the switch is open.#The switch makes no difference.#The bulb is always on.|Every time the switch was closed, the bulb was on.|@results
C|What will happen in this circuit?|The buzzer sounds and the motor spins.|Only the buzzer works.#Only the motor works.#Nothing works.|The switch is closed and the loop is complete, so both parts work.|@both
C|Where can the switch go in a simple loop circuit?|anywhere in the loop|only next to the bulb#only next to the cell#outside the loop|In a simple loop, a switch works wherever it is placed.
` },

  { key: 'conductors', unit: 'electricity', name: 'Conductors and insulators',
    hint: 'Conductors let electricity pass. Most metals are conductors. Plastic, wood, rubber and glass are insulators.',
    pics: {
      coin: () => circuit({ top: ['bulb', { gap: 'coin' }], bottom: ['cell'] }),
      ruler: () => circuit({ top: ['bulb', { gap: 'plastic ruler' }], bottom: ['cell'] }),
      glass: () => circuit({ top: ['bulb', { gap: 'glass' }], bottom: ['cell'] }),
      spoons: () => table({ head: ['Object in the gap', 'Did the bulb light?'], rows: [['foil', 'yes'], ['plastic spoon', 'no'], ['steel spoon', 'yes'], ['wooden spoon', 'no']] }),
    },
    data: `
C|What is an electrical conductor?|a material that lets electricity pass through|a material that stops electricity#a type of cell#a type of bulb|Conductors, such as copper, let electricity flow.
C|Which material is a good conductor?|copper|plastic#wood#rubber|Copper is a metal and conducts electricity well. Wires are made of it.
C|Which material is an insulator?|rubber|iron#copper#aluminium foil|Rubber does not let electricity pass.
F|Metals are usually good conductors.|true|Most metals let electricity flow through them.
C|Why are wires covered in plastic?|Plastic is an insulator and keeps us safe.|Plastic is a conductor.#Plastic makes wires shiny.#Plastic makes electricity faster.|The plastic stops electricity reaching your hands.
F|The bulb will light with a metal coin in the gap.|true|The metal coin is a conductor, so it completes the loop.|@coin
F|The bulb will light with a plastic ruler in the gap.|false|Plastic is an insulator, so the loop is still broken.|@ruler
C|Which object would make the bulb light if it was put in the gap?|a steel paper clip|a wooden lolly stick#a plastic straw#a cotton thread|Steel is a metal, so it conducts electricity.
C|Which object would not make the bulb light if it was put in the gap?|a rubber band|an iron nail#a metal key#aluminium foil|Rubber is an insulator. The others are metals.
F|Tap water can conduct electricity.|true|That is why electrical things must be kept away from water.
C|Pencil lead (graphite) made a bulb light. What does this show?|Graphite is a conductor.|Graphite is an insulator.#Graphite is a metal.#Pencils are magnets.|Graphite is not a metal, but it still lets electricity pass.
C|Why should you never touch a switch with wet hands?|Water can carry electricity to you.|Water is an insulator.#Your hands will rust.#Switches melt in water.|Water conducts electricity, so wet hands could get a shock.
C|Use the table. Which objects are conductors?|foil and steel spoon|plastic spoon and wooden spoon#foil and wooden spoon#all of them|The bulb lit with foil and the steel spoon.|@spoons
C|Use the table. What can you conclude?|The metal objects were conductors.|All the spoons were conductors.#Wood is a conductor.#Plastic is a conductor.|Foil and steel are metals, and only they made the bulb light.|@spoons
C|Why should every object be tested in the same circuit?|so the test is fair|so it takes longer#so the bulb breaks#so the results are different|Using the same cell, bulb and wires means only the object changes.
C|Which part of a plug must be a conductor?|the metal pins|the plastic case#the cable cover#the label|Electricity flows through the metal pins into the cable.
C|Which material is best for the handle of an electrician's screwdriver?|plastic|steel#copper#aluminium|Plastic is an insulator, so it protects the electrician's hand.
F|Air is a good conductor of electricity.|false|Air is an insulator, which is why a gap stops a circuit working.
C|What will happen to this bulb?|It will not light, because glass is an insulator.|It will light, because glass is a conductor.#It will light very brightly.#It will flash on and off.|Glass does not let electricity pass.|@glass
C|Which of these is made of both a conductor and an insulator?|an electric cable|a copper coin#a rubber band#a wooden spoon|A cable has copper wire inside and a plastic cover outside.
` },
];
