"""Five more ready-made Telar Stories, built from the existing pictures.
Makes the narration (Kokoro af_heart, speed 0.95, like the other stories) and writes each story's
scene list into stories-site/public/index.html between the MORE-STORIES markers.
Scene length = narration length + a short pause."""
import math, os, re, subprocess, sys
SITE = '/home/claude/telarlabs-home/stories-site/public/'
VO = SITE + 'assets/voice/'

# words the voice should say a special way (IPA, spliced into the phonemes)
IPA = {'Konnichiwa': 'kˌoʊnɪtʃˈiːwɑː', 'Dia duit': 'dʒˈiːə ɡwˈɪtʃ', 'Yassou': 'jˈɑːsuː', 'Namaste': 'nˈʌməsteɪ',
       'Grüezi': 'ɡɹˈuːətsi', 'Kumusta': 'kuːmˈuːstɑː', 'Diwali': 'dɪwˈɑːli', 'Mochi': 'mˈoʊtʃi', 'Mei': 'mˈeɪ',
       'Mr.': 'mˈɪstɚ', 'Brr': 'bˈɜːɹː'}

# (bg, cam, title, text, characters as JS)
S = {}
S['puppy'] = ('Leo and the Lost Puppy', 'lost-puppy', 'leoPuppy', [
 ('village-park', 'in', 'Leo and the Lost Puppy', '', "ch('leo-wave',520,715,330),ch('biscuit-sitting',800,718,137)"),
 ('village-park', 'out', '', 'One sunny Saturday, Leo was walking home through the park when he heard a tiny whimper under a bench.', "ch('leo-walking',330,715,320,{move:'walk'}),ch('biscuit-sitting',930,718,108)"),
 ('village-park', 'in', '', 'It was a fluffy little puppy with a orange collar. "Hello, little one," said Leo. "Are you lost?" The puppy wagged its tail.', "ch('leo-standing',470,715,330),ch('biscuit-sitting',790,718,144,{flip:true})"),
 ('village-park', 'in', '', 'Leo looked all around, but no one was looking for a puppy. The tag on the collar said just one word: Biscuit.', "ch('leo-thinking',470,715,330),ch('biscuit-sitting',790,718,144,{flip:true})"),
 ('sunny-living', 'in', '', '"Can we keep him?" Leo asked. "Somebody must be missing him very much," said Dad. "Let\'s help Biscuit find his family."', "ch('father-pointing',880,715,440,{flip:true}),ch('leo-standing',450,715,320),ch('biscuit-sitting',640,718,122)"),
 ('sunny-living', 'in', '', 'Leo drew a picture of Biscuit and wrote in big letters: FOUND! A little golden puppy named Biscuit. Dad helped him make lots of copies.', "ch('leo-reading',720,716,270),ch('biscuit-sleeping',1010,718,108)"),
 ('town-street', 'out', '', 'They put the posters up all along the street, on lamp posts and in shop windows. Biscuit trotted ahead, sniffing everything.', "ch('father-walking',230,715,430,{flip:true,move:'walk'}),ch('leo-walking',450,715,320,{move:'walk'}),ch('biscuit-running',680,718,122,{move:'walk'})"),
 ('rosa-cottage', 'in', '', 'The next morning, a grandma came hurrying down the street. "Biscuit! There you are!" It was Grandma Rosa, from the little house at the end of the road.', "ch('grandma-wave',300,715,400),ch('biscuit-running',880,718,130,{flip:true,move:'walk'}),ch('leo-standing',1110,715,320)"),
 ('rosa-cottage', 'in', '', '"He slipped out of the gate, and I looked for him all day," said Grandma Rosa. "Thank you for taking such good care of him, Leo."', "ch('grandma-standing',420,715,400),ch('biscuit-sitting',620,718,115),ch('leo-wave',850,715,320,{flip:true})"),
 ('village-park', 'out', '', 'Leo was a little sad to say goodbye. But Grandma Rosa smiled. "Come and play with Biscuit any time!" And every Saturday after that, he did.', "ch('grandma-wave',280,715,390),ch('leo-jump',620,715,330),ch('biscuit-running',930,718,130,{move:'hop'})"),
 ('village-park', 'in', '', 'Doing the right thing is not always easy. But it always makes someone\'s heart a little happier.', "ch('leo-wave',520,715,330),ch('biscuit-sitting',800,718,137)"),
])
S['pip'] = ('Pip Learns to Fly', 'pip', 'pipFly', [
 ('garden-rainbow', 'in', 'Pip Learns to Fly', '', "ch('mei-wave',480,715,320),ch('pip-singing',800,560,116)"),
 ('sunny-bedroom', 'in', '', 'Every morning, Mei woke up to a happy song. It was Pip, a little blue bird who lived in the apple tree outside her window.', "ch('mei-standing',420,715,320),ch('pip-singing',880,430,102)"),
 ('apple-tree-garden', 'in', '', 'Pip could sing beautifully. But there was one thing Pip could not do yet. Pip could not fly.', "ch('mei-standing',430,715,320),ch('pip-singing',780,712,95,{flip:true})"),
 ('apple-tree-garden', 'in', '', 'Pip flapped his wings, hopped to the edge of a flowerpot, and tumbled into the grass. "Oh no," peeped Pip. "I will never fly."', "ch('mei-surprised',430,715,320),ch('pip-flying',800,690,102,{move:'hop'})"),
 ('apple-tree-garden', 'in', '', '"Everyone falls when they\'re learning," said Mei. "When I learned to ride my bike, I fell lots of times. You just have to try again."', "ch('mei-standing',480,715,320),ch('pip-singing',800,712,95,{flip:true})"),
 ('village-park', 'out', '', 'So Pip tried again. Flap, flap, hop! He flew up to a low branch. Then he wobbled, slipped, and landed on the bench.', "ch('mei-walking',300,715,310,{flip:true,move:'walk'}),ch('pip-flying',1010,520,95,{move:'hop'})"),
 ('village-park', 'in', '', 'Pip tried again, and again, and again. Mei cheered every time. "You\'re getting higher, Pip! Keep going!"', "ch('mei-wave',420,715,320),ch('pip-flying',820,430,102,{move:'hop'})"),
 ('forest-path', 'out', '', 'Then one windy afternoon, Pip took a deep breath and spread his wings wide. Flap, flap, flap! He was flying! Over the flowers, over the fence, up to the very top of the tree!', "ch('mei-surprised',380,715,310),ch('pip-flying',960,470,116,{move:'hop'})"),
 ('garden-rainbow', 'in', '', '"I did it, Mei! I\'m flying!" sang Pip. Mei jumped and clapped. "I knew you could do it!"', "ch('mei-wave',450,715,320),ch('pip-flying',840,420,116,{move:'hop'})"),
 ('sunny-bedroom', 'in', '', 'From then on, Pip\'s morning song was the happiest of all. And whenever something felt hard, Mei remembered Pip: just try again.', "ch('mei-teddy',460,712,270),ch('pip-singing',880,430,102)"),
])
S['world'] = ("Mira's Trip Around the World", 'mira-world', 'miraWorld', [
 ('reading-nook', 'in', "Mira's Trip Around the World", '', "ch('mira-wave-happy',520,715,320),ch('mochi-sitting',790,712,150)"),
 ('reading-nook', 'in', '', 'Mira opened the old red book again. On the very first page was a map of the whole world. "Where shall we go today, Mochi?" she asked.', "ch('mira-reading',460,712,290),ch('mochi-book',800,712,150)"),
 ('clip-sakura-river', 'in', '', 'Mira closed her eyes and imagined Japan! Pink cherry blossoms floated down the river. In Japan, people say "Konnichiwa!" to say hello.', "ch('mira-wave-happy',480,715,320),ch('mochi-sitting',740,712,140)"),
 ('clip-irish-cottage', 'out', '', 'Next, Ireland! Green hills rolled all the way to the sea, and a little white cottage sat under a rainbow. "Dia duit!" means hello in Irish.', "ch('mira-walking',300,715,310,{flip:true,move:'walk'}),ch('mochi-walking',560,712,130,{move:'walk'})"),
 ('clip-med-steps', 'in', '', 'Then on to Greece, with white houses, blue doors and bright pink flowers by the sparkling sea. "Yassou!" the people say.', "ch('mira-pointing',560,715,320),ch('mochi-sitting',820,712,140)"),
 ('clip-diwali-temple', 'in', '', 'In India, Mira saw rows of little lamps glowing for Diwali, the festival of lights. "Namaste!" she said, with her hands together.', "ch('mira-wave-smile',540,715,320),ch('mochi-sitting',800,712,140)"),
 ('clip-alpine-christmas', 'in', '', 'Brr! In Switzerland, snow covered the mountain village, and the windows glowed warm and gold. "Grüezi!" said Mira. That means hello in Swiss German.', "ch('mira-jumping',560,715,330),ch('mochi-meow',820,712,140)"),
 ('sunny-beach', 'out', '', 'Last of all, a sunny beach in the Philippines, with palm trees, soft white sand and clear blue water. "Kumusta!" Mira called to the waves.', "ch('mira-wave-happy',520,715,320),ch('mochi-walking',700,712,130,{move:'walk'})"),
 ('reading-nook', 'in', '', 'Meow! Mochi tapped her nose with a soft paw. Mira opened her eyes. She was back in her cozy reading chair, with the map still open on her lap.', "ch('mira-surprised',460,712,290),ch('mochi-meow',780,712,150)"),
 ('reading-nook', 'out', '', 'The world is big and wonderful, and full of friends to meet. And with a book, you can visit it all from your own home. Where would you go?', "ch('mira-reading',460,712,290),ch('mochi-sleeping',800,716,110)"),
])
S['sorry'] = ('Leo Says Sorry', 'leo-sorry', 'leoSorry', [
 ('school-playground-sunny', 'in', 'Leo Says Sorry', '', "ch('leo-standing',600,715,330)"),
 ('school-gate', 'out', '', 'Leo loved recess. As soon as the bell rang, he was always the very first one out the door.', "ch('leo-jump',600,715,330,{move:'hop'})"),
 ('school-playground-wet', 'in', '', 'One day, Mei brought her favorite teddy bear to school for Show and Tell. At recess, she sat by the slide, hugging it tight.', "ch('mei-teddy',760,712,260)"),
 ('school-playground-wet', 'out', '', 'Leo was racing his friends to the slide. "Out of the way!" he shouted, running fast without looking where he was going.', "ch('leo-walking',300,715,320,{move:'walk'}),ch('mei-teddy',900,712,250)"),
 ('school-playground-wet', 'in', '', 'Bump! Leo crashed right into Mei. Her teddy flew out of her arms and landed with a splash in a muddy puddle.', "ch('leo-standing',440,715,320),ch('mei-surprised',800,715,320)"),
 ('school-playground-wet', 'in', '', 'Mei started to cry. Leo felt a funny, heavy feeling in his tummy. But the slide was waiting, so he ran off without a word.', "ch('mei-surprised',420,715,320),ch('leo-walking',880,715,320,{move:'walk'})"),
 ('bright-classroom', 'in', '', 'Back in class, Mr. Lee noticed that Leo looked sad. "Is something wrong, Leo?" he asked kindly.', "ch('teacher-explaining',820,715,450,{flip:true}),ch('leo-thinking',430,715,320)"),
 ('bright-classroom', 'in', '', 'Leo told him what happened. "Everyone makes mistakes," said Mr. Lee. "But when we hurt someone, we can try to make it right. What could you do?"', "ch('teacher-pointing',820,715,450,{flip:true}),ch('leo-thinking',430,715,320)"),
 ('bright-classroom', 'in', '', 'Leo walked over to Mei. "I\'m sorry I bumped you and didn\'t stop," he said. "Can I help clean your teddy?" Mei sniffed, and then she smiled.', "ch('leo-standing',450,715,320),ch('mei-standing',800,715,320,{flip:true})"),
 ('school-playground-sunny', 'out', '', 'Together they washed the teddy and dried it in the sun. Then they went down the slide together, laughing all the way.', "ch('mei-teddy',420,712,250),ch('leo-jump',800,715,330,{move:'hop'})"),
 ('school-playground-sunny', 'in', '', 'Saying sorry can feel hard. But a kind "I\'m sorry" can turn a sad day into a happy one.', "ch('leo-wave',470,715,330),ch('mei-wave',780,715,320,{flip:true})"),
])
S['creation'] = ('God Made the World', 'creation', 'creationStory', [
 ('garden-eden', 'in', 'God Made the World', 'A story from the Bible.', "ch('dove',640,330,200)"),
 ('first-light', 'in', '', 'In the beginning, there was nothing at all, only darkness. Then God said, "Let there be light!" And there was light. That was the very first day.', ''),
 ('sea-and-land', 'out', '', 'On the second day, God made the sky, wide and high. On the third day, God gathered the water into seas and made dry land appear.', ''),
 ('new-land', 'in', '', 'Then God made plants grow all over the land: tall trees, soft green grass, and flowers of every color, with fruits and seeds of every kind.', ''),
 ('sun-moon-stars', 'out', '', 'On the fourth day, God made the sun to shine in the daytime, and the moon and the stars to shine at night.', ''),
 ('ocean-fish', 'in', '', 'On the fifth day, God filled the sea with fish, turtles and great big whales. And He filled the sky with birds that sing, tweet, tweet!', ''),
 ('pasture', 'in', '', 'On the sixth day, God made all the animals: tall giraffes and stripy zebras, and great big elephants.', "ch('giraffes',300,718,250),ch('zebras',640,718,190),ch('elephants',990,718,200)"),
 ('new-land', 'in', '', 'Lions that roar, sheep that say baa, and little rabbits that hop, hop, hop!', "ch('lions',330,720,170),ch('sheep-pair',700,718,160),ch('rabbits',1000,720,120)"),
 ('adam-eve', 'in', '', 'Then God made people, in His own image, to love Him and to take care of everything He had made.', ""),
 ('garden-eden', 'out', '', 'God looked at everything He had made, and it was very good! And on the seventh day, God rested.', "ch('sheep-pair',360,718,150),ch('dove',640,280,170),ch('rabbits',930,720,110)"),
 ('village-park', 'in', '', 'So when you see the bright sun, a pretty flower or a little bird, remember: God made them all. And God made you, too!', "ch('kids-wave',640,715,320)"),
])
ORDER = ['puppy', 'pip', 'world', 'sorry', 'creation']

