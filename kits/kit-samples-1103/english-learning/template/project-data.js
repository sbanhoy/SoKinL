// Generated for task F7-B5a: 5 direction words for kids
// Voice: macOS Samantha en_US, r=165
// Timeline: 20s total, intro + 5 scenes + outro
window.SCRIPT = {
 "schemaVersion": "1.1",
 "title": "5 direction words",
 "subtitle": "Learn basic directions",
 "audience": "Parents teaching young children basic direction words in English.",
 "intro": {
  "prompt": "5 direction words",
  "line1": "Turn left",
  "line2a": "Go straight",
  "line2b": "Crosswalk",
  "vo": "Learn 5 direction words for kids"
 },
 "labels": {
  "before": "Example",
  "after": "Phonetics"
 },
 "scenes": [
  {
   "title": "Turn left",
   "pose": "talking",
   "before": "Turn left at the park.",
   "after": "turn left /tɜːn lɛft/",
   "widget": {"kind": "flashcard", "heading": "turn left", "cards": [{"front": "Rẽ trái", "back": "Turn left /tɜːn lɛft/"}]},
   "vo": "Turn left. Turn left at the park.",
   "layout": "card"
  },
  {
   "title": "Turn right",
   "pose": "pointing",
   "before": "Turn right after the store.",
   "after": "turn right /tɜːn raɪt/",
   "widget": {"kind": "flashcard", "heading": "turn right", "cards": [{"front": "Rẽ phải", "back": "Turn right /tɜːn raɪt/"}]},
   "vo": "Turn right. Turn right after the store.",
   "layout": "card"
  },
  {
   "title": "Go straight",
   "pose": "talking",
   "before": "Go straight to school.",
   "after": "go straight /ɡoʊ streɪt/",
   "widget": {"kind": "flashcard", "heading": "go straight", "cards": [{"front": "Đi thẳng", "back": "Go straight /ɡoʊ streɪt/"}]},
   "vo": "Go straight. Go straight to school.",
   "layout": "card"
  },
  {
   "title": "Stop",
   "pose": "thinking",
   "before": "Stop at the red light.",
   "after": "stop /stɒp/",
   "widget": {"kind": "flashcard", "heading": "stop", "cards": [{"front": "Dừng lại", "back": "Stop /stɒp/"}]},
   "vo": "Stop. Stop at the red light.",
   "layout": "card"
  },
  {
   "title": "Crosswalk",
   "pose": "thinking",
   "before": "Use the crosswalk safely.",
   "after": "crosswalk /ˈkrɒsˌwɔːk/",
   "widget": {"kind": "flashcard", "heading": "crosswalk", "cards": [{"front": "Vạch sang đường", "back": "Crosswalk /ˈkrɒs.wɔːk/"}]},
   "vo": "Crosswalk. Use the crosswalk safely.",
   "layout": "card"
  }
 ],
 "outro": {
  "line1": "5 words learned!",
  "line2": "turn left · turn right",
  "line3": "go straight · stop · crosswalk",
  "credit": "Cambridge Dictionary pronunciations",
  "vo": "Now you know five direction words. Practice with your child."
 },
 "language": "en"
};
// PLAN: timeline in seconds
// intro:0-2.0, s1:2.0-5.0, s2:5.0-7.9, s3:7.9-10.4, s4:10.4-13.0, s5:13.0-16.9, outro:16.9-20.0
window.PLAN = {
 "total": 20.0,
 "sections": [
  {"id": "intro",   "start":  0.0, "dur": 2.0, "file": "assets/audio/intro.m4a", "voStart":  0.1, "voDur": 2.0, "words": [
    {"w":"Learn","t0":0.1,"t1":0.4},{"w":"5","t0":0.4,"t1":0.6},{"w":"direction","t0":0.6,"t1":1.1},{"w":"words","t0":1.1,"t1":1.5},{"w":"for","t0":1.5,"t1":1.7},{"w":"kids","t0":1.7,"t1":2.0}
  ]},
  {"id": "scene-1", "start":  2.0, "dur": 3.0, "file": "assets/audio/s1.m4a",   "voStart":  2.1, "voDur": 3.0, "words": [
    {"w":"Turn","t0":2.1,"t1":2.4},{"w":"left.","t0":2.4,"t1":2.9},{"w":"Turn","t0":3.0,"t1":3.3},{"w":"left","t0":3.3,"t1":3.7},{"w":"at","t0":3.7,"t1":3.9},{"w":"the","t0":3.9,"t1":4.1},{"w":"park.","t0":4.1,"t1":4.9}
  ]},
  {"id": "scene-2", "start":  5.0, "dur": 2.9, "file": "assets/audio/s2.m4a",   "voStart":  5.1, "voDur": 2.9, "words": [
    {"w":"Turn","t0":5.1,"t1":5.4},{"w":"right.","t0":5.4,"t1":5.9},{"w":"Turn","t0":6.0,"t1":6.3},{"w":"right","t0":6.3,"t1":6.7},{"w":"after","t0":6.7,"t1":7.0},{"w":"the","t0":7.0,"t1":7.2},{"w":"store.","t0":7.2,"t1":7.9}
  ]},
  {"id": "scene-3", "start":  7.9, "dur": 2.5, "file": "assets/audio/s3.m4a",   "voStart":  8.0, "voDur": 2.5, "words": [
    {"w":"Go","t0":8.0,"t1":8.2},{"w":"straight.","t0":8.2,"t1":8.7},{"w":"Go","t0":8.9,"t1":9.1},{"w":"straight","t0":9.1,"t1":9.5},{"w":"to","t0":9.5,"t1":9.7},{"w":"school.","t0":9.7,"t1":10.3}
  ]},
  {"id": "scene-4", "start": 10.4, "dur": 2.6, "file": "assets/audio/s4.m4a",   "voStart": 10.5, "voDur": 2.6, "words": [
    {"w":"Stop.","t0":10.5,"t1":11.0},{"w":"Stop","t0":11.1,"t1":11.4},{"w":"at","t0":11.4,"t1":11.6},{"w":"the","t0":11.6,"t1":11.8},{"w":"red","t0":11.8,"t1":12.1},{"w":"light.","t0":12.1,"t1":12.9}
  ]},
  {"id": "scene-5", "start": 13.0, "dur": 3.9, "file": "assets/audio/s5.m4a",   "voStart": 13.1, "voDur": 3.9, "words": [
    {"w":"Crosswalk.","t0":13.1,"t1":13.9},{"w":"Use","t0":14.1,"t1":14.4},{"w":"the","t0":14.4,"t1":14.6},{"w":"crosswalk","t0":14.6,"t1":15.3},{"w":"safely.","t0":15.3,"t1":16.9}
  ]},
  {"id": "outro",   "start": 16.9, "dur": 3.1, "file": "assets/audio/outro.m4a", "voStart": 17.0, "voDur": 3.1, "words": [
    {"w":"Now","t0":17.0,"t1":17.3},{"w":"you","t0":17.3,"t1":17.5},{"w":"know","t0":17.5,"t1":17.8},{"w":"five","t0":17.8,"t1":18.1},{"w":"direction","t0":18.1,"t1":18.6},{"w":"words.","t0":18.6,"t1":19.1},{"w":"Practice","t0":19.1,"t1":19.5},{"w":"with","t0":19.5,"t1":19.7},{"w":"your","t0":19.7,"t1":19.9},{"w":"child.","t0":19.9,"t1":20.0}
  ]}
 ]
};
