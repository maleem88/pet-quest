// A prompt is one recording. Keep the first pass in teaching order.
const EnglishCurriculum = (() => {
  const stages = [
    [1,6,'الحروف والأصوات','Letters and sounds','4–5'],
    [7,11,'الجمل الأولى','First sentences','5–6'],
    [12,16,'تطوير مهارات القراءة','Developing reading skills','5–7'],
    [17,20,'القراءة بطلاقة','Reading fluency','6–9+']
  ];
  const labels = [null,
    ['أسماء الحروف الكبيرة','Uppercase letter names'],
    ['أسماء الحروف الصغيرة','Lowercase letter names'],
    ['الحرف الكبير والصغير معًا','Uppercase and lowercase pairs'],
    ['أصوات الحروف، مش أسماؤها','Letter sounds, not names'],
    ['دمج صوتين','Blend two sounds'],
    ['كلمات من ثلاثة حروف بحركات قصيرة','Three-letter words with short vowels'],
    ['جمل من كلمتين','Two-word sentences'],
    ['جمل من ثلاث كلمات','Three-word sentences'],
    ['جمل فيها a و the','Sentences with a and the'],
    ['جمل فيها صفات','Describing people and things'],
    ['كلمات المكان','Position words'],
    ['حرفان لصوت واحد','Digraphs · sh, ch, th, ck, ng'],
    ['حروف ساكنة متتالية','Consonant blends'],
    ['حرف e الصامت في آخر الكلمة','Silent e'],
    ['حروف متحركة معًا','Long vowels and vowel teams'],
    ['كلمات شائعة بنطق خاص','Common tricky words'],
    ['جمل أطول','Longer sentences'],
    ['أسئلة وتعجّب','Questions and expressions'],
    ['ربط الجمل','Joining ideas'],
    ['قصص قصيرة','Short stories']
  ];
  const units = text=>text.trim().split(/\s+/);
  const prompts = text=>text.trim().split(/\s*[|\n]\s*/);
  const groups=units(`
    sat tsa api pts ina nsp tin mat dim sad gat dog
    cop kid can cat pen hop red him rub big sun fan
    lip web fix van jam wax zip yes qip fox jug yam
    bag six ten pot fun bed
  `);
  const letters=fn=>groups.map(group=>[...group].map(fn).join(' '));
  const bank={
    1:letters(c=>c.toUpperCase()),
    2:letters(c=>c),
    3:letters(c=>c.toUpperCase()+' '+c),
    // Teach qu together as in "quiz". Model short vowels, hard c/g and x as in fox.
    4:letters(c=>c==='q'?'qu':c),
    5:prompts(`
      at|it|in|an|am|on|up|us|if|is
      as|it at|at in|it an|am at|in on|up it|an am|on us|if in
      is it|as if|up on|at an|up us|an in|am on|in it|us at|on up
      it in at|an am as|on up in|if it is|am in it`),
    6:prompts(`
      cat|sat|mat|hat|tap|pan|bag|cap|jam|ran
      sit|pin|pig|lid|dig|big|fit|lip|kit|hid
      dog|pot|hop|log|hot|top|nod|box|fox|dot
      bed|red|hen|pen|pet|wet|ten|leg|get|net
      sun|run|cup|bug|mud|bus|pup|hug|tub|cut
      cat sit|dog bed|pig sun|hat red|fox run|pet cat|big dog|wet pup|red hen|hot sun`),
    7:prompts(`
      I sit.|I sat.|I run.|I ran.|I hop.|I nod.|I dig.|I hid.|I win.|I fit.
      Sam sat.|Sam ran.|Sam hid.|Pat sat.|Pat ran.|Pat hid.|Tim sat.|Tim ran.|Tim hid.|Tim fell.
      Ben ran.|Ben sat.|Ben fell.|Meg sat.|Meg ran.|Meg hid.|Max ran.|Max fell.|Max hid.|Max sat.
      Sit up.|Get up.|Hop in.|Hop on.|Run in.|Run on.|Dig in.|Get in.|Get set.|Hop up.
      Dad sat.|Dad ran.|Dad hid.|Mom ran.|Mom sat.|Mom fell.|Pip hid.|Pip ran.|Kit sat.|Kit hid.`),
    8:prompts(`
      I can run.|I can sit.|I can hop.|I can dig.|I can win.|I can nod.|I can hum.|I can tap.|I can hit.|I can fit.
      Sam can run.|Pat can hop.|Tim can sit.|Ben can dig.|Meg can win.|Max can hum.|Mom can run.|Dad can hop.|Pip can sit.|Kit can dig.
      I am Sam.|I am six.|I am ten.|I am big.|I am hot.|I am wet.|I am sad.|I am mad.|I am up.|I am in.
      Sam is big.|Pat is wet.|Tim is six.|Meg is ten.|Ben is sad.|Max is hot.|Dad is up.|Mom is in.|Kit is fed.|Pip is red.
      Sam got up.|Pat sat up.|Tim ran in.|Ben got wet.|Meg fed Max.|Max dug it.|Dad cut it.|Mom did it.|Kit hid it.|Pip had fun.`),
    9:prompts(`
      The cat sat.|The dog ran.|The pig dug.|The hen hid.|The pup ran.|The fox hid.|The bug fell.|The lid fell.|The sun set.|The man sat.
      A cat ran.|A dog sat.|A pig hid.|A hen ran.|A fox sat.|A pup dug.|A bug hid.|A bat fell.|A man ran.|A kid hid.
      I had a cat.|I got a pen.|I met a man.|I fed a hen.|I dug a pit.|I had a nap.|I got a pet.|I hit a tin.|I cut a log.|I hid a cap.
      Pat the dog.|Pet the cat.|Get the cup.|Tap the lid.|Hug the pup.|Fix the net.|Rub the dog.|Cut the top.|Hit the pad.|Get the bag.
      Sam fed the pig.|Tim hid the pen.|Ben got the cup.|Meg had a hat.|Pat got a dog.|Dad fed the cat.|Mom met the vet.|Max had a nap.|Kit dug a pit.|Pip bit the bag.`),
    10:prompts(`
      The big dog ran.|The red hen sat.|The fat cat hid.|The wet pup ran.|The hot sun set.|The big pig dug.|The sad man sat.|The red bug hid.|The tan dog sat.|The big fox ran.
      A big cat ran.|A red bug fell.|A wet dog sat.|A big bat hid.|A fat pig sat.|A red hen ran.|A mad dog ran.|A big pot fell.|A big lid fell.|A red cap fell.
      The cat is big.|The hen is red.|The dog is wet.|The mug is hot.|The bag is tan.|The man is sad.|The hat is red.|The pup is fun.|The lid is big.|The bed is wet.
      I got a red pen.|I had a big bag.|I met a sad man.|I fed a fat cat.|I had a hot bun.|I got a tan hat.|I got a red box.|I fed a wet dog.|I had a big hug.|I got a red cap.
      Dad got a big van.|Mom had a hot mug.|Sam fed the red hen.|Meg got a wet rag.|Ben had a red bat.|Tim fed the big dog.|Pat got a tan bag.|Max bit the red cap.|Kit hid the big pen.|Pip dug a big pit.`),
    11:prompts(`
      The cat is on the bed.|The bug is on the rug.|The hat is on the peg.|The pup is on the mat.|The lid is on the pot.|The pen is on the pad.|The hen is on the log.|The cup is on the box.|The man is on the bus.|The sun is on the hill.
      The pig is in the mud.|The dog is in the tub.|The cat is in the box.|The pen is in the bag.|The bug is in the cup.|The jam is in the bun.|The fox is in the den.|The hen is in the pen.|The bat is in the hut.|The kid is in the van.
      The pup is by the bed.|The cat sat by the bin.|The bug hid by the log.|The bag is by the mat.|The bus is by the hill.|The man sat by the van.|The hat is by the cup.|The dog ran by the hut.|The hen sat by the pot.|The fox ran by the pen.
      The cat is under the bed.|The dog hid under the rug.|The pup sat under the cot.|The pen is under the hat.|The bug is under the lid.|The box is under the cot.|The cap is under the bag.|The hen hid under the hut.|The bat is under the mat.|The pig hid under the log.
      Put the lid on the pot.|Put the pen in the box.|Sit by the big red bag.|Put the cup on the mat.|The red hen sat on a log.|A wet dog sat in the sun.|A big cat hid under a bed.|The red bug sat on a hat.|Sam sat by the red van.|I hid a red pen in a cup.`),
    12:prompts(`
      I see a fish.|The fish is red.|The ship is big.|Shut the lid.|The fish is in the dish.|I can shop.|The shed is hot.|I can shut the box.|The shell is red.|The ship has a bell.
      The chick is wet.|I can chop it.|The chip is hot.|The chick can run.|The chick is on the ship.|Chop the log.|I can chat.|The chip fell in the dip.|I can rub my chin.|The chick hid in the shed.
      This is it.|That is fun.|This is a fish.|That is a ship.|I see them.|Then I got up.|The mat is thin.|A moth is in the tub.|The path is wet.|I had a bath.
      The duck sat.|I can kick.|The sock is red.|The rock is big.|A duck is on the deck.|Pack the bag.|The lock is shut.|I can pick a hat.|The duck ran back.|A chick can peck.
      I can sing.|The bell rang.|The song is long.|The king sat.|Hang up the bag.|The king can sing.|A moth has a wing.|The duck is in the bath.|The chick ran to the shed.|I put a shell in the dish.`),
    13:prompts(`
      The frog can jump.|The flag is red.|I can flip it.|The plum is big.|Clap for Sam.|The crab ran.|The drum is loud.|A grin lit up his face.|I can skip.|The sled is fast.
      Stop the bus.|Step on the mat.|Spin the top.|Spot the dog.|The skunk hid.|The snail is slow.|I can swim.|The twig is thin.|The stick is long.|The stamp is red.
      The tent is up.|I can bend.|The lamp is on.|The milk is cold.|Lift the lid.|The wind is strong.|I can help.|The gift is big.|The nest is empty.|The pond is still.
      The black cat slept.|The frog swam fast.|The crab dug in the sand.|I can clap and sing.|The plum is on the grass.|A drop fell on the grass.|The twins can skip.|The clock went tick tock.|The drum went bang.|The flag fell flat.
      The small frog sat on a rock.|A black hen ran past the shed.|I kept a shell in my hand.|The crab hid under a flat rock.|The wind swept the sand away.|The dog slept next to the tent.|I can spin and clap my hands.|We put up a tent at camp.|Ben spilt milk on his vest.|A little frog jumped into the pond.`),
    14:prompts(`
      I can bake.|I made a cake.|The cake is hot.|I put jam on a cake.|Sam has a cape.|The gate is shut.|I can wave.|The lake is still.|I came back late.|My name is Kate.
      I can ride.|I like my bike.|I can ride my bike.|The kite is red.|The line is long.|I can hide.|It is time to go.|I have five pens.|The dog is fine.|The sun can shine.
      I am home.|The bone is big.|The rope is long.|The fox hid in a hole.|A rose is in the pot.|I hope it fits.|The dog dug a hole.|The note is on the bed.|I can see the smoke.|My nose is red.
      The cube is red.|The mule can run.|The tube is long.|I like this tune.|The pup is cute.|I can use a pen.|June has a flute.|The cube is in the box.|The mule is by the gate.|We made up a tune.
      I ride my bike to the lake.|Kate can bake a big cake.|I hid a note in a box.|The dog ran home with a bone.|I made a kite with Dad.|The rope is by the gate.|We can hike up the hill.|I like the rose by the path.|Mike has a red cape and a mask.|June rode her bike all the way home.`),
    15:prompts(`
      The rain fell.|I can wait.|The train is late.|A snail is on the path.|I like to paint.|We play all day.|We play in the rain.|The hay is dry.|May I stay?|We put the paint away.
      I see a bee.|The tree is green.|My feet are wet.|We need a seat.|A seed fell down.|I can read.|The sea is blue.|The team ran fast.|We eat at six.|I see a leaf on the tree.
      The boat can float.|The goat is on the road.|I put on my coat.|We had toast for lunch.|The soap is wet.|The snow fell.|I can row the boat.|The seeds will grow.|The yellow duck is slow.|The wind can blow my hat away.
      The night is dark.|Turn on the light.|The moon is bright.|We saw a high hill.|The kite went up high.|The sky is blue.|A bird can fly.|I can tie my shoe.|I ate a slice of pie.|We might see a fox tonight.
      The blue boat is by the beach.|We need to feed the goats.|I can see the train from the road.|The rain made the grass grow.|A green leaf fell into the stream.|We stayed on the beach all day.|The snail left a trail on the stone.|I like to read in the shade.|We took a slow ride through the snow.|At night I see a bright light across the sea.`),
    16:prompts(`
      She said it was fun.|He said yes.|It was a hot day.|I was at home.|The dog was wet.|She was on the bus.|Dad said it was time.|Mom said I could play.|I said hello to the new boy.|We said good night.
      They can swim.|They went home.|They were late.|We were at the park.|The cups were empty.|They had a good time.|They put on their coats.|Their dog ran away.|I can hear their song.|They were glad to see us.
      I have one pen.|Give me one more.|One duck swam away.|I have two cats.|The two dogs ran home.|Come and sit here.|Some fish are red.|I want some milk.|Here is your bag.|There is a bug on your hat.
      I could hear a bird.|We could go by bus.|I would like a pear.|Would you like some tea?|We should go now.|You should take your coat.|My friend has a kite.|My friend came to play.|I know that song.|Do you know the way?
      I saw a bird in the tree.|Who was at the gate?|Where is your other shoe?|What did they say?|My little brother was happy.|We went to school together.|She gave me a piece of fruit.|They said we could stay for lunch.|There were two little birds on the roof.|I ran home because it was raining.`),
    17:prompts(`
      My little sister likes to play outside.|A tiny snail slid across the path.|We packed a picnic for the park.|The red bus stopped beside our school.|My best friend lives across the road.|A sleepy kitten curled up on my lap.|I like to watch the boats go by.|The little mouse hid behind a box.|Dad put fresh bread on the table.|We saw a rainbow above the hills.
      My brother wears his blue hat every day.|Our dog likes to sleep in the sun.|The wind blew my scarf into a tree.|I found a button under the kitchen chair.|The baby laughed at the funny little duck.|We made a tent with an old sheet.|A line of ants marched across the wall.|I drew a map of our little town.|My sister keeps her pencils in a tin.|The moon looked like a slice of melon.
      Every morning I feed the fish before school.|After lunch we walked down to the river.|On Friday our class planted seeds in pots.|At bedtime Mom reads us a funny story.|Before dinner I put the cups on the table.|In summer we eat cold grapes on the steps.|On the way home I saw a tiny lizard.|Early this morning a bird sang outside my window.|After the rain we jumped in the puddles.|At the weekend I helped Grandpa wash his car.
      The girl in the yellow coat waved at me.|My friend with the red bike won the race.|The puppy with white paws belongs to our neighbor.|A tall tree beside the gate gives us shade.|The last slice of cake is for my sister.|The small box under my bed holds my treasures.|The blue kite above the houses belongs to Sam.|A family of ducks crossed the road in a line.|The book on the top shelf is my favorite.|The smell of warm bread filled the whole house.
      I used a piece of string to fix my kite.|My little brother can count all the way to twenty.|We took a bus to visit our cousins in town.|The teacher showed us how to fold a paper boat.|A little brown rabbit hopped out of the tall grass.|My friend taught me a new game at the park.|I carried the eggs home in a small paper bag.|The children took turns pushing each other on the swing.|We spent the whole morning building a castle in the sand.|I watched the first star appear in the dark blue sky.`),
    18:prompts(`
      Why did you open the window?|Is it time to go?|Can I sit here?|Are you ready?|Did you see that?|Do you like cats?|Is this your hat?|Can we play outside?|Will it rain today?|Have you seen my bag?
      Who is at the door?|What is in the box?|Where did my sock go?|When does the bus come?|Why is the dog barking?|How do birds fly?|Which cup is yours?|Whose coat is this?|How many shells did you find?|What would you like for lunch?
      Look at that kite!|What a big splash!|Here comes the bus!|That was so much fun!|We won the race!|Watch out for the puddle!|I found my missing shoe!|What a lovely surprise!|The seeds have started to grow!|I did it all by myself!
      Can you help me, please?|Wait for me, Sam!|Where are we going, Dad?|Look, the baby is smiling!|Oh no, my ice cream is melting!|Hooray, our team scored a goal!|Excuse me, is this seat free?|Come on, we can do it!|Thank you for helping me, Ben!|Wow, that was a long jump!
      Would you rather fly or swim?|How did the frog get into the bath?|What happens when the last leaf falls?|Why does my shadow follow me around?|Where do the stars go in the morning?|Which story should we read together tonight?|Could we build a fort out of these boxes?|What a wonderful day for a picnic!|How lucky we are to have such good friends!|Can you believe we walked all that way?`),
    19:prompts(`
      I was hungry, so I made a sandwich.|I picked a pear and took a bite.|Sam waved and I waved back.|We ran to the bus and got on.|I drew a cat and gave it a hat.|Mom cooked dinner and Dad washed the dishes.|The sun came out and the snow melted.|We sat on the rug and read a book.|I opened the box and a toy popped out.|The wind blew and the leaves began to dance.
      I put on my socks, then I put on my shoes.|We ate lunch, then we went outside.|I washed the apple and then I cut it.|The bird hopped twice, then it flew away.|We packed our bags and then we left.|I wrote my name, then I drew a star.|First we dug a hole, then we planted a seed.|I mixed the paint and then I tried it on paper.|We counted to ten, then we opened our eyes.|First I fed the cat, then I filled her water bowl.
      I was tired, but I kept walking.|The box was big, but it was light.|We looked everywhere, but the key was gone.|I like carrots, but my brother likes peas.|The puppy is small, but it can run fast.|It was sunny, but the air was cold.|I could hear the bird, but I could not see it.|The hill was steep, but we reached the top.|I missed the ball, but I tried again.|The cake looked plain, but it tasted amazing.
      It was dark, so I turned on the light.|I felt cold, so I got a blanket.|We were early, so we waited by the gate.|The cup fell because I bumped the table.|I took my coat because it looked like rain.|The kitten hid because the bell was loud.|We shared the last bun because we were both hungry.|The path was wet, so we walked slowly.|I spoke softly because the baby was asleep.|The room was hot, so we opened a window.
      When the rain stopped, we went out to play.|While I stirred the soup, Dad cut the bread.|Before we left the park, we picked up our litter.|After I washed my hands, I helped make lunch.|If we leave now, we can catch the bus.|When the music stopped, everyone stood still.|Although the water was cold, I dipped my toes in.|As the sun went down, the street lights came on.|If you hold the string, I can tie the knot.|When we got home, we put our bags down and hugged Mom.`),
    20:prompts(`
      I found a little bird. It could not fly. I helped it get back to its nest.
      Max lost his hat. A gust of wind blew it back to him!
      My kitten hid in a box. Her tail gave her away.
      Sam dropped a seed. A small bird got a free lunch.
      I made a paper boat. It sailed across the bath.
      The rain stopped. We put on our boots and ran outside.
      Dad cut an apple in half. We each got a piece.
      I rang the bell. My friend opened the door with a grin.
      The lights went out. We made shadow animals with a little lamp.
      A frog jumped into the pond. Only a few ripples were left.
      We planted a bean in a pot. Every day I gave it water. Today I saw a leaf!
      I put my socks on in the dark. One was red. The other was green.
      A bee landed on my book. I waited quietly. Soon it flew to a flower.
      The cat sat by the door. I opened it for her. She went back to sleep.
      We built a tower of blocks. It fell with a crash. The baby clapped for more.
      I packed a picnic for two. My little sister brought her bear. We made room for three.
      A leaf fell into the stream. An ant climbed on top. Away it sailed!
      We heard a tap at the window. It was a branch. The wind was knocking for it.
      I drew a face in the sand. A wave washed it away. I drew a bigger one.
      Ben found a red mitten. He hung it on the gate. Soon a girl came back for it.
      I wanted to surprise Mom. I swept the kitchen floor before she got home. She noticed right away.
      We took our kite to the hill. There was no wind at all. We rolled down the hill instead.
      My dog brought me a stick. I threw it across the grass. He came back with a much bigger one.
      The bus was full when we got on. A boy moved his bag. Now there was space for me to sit.
      My brother and I made toast. He put jam on his slice. I traded half of mine for half of his.
      We saw tiny tracks in the snow. They led to a bush. Two long ears poked out from behind it.
      I found a shell beside the sea. I held it to my ear. It sounded like the waves behind me.
      The library was about to close. I could only pick one book. I chose the one with a dragon on the cover.
      I was afraid to jump into the pool. Dad held out his hands. I took a deep breath and jumped.
      Grandma gave me an old tin. Inside were buttons of every color. I used two for the eyes of my toy owl.
      My friend and I wanted the same swing. We made a plan. I counted ten pushes for her, and she counted ten for me.
      We baked a cake for Dad. The top cracked as it cooled. We filled the crack with berries and called it a river.
      The puppy kept looking under the sofa. I got down on the floor to look too. His favorite ball was just out of reach.
      I wrote a note to my sister and put it in her lunch bag. When I opened my own bag, I found a note from her.
      We made a tent from chairs and sheets. It was dark inside, so we brought a flashlight. Then we read stories until dinner.
      A long line of ants crossed the path. Each ant carried a crumb. I followed the line and found the remains of my biscuit.
      The school garden looked dry. We filled two cans at the tap and watered every plant. The next day the leaves stood tall again.
      I tried to draw a horse, but its neck was too long. I added a few brown spots. Now I had a very fine giraffe.
      We went to the station to meet Grandpa. I watched every train pull in. Suddenly I heard a familiar laugh right behind me.
      Our class made a book about animals. Each child drew one page. I drew a whale so big that its tail had to fold out.
      Maya woke up before everyone else. She set the table and put a flower by each plate. When Dad came in, he asked if he was in a restaurant.
      We found a caterpillar on a leaf. It was the same green as the plant. I looked away for a moment, and it took me ages to find it again.
      My brother made a sign for our room. It said, “No pets allowed.” Our cat walked straight past it. I suppose we need to teach her to read.
      I was the last runner in the race. Just before the finish line, I heard my friends cheering. They had all stayed to see me finish.
      The rain started just as we reached the park. We ran to a shelter and listened to the drops on the roof. Soon we were tapping along to the beat.
      My cousin showed me how to fold a paper plane. My first one landed at my feet. I straightened the wings and tried again. This time it flew across the room.
      We wanted a photo of the whole family. Dad set the timer and ran to join us. Just as the camera clicked, the dog jumped into his arms. Everyone was laughing in the picture.
      I saved my coins for a new ball. At the shop I saw two smaller balls for the same price. I bought both and gave one to my friend. Now we can practice together.
      Our teacher gave us a box of old things to make music with. I chose a tin and a wooden spoon. My friends shook jars of rice. By lunchtime we had a band.
      We planted sunflower seeds along the fence. For weeks I measured the plants against my knees, then my waist, then my shoulders. Today I had to look up to see the first flower.`)
  };
  function instruction(level){
    if(level<=3)return ['اقرأ أسماء الحروف وسجّل صوتك','Say the letter names and record your voice'];
    if(level===4)return ['اقرأ أصوات الحروف، مش أسماءها، وسجّل صوتك','Say the sounds, not the letter names. Record your voice.'];
    if(level===5)return ['ادمج الصوتين وسجّل صوتك','Blend the sounds and record your voice'];
    if(level===6)return ['اقرأ الكلمات وسجّل صوتك','Read the words and record your voice'];
    if(level===20)return ['اقرأ القصة وسجّل صوتك','Read the story and record your voice'];
    return ['اقرأ الجملة وسجّل صوتك','Read the sentence and record your voice'];
  }
  return {stages,labels,bank,instruction};
})();
