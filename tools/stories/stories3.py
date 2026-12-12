"""Three more ready-made Telar Stories with the new characters (Dec 2026):
Jonah and the Big Fish, The Turtle and the Bunny, Everyone Can Play.
Reuses the narration maker from more_stories.py; writes its own block between the STORIES-3 markers."""
import math, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import more_stories as ms

ms.IPA.update({'Nineveh': 'nˈɪnɪvə', 'Ji-woo': 'dʒˈiːwuː', 'Mateo': 'mɑːtˈeɪoʊ'})
S = {}
S['jonah'] = ('Jonah and the Big Fish', 'jonah', 'jonahFish', [
 ('ocean-fish', 'in', 'Jonah and the Big Fish', 'A story from the Bible.', "ch('jonah-whale',760,650,380)"),
 ('bethlehem-street', 'out', '', 'Long ago, God spoke to a man named Jonah. "Go to the big city of Nineveh," God said. "Tell the people there to stop doing wrong things."', "ch('jonah-talking',640,715,470)"),
 ('bethlehem-street', 'in', '', 'But Jonah did not want to go. He crossed his arms, said "No!", and walked the other way.', "ch('jonah-grumpy',330,715,460,{move:'walk'})"),
 ('seashore-waves', 'out', '', 'Jonah got on a boat that was sailing far, far away from Nineveh. He thought he could run away from God.', "ch('jonah-grumpy',545,420,190),ch('sailboat',640,475,280)"),
 ('seashore-waves', 'in', '', 'But out at sea, a great storm came. The wind howled and the waves crashed. "This storm is my fault," said Jonah. "Throw me into the sea, and it will be calm."', "ch('jonah-praying',545,415,165,{light:'night'}),ch('sailboat',640,475,280,{light:'night'})"),
 ('ocean-fish', 'in', '', 'Splash! Down, down went Jonah into the deep water. Then God sent a big fish, and gulp! The fish swallowed Jonah whole.', "ch('jonah-whale',720,650,400)"),
 ('ocean-fish', 'in', '', 'For three days and three nights, Jonah sat inside the big fish, and there he prayed. "I\'m sorry, God. Thank you for saving me. I will do what you ask."', "ch('jonah-whale-praying',720,650,400)"),
 ('seashore-waves', 'out', '', 'Then God spoke to the fish, and it spat Jonah out onto the beach. Jonah waved goodbye to the big fish. "Thank you, God!"', "ch('whale-swimming',380,525,200),ch('jonah-goodbye',1060,715,460)"),
 ('bethlehem-street', 'in', '', 'This time, Jonah went straight to Nineveh. "God wants you to stop doing wrong," he told the people. "Turn back to Him!"', "ch('jonah-talking',640,715,470)"),
 ('noah-village', 'out', '', 'The people of Nineveh listened. They were sorry for the wrong things they had done, and God forgave them, because God is kind and loves everyone.', "ch('jonah-praying',640,715,420)"),
 ('seashore-waves', 'in', '', 'We can never run away from God. And when we say sorry, God is always ready to forgive. (Jonah 1 to 3)', "ch('whale-swimming',360,515,180),ch('jonah-goodbye',900,715,460)"),
])
S['race'] = ('The Turtle and the Bunny', 'race', 'turtleRace', [
 ('village-park', 'in', 'The Turtle and the Bunny', 'Slow and steady wins the race.', "ch('shelly-wave',470,715,230),ch('clover-wave',800,715,245)"),
 ('apple-tree-garden', 'out', '', 'Clover the bunny was the fastest hopper in the whole meadow. Zoom! She could hop across the garden before you could even say carrot.', "ch('clover-hopping',300,690,245,{move:'walk'})"),
 ('apple-tree-garden', 'in', '', 'Shelly the turtle was slow. Step, by step, by step. "Why are you so slow?" Clover giggled. "I could beat you in a race with my eyes closed!"', "ch('shelly-sitting',430,715,230),ch('clover-laughing',800,715,245)"),
 ('apple-tree-garden', 'in', '', 'Shelly just smiled. "Then let\'s have a race," she said. Clover laughed so hard her floppy ears shook. "A race? With you? Okay!"', "ch('shelly-wave',430,715,230),ch('clover-laughing',800,715,245)"),
 ('forest-path', 'in', '', 'Hoot the wise old owl was the judge. "The race goes along the forest path, all the way to the big apple tree," he hooted. "Ready, set, go!"', "ch('shelly-sitting',380,715,220),ch('clover-carrot',600,715,245),ch('hoot-flying',960,430,245)"),
 ('forest-path', 'out', '', 'Clover zoomed off in a flash. Shelly began to walk: step, step, step. Soon Clover was so far ahead that she could not even see Shelly anymore.', "ch('clover-skipping',700,715,230,{move:'walk'}),ch('shelly-sitting',180,715,190,{move:'walk'})"),
 ('village-park', 'in', '', '"That turtle is so slow," Clover thought. "I have plenty of time for a little nap." She lay down under a shady tree and closed her eyes.', "ch('clover-sleeping',700,715,145)"),
 ('village-park', 'out', '', 'But Shelly kept going. She did not stop, and she did not give up. Step, step, step. Past the bench, and past the sleeping bunny!', "ch('clover-sleeping',820,715,145),ch('shelly-sitting',230,715,205,{move:'walk'})"),
 ('apple-tree-garden', 'in', '', 'Clover woke up with a jump. "Oh no!" She hopped as fast as she could. But Shelly was already at the big apple tree!', "ch('clover-hopping',300,690,245,{move:'walk'}),ch('shelly-wave',940,715,230)"),
 ('apple-tree-garden', 'in', '', '"Shelly wins!" hooted Hoot. Clover looked down at her paws. Then she smiled. "Well done, Shelly. You were slow, but you never stopped."', "ch('shelly-wave',420,715,230),ch('clover-wave',780,715,245),ch('hoot-flying',1060,400,230)"),
 ('garden-rainbow', 'out', '', 'Slow and steady wins the race. When something is hard, keep going, one step at a time, and don\'t give up!', "ch('shelly-wave',470,715,230),ch('clover-laughing',790,715,245)"),
])
S['play'] = ('Everyone Can Play', 'play', 'everyonePlay', [
 ('playground', 'in', 'Everyone Can Play', '', "ch('mateo-wave',380,715,330),ch('sam-wave',640,715,330),ch('jayden-wave',900,715,335)"),
 ('school-playground-sunny', 'out', '', 'It was the first week of school, and there was a new boy in Mateo\'s class. His name was Sam, and he had a bright red wheelchair.', "ch('mateo-standing',380,715,330),ch('sam-wheelchair',760,715,330)"),
 ('school-playground-sunny', 'in', '', 'At recess, Mateo, Jayden and Kai ran off to play soccer. Kick! Pass! Goal! Sam watched from the side of the playground.', "ch('mateo-soccer',380,715,310),ch('jayden-running',700,715,335),ch('sam-thinking',1080,715,325)"),
 ('school-playground-sunny', 'in', '', '"I wish I could play too," Sam said quietly. Mateo heard him and stopped the ball.', "ch('mateo-standing',420,715,330),ch('sam-thinking',820,715,325)"),
 ('school-playground-sunny', 'in', '', '"Do you want to play with us?" asked Mateo. "I can\'t kick the ball," said Sam. Mateo thought hard. "That\'s okay. Let\'s find a way!"', "ch('mateo-standing',420,715,330),ch('sam-wheelchair',820,715,330)"),
 ('school-playground-sunny', 'in', '', 'The friends put their heads together. Then Ji-woo had an idea. "Sam can throw the ball! And we can all pass it with our hands."', "ch('jayden-thinking',340,715,335),ch('jiwoo-thinking',640,715,320),ch('kai-standing',930,715,330)"),
 ('playground', 'out', '', 'So they changed the game. Sam rolled across the playground, took aim, and threw the ball. Whoosh! Right into the goal!', "ch('sam-rolling',300,715,280,{move:'walk'}),ch('jayden-jump',1000,715,335)"),
 ('playground', 'in', '', 'Everyone cheered. "Goal! Sam scores!" Jayden jumped so high that his shoes lit up like a rainbow.', "ch('sam-cheering',400,715,330),ch('jayden-jump',740,715,335),ch('kai-laughing',1040,715,335)"),
 ('village-park', 'in', '', 'After that, the friends played together every day. Sometimes they played soccer, sometimes catch, and sometimes Sam read them stories from his favorite book.', "ch('kai-sitting',330,715,275),ch('sam-reading',640,715,335),ch('jiwoo-laughing',950,715,320)"),
 ('playground', 'out', '', 'And Mateo learned something important: when we look for a way, everyone can play.', "ch('mateo-laughing',380,715,330),ch('sam-thumbsup',640,715,330),ch('jayden-laughing',900,715,335)"),
 ('playground', 'in', '', 'Is there someone who could join your game today? Go and ask them to play!', "ch('sam-wave',480,715,330),ch('mateo-wave',800,715,330)"),
])
ORDER = ['jonah', 'race', 'play']

