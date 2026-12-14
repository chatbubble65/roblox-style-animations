"""Write the narration JSON for the 14 biography shorts (src/stories/<id>.json).
Each line: text = caption (with *punch words), prompt = what is sent to ElevenLabs (eleven_v4 tags),
year = optional year badge. Timing is filled in later by scripts/sync-vo.mjs from the real voice files.
"""
import json, re, os

ASK_TAIL = " Tell me in the comments!"
DIRECTION = ("Energetic, friendly short-form storyteller (the user's own ElevenLabs voice 'roblox', eleven_v4 with "
             "delivery tags). Line 1 is a hook; the low points soft and serious; the comeback big; the last line a "
             "playful question to the viewer plus a call to comment. Do not imitate the subject's voice.")

def L(text, prompt=None, year=None):
    d = {"text": text, "prompt": prompt or text.replace("*", "")}
    if year: d["year"] = year
    return d

BIOS = {
 "keanu-reeves": (["The life of", "Keanu Reeves"], [
  L("He lost almost everyone he loved... and still became the *kindest man in Hollywood.", "[serious] He lost almost everyone he loved... [warmly] and still became the kindest man in Hollywood."),
  L("Born in Beirut, his dad walks out when he's just *three.", "[storytelling] Born in Beirut, his dad walks out when he's just three.", "1964"),
  L("Four high schools, *dyslexia... so he drops out to chase acting.", "[upbeat] Four high schools, dyslexia... so he drops out to chase acting."),
  L("Then his best friend, River Phoenix, dies at just *23.", "[softly] Then his best friend, River Phoenix, dies at just twenty-three.", "1993"),
  L("A year later, *Speed makes him a movie star.", "[excited] A year later, Speed makes him a movie star.", "1994"),
  L("Then *The Matrix makes him a legend.", "[excited] Then The Matrix makes him a legend.", "1999"),
  L("That same year, his baby daughter is *stillborn.", "[softly] That same year, his baby daughter is stillborn.", "1999"),
  L("Then her mother, Jennifer, dies in a *car crash.", "[softly] Then her mother, Jennifer, dies in a car crash.", "2001"),
  L("But instead of getting bitter... he got *kind.", "[warmly] But instead of getting bitter... he got kind."),
  L("He rides the subway, gives up his seat, and reportedly shared his *Matrix money with the crew.", "[warmly] He rides the subway, gives up his seat, and reportedly shared his Matrix money with the crew."),
  L("So... what would *YOU do if life kept knocking you down? Tell me in the comments!", "[playfully] So... what would YOU do if life kept knocking you down? [excited] Tell me in the comments!"),
 ]),
 "robert-downey-jr": (["The life of", "Robert Downey Jr."], [
  L("He went from a *prison cell... to the highest-paid actor in the world.", "[excited] He went from a prison cell... to the highest-paid actor in the world."),
  L("His dad's a filmmaker, and puts him in a movie at age *five.", "[upbeat] His dad's a filmmaker, and puts him in a movie at age five.", "1970"),
  L("By 27, he's nominated for an *Oscar.", "[excited] By twenty-seven, he's nominated for an Oscar.", "1992"),
  L("But *addiction takes over. Arrest after arrest.", "[serious] But addiction takes over. Arrest after arrest.", "1996"),
  L("Then he's sent to *prison.", "[serious] Then he's sent to prison.", "1999"),
  L("He gets out, lands a hit TV show... then gets arrested again, and *fired.", "[serious] He gets out, lands a hit TV show... then gets arrested again, and fired.", "2000"),
  L("Nobody will hire him. Then he gets *clean, for good.", "[hopeful] Nobody will hire him. Then he gets clean, for good.", "2003"),
  L("And Marvel takes a chance on him... *Iron Man.", "[excited] And Marvel takes a chance on him... Iron Man!", "2008"),
  L("He becomes the *highest-paid actor in the world, and finally wins an *Oscar.", "[excited] He becomes the highest-paid actor in the world, and finally wins an Oscar."),
  L("Then he shocks everyone: he's coming back to Marvel... as *Doctor *Doom.", "[dramatic] Then he shocks everyone: he's coming back to Marvel... as Doctor Doom.", "2024"),
  L("So... what would *YOU do with a second chance? Tell me in the comments!", "[playfully] So... what would YOU do with a second chance? [excited] Tell me in the comments!"),
 ]),
 "jim-carrey": (["The life of", "Jim Carrey"], [
  L("As a teen, he lived in a *van... one day he'd make *twenty *million a movie.", "[excited] As a teen, he lived in a van... one day he'd make twenty million a movie."),
  L("Born in Canada, he makes *faces in the mirror for hours.", "[playfully] Born in Canada, he makes faces in the mirror for hours.", "1962"),
  L("Then his dad loses his job. The family works as *janitors... and lives in a van.", "[softly] Then his dad loses his job. The family works as janitors... and lives in a van."),
  L("Jim quits school at *16 to work full-time.", "[serious] Jim quits school at sixteen to work full-time."),
  L("His first comedy show? He gets *booed off stage.", "[playfully] His first comedy show? He gets booed off stage."),
  L("Broke in L.A., he writes himself a check: *ten *million dollars, for acting services rendered.", "[storytelling] Broke in L.A., he writes himself a check: ten million dollars, for acting services rendered."),
  L("Then everything explodes: *Ace *Ventura, *The *Mask, *Dumb and Dumber.", "[excited] Then everything explodes: Ace Ventura, The Mask, Dumb and Dumber!", "1994"),
  L("And he gets paid... *ten million dollars.", "[amazed] And he gets paid... ten million dollars."),
  L("Soon he's earning *twenty million a movie.", "[excited] Soon he's earning twenty million a movie.", "1996"),
  L("And that old check? He put it in his *dad's casket.", "[softly] And that old check? He put it in his dad's casket."),
  L("So... what would *YOU write on your check? Tell me in the comments!", "[playfully] So... what would YOU write on your check? [excited] Tell me in the comments!"),
 ]),
 "sylvester-stallone": (["The life of", "Sylvester Stallone"], [
  L("He was so broke he sold his *dog... then wrote a movie that won *Best *Picture.", "[excited] He was so broke he sold his dog... then wrote a movie that won Best Picture."),
  L("At birth, a doctor's forceps *paralyze part of his face.", "[storytelling] At birth, a doctor's forceps paralyze part of his face.", "1946"),
  L("Kids mock his slurred speech. Agents *reject him again and again.", "[serious] Kids mock his slurred speech. Agents reject him again and again."),
  L("Broke, he sells his best friend, his dog *Butkus, for forty dollars.", "[softly] Broke, he sells his best friend, his dog Butkus, for forty dollars."),
  L("Then he watches an unknown boxer go the distance with *Muhammad *Ali...", "[storytelling] Then he watches an unknown boxer go the distance with Muhammad Ali...", "1975"),
  L("...and writes *Rocky in just three days.", "[excited] ...and writes Rocky in just three days."),
  L("Studios offer a *fortune for the script. He says no... unless *he plays Rocky.", "[serious] Studios offer a fortune for the script. He says no... [proudly] unless he plays Rocky."),
  L("They give in. And the first thing he does? Buys back his *dog.", "[warmly] They give in. And the first thing he does? Buys back his dog."),
  L("Rocky wins *Best *Picture... and Butkus is *in the movie.", "[excited] Rocky wins Best Picture... and Butkus is in the movie!", "1977"),
  L("Rocky, Rambo... he becomes a *movie *legend.", "[proudly] Rocky, Rambo... he becomes a movie legend."),
  L("So... what would *YOU do if you had to sell what you love most? Tell me in the comments!", "[playfully] So... what would YOU do if you had to sell what you love most? [excited] Tell me in the comments!"),
 ]),
 "dwayne-johnson": (["The life of", "Dwayne Johnson"], [
  L("*Seven *dollars. That's all he had in his pocket.", "[serious] Seven dollars. That's all he had in his pocket."),
  L("At fourteen, his family gets *evicted. He watches his mom cry.", "[softly] At fourteen, his family gets evicted. He watches his mom cry.", "1986"),
  L("He's arrested again and again as a teen... until a coach puts him on the *football team.", "[storytelling] He's arrested again and again as a teen... until a coach puts him on the football team."),
  L("He plays for *Miami, chasing the NFL.", "[upbeat] He plays for Miami, chasing the NFL.", "1990"),
  L("But *injuries end that dream.", "[serious] But injuries end that dream."),
  L("Cut from a team in Canada, he drives home with *seven *dollars.", "[softly] Cut from a team in Canada, he drives home with seven dollars.", "1995"),
  L("So he becomes a wrestler... *The *Rock.", "[excited] So he becomes a wrestler... The Rock!", "1996"),
  L("He becomes a *superstar... then Hollywood calls.", "[excited] He becomes a superstar... then Hollywood calls."),
  L("He becomes the *highest-paid actor in the world.", "[proudly] He becomes the highest-paid actor in the world.", "2019"),
  L("And he named his company *Seven *Bucks... so he never forgets.", "[warmly] And he named his company Seven Bucks... so he never forgets."),
  L("So... what would *YOU do with just seven dollars? Tell me in the comments!", "[playfully] So... what would YOU do with just seven dollars? [excited] Tell me in the comments!"),
 ]),
 "tina-turner": (["The life of", "Tina Turner"], [
  L("She escaped with *36 *cents... and became a superstar at *44.", "[excited] She escaped with thirty-six cents... and became a superstar at forty-four."),
  L("Born in Tennessee, she picks *cotton as a kid.", "[storytelling] Born in Tennessee, she picks cotton as a kid.", "1939"),
  L("At 17, she grabs a *microphone in a club... and Ike Turner hires her.", "[upbeat] At seventeen, she grabs a microphone in a club... and Ike Turner hires her.", "1957"),
  L("As *Ike *& *Tina, they become a hit.", "[excited] As Ike and Tina, they become a hit.", "1960"),
  L("But behind the stage, he *abuses her for years.", "[softly] But behind the stage, he abuses her for years."),
  L("Then one night, she walks out with *36 *cents and a gas card.", "[serious] Then one night, she walks out with thirty-six cents and a gas card.", "1976"),
  L("She *cleans *houses to pay the bills.", "[softly] She cleans houses to pay the bills."),
  L("Then at *44... What's Love Got to Do with It hits *number *one.", "[excited] Then at forty-four... What's Love Got to Do with It hits number one!", "1984"),
  L("She sings to *180,000 people in Rio. A *world *record.", "[amazed] She sings to one hundred and eighty thousand people in Rio. A world record!", "1988"),
  L("The *Queen of *Rock and *Roll... a legend until the very end.", "[proudly] The Queen of Rock and Roll... a legend until the very end.", "2023"),
  L("So... what would *YOU do if you had to start over with 36 cents? Tell me in the comments!", "[playfully] So... what would YOU do if you had to start over with thirty-six cents? [excited] Tell me in the comments!"),
 ]),
 "ray-charles": (["The life of", "Ray Charles"], [
  L("Blind by *seven, an orphan at *fifteen... and he became a *genius of music.", "[serious] Blind by seven, an orphan at fifteen... [proudly] and he became a genius of music."),
  L("At five, he watches his little brother *drown. Then his eyes start to fail.", "[softly] At five, he watches his little brother drown. Then his eyes start to fail.", "1935"),
  L("By seven, he's completely *blind.", "[softly] By seven, he's completely blind.", "1937"),
  L("At a school for the blind, he learns to read music in *braille.", "[hopeful] At a school for the blind, he learns to read music in braille."),
  L("At fifteen, his mother *dies. His father's already gone.", "[softly] At fifteen, his mother dies. His father's already gone.", "1945"),
  L("So he buys a bus ticket to the farthest city he can: *Seattle.", "[storytelling] So he buys a bus ticket to the farthest city he can: Seattle."),
  L("He mixes gospel with the blues... and helps invent *soul *music.", "[excited] He mixes gospel with the blues... and helps invent soul music!", "1954"),
  L("*Georgia *On *My *Mind hits number one.", "[proudly] Georgia On My Mind hits number one.", "1960"),
  L("They call him *The *Genius.", "[amazed] They call him The Genius."),
  L("He played for over fifty years... without ever *seeing the keys.", "[warmly] He played for over fifty years... without ever seeing the keys.", "2004"),
  L("So... what would *YOU do if you lost your sight tomorrow? Tell me in the comments!", "[playfully] So... what would YOU do if you lost your sight tomorrow? [excited] Tell me in the comments!"),
 ]),
 "jackie-chan": (["The life of", "Jackie Chan"], [
  L("He's broken almost *every *bone in his body... for the movies.", "[excited] He's broken almost every bone in his body... for the movies."),
  L("His parents are so poor, they almost *sell him to the doctor.", "[storytelling] His parents are so poor, they almost sell him to the doctor.", "1954"),
  L("At seven, he's sent to an *opera *school. Training from dawn to midnight.", "[serious] At seven, he's sent to an opera school. Training from dawn to midnight.", "1961"),
  L("He becomes a *stuntman... even getting hit by *Bruce *Lee.", "[excited] He becomes a stuntman... even getting hit by Bruce Lee!"),
  L("He jumps off a *clock *tower... and slides down a pole covered in *lights.", "[excited] He jumps off a clock tower... and slides down a pole covered in lights!"),
  L("Then a stunt goes wrong. He falls from a tree and *cracks his *skull.", "[serious] Then a stunt goes wrong. He falls from a tree and cracks his skull.", "1986"),
  L("His nose, his ankle, his fingers, his *back... all broken.", "[serious] His nose, his ankle, his fingers, his back... all broken."),
  L("No insurance will cover him... so he trains his own *stunt *team.", "[proudly] No insurance will cover him... so he trains his own stunt team."),
  L("Then *Rush *Hour makes him a Hollywood star.", "[excited] Then Rush Hour makes him a Hollywood star!", "1998"),
  L("And he finally wins an *honorary *Oscar.", "[proudly] And he finally wins an honorary Oscar.", "2016"),
  L("So... what would *YOU do if you had to do your own stunts? Tell me in the comments!", "[playfully] So... what would YOU do if you had to do your own stunts? [excited] Tell me in the comments!"),
 ]),
 "mike-tyson": (["The life of", "Mike Tyson"], [
  L("Arrested *38 times by 13... then the *youngest heavyweight champ ever.", "[excited] Arrested thirty-eight times by thirteen... then the youngest heavyweight champ ever."),
  L("In Brooklyn, he's *bullied... until he starts fighting back.", "[serious] In Brooklyn, he's bullied... until he starts fighting back.", "1966"),
  L("By 13, he's been arrested *38 *times.", "[serious] By thirteen, he's been arrested thirty-eight times.", "1979"),
  L("In juvenile detention, a counselor teaches him to *box.", "[hopeful] In juvenile detention, a counselor teaches him to box."),
  L("Then trainer *Cus *D'Amato takes him in, and becomes like a father.", "[warmly] Then trainer Cus D'Amato takes him in, and becomes like a father.", "1980"),
  L("But Cus *dies before Mike wins a title.", "[softly] But Cus dies before Mike wins a title.", "1985"),
  L("At *20, Mike knocks out the champ... the *youngest *heavyweight *champion ever.", "[excited] At twenty, Mike knocks out the champ... the youngest heavyweight champion ever!", "1986"),
  L("Then it all falls apart: a shocking *loss... and *prison.", "[serious] Then it all falls apart: a shocking loss... and prison.", "1990"),
  L("He bites an ear, goes *broke, and loses *everything.", "[serious] He bites an ear, goes broke, and loses everything.", "1997"),
  L("But he rebuilds... and at *58, he steps back into the ring.", "[proudly] But he rebuilds... and at fifty-eight, he steps back into the ring.", "2024"),
  L("So... what would *YOU do if you lost everything? Tell me in the comments!", "[playfully] So... what would YOU do if you lost everything? [excited] Tell me in the comments!"),
 ]),
 "bethany-hamilton": (["The life of", "Bethany Hamilton"], [
  L("At 13, a *shark took her arm. A month later... she was *surfing again.", "[serious] At thirteen, a shark took her arm. [excited] A month later... she was surfing again."),
  L("Born in Hawaii, she's on a *surfboard before she can read.", "[upbeat] Born in Hawaii, she's on a surfboard before she can read.", "1990"),
  L("By eight, she's *winning competitions.", "[excited] By eight, she's winning competitions."),
  L("Then, *Halloween morning. She's lying on her board...", "[softly] Then, Halloween morning. She's lying on her board...", "2003"),
  L("...when a fourteen-foot *tiger *shark bites off her left arm.", "[serious] ...when a fourteen-foot tiger shark bites off her left arm."),
  L("She loses *sixty *percent of her blood.", "[softly] She loses sixty percent of her blood."),
  L("Just *26 *days later... she's back on her board.", "[hopeful] Just twenty-six days later... she's back on her board."),
  L("She learns to surf with *one *arm, kicking harder to paddle.", "[proudly] She learns to surf with one arm, kicking harder to paddle."),
  L("Two years later, she wins a *national *title.", "[excited] Two years later, she wins a national title!", "2005"),
  L("Her story becomes the movie *Soul *Surfer.", "[warmly] Her story becomes the movie Soul Surfer.", "2011"),
  L("So... what would *YOU do if a shark took your arm? Tell me in the comments!", "[playfully] So... what would YOU do if a shark took your arm? [excited] Tell me in the comments!"),
 ]),
 "wilma-rudolph": (["The life of", "Wilma Rudolph"], [
  L("Doctors said she'd *never *walk again... she became the *fastest *woman in the world.", "[serious] Doctors said she'd never walk again... [excited] she became the fastest woman in the world."),
  L("Born tiny and sick, the twentieth of *22 kids.", "[storytelling] Born tiny and sick, the twentieth of twenty-two kids.", "1940"),
  L("At four, *polio twists her left leg. Doctors say she'll never walk again.", "[softly] At four, polio twists her left leg. Doctors say she'll never walk again.", "1944"),
  L("She wears a heavy *metal *brace... and her family massages her leg every day.", "[warmly] She wears a heavy metal brace... and her family massages her leg every day."),
  L("At twelve, she takes off the brace... and *runs.", "[excited] At twelve, she takes off the brace... and runs!", "1952"),
  L("A college coach spots her *speed.", "[upbeat] A college coach spots her speed."),
  L("At sixteen, she wins an *Olympic *medal.", "[excited] At sixteen, she wins an Olympic medal!", "1956"),
  L("Then in Rome, she wins *three *gold *medals.", "[excited] Then in Rome, she wins three gold medals!", "1960"),
  L("The papers call her *the *fastest *woman in the world.", "[proudly] The papers call her the fastest woman in the world."),
  L("Back home, she makes sure her parade is open to *everyone, Black and white.", "[warmly] Back home, she makes sure her parade is open to everyone, Black and white."),
  L("So... what would *YOU do if they said you'd never walk? Tell me in the comments!", "[playfully] So... what would YOU do if they said you'd never walk? [excited] Tell me in the comments!"),
 ]),
 "charlie-chaplin": (["The life of", "Charlie Chaplin"], [
  L("He grew up in a *workhouse... and became the *most *famous man on Earth.", "[excited] He grew up in a workhouse... and became the most famous man on Earth."),
  L("Born in London, his dad leaves, and his mom *struggles to survive.", "[storytelling] Born in London, his dad leaves, and his mom struggles to survive.", "1889"),
  L("At seven, he's sent to a *workhouse for the poor.", "[softly] At seven, he's sent to a workhouse for the poor.", "1896"),
  L("His mom is taken to an *asylum. Charlie sleeps on the *streets.", "[softly] His mom is taken to an asylum. Charlie sleeps on the streets."),
  L("He *dances on stage for coins... and joins a comedy troupe.", "[upbeat] He dances on stage for coins... and joins a comedy troupe."),
  L("In America, he invents a character: *The *Tramp.", "[excited] In America, he invents a character: The Tramp!", "1914"),
  L("Within a few years, he's the *most *famous man on the planet.", "[amazed] Within a few years, he's the most famous man on the planet."),
  L("He writes, directs, stars... even *composes the music.", "[proudly] He writes, directs, stars... even composes the music."),
  L("He even mocks *Hitler in The Great Dictator.", "[serious] He even mocks Hitler in The Great Dictator.", "1940"),
  L("Barred from America for twenty years, he returns to the *longest *standing *ovation in Oscar history.", "[warmly] Barred from America for twenty years, he returns to the longest standing ovation in Oscar history.", "1972"),
  L("So... what would *YOU do if you couldn't say a single word? Tell me in the comments!", "[playfully] So... what would YOU do if you couldn't say a single word? [excited] Tell me in the comments!"),
 ]),
 "walt-disney": (["The life of", "Walt Disney"], [
  L("He went *bankrupt, lost his best character... then built an *empire.", "[serious] He went bankrupt, lost his best character... [excited] then built an empire."),
  L("He grows up on a farm in Missouri, *drawing the animals.", "[warmly] He grows up on a farm in Missouri, drawing the animals.", "1906"),
  L("At sixteen, he lies about his age to drive an *ambulance in France.", "[storytelling] At sixteen, he lies about his age to drive an ambulance in France.", "1918"),
  L("His first cartoon studio goes *bankrupt.", "[serious] His first cartoon studio goes bankrupt.", "1923"),
  L("He moves to Hollywood with *forty *dollars and a suitcase.", "[hopeful] He moves to Hollywood with forty dollars and a suitcase."),
  L("Then his distributor takes his hit character, *Oswald, and most of his animators.", "[serious] Then his distributor takes his hit character, Oswald, and most of his animators.", "1928"),
  L("On the train home... he dreams up a *mouse.", "[amazed] On the train home... he dreams up a mouse."),
  L("Everyone calls *Snow *White his folly. It becomes the *biggest movie of its time.", "[excited] Everyone calls Snow White his folly. It becomes the biggest movie of its time!", "1937"),
  L("Then he opens *Disneyland.", "[excited] Then he opens Disneyland!", "1955"),
  L("He wins *22 *Oscars... more than anyone in history.", "[proudly] He wins twenty-two Oscars... more than anyone in history."),
  L("So... what would *YOU do if someone stole your best idea? Tell me in the comments!", "[playfully] So... what would YOU do if someone stole your best idea? [excited] Tell me in the comments!"),
 ]),
 "colonel-sanders": (["He failed at", "everything..."], [
  L("He failed at *almost *everything... until he was *sixty-five.", "[serious] He failed at almost everything... [excited] until he was sixty-five."),
  L("His dad dies when he's five, so he *cooks for the family.", "[storytelling] His dad dies when he's five, so he cooks for the family.", "1895"),
  L("He drops out of school in *seventh *grade.", "[serious] He drops out of school in seventh grade."),
  L("Farmhand, soldier, railroad worker... *fired again and again.", "[playfully] Farmhand, soldier, railroad worker... fired again and again."),
  L("He becomes a lawyer... until he *fights his own client in court.", "[playfully] He becomes a lawyer... until he fights his own client in court."),
  L("At forty, he starts *cooking *chicken at a gas station in Kentucky.", "[upbeat] At forty, he starts cooking chicken at a gas station in Kentucky.", "1930"),
  L("But a new *highway skips his town... and he loses his business.", "[serious] But a new highway skips his town... and he loses his business."),
  L("At *65, all he has is a social security check... and a *recipe.", "[softly] At sixty-five, all he has is a social security check... and a recipe.", "1955"),
  L("He drives across America, *sleeping in his car.", "[hopeful] He drives across America, sleeping in his car."),
  L("Soon he has *hundreds of restaurants... and sells the company for *two *million.", "[excited] Soon he has hundreds of restaurants... and sells the company for two million!", "1964"),
  L("That man was *Colonel *Sanders. So... what would *YOU do if you had to start over at 65? Tell me in the comments!", "[amazed] That man was Colonel Sanders. [playfully] So... what would YOU do if you had to start over at sixty-five? [excited] Tell me in the comments!"),
 ]),
}

