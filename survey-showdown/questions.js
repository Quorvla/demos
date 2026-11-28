// Each answer is "Label|alias,alias" followed by its points. Points are made up for play.
// To add a question, copy a block and keep answers ordered from most to fewest points.
const PACKS = {
  home: {
    name: "At Home", blurb: "Chores, couches and chaos", color: "#2f6bff",
    questions: [
      { q: "Name something people lose around the house.", a: [
        ["Keys|key,car keys", 34], ["TV remote|remote,clicker,controller", 27], ["Phone|cell,cellphone,mobile,iphone", 16], ["Glasses|eyeglasses,sunglasses,specs", 9],
        ["Socks|sock", 6], ["Wallet|purse", 4], ["Money|cash,change,coins", 2], ["Pen|pencil", 1]] },
      { q: "Name a chore most people would love to skip.", a: [
        ["Washing dishes|dishes,do the dishes", 29], ["Cleaning the bathroom|bathroom,toilet,cleaning toilet", 26], ["Laundry|washing clothes,folding clothes,folding laundry", 18], ["Taking out trash|trash,garbage,take out garbage,rubbish", 10],
        ["Vacuuming|vacuum", 7], ["Mowing the lawn|mowing,lawn,yard work,cut grass", 5], ["Mopping|mop,floors", 3], ["Dusting|dust", 2]] },
      { q: "Name something you do right before bed.", a: [
        ["Brush teeth|brush my teeth,teeth", 38], ["Check phone|phone,scroll,social media", 22], ["Shower|bath,take a shower", 14], ["Read|read a book,reading", 9],
        ["Watch TV|tv,television,netflix", 7], ["Set alarm|alarm", 5], ["Pray|prayer", 3], ["Use the bathroom|pee,toilet,bathroom", 2]] },
      { q: "Name something you find under a couch cushion.", a: [
        ["Coins|change,money,cash", 48], ["Crumbs|food,popcorn,chips", 24], ["TV remote|remote,clicker,controller", 14], ["Pen|pencil", 5],
        ["Toys|toy,lego", 4], ["Keys|key", 2], ["Hair|pet hair", 2], ["Socks|sock", 1]] },
      { q: "Name something that might wake you up in the middle of the night.", a: [
        ["Noise|loud noise,sound,thunder,storm", 27], ["Need to use the bathroom|bathroom,pee,toilet,bladder", 25], ["Nightmare|bad dream,dream", 17], ["Baby crying|baby,crying,kids,child", 13],
        ["Dog barking|dog,pet,cat", 9], ["Phone|phone call,text,notification", 5], ["Snoring|snore,partner", 2], ["Too hot or cold|heat,hot,cold,temperature", 1]] },
      { q: "Name something in a kitchen that plugs in.", a: [
        ["Microwave", 30], ["Refrigerator|fridge", 22], ["Toaster|toaster oven", 20], ["Coffee maker|coffee pot,coffee machine,keurig", 13],
        ["Blender", 7], ["Stove|oven,range", 4], ["Air fryer|fryer", 2], ["Mixer|stand mixer", 1]] },
      { q: "Name something people do while waiting for water to boil.", a: [
        ["Check phone|phone,scroll,social media,text", 34], ["Chop vegetables|chop,cut vegetables,prep food,prep", 28], ["Make the sauce|sauce", 11], ["Wash dishes|dishes,clean up,clean", 10],
        ["Watch TV|tv,television", 7], ["Watch the pot|watch it,stare,wait", 5], ["Set the table|table", 3], ["Have a drink|drink,wine", 2]] },
      { q: "Name something you'd grab if the power went out.", a: [
        ["Flashlight|torch", 52], ["Candles|candle", 27], ["Phone|cell phone", 11], ["Batteries|battery", 4],
        ["Matches|lighter", 3], ["Blanket", 1], ["Radio", 1], ["Generator", 1]] },
      { q: "Name something that always seems to need charging.", a: [
        ["Phone|cell,cellphone,mobile,iphone", 61], ["Laptop|computer", 13], ["Smartwatch|watch,apple watch,fitbit", 10], ["Earbuds|headphones,airpods", 7],
        ["Tablet|ipad", 4], ["Electric car|car,ev,tesla", 2], ["Game controller|controller", 1], ["Toothbrush|electric toothbrush", 1]] },
    ],
  },
  food: {
    name: "Food Court", blurb: "Snacks, dinners and cravings", color: "#ff6a3d",
    questions: [
      { q: "Name a popular pizza topping.", a: [
        ["Pepperoni", 45], ["Sausage", 16], ["Mushrooms|mushroom", 13], ["Extra cheese|cheese", 10],
        ["Onions|onion", 6], ["Peppers|green pepper,bell pepper,pepper", 4], ["Pineapple|ham and pineapple", 3], ["Bacon", 2]] },
      { q: "Name a food people eat at a movie theater.", a: [
        ["Popcorn", 58], ["Candy|sweets,skittles,m&ms", 18], ["Nachos|chips", 10], ["Hot dog|hotdog", 5],
        ["Pretzel|pretzels", 3], ["Chocolate", 2], ["Pizza", 2], ["Ice cream", 1]] },
      { q: "Name something people put in their coffee.", a: [
        ["Cream|creamer", 36], ["Sugar", 33], ["Milk", 17], ["Sweetener|splenda,stevia,sweet n low", 5],
        ["Flavored syrup|syrup,vanilla,caramel", 4], ["Cinnamon", 2], ["Ice|ice cubes", 1], ["Whipped cream|whip", 1]] },
      { q: "Name a popular breakfast food.", a: [
        ["Eggs|egg,omelet,omelette", 33], ["Cereal", 21], ["Pancakes|pancake", 16], ["Bacon", 12],
        ["Toast|bread", 8], ["Waffles|waffle", 5], ["Oatmeal|oats,porridge", 3], ["Bagel", 2]] },
      { q: "Name something people put on a hamburger.", a: [
        ["Cheese", 29], ["Ketchup|catsup", 20], ["Lettuce", 15], ["Tomato|tomatoes", 12],
        ["Pickles|pickle", 10], ["Onion|onions,onion rings", 7], ["Mustard", 4], ["Bacon", 3]] },
      { q: "Name a popular ice cream flavor.", a: [
        ["Vanilla|french vanilla", 39], ["Chocolate", 31], ["Strawberry", 13], ["Cookies and cream|oreo,cookies & cream,cookies n cream", 7],
        ["Mint chocolate chip|mint,mint chip", 5], ["Cookie dough|chocolate chip cookie dough", 3], ["Butter pecan|pecan", 1], ["Rocky road", 1]] },
      { q: "Name a food that's tough to eat neatly.", a: [
        ["Spaghetti|pasta,noodles", 28], ["Ribs|bbq ribs,barbecue", 24], ["Tacos|taco", 19], ["Burger|hamburger,cheeseburger", 10],
        ["Wings|chicken wings,hot wings", 9], ["Corn on the cob|corn", 5], ["Watermelon", 3], ["Ice cream cone|ice cream", 1]] },
      { q: "Name something you'd see at a backyard barbecue.", a: [
        ["Grill|bbq grill,barbecue grill", 30], ["Burgers|burger,hamburger", 23], ["Hot dogs|hot dog,hotdog,sausage", 16], ["Drinks|beer,soda,lemonade,cooler", 12],
        ["Chairs|lawn chair,chair,table", 7], ["Bugs|flies,mosquitoes,mosquito", 5], ["Potato salad|salad,coleslaw", 3], ["Corn|corn on the cob", 2]] },
      { q: "Name a snack people eat straight from the bag.", a: [
        ["Chips|potato chips,doritos,crisps", 57], ["Popcorn", 14], ["Pretzels|pretzel", 11], ["Candy|sweets,gummies,m&ms,skittles", 8],
        ["Cookies|cookie,oreos", 4], ["Crackers|cracker,goldfish", 3], ["Nuts|peanuts,trail mix", 2], ["Marshmallows|marshmallow", 1]] },
    ],
  },
  out: {
    name: "Out & About", blurb: "Trips, errands and weekends", color: "#18b58a",
    questions: [
      { q: "Name something you pack for a beach day.", a: [
        ["Towel|beach towel", 31], ["Sunscreen|sunblock,suntan lotion", 28], ["Swimsuit|bathing suit,swim trunks,bikini", 14], ["Umbrella|beach umbrella", 9],
        ["Cooler|drinks,water", 7], ["Chair|beach chair", 5], ["Sunglasses|shades", 3], ["Snacks|food", 2]] },
      { q: "Name a place where you have to wait in line.", a: [
        ["Grocery store|store,supermarket,checkout", 27], ["DMV|bmv", 24], ["Bank", 15], ["Amusement park|theme park,disney,disneyland,roller coaster", 12],
        ["Airport|airport security,tsa", 9], ["Restaurant|fast food,drive thru", 6], ["Post office", 4], ["Movie theater|movies,cinema", 2]] },
      { q: "Name something you might find in a car's glove box.", a: [
        ["Registration", 29], ["Insurance card|insurance,proof of insurance", 24], ["Owner's manual|manual,owners manual", 15], ["Napkins|tissues,napkin", 12],
        ["Gloves|glove", 6], ["Flashlight|torch", 5], ["Pen|pencil", 3], ["Sunglasses|shades,glasses", 2]] },
      { q: "Name something people forget to pack for vacation.", a: [
        ["Toothbrush|toothpaste", 36], ["Phone charger|charger", 28], ["Underwear|socks", 13], ["Medicine|medication,pills", 8],
        ["Swimsuit|bathing suit", 6], ["Sunscreen|sunblock", 4], ["Passport|id", 3], ["Pajamas|pjs,pyjamas", 1]] },
      { q: "Name something you'd take on a camping trip.", a: [
        ["Tent", 41], ["Sleeping bag", 22], ["Flashlight|torch,lantern", 12], ["Food|snacks,marshmallows,smores", 9],
        ["Matches|lighter,fire starter", 6], ["Bug spray|insect repellent,repellent", 4], ["Cooler|water,drinks", 3], ["Knife|pocket knife", 2]] },
      { q: "Name something you see at an airport.", a: [
        ["Planes|plane,airplane,jet", 35], ["Luggage|suitcase,bags,baggage", 26], ["Security|tsa,security line,metal detector", 14], ["People|travelers,passengers,crowds", 9],
        ["Pilot|flight attendant,crew", 6], ["Gates|gate", 4], ["Restaurants|food court,coffee shop,restaurant", 3], ["Gift shop|shops,stores,duty free", 2]] },
      { q: "Name a reason someone might be running late.", a: [
        ["Traffic|traffic jam", 43], ["Overslept|slept in,alarm,sleeping", 29], ["Car trouble|flat tire,car broke down,car problem", 11], ["Kids|children,baby", 6],
        ["Lost keys|keys,lost something", 4], ["Weather|rain,snow,storm", 3], ["Getting ready|outfit,hair,makeup", 2], ["Missed the bus|bus,train", 1]] },
      { q: "Name something you'd find at a park.", a: [
        ["Trees|tree", 27], ["Swings|swing,swing set", 22], ["Bench|benches", 17], ["Slide|playground", 13],
        ["Dogs|dog", 9], ["Grass", 6], ["Kids|children,people", 3], ["Pond|lake,ducks,duck", 2]] },
      { q: "Name something people do on a long road trip.", a: [
        ["Listen to music|music,radio,podcast", 32], ["Sleep|nap", 24], ["Eat snacks|eat,snacks,snacking", 18], ["Sing|singing,karaoke", 10],
        ["Play games|games,i spy", 7], ["Talk|chat,conversation", 5], ["Use phone|phone,scroll", 2], ["Look out the window|window,sightsee,scenery", 1]] },
    ],
  },
};

