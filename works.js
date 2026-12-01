/* ------------------------------------------------------------------
   works.js — every artwork on the site lives here. Edit titles here.
   Order = display order and catalogue number (No. 002, 003, ... ; No. 001 is the cover).
   file    : image name; the site loads images/works/thumb/<file> in the grid and images/works/<file> (1600px) in the lightbox
   section : 'charcoal' | 'canvas' | 'photography'
   series  : photography only: 'godavari' | 'streets' | 'coast' (series titles live in index.html)
   gloss   : optional small italic English note shown next to the title (used for the Hindi title); lang: language tag for the title
   title   : shown as  "No. 004 — <title>"   ("// working title" = guessed, please confirm)
   year, medium : optional, hidden when empty ('')
   w, h    : pixel size of the thumb (sets card shape, avoids layout shift). Re-run image prep if you swap a file.
   cut     : true = transparent cut-out PNG at images/works/cut/<name>.png (+ cut/thumb/), drawn straight on the page
   span    : charcoal only: grid columns out of 12 on desktop (sets the drawing's size)
   cover   : true = shown larger, first in its series
   ------------------------------------------------------------------ */
window.WORKS = [
  { id:'w02', file:'charcoal-15.jpg', section:'charcoal', title:'Kira', year:'', medium:'charcoal', w:511, h:700, cut:true, span:4 },
  { id:'w50', file:'charcoal-18.jpg', section:'charcoal', title:'By the Yamuna', year:'', medium:'charcoal', w:700, h:369, cut:true, span:6 },
  { id:'w03', file:'charcoal-04.jpg', section:'charcoal', title:'The Lady', year:'', medium:'charcoal', w:531, h:700, cut:true, span:4 },
  { id:'w08', file:'charcoal-07.jpg', section:'charcoal', title:'\u0917\u093e\u092f', gloss:'cow', lang:'hi', year:'', medium:'ink', w:481, h:700, cut:true, span:3 }, // Hindi for cow; gloss shows in italics next to it
  { id:'w11', file:'charcoal-11.jpg', section:'charcoal', title:'Woolloomooloo', year:'', medium:'watercolour', w:530, h:700, cut:true, span:5 },
  { id:'w51', file:'charcoal-19.jpg', section:'charcoal', title:'Panther', year:'', medium:'charcoal', w:700, h:499, cut:true, span:5 },
  { id:'w10', file:'charcoal-17.jpg', section:'charcoal', title:'Found (Luke 15)', year:'', medium:'print', w:700, h:479, cut:true, span:7 },
  { id:'w09', file:'charcoal-08.jpg', section:'charcoal', title:'Ralph', year:'', medium:'ink', w:527, h:700, cut:true, span:5 },
  { id:'w12', file:'godavari-21.jpg', section:'photography',series:'godavari',cover:true, title:'By the Godavari (cover)', year:'', medium:'', w:525, h:700 }, // working title
  { id:'w13', file:'godavari-07.jpg', section:'photography',series:'godavari', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w14', file:'godavari-08.jpg', section:'photography',series:'godavari', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w15', file:'godavari-09.jpg', section:'photography',series:'godavari', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w16', file:'godavari-10.jpg', section:'photography',series:'godavari', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w17', file:'godavari-11.jpg', section:'photography',series:'godavari', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w18', file:'godavari-12.jpg', section:'photography',series:'godavari', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w19', file:'godavari-13.jpg', section:'photography',series:'godavari', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w20', file:'godavari-14.jpg', section:'photography',series:'godavari', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w21', file:'godavari-01.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w22', file:'godavari-02.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w23', file:'godavari-03.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w24', file:'godavari-04.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:700, h:525 }, // TODO title
  { id:'w25', file:'godavari-05.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w26', file:'godavari-06.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:700, h:525 }, // TODO title
  { id:'w27', file:'godavari-15.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w28', file:'godavari-16.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w29', file:'godavari-17.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:394, h:700 }, // TODO title
  { id:'w30', file:'godavari-18.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w31', file:'godavari-19.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:700, h:394 }, // TODO title
  { id:'w32', file:'godavari-22.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w33', file:'godavari-23.jpg', section:'photography',series:'streets', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w34', file:'artwave-01.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w35', file:'artwave-02.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w36', file:'artwave-03.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w37', file:'artwave-04.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w38', file:'artwave-05.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w39', file:'artwave-06.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w40', file:'artwave-07.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:700, h:525 }, // TODO title
  { id:'w41', file:'artwave-08.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:700, h:525 }, // TODO title
  { id:'w42', file:'artwave-09.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:700, h:525 }, // TODO title
  { id:'w43', file:'artwave-10.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:700, h:525 }, // TODO title
  { id:'w44', file:'artwave-11.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:525, h:700 }, // TODO title
  { id:'w45', file:'artwave-12.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:560, h:700 }, // TODO title
  { id:'w46', file:'artwave-13.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:700, h:700 }, // TODO title
  { id:'w47', file:'artwave-14.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:560, h:700 }, // TODO title
  { id:'w48', file:'artwave-17.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:560, h:700 }, // TODO title
  { id:'w49', file:'artwave-18.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:560, h:700 }, // TODO title
  { id:'w50', file:'artwave-21.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:560, h:700 }, // TODO title
  { id:'w51', file:'artwave-23.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:560, h:700 }, // TODO title
  { id:'w52', file:'artwave-24.jpg', section:'photography',series:'coast', title:'Untitled', year:'', medium:'', w:560, h:700 } // TODO title
];
