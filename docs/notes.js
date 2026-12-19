const listeningNotes={
 'Classic Arabic':['Qanun','Listen for a bright cascade of plucked notes. A qanun player wears a pick on each index finger and can flip tiny brass levers to change pitch mid-phrase.'],
 'Modern Arabic':['Oud','The oud has no frets. Listen for a note sliding towards the voice rather than stepping from one pitch to the next.'],
 Jazz:['Double bass','Try following only the bass for a chorus. A walking line can keep a steady pulse while sketching a new chord every few beats.'],
 Indie:['Guitar','Follow the guitar into the chorus. Two almost identical takes, one in each ear, can make a small part sound surprisingly wide.'],
 'Indie Rock':['Electric guitar','Listen for a second guitar filling the spaces between vocal lines. Can you hum its part separately?'],
 'Alternative Rock':['Dynamics','Compare the final quiet bar with the first loud one. Is it the guitar, the drums or the bass that makes the room feel bigger?'],
 'Classic Rock & Blues':['String bends','A guitarist can push a string sideways to raise its pitch. Listen for a bend that sounds like a voice answering the singer.'],
 'Soul & R&B':['Bass','Follow where the bass lands just before or after the kick drum. That small difference can shape the whole groove.'],
 'Hip-Hop':['Sampling','Listen for a tiny sound repeating at exactly the same point in each bar. It may be part of a loop from another recording.'],
 Electronic:['Filter','A synth can brighten without changing pitch. Listen for a filter opening up as the beat builds.'],
 'Lo-fi & Café':['Texture','Listen behind the melody for a faint hiss or a wavering pitch. Producers sometimes keep those imperfections on purpose.'],
 'Trip Hop & Downtempo':['Beat','Focus on the spaces between drum hits. Can you hear the tail of a sound reaching into the next beat?'],
 'Classic Chanson':['Accordion','An accordion player shapes a held note by changing the pressure of the bellows, a little like a singer using breath.'],
 Latin:['Percussion','Try tapping a steady beat, then follow the accents that land between your taps.'],
 Country:['Pedal steel','Pedals and knee levers let the player bend individual strings while others hold still. Listen for a chord changing from inside.'],
 'Folk & Acoustic':['Fingerpicking','Listen for a low alternating pulse under a higher melody. One guitarist can play both at once.']
}
const origins={
 Jazz:'Around the turn of the 20th century, Black musicians in New Orleans drew on blues, ragtime and brass-band traditions. In early ensembles several players improvised at once. Try following the clarinet above the trumpet while the trombone answers below.',
 Electronic:'In a sampler, a recording becomes a playable instrument. A producer can take a single drum break, split it into individual hits and rearrange the drummer’s timing into a completely new rhythm.',
 'Classic Arabic':'In a takht, several instruments can play the same melody at once, each decorating it differently. Listen for the violin stretching a note that the qanun fills with a shower of shorter notes.',
 'Modern Arabic':'A keyboard player can bend a pitch or retune notes to follow a maqam. Listen for the moment a synthesiser answers a singer with the same tiny turn in the melody.',
 'Classic Rock & Blues':'In the blues, a sung line often leaves room for a guitar to reply. Try singing the reply instead of the words and notice how much of the conversation belongs to the instrument.',
 'Hip-Hop':'In the Bronx in the 1970s, DJs used two copies of a record to extend a favourite drum break. One turntable kept the dancers moving while the other was cued back to the start.',
 'Trip Hop & Downtempo':'Bristol’s sound-system culture brought dub bass and hip-hop sampling together. Listen to the way an echo can carry a phrase on after the singer has stopped.',
 Indie:'Indie originally described how records were made and distributed through independent labels. That is why two neighbours on this shelf can sound so different.',
 'Indie Rock':'Small labels and college radio helped guitar bands reach listeners outside the major-label system. Listen for how a second guitar builds a different rhythm around the first.',
 'Soul & R&B':'Gospel’s call and response travelled into soul. Sometimes the backing singers complete the lead singer’s thought. Sometimes the horns do it.',
 'Classic Chanson':'In French chanson the rhythm of speech often shapes the tune. Listen for a singer squeezing extra syllables into a bar, then letting one word hang over the next.',
 'Folk & Acoustic':'A ballad can repeat the same tune for every verse. Listen for changes in the singer’s emphasis as the story unfolds.',
 'Alternative Rock':'Listen to the space around the voice when the chorus arrives. Distortion adds overtones and can make a single guitar fill the space of several instruments.',
 'Pop':'A pre-chorus often appears only twice. Listen for a rising melody or a sudden gap in the beat just before the hook returns.',
 'Latin':'In many Afro-Cuban arrangements a five-stroke clave spans two bars. The piano and bass can trace that pattern even when nobody is playing the wooden sticks.'
}
const extras={Country:'Pedal steel, fiddle & acoustic guitar',Italian:'Voice, piano & guitar',Classical:'Strings, woodwinds & piano',Christmas:'Choir, bells & strings','World & Reggae':'Bass, rhythm guitar & percussion','Lo-fi & Café':'Electric piano, sampled drums & bass','Soundtracks & Musicals':'Strings, brass & voices'}
const liners={
 '3TW9Gg4sl2K3Xa9ETyJxhF':["Can’t Stop · Single · 2022","Bare Up is the alias of Daniel Harwood, a drum & bass producer from Devon. Recognise the riff? The writing credits on this single name all four Red Hot Chili Peppers behind the original.","Drum & bass grew out of Britain’s jungle and rave scenes in the 1990s. Tap the slow bass pulse first, then follow the much faster drum pattern over it.","Drum & bass · chopped drum breaks, synth bass & samples","https://www.qobuz.com/us-en/album/cant-stop-bare-up/atwv7f43ixha0"]
}
const normTitle=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
async function catalogue(url,signal){
 const r=await fetch(url,{signal,referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error()
 return r.json()
}
function appendNotes(t,info,by,bio){
 const panel=$('info'),details=document.createElement('div'),g=genre(t),artist=who(t)
 details.className='liner'
 const add=(parent,tag,value)=>{const el=document.createElement(tag);el.textContent=value||'';el.dir='auto';parent.append(el);return el}
 const line=(title,copy)=>{add(details,'strong',title);add(details,'p',copy)}
 const link=(label,url)=>{const a=add(details,'a',label);a.href=url;a.target='_blank';a.rel='noopener';a.className='meta'}
 let [title,story,history,sounds,source]=liners[t.id]||[]
 if(artist==='fairuz'){
  story=samples[12].bio
  if(/^wahdon$/i.test(t.name)){title='Wahdon';story+=' On Wahdon, her son Ziad Rahbani brought disco rhythms into her world. Listen for the contrast between the dance rhythms and the spacious title track.';source='https://fundament.works/records/fairuz'}
  if(/^kifak inta$/i.test(t.name)){title='Kifak Inta · 1991';story+=' On this album her son Ziad Rahbani sets her voice against arrangements that draw on American pop and jazz.';source='https://www.qobuz.com/us-en/album/kifak-inta-fairuz/mx9y215fx1z8a'}
 }
 if(artist==='foster the people'&&/^(helena beat|call it what you want|pumped up kicks)$/i.test(t.name)){
  title='Torches · 2011';story='Los Angeles band Foster the People opened their debut album with Helena Beat. Its next track, Pumped Up Kicks, hides a violent story inside a whistled hook.'
 }
 const album=add(panel,'strong',title||t.album),about=add(panel,'p',story||bio),release=add(panel,'p','')
 album.className='release'
 const tools=sounds||info?.[1]||extras[g]
 if(tools)add(panel,'small','Typical instruments & sounds · '+tools).className='sounds'
 if(history||origins[g])line(history?'Drum & bass · Roots':g+' · Listening notes',history||origins[g])
 if(artist==='fairuz'){
  line('From the radio to Baalbek','Fairuz sang in a radio choir as a teenager. In 1957 she appeared at the Baalbek International Festival. Her stage name means turquoise.')
  link('Artist story · DW','https://amp.dw.com/en/fairuz-celebrated-lebanese-singer-turns-85/a-55673117')
 }
 if(listeningNotes[g]&&!history)line(...listeningNotes[g])
 if(source)link('Release notes',source)
 if(g==='Classic Arabic')link('Explore the qanun · MaqamWorld','https://www.maqamworld.com/en/instr/qanun.php')
 panel.append(details)
 if(title)return
 const signal=globalThis.AbortSignal?.timeout?.(7500)
 const credit=(label,url)=>{if(panel.isConnected){link(label,url)}}
 if(!story)(async()=>{
  for(const suffix of ['', ' (musician)',' (band)']){
   if(!panel.isConnected||signal.aborted)return
   try{
    const name=t.artist.split(', ')[0]
    const d=await catalogue('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(name+suffix),signal)
    if(d.type!=='standard'||!/(songwriter|musician|singer|composer|band|rapper|duo|vocalist|record producer|pianist|guitarist)/i.test(d.extract?.slice(0,200)))continue
    const parts=d.extract.split(/(?<=[.!?])\s+(?=[A-Z])/)
    about.textContent=[parts[0],parts.slice(1).find(s=>s.length<180&&/formed|recorded|festival|stage name|debut|grew up|album/i.test(s))].filter(Boolean).join(' ')
    credit('Artist profile · Wikipedia','https://en.wikipedia.org/wiki/'+encodeURIComponent(d.title));return
   }catch{}
  }
 })()
 ;(async()=>{
  const data=await catalogue('https://itunes.apple.com/search?entity=song&limit=25&term='+encodeURIComponent(t.artist+' '+t.name),signal)
  const hits=data.results.filter(x=>normTitle(x.artistName)===normTitle(t.artist)&&normTitle(x.trackName)===normTitle(t.name)&&x.collectionName&&(!t.album||normTitle(t.album)===normTitle(x.collectionName)))
  if(!hits.length||!panel.isConnected)return
  const x=hits[0],unique=new Set(hits.map(h=>h.collectionName)).size===1
  album.textContent=(unique?'':'Also appears on · ')+x.collectionName
  release.textContent=[x.releaseDate?.slice(0,4),x.primaryGenreName,x.trackCount>1&&x.trackNumber?'Track '+x.trackNumber+' of '+x.trackCount:''].filter(Boolean).join(' · ')
  if(/^https:\/\/music\.apple\.com\//.test(x.collectionViewUrl))credit('Release · Apple Music',x.collectionViewUrl)
  if(!unique||x.trackCount===1||!panel.isConnected)return
  const name=x.collectionName.replace(/ [(](Deluxe|Remastered).*$/i,'')
  for(const suffix of [' ('+x.artistName+' album)',' (album)','']){
   if(signal?.aborted||!panel.isConnected)return
   try{
    const d=await catalogue('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(name+suffix),signal)
    if(d.type!=='standard'||!d.extract||!normTitle(d.extract.slice(0,260)).includes(normTitle(x.artistName))||!normTitle(d.title).startsWith(normTitle(name))||!(/album/i.test(d.extract.slice(0,160))))continue
    const fact=d.extract.split(/(?<=[.!?])\s+(?=[A-Z])/).slice(1).find(s=>s.length<215&&/recorded|sessions|produced|influenced|inspired|sound|written|musical|studio/i.test(s))
    if(fact){release.textContent+=' — '+fact;credit('Album profile · Wikipedia','https://en.wikipedia.org/wiki/'+encodeURIComponent(d.title))}
    break
   }catch{}
  }
 })().catch(()=>{})
}
