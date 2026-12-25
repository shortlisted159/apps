/* Every move in the app.
   id | name | kit | muscles | job in a workout | level 1 to 3 | drawing | spots it loads | how | words for a video search | unit
   kit: n nothing, d dumbbell, b barbell, k kettlebell, c cable, m machine, e band, o ball or box, p pull-up bar, r cardio machine
   muscles: 0 back 1 arms 2 shoulders 3 chest 4 legs 5 core 6 cardio 7 agility. Spots: s shoulder k knee w wrist b lower back
   unit: blank is reps, e reps each side, s seconds, x seconds each side, m minutes */
(function (root) {
'use strict';
const ROWS = `
goblet|Goblet squat|d|4|squat|1|goblet|kb|Hold one dumbbell at your chest. Sit back, chest up|dumbbell goblet squat
bwsquat|Bodyweight squat|n|4|squat|1|airsquat|k|Sit back as if onto a chair, then stand tall
boxsquat|Sit to stand|o|4|squat|1|boxsquat|k|Bench behind you. Touch it lightly, stand up|bodyweight box squat
backsquat|Back squat|b|4|squat|3|bsquat|kbs|Bar on your upper back. Go down between your knees|barbell back squat
frontsquat|Front squat|b|4|squat|3|fsquat|kbw|Bar on the front of your shoulders, elbows high|barbell front squat
sumosquat|Sumo squat|d|4|squat|1|sumo|kb|Feet wide, weight hanging, knees over toes|dumbbell sumo squat
kbsquat|Kettlebell squat|k|4|squat|1|goblet|kb|Hold the bell by its horns, close to you|kettlebell goblet squat
hacksquat|Hack squat machine|m|4|squat|2|hack|k|Back flat on the pad, lower slowly
legpress|Leg press|m|4|squat|1|legpress|k|Push through your heels. Do not lock your knees|leg press machine
smithsquat|Smith machine squat|m|4|squat|2|smith|kb|The bar runs on rails, so think only about your legs
pausesquat|Pause squat|d|4|squat|2|goblet|kb|Stop at the bottom for two seconds, then stand|dumbbell pause squat
wallsit|Wall sit|n|4|quad|1|wallsit|k|Back on a wall, thighs level, breathe||s
legext|Leg extension|m|4|quad|1|legext|k|Straighten your knees, hold for a second|leg extension machine
sissy|Heels-up squat|n|4|quad|2|heelsquat|k|Heels on a plate, stay tall, go slowly|heel elevated squat
spanish|Band squat hold|e|4|quad|2|spanish|k|Band behind your knees, lean back into it|spanish squat isometric|s
rdl|Dumbbell deadlift|d|04|hinge|1|rdl|b|Push your hips back, back flat, weights close|dumbbell romanian deadlift
bbrdl|Barbell deadlift, stiff legs|b|04|hinge|2|rdl|b|Bar slides down your thighs, soft knees|barbell romanian deadlift
deadlift|Deadlift|b|04|hinge|3|deadlift|b|Bar over mid-foot. Push the floor away|conventional deadlift form
trapbar|Trap bar deadlift|b|04|hinge|2|trapbar|b|Stand inside the bar and push the floor away
sumodl|Sumo deadlift|b|04|hinge|3|sumodl|b|Wide feet, hands inside your knees
kbdl|Kettlebell deadlift|k|04|hinge|1|kbdl|b|Bell between your feet. Hips back, stand tall
slrdl|One-leg deadlift|d|4|hinge|2|slrdl|b|Tip forward on one leg, back leg long|single leg romanian deadlift|e
cablepull|Cable pull-through|c|4|hinge|1|pullthrough|b|Rope between your legs. Snap your hips forward
goodam|Good morning|b|04|hinge|2|goodam|bs|Light bar on your back, bow with a flat back|good morning exercise
swing|Kettlebell swing|k|0467|hinge|2|swing|bs|Snap your hips. Your arms only guide the bell
backext|Back extension|m|04|hinge|1|backext|b|Hinge over the pad, come up to a straight line|45 degree back extension
split|Split squat|d|4|lunge|1|split|k|One foot back, drop the back knee straight down|dumbbell split squat|e
rlunge|Reverse lunge|d|4|lunge|1|rlunge|k|Step back, both knees bend, push up|dumbbell reverse lunge|e
bwlunge|Reverse lunge, no weight|n|4|lunge|1|rlunge|k|Step back softly, front heel stays down|bodyweight reverse lunge|e
wlunge|Walking lunge|d|47|lunge|2|wlunge|k|Long steps, chest up, back knee near the floor|dumbbell walking lunge|e
slunge|Side lunge|d|47|lunge|1|slunge|k|Step wide and sit into one hip|dumbbell lateral lunge|e
curtsy|Curtsy lunge|d|4|lunge|2|curtsy|k|Step back and across, hips face forward||e
stepup|Step-up|d|4|lunge|1|stepup|k|Whole foot on the bench, stand tall on top|dumbbell step up|e
bulgarian|Bulgarian split squat|d|4|lunge|3|bulg|k|Back foot on a bench. Slow down, strong up||e
cossack|Cossack squat|n|47|lunge|2|cossack|k|Shift side to side, straight leg toes up||e
revstep|Step-down|o|4|lunge|2|stepdown|k|Stand on a box and lower one heel slowly|eccentric step down|e
thrust|Hip thrust|d|4|glute|1|dbthrust|b|Shoulders on a bench, push your hips to the ceiling|dumbbell hip thrust
bbthrust|Barbell hip thrust|b|4|glute|2|thrust|b|Pad on the bar, chin tucked, squeeze at the top
bridge|Glute bridge|n|4|glute|1|bridge||Lie down, feet close, push your hips up
slbridge|One-leg bridge|n|4|glute|2|slbridge||One foot down, hips stay level|single leg glute bridge|e
kick|Cable kickback|c|4|glute|1|cablekick||Push one leg straight back, no arch|cable glute kickback|e
bandwalk|Band side walk|e|47|glute|1|bandwalk||Band above your knees, small steps, stay low|lateral band walk|e
clam|Clamshell|e|4|glute|1|clam||On your side, open the top knee slowly||e
abduct|Hip opener machine|m|4|glute|1|abduct||Push your knees apart, slow on the way back|hip abduction machine
sideleg|Side leg raise|n|4|glute|1|sideleg||On your side, lift the top leg|side lying leg raise|e
frog|Frog pump|n|4|glute|1|frog||Soles together, knees wide, pump your hips
legcurl|Leg curl|m|4|ham|1|legcurl||Pull your heels in, lower for three counts|lying leg curl machine
seatcurl|Seated leg curl|m|4|ham|1|seatcurl||Press the pad down and back, pause|seated leg curl machine
ballcurl|Ball leg curl|o|45|ham|2|ballcurl||Heels on a ball, hips up, roll it in|stability ball leg curl
nordic|Nordic curl|n|4|ham|3|nordic|k|Feet held down, lean forward as slowly as you can|nordic hamstring curl
slider|Hamstring slide|n|4|ham|2|slider||Hips up, slide your heels out and in|hamstring slider curl
calf|Calf raise|d|4|calf|1|calf||Up on your toes, pause, slow down|dumbbell calf raise
slcalf|One-leg calf raise|n|4|calf|1|slcalf||One hand on a wall, full height every time|single leg calf raise|e
seatcalf|Seated calf raise|m|4|calf|1|seatcalf||Pad on your knees, stretch at the bottom
presscalf|Calf press|m|4|calf|1|presscalf||On the leg press, move only your ankles|leg press calf raise
tib|Toe raise|n|4|calf|1|tib||Back on a wall, lift your toes to your shins|tibialis raise wall
bench|Dumbbell bench press|d|13|hpush|1|bench|sw|Shoulder blades tight, press up and slightly in
bbbench|Barbell bench press|b|13|hpush|3|bench|sw|Feet planted. Bar to your lower chest, press back up
incpress|Incline dumbbell press|d|123|hpush|1|incline|sw|Bench one notch up, elbows a little in
bbinc|Incline barbell press|b|123|hpush|3|incline|sw|Bar to the top of your chest
floorpress|Floor press|d|13|hpush|1|floorpress|w|Lie on the floor, elbows touch, press up|dumbbell floor press
machpress|Chest press machine|m|13|hpush|1|machpress|s|Handles level with your chest, push and breathe out
pushup|Push-up|n|135|hpush|2|pushup|sw|One straight line. Knees down is fine|push up form
kneepush|Knee push-up|n|13|hpush|1|kneepush|sw|Knees down, hips in line, chest to the floor
incpush|Raised push-up|o|13|hpush|1|incpush|sw|Hands on a bench, body straight|incline push up
declpush|Feet-up push-up|o|123|hpush|3|declpush|sw|Feet on a bench, slow down|decline push up
cablepress|Cable chest press|c|135|hpush|2|cablepress|s|Stand split, press forward, do not twist|standing cable chest press
closebench|Close-grip press|b|13|hpush|2|closebench|sw|Hands shoulder width, elbows by your ribs|close grip bench press
dips|Dips|p|123|hpush|3|dips|sw|Lean a little, lower until your elbows bend square|parallel bar dips
fly|Dumbbell fly|d|3|chest|1|flye|s|Elbows soft, open wide, hug a tree|dumbbell chest fly
pecdeck|Chest fly machine|m|3|chest|1|pecdeck|s|Bring your hands together, squeeze for a second|pec deck machine
cablefly|Cable fly|c|3|chest|1|cablefly|s|Step forward, bring your hands to meet
lowfly|Low-to-high fly|c|23|chest|2|lowfly|s|Hands from your hips up to eye level|low to high cable fly
squeezep|Squeeze press|d|3|chest|1|squeezep|w|Push two dumbbells together the whole time|dumbbell squeeze press
press|Shoulder press|d|12|vpush|1|seatohp|sw|Sit tall, press up, ribs down|seated dumbbell shoulder press
bbpress|Overhead press|b|12|vpush|3|ohp|swb|Squeeze your glutes, bar close to your face|barbell overhead press
arnold|Arnold press|d|12|vpush|2|arnold|sw|Palms face you, turn them out as you press
machshoulder|Shoulder press machine|m|12|vpush|1|machohp|s|Seat low enough that handles start at your ears
landmine|Landmine press|b|123|vpush|2|landmine|w|One end of the bar at your chest, press up and forward||e
pushpress|Push press|d|1247|vpush|2|pushpress|swk|Small dip of the knees, then drive the weight up|dumbbell push press
halfkneel|Half-kneeling press|d|125|vpush|1|halfkneel|sw|One knee down, press one arm, stay still|half kneeling dumbbell press|e
pike|Pike push-up|n|12|vpush|3|pike|sw|Hips high, head goes toward the floor
latraise|Lateral raise|d|2|delt|1|latraise|s|Lift out to the side, stop at shoulder height|dumbbell lateral raise
cablelat|Cable lateral raise|c|2|delt|1|cablelat|s|Light weight, lead with your elbow||e
machlat|Lateral raise machine|m|2|delt|1|machlat|s|Press out with your elbows, not your hands
frontr|Front raise|d|2|delt|1|frontraise|s|Lift to eye level, thumbs a little up|dumbbell front raise
rearfly|Rear fly|d|02|delt|1|rearfly|sb|Bend over, open your arms like wings|dumbbell rear delt fly
facepull|Face pull|c|02|delt|1|facepull||Rope to your eyebrows, elbows high and wide
bandpull|Band pull-apart|e|02|delt|1|bandpull||Arms straight, pull the band to your chest|band pull apart
revdeck|Reverse fly machine|m|02|delt|1|revdeck|s|Face the pad, open your arms wide|reverse pec deck
yraise|Y raise|d|02|delt|1|yraise|s|Chest on a tilted bench, light weights, arms in a Y|incline y raise
upright|Wide upright row|d|2|delt|2|upright|s|Elbows lead, stop at your chest|wide grip dumbbell upright row
row|One-arm row|d|01|hpull|1|dbrow||Knee on a bench, pull to your hip|dumbbell one arm row|e
bbrow|Barbell row|b|01|hpull|2|bentrow|b|Hinge over, pull the bar to your belly|bent over barbell row
csrow|Chest-supported row|d|01|hpull|1|csrow||Chest on a tilted bench, squeeze your shoulder blades|chest supported dumbbell row
cablerow|Seated cable row|c|01|hpull|1|cablerow||Sit tall, pull to your belly, no swinging
machrow|Row machine|m|01|hpull|1|machrow||Chest on the pad, elbows go back|machine row
bandrow|Band row|e|01|hpull|1|bandrow||Loop a band round a post, pull to your ribs|resistance band standing row
invrow|Bodyweight row|p|015|hpull|2|invrow||Hang under a bar, body straight, chest to the bar|inverted row
renegade|Renegade row|d|015|hpull|3|renegade|swb|Hands on dumbbells, row one, hips stay level||e
tbar|T-bar row|b|01|hpull|2|tbar|b|Straddle the bar, pull the handle to your chest
meadows|Kettlebell row|k|01|hpull|1|kbrow|b|One hand on a bench, pull the bell to your hip|kettlebell row|e
lat|Lat pulldown|c|01|vpull|1|pulldown|s|Pull the bar to your collarbone, chest up
closepull|Close-grip pulldown|c|01|vpull|1|closepull|s|Elbows down into your back pockets
onearmpull|One-arm pulldown|c|01|vpull|1|onepull||Reach up long, pull your elbow to your ribs|single arm lat pulldown|e
pullup|Pull-up|p|01|vpull|3|pullup|s|Start from a dead hang, chin over the bar
chinup|Chin-up|p|01|vpull|3|chinup|s|Palms face you, pull your chest up
asspull|Assisted pull-up|m|01|vpull|1|asspull|s|Pick more help than you think. Slow way down|assisted pull up machine
negpull|Slow pull-up lower|p|01|vpull|2|negpull|s|Step up to the top, take five seconds down|negative pull up
bandpulld|Band pulldown|e|01|vpull|1|bandpulld||Band over a bar, pull to your collarbone|resistance band lat pulldown
strpull|Straight-arm pulldown|c|0|vpull|1|straightpull||Arms long, sweep the bar to your thighs
pullover|Dumbbell pullover|d|03|vpull|2|pullover|s|On a bench, weight goes back over your head
hang|Dead hang|p|01|grip|1|hang|s|Hold the bar, let your body go long||s
curl|Dumbbell curl|d|1|bi|1|curl||Elbows at your sides, slow down|dumbbell bicep curl
hammer|Hammer curl|d|1|bi|1|curl||Palms face in, thumbs up
bbcurl|Barbell curl|b|1|bi|1|curl|w|Stand tall, no leaning back
cablecurl|Cable curl|c|1|bi|1|cablecurl||Step back a little, keep the cable tight
inccurl|Incline curl|d|1|bi|2|inccurl|s|Lie back on a tilted bench, arms hang long|incline dumbbell curl
conc|Concentration curl|d|1|bi|1|conc||Elbow on your thigh, curl one arm||e
preacher|Preacher curl|m|1|bi|1|preacher||Arms on the pad, do not bounce at the bottom
xcurl|Cross-body curl|d|1|bi|1|xcurl||Curl across to the other shoulder|cross body hammer curl|e
bandcurl|Band curl|e|1|bi|1|bandcurl||Stand on the band, curl slowly|resistance band bicep curl
pushdown|Rope pushdown|c|1|tri|1|pushdown||Elbows still, spread the rope at the bottom|tricep rope pushdown
ohext|Overhead extension|d|1|tri|1|ohext|s|One dumbbell behind your head, elbows in|overhead dumbbell tricep extension
cableoh|Cable overhead extension|c|1|tri|1|cableoh|s|Face away, press forward and up
skull|Skull crusher|d|1|tri|2|skull|w|On a bench, bend only your elbows|dumbbell skull crusher
kickback|Tricep kickback|d|1|tri|1|kickback||Bend over, straighten your arm behind you|dumbbell tricep kickback
benchdip|Bench dip|o|1|tri|1|benchdip|sw|Hands on a bench, feet close, lower a little
diamond|Diamond push-up|n|13|tri|3|diamond|sw|Hands together under your chest
machdip|Dip machine|m|13|tri|1|machdip||Press the handles down, chest tall|seated dip machine
wrist|Wrist curl|d|1|grip|1|wrist|w|Forearm on your thigh, curl your wrist|dumbbell wrist curl
rwrist|Reverse wrist curl|d|1|grip|1|wrist|w|Palms down, lift the backs of your hands|dumbbell reverse wrist curl
revcurl|Reverse curl|d|1|grip|1|curl|w|Palms down, works your forearms|dumbbell reverse curl
pinch|Plate pinch|b|1|grip|1|pinch||Pinch two plates by your fingertips|plate pinch hold|s
squeeze|Grip squeeze|o|1|grip|1|squeeze||Squeeze a ball or towel hard|grip strength squeeze ball
farmer|Farmer walk|d|0145|grip|1|farmer||Heavy weights, walk tall, small steps|farmer carry|s
suitcase|One-side carry|k|15|grip|1|suitcase||Weight in one hand, do not lean|suitcase carry|x
overcarry|Overhead carry|k|25|grip|2|overcarry|s|Arm straight up, ribs down, walk slowly|overhead kettlebell carry|x
plank|Plank|n|5|core|1|plank|s|Forearms down, squeeze everything||s
splank|Side plank|n|5|core|1|sideplank|s|One forearm, hips up, body straight||x
deadbug|Dead bug|n|5|core|1|deadbug||Lower the opposite arm and leg, back flat||e
birddog|Bird dog|n|05|core|1|birddog|w|On all fours, reach a long arm and leg||e
hollow|Hollow hold|n|5|core|2|hollow|b|Low back stays on the floor, arms long||s
pallof|Pallof press|c|5|core|1|pallof||Cable at your side, press out, do not turn||e
bandanti|Band press-out|e|5|core|1|pallof||Same as a Pallof press, with a band|pallof press band|e
rollout|Ab wheel|o|05|core|3|rollout|sb|From your knees, roll out as far as you can hold|ab wheel rollout kneeling
ballplank|Ball plank|o|5|core|2|ballplank|s|Forearms on a ball, keep it still|stability ball plank|s
heeltap|Heel taps|n|5|core|1|heeltap||Knees up, tap one heel down at a time|supine toe taps core|e
bear|Bear hold|n|57|core|1|bear|w|On all fours, knees one inch off the floor|bear plank hold|s
legraise|Lying leg raise|n|5|core|2|legraise|b|Legs down slowly, back stays flat
kneeraise|Hanging knee raise|p|5|core|2|hangknee|s|Hang and bring your knees to your chest
taps|Shoulder taps|n|25|core|2|taps|sw|Plank on hands, tap a shoulder, hips still|plank shoulder taps|e
crunch|Slow crunch|n|5|rot|1|crunch||Small lift, three counts down
cablecrunch|Cable crunch|c|5|rot|2|cablecrunch||Kneel, curl your ribs to your hips
twist|Russian twist|d|5|rot|1|twist|b|Lean back, turn your chest side to side||e
chop|Woodchop|c|57|rot|1|chop|b|Turn your hips and shoulders together|cable woodchop|e
dbchop|Dumbbell chop|d|57|rot|1|dbchop|bs|From one hip to the other shoulder, like a backhand|dumbbell woodchop|e
bicycle|Bicycle crunch|n|5|rot|1|bicycle||Elbow toward the other knee, slowly||e
windmill|Kettlebell windmill|k|245|rot|3|windmill|sb|Arm up, eyes on the bell, slide down your leg||e
openrot|Band rotation|e|57|rot|1|bandrot||Turn away from the anchor as if you hit a forehand|resistance band rotation|e
flutter|Flutter kicks|n|5|rot|1|flutter|b|Small quick kicks, back flat||s
sjump|Squat jump|n|47|jump|2|sjump|k|Dip, jump, land quietly
boxjump|Box jump|o|47|jump|2|boxjump|k|Low box. Land soft, step down
skater|Skater hops|n|47|jump|1|skater|k|Hop side to side, hold each landing|skater hops exercise|e
bound|Side bound|n|47|jump|2|bound|k|Leap sideways, stick the landing for two seconds|lateral bound|e
broad|Long jump|n|47|jump|2|broad|k|Swing your arms, land soft with bent knees|broad jump form
split jump|Split step|n|47|jump|1|splitstep||Small hop, land wide and ready, like before a return|split step tennis drill
linehop|Line hops|n|47|jump|1|linehop|k|Tiny quick hops over a line, both feet|line hops agility|s
pogo|Pogo hops|n|47|jump|1|pogo|k|Stiff ankles, bounce off the floor|pogo jumps|s
tuck|Tuck jump|n|47|jump|3|tuck|k|Jump and pull your knees up
shuffle|Side shuffle|n|67|feet|1|shuffle|k|Stay low, do not cross your feet|lateral shuffle drill|s
feet|Quick feet|n|67|feet|1|feet|k|Tap your feet as fast as you can|fast feet drill|s
ladder|Ladder: two feet in|n|67|feet|1|ladder||Both feet in every box, light and fast|agility ladder two feet in|s
icky|Ladder: in and out|n|67|feet|2|icky||In, in, out, all the way down|agility ladder icky shuffle|s
shuttle|Shuttle run|n|67|feet|2|shuttle|k|Sprint five metres, touch the floor, turn|5 metre shuttle run drill|s
corners|Six corners|n|67|feet|2|corners|k|Move to each corner of a court and back, like badminton|badminton six corner footwork|s
figure8|Figure of eight run|n|67|feet|1|run|k|Two cones, tight turns, small steps|figure 8 cone drill|s
react|Wall ball catch|o|267|feet|1|wallball||Throw a ball at a wall, catch it one-handed|tennis ball wall reaction drill|s
drop|Drop and go|n|67|feet|2|dropgo|k|Quick feet, then sprint three steps on a cue|reaction start drill|s
highknee|High knees|n|467|feet|1|highknee|k|Knees to your hips, quick arms||s
balance|One-leg balance|n|47|bal|1|balance||Eyes ahead, soft knee|single leg balance|x
balreach|Balance and reach|n|47|bal|1|balreach||Stand on one leg, touch three points on the floor|single leg balance reach|e
balcatch|Balance and catch|o|47|bal|2|balcatch||One leg, bounce a ball off a wall|single leg balance ball toss|x
heeltoe|Heel-to-toe walk|n|7|bal|1|heeltoe||Straight line, heel meets toe|tandem walk balance|s
airplane|Hip airplane|n|47|bal|3|airplane||Tip forward on one leg, open and close your hip||e
slam|Ball slam|o|0257|throw|1|slam|sb|Lift the ball high, throw it at the floor|medicine ball slam
chestpass|Wall chest pass|o|1357|throw|1|chestpass|w|Push the ball into a wall, fast|medicine ball chest pass wall
rotthrow|Side throw|o|57|throw|1|rotthrow|b|Turn your hip first, then throw at a wall|medicine ball rotational throw|e
overthrow|Overhead throw|o|0257|throw|2|overthrow|s|Step and throw like a smash|medicine ball overhead throw
clean|Dumbbell clean|d|0247|throw|2|clean|bs|Jump the weights to your shoulders|dumbbell hang clean
kbclean|Kettlebell clean|k|0247|throw|3|kbclean|bw|Zip the bell up your body to your shoulder|kettlebell clean|e
climb|Mountain climber|n|56|cond|1|climber|sw|Plank on hands, drive your knees in||s
burpee|Burpee|n|34567|cond|2|burpee|swk|Down, step or jump back, up. Your pace||s
jacks|Jumping jacks|n|67|cond|1|jacks||Arms up, feet wide, stay light||s
stepjack|Step jacks|n|67|cond|1|stepjack||No jump, step side to side|low impact step jacks|s
rope|Jump rope|n|467|cond|1|rope|k|Small hops, turn from your wrists||s
battle|Battle ropes|m|126|cond|1|battle|s|Quick waves, knees soft||s
sled|Sled push|m|46|cond|1|sled||Arms long, low hips, short steps||s
thruster|Thruster|d|246|cond|2|thruster|ksw|Squat, then press as you stand|dumbbell thruster|s
kbswingt|Swings against the clock|k|046|cond|2|swing|bs|Steady swings, stop if your back rounds|kettlebell swing|s
bearcrawl|Bear crawl|n|2567|cond|2|bearcrawl|sw|Hands and feet, knees low, slow and quiet||s
march|Fast march|n|467|cond|1|march||On the spot, high steps, no impact|high knee march low impact|s
shadow|Shadow play|n|1267|cond|1|shadow||Play a rally with no ball. Move for every shot|badminton shadow footwork|s
incline|Incline walk|r|46|cardio|1|inclinewalk||Treadmill at a slope, brisk, hands off the rail|incline treadmill walk|m
jog|Easy run|r|46|cardio|1|treadmill|k|Slow enough to talk||m
intervals|Bike intervals|r|46|cardio|1|bike||30 seconds hard, 60 easy, repeat|stationary bike intervals|m
bike|Easy cycling|r|46|cardio|1|bike||Steady pace, light legs|stationary bike|m
rower|Rowing machine|r|0146|cardio|1|rower|b|Push with your legs, then pull|rowing machine technique|m
cross|Cross trainer|r|146|cardio|1|cross||Push and pull with your arms too|elliptical trainer|m
stairs|Stair climber|r|46|cardio|1|stairs|k|Stand tall, do not lean on the rails|stair climber machine|m
runint|Run intervals|r|46|cardio|2|treadmill|k|One minute quick, one minute walk|treadmill intervals beginner|m
skierg|Ski machine|r|0256|cardio|2|skierg|s|Pull down with your whole body|ski erg technique|m
walk|Brisk walk|n|46|cardio|1|walk||Outside is fine. Swing your arms||m
swim|Swim|n|0126|cardio|1|swim||Any stroke, easy laps||m
catcow|Cat and cow|n|05|warm|1|catcow||Round your back, then let it sink
kneedrive|Lunge to knee drive|d|457|cleg|1|kneedrive|k|Step back into a lunge, then stand up and lift that knee|reverse lunge knee drive|e
squatraise|Squat to calf raise|d|45|cleg|1|squatraise|k|Squat, stand, and carry on up to your toes|squat to calf raise
bridgemarch|Bridge march|n|45|cleg|1|bridgemarch||Hips up and level. Lift one foot, then the other|glute bridge march|e
sidecurtsy|Side lunge to curtsy|n|47|cleg|2|sidecurtsy|k|Step out wide, then cross the same leg behind you|side lunge to curtsy lunge|e
bridgepress|Bridge and floor press|d|354|cpush|1|bridgepress||Keep your hips up while you press|glute bridge floor press
curlpress|Curl and press|d|21|cpush|1|curlpress|s|Curl to your shoulders, then press overhead|dumbbell curl to press
raise2|Front and side raise|d|2|cpush|1|raise2|s|Lift in front, lower, then lift to the sides. Go light|front raise to lateral raise
plankdog|Plank to down dog|n|235|cpush|1|plankdog|sw|From a plank, push your hips high, then come back|plank to downward dog
tpush|Push-up to side reach|n|325|cpush|2|tpush|sw|Push up, then open one arm to the ceiling. Knees down is fine|push up to side plank rotation|e
rdlrow|Deadlift and row|d|041|cpull|1|rdlrow|b|Push your hips back, row once, then stand|romanian deadlift to row
squatrow|Squat and row|e|04|cpull|1|squatrow|k|Sit back with long arms, then stand and row|squat to band row
rowkick|Row to kickback|d|01|cpull|1|rowkick|b|Row, then straighten your arms behind you|dumbbell row to tricep kickback
superpull|Floor pull-down|n|02|cpull|1|superpull||On your front, chest up. Reach long, then pull your elbows in|superman lat pull down
sqpress|Squat to press|d|42|cfull|1|thruster|ks|Squat, then press as you stand. Start light|dumbbell squat to press
lungecurl|Lunge and curl|d|41|cfull|1|lungecurl|k|Step back into a lunge and curl at the bottom|reverse lunge bicep curl|e
lungetwist|Lunge with a twist|d|45|cfull|1|lungetwist|k|Step back into a lunge, then turn over your front leg|lunge with rotation dumbbell|e
situppress|Sit up and press|d|52|cfull|1|situppress|sb|Sit up slowly, then press overhead|sit up to overhead press
sprawl|Squat to plank|n|457|cfull|1|sprawl|w|Hands down, step back to a plank, step in, stand|squat thrust step back
squatcurl|Squat, curl and press|d|412|cfull|2|squatcurl|ks|Squat, curl as you stand, then press|squat curl press
steppress|Step up and press|d|42|cfull|2|steppress|ks|Step onto the bench, stand tall, then press|step up to overhead press|e
inchworm|Inchworm|n|0245|warm|1|inchworm|w|Walk your hands out to a plank and back
worlds|Lunge and open|n|0457|warm|1|worlds||Long lunge, one hand down, reach the other up|world's greatest stretch|e
circles|Arm circles|n|2|warm|1|circles||Small to big, both ways
legswing|Leg swings|n|4|warm|1|legswing||Hold a wall, swing one leg front to back||e
hipcircle|Hip circles|n|45|warm|1|hipcircle||Lift a knee, draw a big circle||e
anklerock|Ankle rocks|n|4|warm|1|anklerock||Knee over your toes, heel stays down|knee to wall ankle mobility|e
pullwarm|Shoulder pass-over|e|02|warm|1|passover|s|Wide grip on a band, up and over|band shoulder dislocates
squatreach|Squat and reach|n|0457|warm|1|squatreach|k|Sit low, reach one arm up at a time
wallslide|Wall slide|n|02|warm|1|wallslide||Back on a wall, slide your arms up
butt|Heel flicks|n|46|warm|1|butt||Jog on the spot, heels to your seat|butt kicks|s
skip|Skipping|n|467|warm|1|skip||Light skips, swing your arms|a skip drill|s
hipst|Hip flexor stretch|n|4|stretch|1|hipflex||Kneel, tuck your hips, lean forward||x
hamst|Hamstring stretch|n|4|stretch|1|hamst||Heel in front, bow with a flat back||x
quadst|Front thigh stretch|n|4|stretch|1|quadst||Hold your ankle, knees together|standing quad stretch|x
calfst|Calf stretch|n|4|stretch|1|calfst||Hands on a wall, back heel down||x
fig4|Figure-four stretch|n|4|stretch|1|fig4||On your back, ankle over the other knee||x
child|Child's pose|n|02|stretch|1|child||Sit back on your heels, reach long||s
cobra|Cobra|n|5|stretch|1|cobra|b|Lie down, lift your chest, hips stay heavy|cobra stretch|s
chestst|Doorway chest stretch|n|23|stretch|1|doorway|s|Forearm on a door frame, turn away||x
thread|Thread the needle|n|02|stretch|1|thread||All fours, slide one arm under||x
latst|Side reach|n|05|stretch|1|sidereach||One arm over your head, lean||x
butterfly|Butterfly|n|4|stretch|1|butterfly||Soles together, sit tall||s
neck|Neck and shoulder release|n|2|stretch|1|neck||Ear toward your shoulder, breathe out|neck stretch|x
wristst|Forearm stretch|n|1|stretch|1|wriststretch||Arm long, pull your fingers back||x
frogst|Frog stretch|n|4|stretch|2|frogst|k|Knees wide, rock your hips back||s
pigeon|Pigeon|n|4|stretch|2|pigeon|k|Front shin across, back leg long|pigeon pose|x`.trim().split('\n');
const KIT = { n: 'No equipment', d: 'Dumbbells', k: 'Kettlebell', b: 'Barbell', c: 'Cable', m: 'Machine', e: 'Band', o: 'Ball, box or bench', p: 'Pull-up bar', r: 'Cardio machine' };
const MUSCLES = ['Back', 'Arms', 'Shoulders', 'Chest', 'Legs', 'Core', 'Cardio', 'Agility'];
const SORE = { s: 'Shoulder', k: 'Knee', w: 'Wrist', b: 'Lower back' };
const JOBS = { squat: 'Squat', hinge: 'Hip hinge', lunge: 'Lunge', quad: 'Front thigh', ham: 'Back thigh', glute: 'Glutes', calf: 'Calves', hpush: 'Push', chest: 'Chest', vpush: 'Overhead push', delt: 'Shoulders', hpull: 'Row', vpull: 'Pull down', bi: 'Biceps', tri: 'Triceps', grip: 'Grip', core: 'Core hold', rot: 'Core turn', jump: 'Jump', feet: 'Footwork', bal: 'Balance', throw: 'Power', cond: 'Burst', cleg: 'Legs combination', cpush: 'Push combination', cpull: 'Pull combination', cfull: 'Whole-body combination', cardio: 'Cardio', warm: 'Warm up', stretch: 'Stretch' };
const ALL = {}, LIST = [];
ROWS.forEach(r => { const [id, name, kit, m, job, lvl, pose, sore = '', how = '', find = '', unit = ''] = r.split('|'), x = { id: id.replace(' ', ''), name, kit, m, job, lvl: +lvl, pose, sore, how, find: find || name, unit }; ALL[x.id] = x; LIST.push(x); });
/* games and classes, with what they work */
const GAMES = [['Badminton', '24567'], ['Table tennis', '1567'], ['Football', '467'], ['Tennis', '124567'], ['Cricket', '1467'], ['Basketball', '2467'], ['Swimming', '01256'], ['Run', '46'], ['Long walk', '46'], ['Hike', '46'], ['Cycling', '46'], ];
const CLASSES = [['Strength class', '012345'], ['Cardio or HIIT class', '4567'], ['Dance fitness', '4567'], ['Yoga', '0245'], ['Pilates', '0457'], ['Boxing', '12567'], ['Spin', '46'], ['Other class', '012345']];
const out = { ALL, LIST, KIT, MUSCLES, SORE, JOBS, GAMES, CLASSES };
if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.Moves = out;
})(typeof window !== 'undefined' ? window : globalThis);