def spoken(title, text):
    return re.sub('["“”]', '', '. '.join(x for x in [title, text] if x)).strip()

def make_voice(only=None):
    import soundfile as sf
    from kokoro_onnx import Kokoro
    K = Kokoro('/tmp/kok/kokoro-v1.0.onnx', '/tmp/kok/voices-v1.0.bin')
    PAT = re.compile(r"((?:" + '|'.join(sorted(map(re.escape, IPA), key=len, reverse=True)) + r")(?:'s)?)(?=\W|$)")
    def phon(text):
        out = []
        for i, part in enumerate(PAT.split(text)):
            if not part: continue
            if i % 2: out.append(IPA[part[:-2]] + 'z' if part.endswith("'s") else IPA[part])
            elif part.strip(): out.append(K.tokenizer.phonemize(part, 'en-us').strip())
        return re.sub(r' +([,.!?;:])', r'\1', ' '.join(out))
    for sid in ORDER:
        if only and sid not in only: continue
        name, vo, fn, scenes = S[sid]; os.makedirs(VO + vo, exist_ok=True)
        for i, (bg, cam, title, text, chars) in enumerate(scenes, 1):
            a, sr = K.create(phon(spoken(title, text)), voice='af_heart', speed=0.95, lang='en-us', is_phonemes=True)
            sf.write('/tmp/v.wav', a, sr)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/v.wav', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', f'{VO}{vo}/s{i}.m4a'], check=True)
            print(sid, i, round(len(a) / sr, 1), 's', flush=True)

