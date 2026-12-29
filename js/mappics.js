/* The little pictures on the maps, one for each landmark, drawn on a 24 by 24 grid. One global: MAPPICS.
   The name is the landmark's id in PLACES (or FLATS). A new landmark without a picture gets the star.
   MAPPICS.draw(g,id,x,y,r)  a round badge with the picture, r is how big */
const MAPPICS=(()=>{
const L={
  // two sails on a hull
  galleon:'M2.500 15h19l-3 5.500h-13zM11 2.500V14H3.500C6.500 11.500 9 8 11 2.500zM13 5c3 2 5.200 5 6 9h-6z',
  // a long flat deck with a bridge
  wreck:'M1.500 12.500h21l-2.500 6H5zM13 8h4.500v3.500H13zM14.500 4H16v4h-1.500zM4 11.500l5.500-3 .8 3z',
  // a lighthouse and its beams
  harbor:'M10 8.500h4l1.700 11H8.300zM9.300 5h5.400v2.600H9.300zM12 1.800 15 4.200H9zM1 4l7 1.400v1.800L1 8.600zM23 4l-7 1.400v1.800l7 1.400zM5.500 20.200h13V22h-13z',
  // a temple
  atlantis:'M12 2.500 22 8H2zM3 9h18v1.700H3zM4.500 11.700h2.600v6.300H4.500zM10.700 11.700h2.600v6.300h-2.600zM16.900 11.700h2.600v6.300h-2.600zM2.500 19h19v2.200h-19z',
  // terraces with a tree on top
  babylon:'M2 17h20v4.500H2zM5 12h14v4H5zM8 8h8v3H8zM12 1a2.900 2.900 0 0 1 .8 5.700V7.500h-1.600V6.700A2.900 2.900 0 0 1 12 1z',
  // a ring with a light in the middle
  ring:'M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zM12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM12 9.700a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600z',
  // a stone arch
  arch:'M2 20.500V13C2 7 6 3.500 12 3.500S22 7 22 13v7.500h-5.500V14c0-3-1.800-4.800-4.500-4.800S7.500 11 7.500 14v6.500z',
  // a whale
  bones:'M1.500 12.500C1.500 8.500 5 6 9.500 6c4.700 0 7.300 2.400 8.800 5.200L20 9l-1-3.500 2.400 1.200L23.500 5 23 9.500l-2.200 3.800C19.500 17 15 19 10.500 19 5 19 1.500 16.500 1.500 12.500zM5.800 10.300a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z',
  // a mushroom
  cave:'M2.500 12.500C2.500 7 6.700 3 12 3s9.500 4 9.500 9.500c-2.300 1-6 1.500-9.500 1.500s-7.200-.5-9.500-1.500zM9.800 15.200h4.400l1.300 6.300h-7z',
  // a hut with a mast
  outpost:'M2 20.500V14a6.500 6.500 0 0 1 13 0v6.500zM6.800 20.500h3.400v-5H6.800zM18 8.500h1.600v12H18zM18.800 3a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  // a flame
  hollow:'M12.500 1.500C13 6 18.500 8.500 18.500 14.500a6.500 6.500 0 0 1-13 0c0-3.200 1.600-5 2.700-7 .9 1 1.400 2 1.700 3.300 2-2 3-5.300 2.600-9.300z',
  star:'M12 2l2.900 6.500 7.100.7-5.300 4.700 1.500 7L12 17.300 5.800 20.900l1.500-7L2 9.200l7.100-.7z'
};
const made={};
function draw(g,id,x,y,r){
  const k=L[id]?id:'star',s=r*1.25/24;
  g.save();
  g.translate(x,y);
  g.beginPath();
  g.arc(0,0,r,0,Math.PI*2);
  g.fillStyle='#0a2935';
  g.strokeStyle='#04212c';
  g.lineWidth=r*.34;
  g.stroke();
  g.fill();
  g.strokeStyle='#ffd15c';
  g.lineWidth=r*.14;
  g.stroke();
  g.scale(s,s);
  g.translate(-12,-12);
  g.fillStyle='#ffe9b4';
  g.fill(made[k]=made[k]||new Path2D(L[k]),'evenodd');
  g.restore()
}
return{L,draw}
})();