for sid, (title, lines) in BIOS.items():
    p = f"src/stories/{sid}.json"
    old = json.load(open(p)) if os.path.exists(p) else {}
    out = {
        "id": sid, "title": title, "voiceDirection": DIRECTION,
        "leadIn": 0.4, "gap": 0.2, "tail": 1.6,
        "voice": {"provider": "elevenlabs", "model": "eleven_v4", "voice": "roblox", "voice_id": "gUn5ZSlbTzFKXYRl1IEb"},
        "lines": [], "duration": old.get("duration", 50), "voiceFiles": old.get("voiceFiles", False), "voiceExt": "wav",
    }
    t = 0.4
    for i, l in enumerate(lines, 1):
        ol = (old.get("lines") or [{}] * 99)[i - 1] if old.get("lines") else {}
        est = len(l["text"].replace("*", "")) / 13.5
        d = {"n": i, **({"year": l["year"]} if "year" in l else {}), "text": l["text"], "prompt": l["prompt"],
             "start": ol.get("start", round(t, 3)), "end": ol.get("end", round(t + est, 3))}
        out["lines"].append(d)
        t += est + 0.2
    if not old: out["duration"] = round(t + 1.4, 3)
    json.dump(out, open(p, "w"), indent=2, ensure_ascii=False); open(p, "a").write("\n")
    chars = sum(len(re.sub(r"\[[^\]]*\]\s*", "", l["prompt"])) for l in lines)
    print(f"{sid:20s} {chars:4d} chars  est {chars/12.2:4.1f}s")