def vlen(path):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout)

def js_esc(s):
    return s.replace('\\', '\\\\').replace("'", "\\'")

def write_js():
    p = SITE + 'index.html'; s = open(p).read()
    funcs = []
    for sid in ORDER:
        name, vo, fn, scenes = S[sid]; rows = []
        for i, (bg, cam, title, text, chars) in enumerate(scenes, 1):
            dur = max(4, math.ceil(vlen(f'{VO}{vo}/s{i}.m4a') + 1.2))
            t = f"title:'{js_esc(title)}'," if title else ''
            rows.append(f" {{bg:'{bg}',cam:'{cam}',{t}text:'{js_esc(text)}',dur:{dur},chars:[{chars}]}},")
        funcs.append(f"function {fn}(){{return withVo('{vo}',[\n" + '\n'.join(rows) + '\n]);}')
    block = '// MORE-STORIES (made by tools/stories/more_stories.py)\n' + '\n'.join(funcs) + '\n// /MORE-STORIES\n'
    if '// MORE-STORIES' in s:
        s = re.sub(r'// MORE-STORIES.*?// /MORE-STORIES\n', lambda m: block, s, flags=re.S)
    else:
        a = 'function friendsWorld(){'; assert a in s; s = s.replace(a, block + a, 1)
    reg = ''.join(f"{sid}:{{name:'{js_esc(S[sid][0])}',build:{S[sid][2]}}}," for sid in ORDER)
    a = "friends:{name:'Friends Around the World',build:friendsWorld},"
    if reg not in s: assert a in s; s = s.replace(a, a + reg, 1)
    chips = ''.join(f'<button data-s="{sid}">{S[sid][0]}</button>' for sid in ORDER)
    a = '<button data-s="friends">Friends Around the World</button>'
    if chips not in s: assert a in s; s = s.replace(a, a + chips, 1)
    open(p, 'w').write(s); print('wrote', p)

if __name__ == '__main__':
    if 'voice' in sys.argv: make_voice(sys.argv[2:] or None)
    write_js()
