// Add a relative src, e.g. src:"media/jersey/photos/snow.jpg". Use alt for images.
// For videos add kind:"video", poster and captions (a .vtt path) as needed.
// Replace each prompt with your own note by setting note:"...".
const showRaceReflections = false;
const races = [
 {id:"jersey", name:"Jersey City Marathon", date:"April 19",
 time:"3:38:46", source:"Garmin timer", official:"3:38:43", placement:"",
 detail:"Garmin watch data",stats:[["26.51 mi","Watch distance"],["8:15 / mi","Watch pace"],["142 bpm","Average HR"]],
 journey:[
 {title:"Winter training",src:"media/jersey/photos/winter.jpg",alt:"Lindsay running down a snow-covered street in heavy snowfall.",slot:"Snow on Lindsay’s training route",note:"You were determined to stick to the plan. Nothing could stop you from getting your workouts done. Not even multiple blizzards!"},
 {title:"We’re from Jersey Baby!",src:"media/jersey/photos/home.jpg",alt:"Lindsay smiling and reaching for a high five during the Jersey City Marathon.",slot:"High five on the Jersey City course",note:"It was incredible to witness you absolutely crush your first marathon. Your 4:00 time goal didn’t stand a chance!"}],
 flyover:{kind:"video",duration:"0:45",src:"media/jersey/flyover/course.mp4?v=7d0a6de2",poster:"media/jersey/flyover/poster.jpg?v=c29c7bb0",slot:"Jersey City course flyover"},
 reflection:{prompt:"Your reflection on Lindsay’s first marathon."}},
 {id:"michigan",name:"IRONMAN 70.3 Michigan",date:"September 20",
 time:"5:53:47",source:"Garmin estimate including transitions",official:"5:53:47",bib:460,division:"F30–34",
 // IRONMAN tracker. Preserve the displayed totals independently of rounded splits.
 splits:[
  ["Swim","46:51","2:13 / 100 yd"],
  ["T1","10:41",""],
  ["Bike","3:00:13","18.68 mph"],
  ["T2","5:28",""],
  ["Run","1:50:36","8:25 / mi"]
 ],
 ranks:[["Swim",60,406,1324],["Bike",19,164,897],["Run",12,64,417]],
 journey:[
 {title:"Swimming journey",src:"media/michigan/photos/swim.jpg",alt:"Lindsay’s swim training for Michigan.",slot:"Pool training or open water",note:"Graduated from a guppy to a barracuda. Your swimming journey this year has been inspirational! A reminder to get out of your comfort zone, you can do anything you put your mind to."},
 {title:"A girl and her Orca",src:"media/michigan/photos/bike.jpg",alt:"Lindsay’s cycling preparation for Michigan.",slot:"Indoor trainer or an early outdoor ride",note:"Countless hours on Zwift and your weekend workouts flying up and down the canal. You put in so much work and it really showed on race day"},
 {title:"The final run",src:"media/michigan/photos/run.jpg",alt:"Lindsay on the run in Michigan.",slot:"Lindsay running in Michigan",note:"Words cannot describe how proud I felt watching you cruise down that finisher chute. The perfect payoff after months of hard work"}],
 flyover:{kind:"video",duration:"1:04",src:"media/michigan/flyover/course.mp4?v=2e6f15fd",poster:"media/michigan/flyover/poster.jpg?v=c68237d8",slot:"Michigan swim, bike and run flyover"},
 reflection:{prompt:"Your reflection on her first 70.3."}}
];
const letter={note:"You’ve done remarkable things in 2026 and I’m incredibly proud of you. From running in the worst conditions, to late nights at the pool, to tough Zwift speed workouts. You put the work in and showed up on the toughest of days. All of that showed on race day.\n\nOne year ago, you were definitely a runner but wouldn’t have called yourself a swimmer or cyclist. Now you’ve swam 1.2 miles in the ice-cold Betsie Bay and biked 56 miles in 3 hours (with hills!).\n\nIncredible progress, a true testament to your hard work, and a reminder to get outside of your comfort zone and do things that scare you.\n\nWitnessing your accomplishments this year has been so fun. What you’ve achieved has been an inspiration to me and so many others.\n\nI’m so proud of you, I love you, and I can’t wait to see what you take on next.\n\n-Mike"};
const postRace=[
 {title:"Jersey City",src:"media/jersey/photos/finish.jpg",alt:"Together after the Jersey City Marathon.",slot:"Together after the Jersey City Marathon"},
 {title:"Michigan",src:"media/michigan/photos/finish.jpg",alt:"Together after IRONMAN 70.3 Michigan.",slot:"Together after IRONMAN 70.3 Michigan"}
];
