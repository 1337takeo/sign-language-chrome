const video = document.getElementById("v");
const track = video.addTextTrack("captions", "English", "en");
track.mode = "hidden";
const lines = [
  "Hello, my name is Sam.",
  "I want to learn.",
  "Thank you for watching.",
  "Where is the water?",
];
lines.forEach((text, i) => track.addCue(new VTTCue(i * 4, i * 4 + 3.5, text)));