def write_js():
    p = ms.SITE + 'index.html'; s = open(p).read(); funcs = []
    for sid in ORDER:
        name, vo, fn, scenes = S[sid]; rows = []
        for i, (bg, cam, title, text, chars) in enumerate(scenes, 1):
            dur = max(4, math.ceil(ms.vlen(f'{ms.VO}{vo}/s{i}.m4a') + 1.2))
            t = f"title:'{ms.js_esc(title)}'," if title else ''
            rows.append(f" {{bg:'{bg}',cam:'{cam}',{t}text:'{ms.js_esc(text)}',dur:{dur},chars:[{chars}]}},")
        funcs.append(f"function {fn}(){{return withVo('{vo}',[\n" + '\n'.join(rows) + '\n]);}')
    block = '// STORIES-3 (made by tools/stories/stories3.py)\n' + '\n'.join(funcs) + '\n// /STORIES-3\n'
    if '// STORIES-3' in s: s = re.sub(r'// STORIES-3.*?// /STORIES-3\n', lambda m: block, s, flags=re.S)
    else: a = '// MORE-STORIES'; assert a in s; s = s.replace(a, block + a, 1)
    reg = ''.join(f"{sid}:{{name:'{ms.js_esc(S[sid][0])}',build:{S[sid][2]}}}," for sid in ORDER)
    a = "creation:{name:'God Made the World',build:creationStory},"
    if reg not in s: assert a in s; s = s.replace(a, a + reg, 1)
    chips = ''.join(f'<button data-s="{sid}">{S[sid][0]}</button>' for sid in ORDER)
    a = '<button data-s="creation">God Made the World</button>'
    if chips not in s: assert a in s; s = s.replace(a, a + chips, 1)
    open(p, 'w').write(s); print('wrote', p)

if __name__ == '__main__':
    ms.S, ms.ORDER = S, ORDER
    if 'voice' in sys.argv: ms.make_voice(sys.argv[2:] or None)
    write_js()
