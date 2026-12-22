// read from the sample "Orchard Hours" in the cloud harness
const NEEDS=[
{
"n": "Picking bags",
"q": 4,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "1, 2",
"days": "",
"src": "borrow",
"from": "Orchard owner",
"ret": ""
},
{
"n": "Ladder",
"q": 1,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "1, 2",
"days": "",
"src": "borrow",
"from": "Orchard owner",
"ret": ""
},
{
"n": "Supper plates",
"q": 4,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "3",
"days": "",
"src": "owned",
"from": "",
"ret": ""
},
{
"n": "Envelope from the buyer",
"q": 3,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "3",
"days": "",
"src": "buy",
"from": "",
"ret": ""
},
{
"n": "Sale papers",
"q": 2,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "3, 10",
"days": "",
"src": "buy",
"from": "",
"ret": ""
},
{
"n": "Coffee pot",
"q": 1,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "10",
"days": "",
"src": "owned",
"from": "",
"ret": ""
},
{
"n": "Two mugs",
"q": 2,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "10",
"days": "",
"src": "owned",
"from": "",
"ret": ""
},
{
"n": "Cash box",
"q": 1,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "5",
"days": "",
"src": "bar",
"from": "Halsey Hardware",
"ret": "2026-12-24"
},
{
"n": "Price board",
"q": 1,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "5",
"days": "",
"src": "buy",
"from": "",
"ret": ""
},
{
"n": "Cider press (practical)",
"q": 1,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "8",
"days": "",
"src": "rent",
"from": "Hudson Valley Prop House",
"ret": "2026-12-23"
},
{
"n": "Jugs",
"q": 6,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "8",
"days": "",
"src": "buy",
"from": "",
"ret": ""
},
{
"n": "Orchard ledger (hero)",
"q": 1,
"dept": "Props",
"own": "Sam Cole",
"brings": "",
"sc": "14",
"days": "",
"src": "buy",
"from": "Online order",
"ret": ""
},
{
"n": "Practical lamps",
"q": 2,
"dept": "Set Dressing",
"own": "Ada Quinn",
"brings": "Sam Cole",
"sc": "3, 10, 14",
"days": "",
"src": "bar",
"from": "Halsey Hardware",
"ret": "2026-12-24"
},
{
"n": "Stand dressing",
"q": 1,
"dept": "Set Dressing",
"own": "Ada Quinn",
"brings": "",
"sc": "5",
"days": "",
"src": "borrow",
"from": "Farm stand owner",
"ret": "2026-12-23"
},
{
"n": "Crates",
"q": 8,
"dept": "Set Dressing",
"own": "Ada Quinn",
"brings": "",
"sc": "5",
"days": "",
"src": "borrow",
"from": "Farm stand owner",
"ret": "2026-12-23"
},
{
"n": "Porch rocking chairs",
"q": 2,
"dept": "Set Dressing",
"own": "",
"brings": "",
"sc": "14",
"days": "",
"src": "borrow",
"from": "",
"ret": ""
},
{
"n": "June · work jacket",
"q": 1,
"dept": "Wardrobe",
"own": "Wren Ali",
"brings": "",
"sc": "1, 2, 5",
"days": "",
"src": "buy",
"from": "Second Act Vintage",
"ret": ""
},
{
"n": "Walt · coveralls",
"q": 2,
"dept": "Wardrobe",
"own": "Wren Ali",
"brings": "",
"sc": "1, 2, 8",
"days": "",
"src": "bar",
"from": "Second Act Vintage",
"ret": "2026-12-26"
},
{
"n": "Marisol · apron",
"q": 1,
"dept": "Wardrobe",
"own": "Wren Ali",
"brings": "",
"sc": "5",
"days": "",
"src": "buy",
"from": "",
"ret": ""
},
{
"n": "Makeup kit restock",
"q": 1,
"dept": "Hair & Makeup",
"own": "Bea Lindqvist",
"brings": "",
"sc": "",
"days": "1-5",
"src": "buy",
"from": "",
"ret": ""
},
{
"n": "Gaff tape, black",
"q": 4,
"dept": "Expendables",
"own": "Ivy Chen",
"brings": "",
"sc": "",
"days": "1-5",
"src": "buy",
"from": "",
"ret": ""
},
{
"n": "Diffusion roll, 216",
"q": 1,
"dept": "Expendables",
"own": "Jo Kim",
"brings": "",
"sc": "",
"days": "5",
"src": "buy",
"from": "Bowery Grip & Electric",
"ret": ""
},
{
"n": "Pop-up tent, 10 × 10",
"q": 1,
"dept": "Set Operations",
"own": "Ivy Chen",
"brings": "",
"sc": "",
"days": "1, 2",
"src": "rent",
"from": "Bowery Grip & Electric",
"ret": ""
},
{
"n": "Walkies",
"q": 8,
"dept": "Set Operations",
"own": "Ivy Chen",
"brings": "",
"sc": "",
"days": "1-5",
"src": "rent",
"from": "Bowery Grip & Electric",
"ret": "2026-12-23"
},
{
"n": "Folding tables",
"q": 3,
"dept": "Set Operations",
"own": "Ivy Chen",
"brings": "",
"sc": "",
"days": "1-5",
"src": "borrow",
"from": "Farmhouse owner",
"ret": "2026-12-23"
},
{
"n": "Rain ponchos",
"q": 24,
"dept": "Set Operations",
"own": "Ivy Chen",
"brings": "",
"sc": "",
"days": "1",
"src": "bar",
"from": "Halsey Hardware",
"ret": ""
},
{
"n": "First aid kit",
"q": 1,
"dept": "Set Operations",
"own": "Ivy Chen",
"brings": "",
"sc": "",
"days": "1-5",
"src": "owned",
"from": "",
"ret": ""
},
{
"n": "Lunch · Day 1",
"q": 24,
"dept": "Craft Service & Catering",
"own": "Arsh Dhillon",
"brings": "",
"sc": "",
"days": "1",
"src": "buy",
"from": "Warwick Valley Kitchen",
"ret": ""
},
{
"n": "Lunch · Day 2",
"q": 24,
"dept": "Craft Service & Catering",
"own": "Arsh Dhillon",
"brings": "",
"sc": "",
"days": "2",
"src": "buy",
"from": "Warwick Valley Kitchen",
"ret": ""
},
{
"n": "Lunch · Day 3",
"q": 24,
"dept": "Craft Service & Catering",
"own": "Arsh Dhillon",
"brings": "",
"sc": "",
"days": "3",
"src": "buy",
"from": "Warwick Valley Kitchen",
"ret": ""
},
{
"n": "Lunch · Day 4",
"q": 24,
"dept": "Craft Service & Catering",
"own": "Arsh Dhillon",
"brings": "",
"sc": "",
"days": "4",
"src": "buy",
"from": "Warwick Valley Kitchen",
"ret": ""
},
{
"n": "Lunch · Day 5",
"q": 24,
"dept": "Craft Service & Catering",
"own": "Arsh Dhillon",
"brings": "",
"sc": "",
"days": "5",
"src": "buy",
"from": "Warwick Valley Kitchen",
"ret": ""
},
{
"n": "Crafty run",
"q": 1,
"dept": "Craft Service & Catering",
"own": "Ivy Chen",
"brings": "",
"sc": "",
"days": "4-5",
"src": "buy",
"from": "",
"ret": ""
},
{
"n": "Cargo van",
"q": 1,
"dept": "Vehicles",
"own": "Arsh Dhillon",
"brings": "",
"sc": "",
"days": "1-5",
"src": "rent",
"from": "Greenpoint Van Co.",
"ret": "2026-12-23"
},
{
"n": "Haze machine",
"q": 1,
"dept": "Lighting",
"own": "Jo Kim",
"brings": "",
"sc": "",
"days": "4",
"src": "rent",
"from": "Bowery Grip & Electric",
"ret": "2026-12-23"
}
];
const SCENES={
"1": {
"ie": "EXT",
"set": "ORCHARD – ROWS",
"dn": "DAY",
"e8": 8,
"pg": "1",
"syn": "June walks the rows with her father for the first time in six years. Half the trees are unpicked.",
"loc": "Orchard",
"cast": [
1,
2
],
"bg": 0,
"d": {
"Props": "Picking bags, Ladder",
"Light / weather": "Overcast is fine"
},
"snote": "",
"col": "#ffe599"
},
"2": {
"ie": "EXT",
"set": "ORCHARD – ROWS",
"dn": "DAY",
"e8": 6,
"pg": "2",
"syn": "June climbs a ladder alone and fills a bag, badly.",
"loc": "Orchard",
"cast": [
1
],
"bg": 0,
"d": {
"Props": "Ladder, Picking bag"
},
"snote": "",
"col": "#ffe599"
},
"3": {
"ie": "INT",
"set": "FARMHOUSE – KITCHEN",
"dn": "NIGHT",
"e8": 7,
"pg": "2-3",
"syn": "Over cold supper Walt says the buyer called again. June doesn't answer.",
"loc": "Farmhouse",
"cast": [
1,
2
],
"bg": 0,
"d": {
"Props": "Supper plates, Envelope from the buyer"
},
"snote": "",
"col": "#b6d7a8"
},
"4": {
"ie": "INT",
"set": "FARMHOUSE – KITCHEN",
"dn": "DAY",
"e8": 5,
"pg": "3-4",
"syn": "Walt sorts bruised apples into buckets by the sink.",
"loc": "Farmhouse",
"cast": [
2
],
"bg": 0,
"d": {
"Props": "Buckets, 40 lb apples"
},
"snote": "",
"col": "#fff8e7"
},
"5": {
"ie": "EXT",
"set": "FARM STAND",
"dn": "DAY",
"e8": 6,
"pg": "4",
"syn": "Marisol runs the stand like she owns it. June learns the prices.",
"loc": "Farm Stand",
"cast": [
1,
3
],
"bg": 0,
"d": {
"Props": "Cash box, Price board",
"Set dressing": "Stand dressing, Crates"
},
"snote": "",
"col": "#ffe599"
},
"6": {
"ie": "INT",
"set": "FARMHOUSE – JUNE'S ROOM",
"dn": "NIGHT",
"e8": 4,
"pg": "5",
"syn": "June reads the sale papers in her childhood bed.",
"loc": "Farmhouse",
"cast": [
1
],
"bg": 0,
"d": {
"Props": "Sale papers"
},
"snote": "",
"col": "#b6d7a8"
},
"7": {
"ie": "EXT",
"set": "ORCHARD – BARN",
"dn": "DUSK",
"e8": 8,
"pg": "5-6",
"syn": "Father and daughter argue outside the barn as the light goes.",
"loc": "Orchard",
"cast": [
1,
2
],
"bg": 0,
"d": {
"Light / weather": "Dusk window"
},
"snote": "Dusk only.",
"col": "#ffc677"
},
"8": {
"ie": "INT",
"set": "BARN",
"dn": "DAY",
"e8": 7,
"pg": "6-7",
"syn": "Walt shows Marisol the old cider press. She asks what it's worth.",
"loc": "Orchard",
"cast": [
2,
3
],
"bg": 0,
"d": {
"Props": "Cider press (practical), Jugs"
},
"snote": "",
"col": "#fff8e7"
},
"9": {
"ie": "EXT",
"set": "ORCHARD – ROWS",
"dn": "MAGIC HOUR",
"e8": 5,
"pg": "7",
"syn": "June picks alone, faster now.",
"loc": "Orchard",
"cast": [
1
],
"bg": 0,
"d": {},
"snote": "",
"col": "#e3b778"
},
"10": {
"ie": "INT",
"set": "FARMHOUSE – KITCHEN",
"dn": "MORNING",
"e8": 9,
"pg": "8-9",
"syn": "June makes coffee for two. She tells him she isn't signing.",
"loc": "Farmhouse",
"cast": [
1,
2
],
"bg": 0,
"d": {
"Props": "Coffee pot, Two mugs, Sale papers"
},
"snote": "",
"col": "#fff8e7"
},
"11": {
"ie": "EXT",
"set": "FARM STAND",
"dn": "DAY",
"e8": 7,
"pg": "9",
"syn": "A sellout Saturday. Marisol and June close the stand together.",
"loc": "Farm Stand",
"cast": [
1,
3
],
"bg": 6,
"d": {
"Day Players": "Regular",
"Background": "6 customers",
"Props": "Cash box"
},
"snote": "",
"col": "#ffe599"
},
"12": {
"ie": "INT",
"set": "TRUCK – MOVING",
"dn": "DAY",
"e8": 4,
"pg": "10",
"syn": "Driving the last crates to the stand, neither speaks, then both laugh.",
"loc": "Farm Stand",
"cast": [
1,
2
],
"bg": 0,
"d": {
"Vehicles": "Walt's pickup (picture car)"
},
"snote": "",
"col": "#fff8e7"
},
"13": {
"ie": "EXT",
"set": "ORCHARD – HILLTOP",
"dn": "DAWN",
"e8": 6,
"pg": "10-11",
"syn": "June watches the sun come up over the trees she is keeping.",
"loc": "Orchard",
"cast": [
1
],
"bg": 0,
"d": {},
"snote": "Roll at sunrise.",
"col": "#f7dcd0"
},
"14": {
"ie": "INT",
"set": "FARMHOUSE – PORCH",
"dn": "NIGHT",
"e8": 8,
"pg": "11-12",
"syn": "On the porch, Walt hands June the orchard ledger.",
"loc": "Farmhouse",
"cast": [
1,
2
],
"bg": 0,
"d": {
"Props": "Orchard ledger (hero)"
},
"snote": "",
"col": "#b6d7a8"
}
};
const BOARD={"1": [13, 1, 2, 9], "2": [8, 7, 5], "3": [10, 4, 3], "4": [6, 14], "5": [11, 12]};
const CAT={"Day Players": "#fa5252", "Background": "#2f9e44", "Stunts": "#f08c00", "Props": "#7048e8", "Wardrobe": "#0c8599", "Makeup & hair": "#c2255c", "Set dressing": "#8a6d3b", "Vehicles": "#e64980", "Animals": "#5c940d", "Special effects": "#1971c2", "Visual effects": "#12b886", "Sound & music": "#a0522d", "Special equipment": "#495057", "Production notes": "#868e96", "Intimacy": "#9c36b5", "Minors": "#e8590c", "Safety / NYU level": "#c92a2a", "Permit / insurance": "#364fc7", "Light / weather": "#e0a800"};
