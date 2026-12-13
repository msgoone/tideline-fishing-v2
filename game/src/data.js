// CLAWLAKE species table: 24 fish, 5 prize tiers, every number shown in game.
'use strict';
// name, tier(0..4), kg, coins, body colour, belly colour, pattern
const SPECIES = [
  ['Minnow',0,0.4,6,'#7fd4ff','#e8fbff','stripe'],['Guppy',0,0.5,7,'#ffb3d9','#fff0f7','dots'],
  ['Sardine',0,0.6,8,'#b8c7d9','#ffffff','stripe'],['Perch',0,0.9,10,'#ffd166','#fff3d6','bands'],
  ['Trout',1,1.4,16,'#8ce99a','#eaffea','dots'],['Bass',1,1.8,20,'#51cf66','#e6fcf5','stripe'],
  ['Carp',1,2.2,24,'#ffa94d','#fff4e6','scales'],['Catfish',1,2.6,28,'#9775fa','#f3f0ff','whisker'],
  ['Pike',1,3.0,34,'#20c997','#e6fcf5','bands'],['Koi',2,3.4,48,'#ff6b6b','#ffffff','patch'],
  ['Eel',2,3.8,54,'#4dabf7','#e7f5ff','stripe'],['Sturgeon',2,4.6,66,'#868e96','#f1f3f5','plates'],
  ['Salmon',2,5.2,78,'#ff8787','#fff5f5','dots'],['Tuna',2,6.0,92,'#339af0','#e7f5ff','stripe'],
  ['Marlin',3,7.5,140,'#5f3dc4','#e5dbff','sail'],['Swordfish',3,8.4,165,'#1971c2','#e7f5ff','sword'],
  ['Mahi',3,9.2,190,'#94d82d','#f4fce3','patch'],['Octopus',3,10.0,220,'#e599f7','#f8f0fc','arms'],
  ['Manta',3,11.5,260,'#343a40','#e9ecef','wings'],['Golden Koi',4,12.0,420,'#ffd43b','#fff9db','crown'],
  ['Crystal Carp',4,13.0,520,'#99e9f2','#e3fafc','gem'],['Dragon Eel',4,14.5,650,'#f03e3e','#ffe3e3','horns'],
  ['Moon Whale',4,16.0,820,'#748ffc','#edf2ff','moon'],['Prize Leviathan',4,20.0,1200,'#fab005','#fff9db','crown']
];
const TIER_NAMES = ['COMMON','TASTY','RARE','EPIC','JACKPOT'];
const TIER_COLS = ['#a5d8ff','#8ce99a','#ffd43b','#e599f7','#ffe066'];
const UPGRADES = [
  {id:'grip', name:'GRIP +4kg', cost:140, desc:'heavier fish stay held'},
  {id:'wide', name:'WIDE CLAW', cost:220, desc:'grab radius grows'},
  {id:'magnet', name:'FISH MAGNET', cost:320, desc:'fish drift to the claw'}
];