const FAST_QUESTIONS = [
  { q: "Name a color of the rainbow.", a: [["Red", 32], ["Blue", 28], ["Green", 15], ["Purple|violet", 10], ["Yellow", 8], ["Orange", 5]] },
  { q: "Name a popular pet.", a: [["Dog|puppy", 55], ["Cat|kitten", 30], ["Fish|goldfish", 8], ["Bird|parrot", 3], ["Hamster", 2]] },
  { q: "Name a day of the week people love.", a: [["Friday", 58], ["Saturday", 31], ["Sunday", 7], ["Thursday", 2]] },
  { q: "Name something you wear on your feet.", a: [["Shoes|shoe", 46], ["Socks|sock", 31], ["Sneakers|trainers,tennis shoes", 10], ["Boots|boot", 6], ["Sandals|flip flops,slippers", 5]] },
  { q: "Name a fruit.", a: [["Apple", 48], ["Banana", 27], ["Orange", 11], ["Strawberry", 7], ["Grapes|grape", 4]] },
  { q: "Name a season people look forward to.", a: [["Summer", 52], ["Spring", 22], ["Fall|autumn", 19], ["Winter", 6]] },
  { q: "Name something with wheels.", a: [["Car|automobile", 49], ["Bike|bicycle", 24], ["Truck", 10], ["Skateboard", 7], ["Wagon|cart", 4]] },
  { q: "Name something you drink in the morning.", a: [["Coffee", 62], ["Orange juice|juice,oj", 20], ["Water", 10], ["Tea", 5], ["Milk", 2]] },
  { q: "Name a room in a house.", a: [["Kitchen", 35], ["Bedroom", 29], ["Living room|lounge", 20], ["Bathroom|restroom", 11], ["Dining room", 3]] },
  { q: "Name a zoo animal.", a: [["Lion", 36], ["Elephant", 28], ["Monkey|ape,gorilla", 17], ["Giraffe", 11], ["Tiger", 6]] },
  { q: "Name a farm animal.", a: [["Cow|cattle", 47], ["Pig|hog", 24], ["Chicken|hen,rooster", 16], ["Horse", 9], ["Sheep|lamb", 3]] },
  { q: "Name something you use when it rains.", a: [["Umbrella", 68], ["Raincoat|rain jacket,jacket,coat", 19], ["Rain boots|boots", 7], ["Hood|hat", 3], ["Windshield wipers|wipers", 2]] },
  { q: "Name a body part you have two of.", a: [["Eyes|eye", 36], ["Hands|hand", 21], ["Ears|ear", 18], ["Feet|foot", 11], ["Arms|arm", 7], ["Legs|leg", 5]] },
  { q: "Name a sport played with a ball.", a: [["Soccer", 29], ["Basketball", 28], ["Football", 22], ["Baseball|softball", 11], ["Tennis", 5], ["Golf", 3]] },
  { q: "Name something cold.", a: [["Ice|ice cube", 49], ["Ice cream", 21], ["Snow", 20], ["Winter", 5], ["Freezer|fridge,refrigerator", 3]] },
  { q: "Name a school subject.", a: [["Math|maths,mathematics", 51], ["English|reading,writing", 20], ["Science|biology,chemistry", 17], ["History|social studies", 9], ["Art", 2]] },
  { q: "Name a musical instrument.", a: [["Guitar", 42], ["Piano|keyboard", 31], ["Drums|drum", 16], ["Violin|fiddle", 6], ["Flute", 3]] },
  { q: "Name something you find in a bathroom.", a: [["Toilet", 45], ["Shower|bathtub,tub,bath", 22], ["Sink", 15], ["Toothbrush|toothpaste", 8], ["Towel", 6], ["Mirror", 3]] },
  { q: "Name a hot drink.", a: [["Coffee", 56], ["Tea", 25], ["Hot chocolate|cocoa,hot cocoa", 15], ["Cider|apple cider", 2], ["Latte|cappuccino", 1]] },
  { q: "Name something that flies.", a: [["Bird", 48], ["Airplane|plane,jet", 35], ["Helicopter", 6], ["Butterfly|bee,fly,insect", 5], ["Kite", 3]] },
  { q: "Name a holiday with great food.", a: [["Thanksgiving", 65], ["Christmas|xmas", 27], ["Fourth of July|4th of july,independence day,july 4th", 4], ["Easter", 2], ["Halloween", 1]] },
  { q: "Name something you find on a desk.", a: [["Computer|laptop,monitor", 40], ["Pen|pencil", 27], ["Paper|notebook,papers", 15], ["Lamp", 8], ["Phone", 5], ["Stapler", 3]] },
  { q: "Name an animal that makes a great Halloween costume.", a: [["Cat|black cat", 48], ["Bat", 18], ["Dog|puppy", 12], ["Bear", 9], ["Bunny|rabbit", 7], ["Spider", 4]] },
  { q: "Name something with a screen.", a: [["TV|television", 43], ["Phone|cell phone,smartphone", 37], ["Computer|laptop", 12], ["Tablet|ipad", 5], ["Window|door", 2]] },
  { q: "Name a vegetable kids avoid.", a: [["Broccoli", 46], ["Brussels sprouts|sprouts,brussel sprouts", 23], ["Spinach", 15], ["Peas", 7], ["Carrots|carrot", 4], ["Onions|onion", 3]] },
  { q: "Name something you blow up or inflate.", a: [["Balloon", 74], ["Tire|tyre", 10], ["Air mattress|mattress", 6], ["Pool float|float,pool,raft", 5], ["Ball|beach ball", 4]] },
  { q: "Name a month people love.", a: [["December", 38], ["July", 21], ["June", 17], ["October", 13], ["May", 6], ["August", 3]] },
  { q: "Name something you'd see in the night sky.", a: [["Stars|star", 52], ["Moon", 39], ["Planes|plane,airplane", 4], ["Planets|planet,venus,mars", 3], ["Clouds|cloud", 1]] },
  { q: "Name a tool you'd find in a toolbox.", a: [["Hammer", 56], ["Screwdriver", 26], ["Wrench|spanner", 10], ["Pliers", 4], ["Tape measure|measuring tape", 3]] },
  { q: "Name something you tie.", a: [["Shoes|shoe,shoelaces,laces", 70], ["Necktie|tie", 12], ["Knot|rope", 10], ["Hair", 4], ["Ribbon|bow", 3]] },
];
