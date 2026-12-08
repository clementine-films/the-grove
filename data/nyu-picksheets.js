/* The Grove · NYU school gear (Production & Set Needs → Gear, NYU productions only).
   Read from the Production Center's picksheets exactly as printed. A Spring Narrative crew gets BOTH sheets, and everything
   on them belongs to the crew, so they load as ONE list by department. Weights are per item where the sheet prints one;
   `tot` is a department total the sheet prints itself. Sheets are dated and change: add a new entry, keep the old one. */
(function(){
  'use strict';
  const k=(name,kit,wt,q)=>({name,q:q||1,wt:wt==null?null:wt,kit});
  const i=(q,name,wt)=>({name,q,wt:wt==null?null:wt});
  window.GroveNYUGear=[{id:'gf1-spring-2026',name:'Grad Film 1st Year · Spring Narrative',
    sheets:[['1st year - Spring Exercises Allotment','8/5/26'],['1st year - Spring Narrative Crew Based Checkout','7/23/26']],
    tot:{'Grip & Electric':727.52,'Sound':6},
    depts:{
      'Camera':[
        k('Sony FS7 M2 camera kit',['Zeiss ZF 21mm lens','Zeiss ZF 35mm lens','Zeiss ZF 85mm lens','Sony 18-110 Zoom lens','4x4 Mattebox','4x4 Polarizer','Follow focus','Lightmeter','3x XQD cards (120 or 128GB)']),
        i(1,'Zeiss ZF 50mm lens'),
        k('Grad 1st Yr AC Monitor Kit',['Small HD 7 inch monitor w/ sunhood','Mounting arm, SDI cables, battery plate']),
        k('Grad - DC Power Kit',['Anton Bauer 4-bay Charger','6x 150Wh Batteries']),
        i(1,'O’Connor 1040 tripod w/ plate'),
        k('Wireless Director Monitor Kit',['Small HD 7” monitor with Bolt 6X 1500 receiver','Bolt XT1500 transmitter']),
        i(1,'100mm Baby Legs w/ spreader',15.8),i(1,'100mm Hi-Hat',5.2),i(1,'Procam 12 ft Dolly'),i(1,'Flexfill 38” Reflector'),
        i(1,'4x4 Black Pro Mist ¼'),i(1,'4x4 Black Pro Mist ½'),i(1,'4x4 Black Pro Mist 1')],
      'Lighting':[
        i(4,'200W Inky w/ Barndoors',4.75),i(2,'Inky Scrim Kit',.5),i(1,'Chimera Light Box',2.15),i(1,'1K Open Face Arrilite',5.2),
        i(1,'Chimera Lantern',7.7),i(1,'Chimera Lantern socket kit',2.25),i(1,'Paper Lantern Socket Kit'),
        k('Arrilite Fresnel Kit',['2x 300W Fresnel w/ barndoors & scrims','2x 650W Fresnel w/ barndoors & scrims','4x lightweight stands'],68.25),
        k('Rosco Mini Mix Kit',['Mini Mix Led Panel light w/softbox, AB batteries & charger, etc.']),
        k('Rosco Quad Dash',['4 x Dash lights with softbox']),
        k('Quasar 3x1 LED Kit',['24”, 12”, & 7” LED Lights w/ chargers and baby pins'],8.25),
        k('Bulb Kit',['1x FEV (200W, Inky)','1x FRK (650W, Arri 650)','1x FKW (300W, Arri 300)','1x DXW (1K, Arri Open Face)'],3.53)],
      'Grip & Electric':[
        i(3,'Beefy Baby Risers',13.5),i(4,'C Stands w/ Arms & Heads',15.6),i(4,'Short Arms',2.05),i(2,'C Clamps',3.65),i(1,'Mafer Clamp',1.25),
        i(4,'Spring Clamps',.47),i(3,'Pigeon Stands',.55),i(2,'Duckbill Clamps',2),i(4,'Apple Boxes',9.5),i(10,'25 lb. Sand Bags',25),
        i(1,'Rig Cases',28.1),i(3,'14/3 Stingers',3.75),i(2,'12/3 Quad Boxes',7.8),
        k('40” x 40” floppy kit',['2x floppies']),
        k('4x4 road rags kit',['2x frames, flag, single scrim, silver lame, silk']),
        k('18x24 Flag Kit',['2x Flag, 1x Single Net, 1x Double Net, 2x Silk'],12.95),
        k('Light & Fire Kit (required)',['1x ABC Fire Extinguisher','2x Maglites w/ Batteries'],16.25)],
      'Sound':[
        k('Grad mix-pre 10 Kit',['MixPre-10','3x Shure wireless lav sets','1x Comtek set','Headphones','Batteries','Timecode slate']),
        k('Combo Mic Kit',['1x 416 shotgun mic with zeppelin','2x AKG CK cardioid mics','2x hardwired lavs']),
        k('Grad Sound Accessory Kit',['5x 25ft. XLR cables','2x 3ft. XLR cables','50 ft. Duplex Cable','2x headphones']),
        i(1,'300 Series Boom Pole'),i(2,'Sound Blankets')]}}];
  // sh = which sheet a line is on (0 Allotment, 1 Crew Based Checkout), so a newer copy of one sheet replaces only its own lines
  for(const s of window.GroveNYUGear){s.depts['Camera'].forEach((x,n)=>x.sh=n<5?0:1);s.depts['Lighting'].forEach(x=>x.sh=1);s.depts['Grip & Electric'].forEach(x=>x.sh=1);s.depts['Sound'].forEach((x,n)=>x.sh=n<4?0:1)}
})();
